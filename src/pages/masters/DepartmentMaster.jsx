import { useState, useMemo, useRef } from 'react';
import {
  Building2, Search, Plus, Edit2, Trash2, Users,
  DollarSign, X, Briefcase, Eye, Save, Layers,
  CheckCircle2, XCircle, AlertTriangle
} from 'lucide-react';
import { getStoredEmployees } from '../../utils/employeeStore';
import './MastersCommon.css';
import './EmployeeMaster.css';

const DIVISION_TABS = [
  { id: 'overview',    label: 'Division Info',       icon: Building2 },
  { id: 'departments', label: 'Departments Inside',  icon: Layers },
];

const INITIAL_DIVISIONS = [
  {
    id: 1,
    code: 'DIV-TECH',
    name: 'Technology & Product',
    headName: 'Vikram Malhotra',
    headEmpId: 'EMP-1002',
    costCenter: 'CC-TECH-01',
    budget: '₹6.2 Cr',
    location: 'Headquarters (Bangalore)',
    status: 'Active',
    description: 'Drives software architecture, product engineering, UX design, and cloud platform delivery.',
    departments: [
      {
        id: 101,
        code: 'ENG',
        name: 'Engineering & Technology',
        description: 'Core software engineering, API architecture, cloud infrastructure, and platform reliability.',
        headName: 'Aarav Sharma',
        headEmpId: 'EMP00101',
        headcount: 58,
        status: 'Active',
      },
      {
        id: 102,
        code: 'DES',
        name: 'Design & User Experience',
        description: 'Product UI/UX design, design system governance, usability research, and accessibility audits.',
        headName: 'Priya Sundaram',
        headEmpId: 'EMP-2041',
        headcount: 16,
        status: 'Active',
      },
    ],
  },
  {
    id: 2,
    code: 'DIV-OPS',
    name: 'Industrial Operations',
    headName: 'Rajesh Nair',
    headEmpId: 'EMP-1045',
    costCenter: 'CC-OPS-02',
    budget: '₹6.2 Cr',
    location: 'Whitefield Plant (Bangalore)',
    status: 'Active',
    description: 'Shop-floor automation, robotics assembly lines, plant maintenance, and production planning.',
    departments: [
      {
        id: 201,
        code: 'PROD',
        name: 'Production & Manufacturing',
        description: 'Automated assembly lines, robotics cell manufacturing, and plant shop-floor execution.',
        headName: 'Arun Kumar',
        headEmpId: 'EMP-1082',
        headcount: 84,
        status: 'Active',
      },
    ],
  },
  {
    id: 3,
    code: 'DIV-QA',
    name: 'Quality & Compliance',
    headName: 'Meena Ramesh',
    headEmpId: 'EMP-3012',
    costCenter: 'CC-QA-03',
    budget: '₹1.8 Cr',
    location: 'Headquarters (Bangalore)',
    status: 'Active',
    description: 'Automated test pipelines, ISO compliance audits, calibration standards, and quality certification.',
    departments: [
      {
        id: 301,
        code: 'QA',
        name: 'Quality Assurance & Testing',
        description: 'Automated regression testing, ISO-9001 quality validation, and production sign-off audits.',
        headName: 'Meena Ramesh',
        headEmpId: 'EMP-3012',
        headcount: 22,
        status: 'Active',
      },
    ],
  },
  {
    id: 4,
    code: 'DIV-CORP',
    name: 'Corporate Services',
    headName: 'Sarah Jenkins',
    headEmpId: 'HR-1002',
    costCenter: 'CC-CORP-04',
    budget: '₹2.7 Cr',
    location: 'Headquarters (Bangalore)',
    status: 'Active',
    description: 'Human resources, talent acquisition, payroll governance, corporate finance, and legal compliance.',
    departments: [
      {
        id: 401,
        code: 'HR',
        name: 'Human Resources & Talent',
        description: 'Talent acquisition, onboarding, employee relations, payroll governance, and HR policy compliance.',
        headName: 'Priya Patel',
        headEmpId: 'EMP00102',
        headcount: 12,
        status: 'Active',
      },
      {
        id: 402,
        code: 'FIN',
        name: 'Finance & Accounts',
        description: 'Corporate accounting, budgeting, treasury operations, vendor billing, and statutory audits.',
        headName: 'Suresh Venkat',
        headEmpId: 'EMP-1033',
        headcount: 14,
        status: 'Active',
      },
    ],
  },
];

const DEFAULT_DIVISION_FORM = {
  code: '',
  name: '',
  headName: '',
  headEmpId: '',
  costCenter: '',
  budget: '₹1.0 Cr',
  location: 'Headquarters (Bangalore)',
  status: 'Active',
  description: '',
  departments: [],
};

const EMPTY_DEPT_DRAFT = {
  id: null,
  code: '',
  name: '',
  description: '',
  headName: '',
  headEmpId: '',
  headcount: 10,
  status: 'Active',
};

/**
 * Ensures older localStorage records carry normalized defaults for description and status.
 */
function normalizeDivisions(list) {
  return (list || []).map(div => ({
    ...DEFAULT_DIVISION_FORM,
    ...div,
    code: String(div.code || '').trim().toUpperCase(),
    name: String(div.name || '').trim(),
    description: div.description || '',
    status: div.status || 'Active',
    departments: (Array.isArray(div.departments) ? div.departments : []).map(dept => ({
      ...EMPTY_DEPT_DRAFT,
      ...dept,
      code: String(dept.code || '').trim().toUpperCase(),
      name: String(dept.name || '').trim(),
      description: dept.description || '',
      status: dept.status || 'Active',
      headcount: Number(dept.headcount) || 0,
    })),
  }));
}

/**
 * Keeps flattened department list synced in localStorage for downstream masters (Teams, Reporting).
 */
function syncFlattenedDepartments(divisions) {
  const flat = divisions.flatMap(div =>
    (div.departments || []).map(dept => ({
      ...dept,
      divisionId: div.id,
      divisionCode: div.code,
      divisionName: div.name,
      divisionStatus: div.status,
    }))
  );
  localStorage.setItem('nexa_departments_master', JSON.stringify(flat));
  window.dispatchEvent(new Event('nexa_departments_updated'));
}

/**
 * Enforces business rules 1-6 for adding/editing a department inside a selected division.
 */
function validateDepartmentCandidate({
  candidate,
  targetDivisionId,
  targetDivisionStatus,
  currentDivisionDepts,
  allDivisions,
}) {
  const isNew = !candidate.id;
  if (isNew && targetDivisionStatus === 'Inactive') {
    return 'Inactive divisions cannot receive new departments. Activate this division first.';
  }

  const code = String(candidate.code || '').trim().toUpperCase();
  const name = String(candidate.name || '').trim();
  if (!code || !name) {
    return 'Both Department Code and Department Name are required.';
  }

  // Rule 3: Department codes must be unique globally across all divisions.
  const sameDivCodeDup = (currentDivisionDepts || []).find(
    d => d.id !== candidate.id && String(d.code || '').trim().toUpperCase() === code
  );
  if (sameDivCodeDup) {
    return `Department code "${code}" is already used by "${sameDivCodeDup.name}" in this division. Department codes must be unique.`;
  }

  for (const div of allDivisions || []) {
    if (div.id === targetDivisionId) continue;
    const crossDivDup = (div.departments || []).find(
      d => String(d.code || '').trim().toUpperCase() === code
    );
    if (crossDivDup) {
      return `Department code "${code}" already exists in division "${div.name}" (${crossDivDup.name}). Department codes must be unique.`;
    }
  }

  // Rule 4: Department names must be unique within their division.
  const sameDivNameDup = (currentDivisionDepts || []).find(
    d => d.id !== candidate.id && String(d.name || '').trim().toLowerCase() === name.toLowerCase()
  );
  if (sameDivNameDup) {
    return `Department name "${name}" already exists in this division.`;
  }

  return '';
}

function buildCleanDept(draft) {
  return {
    ...EMPTY_DEPT_DRAFT,
    ...draft,
    id: draft.id || Date.now() + Math.floor(Math.random() * 1000),
    code: String(draft.code || '').trim().toUpperCase(),
    name: String(draft.name || '').trim(),
    description: String(draft.description || '').trim(),
    headName: String(draft.headName || '').trim(),
    headEmpId: String(draft.headEmpId || '').trim(),
    headcount: Number(draft.headcount) || 0,
    status: draft.status || 'Active',
  };
}

export default function DepartmentMaster() {
  const [divisions, setDivisions] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_divisions_master');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = normalizeDivisions(parsed);
          syncFlattenedDepartments(normalized);
          return normalized;
        }
      }
    } catch {
      // ignore corrupted local storage and fall back to defaults
    }
    const seeded = normalizeDivisions(INITIAL_DIVISIONS);
    syncFlattenedDepartments(seeded);
    return seeded;
  });

  const employees = useMemo(() => getStoredEmployees(), []);

  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'

  // Division Add/Edit Drawer
  const [showForm, setShowForm] = useState(false);
  const [formTab, setFormTab] = useState('overview');
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_DIVISION_FORM);
  const [formErrors, setFormErrors] = useState({});

  // Nested Department Form inside Drawer
  const [deptDraft, setDeptDraft] = useState(EMPTY_DEPT_DRAFT);
  const [deptDraftError, setDeptDraftError] = useState('');

  // Open Division View + Department Management + Department View/Form Modals
  const [viewingItem, setViewingItem] = useState(null);
  const [viewingDept, setViewingDept] = useState(null);
  const [deptModalDiv, setDeptModalDiv] = useState(null);
  const [deptModalDraft, setDeptModalDraft] = useState(EMPTY_DEPT_DRAFT);
  const [deptModalError, setDeptModalError] = useState('');

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const flash = (msg, type = 'success') => {
    setToast({ msg, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  };

  const saveToStorage = (updated) => {
    const normalized = normalizeDivisions(updated);
    setDivisions(normalized);
    localStorage.setItem('nexa_divisions_master', JSON.stringify(normalized));
    syncFlattenedDepartments(normalized);
    if (viewingItem) {
      const refreshed = normalized.find(d => d.id === viewingItem.id);
      setViewingItem(refreshed || null);
    }
    if (viewingDept) {
      const parentDiv = normalized.find(d => d.id === viewingDept.divisionId);
      const refreshedDept = parentDiv?.departments?.find(dp => dp.id === viewingDept.dept.id);
      setViewingDept(refreshedDept ? { division: parentDiv, divisionId: parentDiv.id, dept: refreshedDept } : null);
    }
  };

  const getDivisionHeadcount = (div) =>
    (div.departments || []).reduce((sum, dept) => sum + (Number(dept.headcount) || 0), 0);

  const filteredDivisions = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return divisions.filter(d => {
      const deptMatch = (d.departments || []).some(
        dept =>
          (dept.name || '').toLowerCase().includes(q) ||
          (dept.code || '').toLowerCase().includes(q) ||
          (dept.description || '').toLowerCase().includes(q) ||
          (dept.headName || '').toLowerCase().includes(q)
      );
      const matchesSearch =
        !q ||
        (d.name || '').toLowerCase().includes(q) ||
        (d.code || '').toLowerCase().includes(q) ||
        (d.description || '').toLowerCase().includes(q) ||
        (d.headName || '').toLowerCase().includes(q) ||
        (d.costCenter || '').toLowerCase().includes(q) ||
        deptMatch;
      const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [divisions, searchQ, statusFilter]);

  const handleOpenAddDivision = () => {
    setEditItem(null);
    setFormData({
      ...DEFAULT_DIVISION_FORM,
      code: `DIV-${String(divisions.length + 1).padStart(2, '0')}`,
      costCenter: `CC-DV${String(divisions.length + 1).padStart(2, '0')}`,
      departments: [],
    });
    setDeptDraft(EMPTY_DEPT_DRAFT);
    setDeptDraftError('');
    setFormErrors({});
    setFormTab('overview');
    setShowForm(true);
  };

  const handleOpenEditDivision = (div, initialTab = 'overview') => {
    setEditItem(div);
    setFormData({
      ...DEFAULT_DIVISION_FORM,
      ...div,
      departments: Array.isArray(div.departments) ? div.departments : [],
    });
    setDeptDraft(EMPTY_DEPT_DRAFT);
    setDeptDraftError('');
    setFormErrors({});
    setFormTab(initialTab);
    setShowForm(true);
    if (viewingItem) setViewingItem(null);
  };

  const updateField = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors(prev => ({ ...prev, [key]: '' }));
    }
  };

  const handleSelectDivisionHead = (empId) => {
    const emp = employees.find(e => e.id === empId);
    if (emp) {
      setFormData(prev => ({
        ...prev,
        headEmpId: emp.id,
        headName: emp.fullName || `${emp.firstName} ${emp.lastName}`,
      }));
    }
  };

  const handleSelectDeptHead = (empId, isQuickModal = false) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    const setter = isQuickModal ? setDeptModalDraft : setDeptDraft;
    setter(prev => ({
      ...prev,
      headEmpId: emp.id,
      headName: emp.fullName || `${emp.firstName} ${emp.lastName}`,
    }));
  };

  // Nested Department CRUD inside Drawer
  const handleSaveDeptInsideDrawer = () => {
    const error = validateDepartmentCandidate({
      candidate: deptDraft,
      targetDivisionId: editItem?.id || null,
      targetDivisionStatus: formData.status,
      currentDivisionDepts: formData.departments || [],
      allDivisions: divisions,
    });
    if (error) {
      setDeptDraftError(error);
      return;
    }

    const cleanDept = buildCleanDept(deptDraft);
    setFormData(prev => {
      const existing = prev.departments || [];
      const nextDepts = deptDraft.id
        ? existing.map(d => (d.id === deptDraft.id ? cleanDept : d))
        : [...existing, cleanDept];
      return { ...prev, departments: nextDepts };
    });
    setDeptDraft(EMPTY_DEPT_DRAFT);
    setDeptDraftError('');
  };

  const handleEditDeptInsideDrawer = (dept) => {
    setDeptDraft({ ...EMPTY_DEPT_DRAFT, ...dept });
    setDeptDraftError('');
  };

  const handleRemoveDeptInsideDrawer = (deptId) => {
    setFormData(prev => ({
      ...prev,
      departments: (prev.departments || []).filter(d => d.id !== deptId),
    }));
  };

  // Direct Add/Edit Department inside a selected Division
  const openQuickDeptModal = (div, dept = null) => {
    if (!dept && div.status === 'Inactive') {
      flash(`Cannot add new departments to inactive division "${div.name}". Activate the division first.`, 'error');
      return;
    }
    setDeptModalDiv(div);
    if (dept) {
      setDeptModalDraft({ ...EMPTY_DEPT_DRAFT, ...dept });
    } else {
      const nextIdx = (div.departments || []).length + 1;
      setDeptModalDraft({
        ...EMPTY_DEPT_DRAFT,
        code: `${div.code.replace('DIV-', '')}-D${nextIdx}`,
      });
    }
    setDeptModalError('');
  };

  const handleSaveQuickDept = (e) => {
    e.preventDefault();
    const targetDiv = divisions.find(d => d.id === deptModalDiv.id) || deptModalDiv;
    const error = validateDepartmentCandidate({
      candidate: deptModalDraft,
      targetDivisionId: targetDiv.id,
      targetDivisionStatus: targetDiv.status,
      currentDivisionDepts: targetDiv.departments || [],
      allDivisions: divisions,
    });
    if (error) {
      setDeptModalError(error);
      return;
    }

    const cleanDept = buildCleanDept(deptModalDraft);
    const updated = divisions.map(div => {
      if (div.id !== targetDiv.id) return div;
      const existing = div.departments || [];
      const nextDepts = deptModalDraft.id
        ? existing.map(d => (d.id === deptModalDraft.id ? cleanDept : d))
        : [...existing, cleanDept];
      return { ...div, departments: nextDepts };
    });

    saveToStorage(updated);
    flash(
      deptModalDraft.id
        ? `Department "${cleanDept.name}" updated under ${targetDiv.name}.`
        : `Department "${cleanDept.name}" added under ${targetDiv.name}.`
    );
    setDeptModalDiv(null);
  };

  const handleToggleDivisionStatus = (div) => {
    const nextStatus = div.status === 'Active' ? 'Inactive' : 'Active';
    const updated = divisions.map(d => (d.id === div.id ? { ...d, status: nextStatus } : d));
    saveToStorage(updated);
    flash(`Division "${div.name}" marked as ${nextStatus}.`);
  };

  const handleToggleDeptStatus = (divId, dept) => {
    const nextStatus = (dept.status || 'Active') === 'Active' ? 'Inactive' : 'Active';
    const updated = divisions.map(div => {
      if (div.id !== divId) return div;
      return {
        ...div,
        departments: (div.departments || []).map(d =>
          d.id === dept.id ? { ...d, status: nextStatus } : d
        ),
      };
    });
    saveToStorage(updated);
    flash(`Department "${dept.name}" marked as ${nextStatus}.`);
  };

  const handleDeleteDeptFromDivision = (divId, deptId, deptName) => {
    if (!window.confirm(`Delete department "${deptName}" from this division?`)) return;
    const updated = divisions.map(div =>
      div.id === divId
        ? { ...div, departments: (div.departments || []).filter(d => d.id !== deptId) }
        : div
    );
    saveToStorage(updated);
    flash(`Department "${deptName}" deleted.`);
  };

  const handleDeleteDivision = (div) => {
    const count = (div.departments || []).length;
    // Rule 5: Do not allow deletion of a division containing departments.
    if (count > 0) {
      flash(
        `Cannot delete "${div.name}" because it contains ${count} ${count === 1 ? 'department' : 'departments'}. Delete or remove all departments inside it first.`,
        'error'
      );
      return;
    }
    if (window.confirm(`Are you sure you want to delete empty division "${div.name}" (${div.code})?`)) {
      const updated = divisions.filter(d => d.id !== div.id);
      saveToStorage(updated);
      if (viewingItem?.id === div.id) setViewingItem(null);
      flash(`Division "${div.name}" deleted.`);
    }
  };

  const handleSubmitDivision = (e) => {
    e.preventDefault();
    const errs = {};
    const cleanCode = formData.code.trim().toUpperCase();
    const cleanName = formData.name.trim();

    if (!cleanCode) errs.code = 'Division code is required';
    if (!cleanName) errs.name = 'Division name is required';

    const dupCodeDiv = divisions.find(
      d => d.id !== editItem?.id && d.code.trim().toUpperCase() === cleanCode
    );
    if (cleanCode && dupCodeDiv) {
      errs.code = `Division code "${cleanCode}" already exists (${dupCodeDiv.name}).`;
    }

    const dupNameDiv = divisions.find(
      d => d.id !== editItem?.id && d.name.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (cleanName && dupNameDiv) {
      errs.name = `Division name "${cleanName}" already exists.`;
    }

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      setFormTab('overview');
      return;
    }

    // Re-validate nested department uniqueness across other divisions before saving
    const nestedDepts = formData.departments || [];
    for (const dept of nestedDepts) {
      const deptErr = validateDepartmentCandidate({
        candidate: dept,
        targetDivisionId: editItem?.id || null,
        targetDivisionStatus: 'Active', // Existing staged departments remain valid on edit
        currentDivisionDepts: nestedDepts,
        allDivisions: divisions,
      });
      if (deptErr) {
        setDeptDraftError(deptErr);
        setFormTab('departments');
        return;
      }
    }

    const compiled = {
      ...formData,
      code: cleanCode,
      name: cleanName,
      headName: (formData.headName || '').trim(),
      headEmpId: (formData.headEmpId || '').trim(),
      costCenter: (formData.costCenter || '').trim().toUpperCase(),
      description: (formData.description || '').trim(),
      departments: nestedDepts.map(buildCleanDept),
    };

    if (editItem) {
      const updated = divisions.map(d => (d.id === editItem.id ? { ...d, ...compiled } : d));
      saveToStorage(updated);
      flash(`Division "${compiled.name}" (${compiled.code}) updated.`);
    } else {
      const newDiv = { ...compiled, id: Date.now() };
      saveToStorage([newDiv, ...divisions]);
      flash(`Division "${compiled.name}" (${compiled.code}) created.`);
    }
    setShowForm(false);
  };

  const totalDepartments = divisions.reduce((sum, div) => sum + (div.departments || []).length, 0);
  const totalHeadcount = divisions.reduce((sum, div) => sum + getDivisionHeadcount(div), 0);
  const totalBudgetCr = divisions.reduce(
    (sum, d) => sum + (parseFloat(String(d.budget || '0').replace(/[^0-9.]/g, '')) || 0),
    0
  );

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Building2 size={22} className="text-navy" /> Division Master</h1>
          <p>Create enterprise divisions and manage nested departments inside each division</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAddDivision}>
            <Plus size={16} /> Add Division
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Building2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{divisions.filter(d => d.status === 'Active').length}</div>
            <div className="master-stat-card__label">Active Divisions</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Layers size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{totalDepartments}</div>
            <div className="master-stat-card__label">Departments Across Divisions</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{totalHeadcount}</div>
            <div className="master-stat-card__label">Total Division Staff</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">₹{totalBudgetCr.toFixed(1)} Cr</div>
            <div className="master-stat-card__label">Total Annual Budget Pool</div>
          </div>
        </div>
      </div>

      {/* Filters & View Mode Toggle */}
      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search division code, name, description, or department..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filteredDivisions.length} {filteredDivisions.length === 1 ? 'division' : 'divisions'}
          </span>
          <div className="kb-toggle">
            <button
              type="button"
              className={`kb-toggle-btn ${viewMode === 'kanban' ? 'kb-toggle-btn--active' : ''}`}
              onClick={() => setViewMode('kanban')}
            >
              Kanban
            </button>
            <button
              type="button"
              className={`kb-toggle-btn ${viewMode === 'table' ? 'kb-toggle-btn--active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* List / Kanban Views */}
      {viewMode === 'table' ? (
        <div className="master-table-card">
          <div className="master-table-responsive">
            <table className="master-table">
              <thead>
                <tr>
                  <th>Division code</th>
                  <th>Division name</th>
                  <th>Description</th>
                  <th>No. of departments</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDivisions.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="master-empty">
                        <Building2 size={36} />
                        <h4>No matching divisions found</h4>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredDivisions.map(d => {
                    const deptList = d.departments || [];
                    const isActive = (d.status || 'Active') === 'Active';
                    return (
                      <tr key={d.id}>
                        <td>
                          <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                            {d.code}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => setViewingItem(d)}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                            title="Open Division & Manage Departments"
                          >
                            <strong style={{ color: '#162b57', textDecoration: 'underline', textUnderlineOffset: 2 }}>
                              {d.name}
                            </strong>
                          </button>
                          <div style={{ fontSize: '11px', color: 'var(--gray-500)', marginTop: 2 }}>
                            Head: {d.headName || 'Unassigned'} {d.location ? `· ${d.location}` : ''}
                          </div>
                        </td>
                        <td style={{ maxWidth: 320, fontSize: '12.5px', color: 'var(--gray-600)' }}>
                          {d.description || '—'}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => setViewingItem(d)}
                            className="badge badge--purple"
                            style={{ border: 'none', cursor: 'pointer' }}
                            title="View departments inside this division"
                          >
                            {deptList.length} {deptList.length === 1 ? 'Department' : 'Departments'}
                          </button>
                        </td>
                        <td>
                          <span className={`badge ${isActive ? 'badge--active' : 'badge--inactive'}`}>
                            {d.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              className="icon-btn"
                              title="View Division & Manage Departments"
                              onClick={() => setViewingItem(d)}
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              title="Edit Division"
                              onClick={() => handleOpenEditDivision(d)}
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              title={isActive ? 'Deactivate Division' : 'Activate Division'}
                              style={{ color: isActive ? '#d97706' : '#059669' }}
                              onClick={() => handleToggleDivisionStatus(d)}
                            >
                              {isActive ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--danger"
                              title={
                                deptList.length > 0
                                  ? 'Cannot delete: division contains departments'
                                  : 'Delete Division'
                              }
                              style={deptList.length > 0 ? { opacity: 0.45 } : undefined}
                              onClick={() => handleDeleteDivision(d)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="kb-board">
          {[
            { key: 'Active', dot: '#10b981' },
            { key: 'Inactive', dot: '#64748b' },
          ].map(col => {
            const colItems = filteredDivisions.filter(d => (d.status || 'Active') === col.key);
            return (
              <div key={col.key} className="kb-col">
                <div className="kb-col-head">
                  <span className="kb-col-title">
                    <span className="kb-col-dot" style={{ background: col.dot }} />
                    {col.key} Divisions
                  </span>
                  <span className="kb-col-count">{colItems.length}</span>
                </div>
                <div className={col.key === 'Active' ? 'kb-col-body kb-col-body--grid' : 'kb-col-body'}>
                  {colItems.length === 0 ? (
                    <div className="kb-empty">No {col.key.toLowerCase()} divisions</div>
                  ) : (
                    colItems.map(d => {
                      const deptList = d.departments || [];
                      const isActive = (d.status || 'Active') === 'Active';
                      return (
                        <div key={d.id} className="kb-card">
                          <div className="kb-card-top">
                            <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>{d.code}</span>
                            <span className="badge badge--purple">
                              {deptList.length} {deptList.length === 1 ? 'Dept' : 'Depts'}
                            </span>
                          </div>
                          <div
                            className="kb-card-title"
                            style={{ cursor: 'pointer', color: '#162b57' }}
                            onClick={() => setViewingItem(d)}
                            title="Open Division & Manage Departments"
                          >
                            {d.name}
                          </div>
                          <div
                            className="kb-card-sub"
                            style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {d.description || 'No description provided'}
                          </div>
                          <div className="kb-card-meta">
                            <span>Head: {d.headName || 'Unassigned'}</span>
                            <span>· {getDivisionHeadcount(d)} staff</span>
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 4 }}>
                            {deptList.length === 0 ? (
                              <span style={{ fontSize: 11, color: '#94a3b8' }}>No departments added yet</span>
                            ) : (
                              deptList.map(dept => (
                                <span
                                  key={dept.id}
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    padding: '2px 7px',
                                    borderRadius: 6,
                                    background: (dept.status || 'Active') === 'Active' ? '#f1f5f9' : '#fef2f2',
                                    color: (dept.status || 'Active') === 'Active' ? '#334155' : '#991b1b',
                                    border: `1px solid ${(dept.status || 'Active') === 'Active' ? '#e2e8f0' : '#fecaca'}`,
                                  }}
                                >
                                  {dept.code} · {dept.name}
                                </span>
                              ))
                            )}
                          </div>
                          <div className="kb-card-foot">
                            <span className={`badge ${isActive ? 'badge--active' : 'badge--inactive'}`}>
                              {d.status}
                            </span>
                            <div className="action-btn-group">
                              <button
                                type="button"
                                className="icon-btn"
                                title={
                                  isActive
                                    ? 'Add Department Inside Division'
                                    : 'Cannot add department: Division is Inactive'
                                }
                                style={!isActive ? { opacity: 0.45 } : undefined}
                                onClick={() => openQuickDeptModal(d)}
                              >
                                <Plus size={14} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                title="View Division & Manage Departments"
                                onClick={() => setViewingItem(d)}
                              >
                                <Eye size={14} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                title="Edit Division"
                                onClick={() => handleOpenEditDivision(d)}
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                title={isActive ? 'Deactivate Division' : 'Activate Division'}
                                style={{ color: isActive ? '#d97706' : '#059669' }}
                                onClick={() => handleToggleDivisionStatus(d)}
                              >
                                {isActive ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
                              </button>
                              <button
                                type="button"
                                className="icon-btn icon-btn--danger"
                                title={
                                  deptList.length > 0
                                    ? 'Cannot delete: division contains departments'
                                    : 'Delete Division'
                                }
                                style={deptList.length > 0 ? { opacity: 0.45 } : undefined}
                                onClick={() => handleDeleteDivision(d)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────
          VIEW DIVISION MODAL + DEPARTMENT MANAGEMENT INSIDE DIVISION
         ───────────────────────────────────────── */}
      {viewingItem && (
        <div className="emp-modal-overlay" onClick={() => setViewingItem(null)}>
          <div className="emp-view-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-view-header">
              <div className="emp-view-header__left">
                <div className="emp-view-avatar">
                  <Building2 size={24} />
                </div>
                <div>
                  <div className="emp-view-name-row">
                    <h2 className="emp-view-name">{viewingItem.name}</h2>
                    <span className={`badge ${viewingItem.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                      {viewingItem.status}
                    </span>
                  </div>
                  <p className="emp-view-desig">
                    {viewingItem.location || 'Headquarters'} •{' '}
                    <span className="emp-view-dept">
                      {(viewingItem.departments || []).length}{' '}
                      {(viewingItem.departments || []).length === 1 ? 'Department' : 'Departments'}
                    </span>
                  </p>
                  <p className="emp-view-id">
                    Division Code: <strong>{viewingItem.code}</strong> · Cost Center: <strong>{viewingItem.costCenter || '—'}</strong>
                  </p>
                </div>
              </div>
              <div className="emp-view-header__actions">
                <button
                  type="button"
                  className="emp-btn emp-btn--secondary"
                  onClick={() => handleToggleDivisionStatus(viewingItem)}
                >
                  {viewingItem.status === 'Active' ? (
                    <><XCircle size={14} /> Deactivate</>
                  ) : (
                    <><CheckCircle2 size={14} /> Activate</>
                  )}
                </button>
                <button
                  type="button"
                  className="emp-btn emp-btn--primary"
                  onClick={() => handleOpenEditDivision(viewingItem)}
                >
                  <Edit2 size={14} /> Edit Division
                </button>
                <button type="button" className="emp-modal-close" onClick={() => setViewingItem(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="emp-view-body">
              {/* Division Details */}
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Briefcase size={15} /> Division Details
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Division Code</span>
                    <span className="val">{viewingItem.code}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Division Name</span>
                    <span className="val">{viewingItem.name}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Status</span>
                    <span className="val">{viewingItem.status}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Division Head</span>
                    <span className="val">
                      {viewingItem.headName || 'Unassigned'} {viewingItem.headEmpId ? `(${viewingItem.headEmpId})` : ''}
                    </span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Number of Departments</span>
                    <span className="val">{(viewingItem.departments || []).length}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Annual Budget / Staff</span>
                    <span className="val">{viewingItem.budget || '—'} · {getDivisionHeadcount(viewingItem)} members</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 3' }}>
                    <span className="label">Description</span>
                    <span className="val">{viewingItem.description || '—'}</span>
                  </div>
                </div>
              </div>

              {/* Department Management Inside Selected Division */}
              <div className="emp-view-section">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 12, flexWrap: 'wrap' }}>
                  <h4 className="emp-view-section-title" style={{ marginBottom: 0 }}>
                    <Layers size={15} /> Department Management — {viewingItem.name} ({(viewingItem.departments || []).length})
                  </h4>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{
                      padding: '6px 12px',
                      fontSize: 12,
                      opacity: viewingItem.status === 'Inactive' ? 0.55 : 1,
                    }}
                    onClick={() => openQuickDeptModal(viewingItem)}
                  >
                    <Plus size={13} /> Add Department
                  </button>
                </div>

                {viewingItem.status === 'Inactive' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '9px 12px',
                      marginBottom: 12,
                      borderRadius: 8,
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      color: '#92400e',
                      fontSize: 12.5,
                      fontWeight: 500,
                    }}
                  >
                    <AlertTriangle size={15} />
                    <span>
                      This division is currently <strong>Inactive</strong>. Activate the division above before adding new departments.
                    </span>
                  </div>
                )}

                {(viewingItem.departments || []).length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', color: '#64748b', border: '1px dashed #cbd5e1', borderRadius: 10 }}>
                    {viewingItem.status === 'Inactive'
                      ? 'No departments belong to this inactive division.'
                      : 'No departments added under this division yet. Click “Add Department” above.'}
                  </div>
                ) : (
                  <div className="master-table-card">
                    <table className="master-table">
                      <thead>
                        <tr>
                          <th>Department code</th>
                          <th>Department name</th>
                          <th>Description</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(viewingItem.departments || []).map(dept => {
                          const deptActive = (dept.status || 'Active') === 'Active';
                          return (
                            <tr key={dept.id}>
                              <td>
                                <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                                  {dept.code}
                                </span>
                              </td>
                              <td>
                                <strong>{dept.name}</strong>
                                {dept.headName && (
                                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                                    HOD: {dept.headName}
                                  </div>
                                )}
                              </td>
                              <td style={{ maxWidth: 260, fontSize: 12.5, color: '#475569' }}>
                                {dept.description || '—'}
                              </td>
                              <td>
                                <span className={`badge ${deptActive ? 'badge--active' : 'badge--inactive'}`}>
                                  {dept.status || 'Active'}
                                </span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                                  <button
                                    type="button"
                                    className="icon-btn"
                                    title="View Department Details"
                                    onClick={() => setViewingDept({ division: viewingItem, divisionId: viewingItem.id, dept })}
                                  >
                                    <Eye size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn"
                                    title="Edit Department"
                                    onClick={() => openQuickDeptModal(viewingItem, dept)}
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn"
                                    title={deptActive ? 'Deactivate Department' : 'Activate Department'}
                                    style={{ color: deptActive ? '#d97706' : '#059669' }}
                                    onClick={() => handleToggleDeptStatus(viewingItem.id, dept)}
                                  >
                                    {deptActive ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn icon-btn--danger"
                                    title="Delete Department"
                                    onClick={() => handleDeleteDeptFromDivision(viewingItem.id, dept.id, dept.name)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="emp-view-footer">
              <button type="button" className="emp-btn emp-btn--ghost" onClick={() => setViewingItem(null)}>
                Close
              </button>
              <button type="button" className="emp-btn emp-btn--primary" onClick={() => handleOpenEditDivision(viewingItem, 'departments')}>
                <Layers size={14} /> Manage in Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          VIEW SINGLE DEPARTMENT DETAILS MODAL
         ───────────────────────────────────────── */}
      {viewingDept && (
        <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={() => setViewingDept(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <Layers size={18} />
                Department Details — {viewingDept.dept.code}
              </h3>
              <button type="button" className="modal-close-btn" onClick={() => setViewingDept(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  marginBottom: 14,
                  fontSize: 12.5,
                }}
              >
                <span>
                  Division: <strong>{viewingDept.division.name}</strong> ({viewingDept.division.code})
                </span>
                <span className={`badge ${(viewingDept.dept.status || 'Active') === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                  {viewingDept.dept.status || 'Active'}
                </span>
              </div>

              <div className="emp-view-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="emp-view-field">
                  <span className="label">Department Code</span>
                  <span className="val">{viewingDept.dept.code}</span>
                </div>
                <div className="emp-view-field">
                  <span className="label">Department Name</span>
                  <span className="val">{viewingDept.dept.name}</span>
                </div>
                <div className="emp-view-field">
                  <span className="label">Department HOD</span>
                  <span className="val">
                    {viewingDept.dept.headName || 'Unassigned'}{' '}
                    {viewingDept.dept.headEmpId ? `(${viewingDept.dept.headEmpId})` : ''}
                  </span>
                </div>
                <div className="emp-view-field">
                  <span className="label">Staff Headcount</span>
                  <span className="val">{viewingDept.dept.headcount || 0} members</span>
                </div>
                <div className="emp-view-field" style={{ gridColumn: 'span 2' }}>
                  <span className="label">Description</span>
                  <span className="val">{viewingDept.dept.description || '—'}</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setViewingDept(null)}>
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const targetDiv = viewingDept.division;
                  const targetDept = viewingDept.dept;
                  setViewingDept(null);
                  openQuickDeptModal(targetDiv, targetDept);
                }}
              >
                <Edit2 size={14} /> Edit Department
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          ADD / EDIT DEPARTMENT MODAL (Inside Selected Division — No Division Dropdown)
         ───────────────────────────────────────── */}
      {deptModalDiv && (
        <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={() => setDeptModalDiv(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <Layers size={18} />
                {deptModalDraft.id
                  ? `Edit Department — ${deptModalDiv.name}`
                  : `Add Department to ${deptModalDiv.name}`}
              </h3>
              <button type="button" className="modal-close-btn" onClick={() => setDeptModalDiv(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveQuickDept}>
              <div className="modal-body">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#162b57',
                    fontSize: 12.5,
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  <span>Division: {deptModalDiv.name} ({deptModalDiv.code})</span>
                  <span className={`badge ${deptModalDiv.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                    {deptModalDiv.status}
                  </span>
                </div>

                {deptModalError && (
                  <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', color: '#dc2626', fontSize: 12.5, fontWeight: 600, marginBottom: 12 }}>
                    {deptModalError}
                  </div>
                )}

                <div className="form-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                  <div>
                    <label className="form-label">Department Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. ENG"
                      style={{ textTransform: 'uppercase' }}
                      value={deptModalDraft.code}
                      onChange={e => {
                        setDeptModalDraft({ ...deptModalDraft, code: e.target.value.toUpperCase() });
                        if (deptModalError) setDeptModalError('');
                      }}
                    />
                  </div>
                  <div>
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={deptModalDraft.status}
                      onChange={e => setDeptModalDraft({ ...deptModalDraft, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="form-group--full">
                    <label className="form-label">Department Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. Cloud & DevOps Engineering"
                      value={deptModalDraft.name}
                      onChange={e => {
                        setDeptModalDraft({ ...deptModalDraft, name: e.target.value });
                        if (deptModalError) setDeptModalError('');
                      }}
                    />
                  </div>
                  <div className="form-group--full">
                    <label className="form-label">Description</label>
                    <textarea
                      rows={3}
                      className="form-textarea"
                      placeholder="Department responsibilities, functional scope, and deliverables..."
                      value={deptModalDraft.description}
                      onChange={e => setDeptModalDraft({ ...deptModalDraft, description: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Pick HOD (Employee Master)</label>
                    <select
                      className="form-select"
                      value={employees.some(e => e.id === deptModalDraft.headEmpId) ? deptModalDraft.headEmpId : ''}
                      onChange={e => handleSelectDeptHead(e.target.value, true)}
                    >
                      <option value="">-- Select Employee --</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.fullName} ({emp.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Staff Headcount</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={deptModalDraft.headcount}
                      onChange={e => setDeptModalDraft({ ...deptModalDraft, headcount: Number(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Department HOD Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Aarav Sharma"
                      value={deptModalDraft.headName}
                      onChange={e => setDeptModalDraft({ ...deptModalDraft, headName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">HOD Employee ID</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. EMP00101"
                      value={deptModalDraft.headEmpId}
                      onChange={e => setDeptModalDraft({ ...deptModalDraft, headEmpId: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setDeptModalDiv(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={14} /> {deptModalDraft.id ? 'Update Department' : 'Add Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          ADD / EDIT DIVISION DRAWER (With Nested Departments Builder)
         ───────────────────────────────────────── */}
      {showForm && (
        <div className="emp-form-overlay">
          <div className="emp-form-drawer">
            <div className="emp-form-drawer__header">
              <div>
                <h2 className="emp-form-drawer__title">
                  {editItem ? `Edit Division (${formData.code})` : 'Add New Division'}
                </h2>
                <p className="emp-form-drawer__sub">
                  {editItem
                    ? 'Update division details and manage departments inside this division.'
                    : 'Create an enterprise division and add departments inside it.'}
                </p>
              </div>
              <button type="button" className="emp-form-close" onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitDivision} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="emp-form-banner">
                <div className="emp-form-photo">
                  <div className="emp-form-photo__circle" style={{ borderStyle: 'solid', color: '#162b57', background: '#eff6ff' }}>
                    <Building2 size={26} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Division</span>
                </div>
                <div className="emp-form-banner__ids">
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Division Code <span className="req">*</span></label>
                    <input
                      type="text"
                      className={`emp-input ${formErrors.code ? 'input-error' : ''}`}
                      placeholder="e.g. DIV-TECH"
                      style={{ textTransform: 'uppercase' }}
                      value={formData.code}
                      onChange={e => updateField('code', e.target.value.toUpperCase())}
                    />
                    {formErrors.code && <span className="emp-field-error">{formErrors.code}</span>}
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Cost Center</label>
                    <input
                      type="text"
                      className="emp-input"
                      placeholder="e.g. CC-TECH-01"
                      value={formData.costCenter}
                      onChange={e => updateField('costCenter', e.target.value)}
                    />
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Status</label>
                    <select
                      className="emp-input"
                      value={formData.status}
                      onChange={e => updateField('status', e.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="emp-form-tabs">
                {DIVISION_TABS.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    className={`emp-form-tab ${formTab === t.id ? 'emp-form-tab--active' : ''}`}
                    onClick={() => setFormTab(t.id)}
                  >
                    <t.icon size={14} />
                    {t.label}
                    {t.id === 'departments' ? ` (${(formData.departments || []).length})` : ''}
                  </button>
                ))}
              </div>

              <div className="emp-form-body">
                {formTab === 'overview' && (
                  <div>
                    <FormSection title="Division Identification">
                      <Field label="Division Name" required span={2} error={formErrors.name}>
                        <input
                          className={`emp-input ${formErrors.name ? 'input-error' : ''}`}
                          placeholder="e.g. Technology & Product"
                          value={formData.name}
                          onChange={e => updateField('name', e.target.value)}
                        />
                      </Field>
                      <Field label="Primary Location">
                        <select
                          className="emp-input"
                          value={formData.location}
                          onChange={e => updateField('location', e.target.value)}
                        >
                          <option>Headquarters (Bangalore)</option>
                          <option>Whitefield Plant (Bangalore)</option>
                          <option>Branch Mumbai</option>
                          <option>Branch Delhi</option>
                          <option>Remote</option>
                        </select>
                      </Field>
                      <Field label="Pick Division Head (Employee Master)">
                        <select
                          className="emp-input"
                          value={employees.some(e => e.id === formData.headEmpId) ? formData.headEmpId : ''}
                          onChange={e => handleSelectDivisionHead(e.target.value)}
                        >
                          <option value="">-- Select Employee (Optional) --</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>
                              {emp.fullName} ({emp.id})
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Division Head Name">
                        <input
                          className="emp-input"
                          placeholder="e.g. Vikram Malhotra"
                          value={formData.headName}
                          onChange={e => updateField('headName', e.target.value)}
                        />
                      </Field>
                      <Field label="Annual Budget Allocation">
                        <input
                          className="emp-input"
                          placeholder="e.g. ₹6.2 Cr"
                          value={formData.budget}
                          onChange={e => updateField('budget', e.target.value)}
                        />
                      </Field>
                      <Field label="Division Scope / Description" span={3}>
                        <textarea
                          rows={3}
                          className="emp-input"
                          style={{ resize: 'vertical', minHeight: 74 }}
                          placeholder="Overview of division mandate and nested departments..."
                          value={formData.description}
                          onChange={e => updateField('description', e.target.value)}
                        />
                      </Field>
                    </FormSection>
                  </div>
                )}

                {formTab === 'departments' && (
                  <div>
                    {formData.status === 'Inactive' && !deptDraft.id && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '9px 12px',
                          marginBottom: 14,
                          borderRadius: 8,
                          background: '#fffbeb',
                          border: '1px solid #fde68a',
                          color: '#92400e',
                          fontSize: 12.5,
                          fontWeight: 500,
                        }}
                      >
                        <AlertTriangle size={15} />
                        <span>Division status is Inactive. Set division status to Active above before adding new departments.</span>
                      </div>
                    )}

                    <FormSection title={deptDraft.id ? 'Edit Department Inside Division' : 'Add Department Inside Division'}>
                      <Field label="Department Code" required>
                        <input
                          className="emp-input"
                          style={{ textTransform: 'uppercase' }}
                          placeholder="e.g. ENG"
                          value={deptDraft.code}
                          onChange={e => {
                            setDeptDraft(prev => ({ ...prev, code: e.target.value.toUpperCase() }));
                            setDeptDraftError('');
                          }}
                        />
                      </Field>
                      <Field label="Department Name" required>
                        <input
                          className="emp-input"
                          placeholder="e.g. Engineering & Technology"
                          value={deptDraft.name}
                          onChange={e => {
                            setDeptDraft(prev => ({ ...prev, name: e.target.value }));
                            setDeptDraftError('');
                          }}
                        />
                      </Field>
                      <Field label="Status">
                        <select
                          className="emp-input"
                          value={deptDraft.status}
                          onChange={e => setDeptDraft(prev => ({ ...prev, status: e.target.value }))}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </Field>
                      <Field label="Description" span={3}>
                        <textarea
                          rows={2}
                          className="emp-input"
                          style={{ resize: 'vertical', minHeight: 58 }}
                          placeholder="Department responsibilities and functional scope..."
                          value={deptDraft.description}
                          onChange={e => setDeptDraft(prev => ({ ...prev, description: e.target.value }))}
                        />
                      </Field>
                      <Field label="Pick Department HOD">
                        <select
                          className="emp-input"
                          value={employees.some(e => e.id === deptDraft.headEmpId) ? deptDraft.headEmpId : ''}
                          onChange={e => handleSelectDeptHead(e.target.value, false)}
                        >
                          <option value="">-- Select Employee --</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>
                              {emp.fullName} ({emp.id})
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Department HOD Name">
                        <input
                          className="emp-input"
                          placeholder="e.g. Aarav Sharma"
                          value={deptDraft.headName}
                          onChange={e => setDeptDraft(prev => ({ ...prev, headName: e.target.value }))}
                        />
                      </Field>
                      <Field label="Staff Headcount">
                        <input
                          type="number"
                          min="0"
                          className="emp-input"
                          value={deptDraft.headcount}
                          onChange={e => setDeptDraft(prev => ({ ...prev, headcount: Number(e.target.value) || 0 }))}
                        />
                      </Field>
                      <div className="emp-form-field--span-3" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                          type="button"
                          className="emp-btn emp-btn--secondary"
                          onClick={handleSaveDeptInsideDrawer}
                        >
                          <Plus size={14} /> {deptDraft.id ? 'Update Department' : 'Add Department to Division'}
                        </button>
                        {deptDraft.id && (
                          <button
                            type="button"
                            className="emp-btn emp-btn--ghost"
                            onClick={() => { setDeptDraft(EMPTY_DEPT_DRAFT); setDeptDraftError(''); }}
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>
                      {deptDraftError && (
                        <div className="emp-form-field--span-3" style={{ color: '#dc2626', fontSize: 12, fontWeight: 600 }}>
                          {deptDraftError}
                        </div>
                      )}
                    </FormSection>

                    <div className="form-section">
                      <h4 className="form-section__title">
                        Departments Added ({(formData.departments || []).length})
                      </h4>
                      {(formData.departments || []).length === 0 ? (
                        <div style={{ fontSize: 12.5, color: '#64748b', padding: 14, border: '1px dashed #cbd5e1', borderRadius: 8 }}>
                          No departments added inside this division yet. Use the form above to add departments.
                        </div>
                      ) : (
                        <div className="master-table-card">
                          <table className="master-table">
                            <thead>
                              <tr>
                                <th>Department code</th>
                                <th>Department name</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(formData.departments || []).map(dept => (
                                <tr key={dept.id}>
                                  <td>
                                    <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>{dept.code}</span>
                                  </td>
                                  <td><strong>{dept.name}</strong></td>
                                  <td style={{ fontSize: 12, color: '#475569' }}>{dept.description || '—'}</td>
                                  <td>
                                    <span className={`badge ${(dept.status || 'Active') === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                                      {dept.status || 'Active'}
                                    </span>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                                      <button
                                        type="button"
                                        className="icon-btn"
                                        title="Edit Department"
                                        onClick={() => handleEditDeptInsideDrawer(dept)}
                                      >
                                        <Edit2 size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        className="icon-btn icon-btn--danger"
                                        title="Remove Department"
                                        onClick={() => handleRemoveDeptInsideDrawer(dept.id)}
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="emp-form-footer">
                <button type="button" className="emp-btn emp-btn--ghost emp-btn--lg" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <div style={{ flex: 1 }} />
                <button type="submit" className="emp-btn emp-btn--primary emp-btn--lg">
                  <Save size={15} />
                  {editItem ? 'Update Division' : 'Save Division'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div
          className="master-toast"
          style={toast.type === 'error' ? { background: '#991b1b', border: '1px solid #fecaca' } : undefined}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}

function FormSection({ title, children }) {
  return (
    <div className="form-section">
      <h4 className="form-section__title">{title}</h4>
      <div className="form-grid">{children}</div>
    </div>
  );
}

function Field({ label, required, children, span, error }) {
  return (
    <div className={`emp-form-field ${span ? `emp-form-field--span-${span}` : ''}`}>
      <label className="emp-label">
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      {error && <span className="emp-field-error">{error}</span>}
    </div>
  );
}
