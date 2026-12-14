import { useState, useMemo, useEffect } from 'react';
import {
  Users, Search, Plus, Edit2, Trash2, Building2,
  Layers, Briefcase, X, FolderKanban, Eye, Save, UserCheck
} from 'lucide-react';
import { getStoredEmployees } from '../../utils/employeeStore';
import './MastersCommon.css';
import './EmployeeMaster.css';

const TEAM_TABS = [
  { id: 'details', label: 'Squad Details',      icon: Layers },
  { id: 'roster',  label: 'Lead & Team Roster', icon: Users },
];

const INITIAL_TEAMS = [
  {
    id: 1,
    code: 'TM-FE',
    name: 'Frontend & UI Squad',
    dept: 'Engineering & Technology',
    leadName: 'Priya Sundaram',
    leadEmpId: 'EMP-2041',
    members: [
      { empId: 'EMP-2041', name: 'Priya Sundaram', role: 'Squad Lead' },
      { empId: 'EMP00101', name: 'Aarav Sharma', role: 'Architect Reviewer' },
    ],
    membersCount: 14,
    activeProjects: 3,
    shiftPattern: 'General Day Shift (9:00 AM – 6:00 PM)',
    description: 'Core React interfaces, HRMS modules, industrial HMI panels, and shared design system.',
    status: 'Active',
  },
  {
    id: 2,
    code: 'TM-BE',
    name: 'Backend & Cloud Platform',
    dept: 'Engineering & Technology',
    leadName: 'Aarav Sharma',
    leadEmpId: 'EMP00101',
    members: [
      { empId: 'EMP00101', name: 'Aarav Sharma', role: 'Lead Architect' },
    ],
    membersCount: 18,
    activeProjects: 4,
    shiftPattern: 'General Day Shift (9:00 AM – 6:00 PM)',
    description: 'Microservices APIs, MQTT telemetry ingestion pipelines, OPC-UA drivers, and cloud infrastructure.',
    status: 'Active',
  },
  {
    id: 3,
    code: 'TM-DESIGN',
    name: 'Design System & UX',
    dept: 'Design & User Experience',
    leadName: 'Priya Sundaram',
    leadEmpId: 'EMP-2041',
    members: [
      { empId: 'EMP-2041', name: 'Priya Sundaram', role: 'Senior Product Designer' },
    ],
    membersCount: 10,
    activeProjects: 2,
    shiftPattern: 'General Day Shift (9:30 AM – 6:30 PM)',
    description: 'Component typography, Figma wireframes, WCAG compliance audits, and high-contrast operator UX.',
    status: 'Active',
  },
  {
    id: 4,
    code: 'TM-AUTO',
    name: 'Robotics & Automation',
    dept: 'Production & Manufacturing',
    leadName: 'Arun Kumar',
    leadEmpId: 'EMP-1082',
    members: [
      { empId: 'EMP-1082', name: 'Arun Kumar', role: 'Robotics & Automation Lead' },
      { empId: 'EMP-2098', name: 'Vignesh M.', role: 'Hardware Tech' },
    ],
    membersCount: 26,
    activeProjects: 3,
    shiftPattern: 'Plant Rotational (Shift A / B)',
    description: 'PLC controllers, optical defect inspection rigs, and automated assembly cell integration.',
    status: 'Active',
  },
  {
    id: 5,
    code: 'TM-QA-AUTO',
    name: 'Automated QA & Security',
    dept: 'Quality Assurance & Testing',
    leadName: 'Meena Ramesh',
    leadEmpId: 'EMP-3012',
    members: [
      { empId: 'EMP-3012', name: 'Meena Ramesh', role: 'QA Validation Specialist' },
    ],
    membersCount: 12,
    activeProjects: 2,
    shiftPattern: 'General Day Shift (9:00 AM – 6:00 PM)',
    description: 'Regression test automation, FAT dry-run validations, and ISO compliance verification.',
    status: 'Active',
  },
  {
    id: 6,
    code: 'TM-TALENT',
    name: 'Talent Acquisition & Ops',
    dept: 'Human Resources & Talent',
    leadName: 'Priya Patel',
    leadEmpId: 'EMP00102',
    members: [
      { empId: 'EMP00102', name: 'Priya Patel', role: 'HR Operations Lead' },
    ],
    membersCount: 6,
    activeProjects: 1,
    shiftPattern: 'General Day Shift (9:00 AM – 6:00 PM)',
    description: 'Workforce onboarding, policy compliance, leave administration, and employee relations.',
    status: 'Active',
  },
];

const DEFAULT_FORM_DATA = {
  code: '',
  name: '',
  dept: 'Engineering & Technology',
  leadName: '',
  leadEmpId: '',
  members: [],
  membersCount: 6,
  activeProjects: 1,
  shiftPattern: 'General Day Shift (9:00 AM – 6:00 PM)',
  description: '',
  status: 'Active',
};

export default function TeamMaster() {
  const [teams, setTeams] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_teams_master');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_TEAMS;
  });

  const [departments, setDepartments] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_departments_master');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(d => d.name);
      }
    } catch {
      // ignore
    }
    return [
      'Engineering & Technology',
      'Design & User Experience',
      'Production & Manufacturing',
      'Quality Assurance & Testing',
      'Human Resources & Talent',
      'Finance & Accounts',
    ];
  });

  useEffect(() => {
    const syncDepts = () => {
      try {
        const saved = localStorage.getItem('nexa_departments_master');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) setDepartments(parsed.map(d => d.name));
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('nexa_departments_updated', syncDepts);
    return () => window.removeEventListener('nexa_departments_updated', syncDepts);
  }, []);

  const employees = useMemo(() => getStoredEmployees(), []);

  const [searchQ, setSearchQ] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'

  const [showForm, setShowForm] = useState(false);
  const [formTab, setFormTab] = useState('details');
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [formErrors, setFormErrors] = useState({});
  const [memberToAdd, setMemberToAdd] = useState('');

  const [viewingItem, setViewingItem] = useState(null);
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const saveToStorage = (updated) => {
    setTeams(updated);
    localStorage.setItem('nexa_teams_master', JSON.stringify(updated));
    window.dispatchEvent(new Event('nexa_teams_updated'));
  };

  const filteredTeams = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return teams.filter(t => {
      const matchesSearch =
        !q ||
        (t.name || '').toLowerCase().includes(q) ||
        (t.code || '').toLowerCase().includes(q) ||
        (t.leadName || '').toLowerCase().includes(q) ||
        (t.dept || '').toLowerCase().includes(q);
      const matchesDept = deptFilter === 'All' || t.dept === deptFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [teams, searchQ, deptFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      ...DEFAULT_FORM_DATA,
      code: `TM-${String(teams.length + 1).padStart(2, '0')}`,
      dept: departments[0] || 'Engineering & Technology',
      members: [],
    });
    setFormErrors({});
    setMemberToAdd('');
    setFormTab('details');
    setShowForm(true);
  };

  const handleOpenEdit = (team) => {
    setEditItem(team);
    setFormData({
      ...DEFAULT_FORM_DATA,
      ...team,
      members: Array.isArray(team.members) ? team.members : [],
    });
    setFormErrors({});
    setMemberToAdd('');
    setFormTab('details');
    setShowForm(true);
    if (viewingItem) setViewingItem(null);
  };

  const updateField = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors(prev => ({ ...prev, [key]: '' }));
    }
  };

  const handleSelectLead = (empId) => {
    const emp = employees.find(e => e.id === empId);
    if (emp) {
      setFormData(prev => ({
        ...prev,
        leadEmpId: emp.id,
        leadName: emp.fullName || `${emp.firstName} ${emp.lastName}`,
      }));
    } else {
      setFormData(prev => ({ ...prev, leadEmpId: empId }));
    }
  };

  const handleAddMember = () => {
    if (!memberToAdd) return;
    const emp = employees.find(e => e.id === memberToAdd);
    if (!emp) return;
    const already = (formData.members || []).some(m => m.empId === emp.id);
    if (already) {
      setMemberToAdd('');
      return;
    }
    const nextMembers = [
      ...(formData.members || []),
      {
        empId: emp.id,
        name: emp.fullName || `${emp.firstName} ${emp.lastName}`,
        role: emp.designation || 'Team Member',
      },
    ];
    setFormData(prev => ({
      ...prev,
      members: nextMembers,
      membersCount: Math.max(prev.membersCount || 0, nextMembers.length),
    }));
    setMemberToAdd('');
  };

  const handleRemoveMember = (empId) => {
    setFormData(prev => ({
      ...prev,
      members: (prev.members || []).filter(m => m.empId !== empId),
    }));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this team squad?')) {
      const updated = teams.filter(t => t.id !== id);
      saveToStorage(updated);
      flash('Team deleted.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.code.trim()) errs.code = 'Squad code is required';
    if (!formData.name.trim()) errs.name = 'Team squad name is required';
    if (!formData.dept) errs.dept = 'Parent department is required';

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      setFormTab('details');
      return;
    }

    const compiled = {
      ...formData,
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      leadName: (formData.leadName || '').trim(),
      leadEmpId: (formData.leadEmpId || '').trim(),
      description: (formData.description || '').trim(),
    };

    if (editItem) {
      const updated = teams.map(t => (t.id === editItem.id ? { ...t, ...compiled } : t));
      saveToStorage(updated);
      flash(`Team "${compiled.name}" (${compiled.code}) updated.`);
    } else {
      const newTeam = { ...compiled, id: Date.now() };
      saveToStorage([newTeam, ...teams]);
      flash(`Team "${compiled.name}" (${compiled.code}) created.`);
    }
    setShowForm(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Users size={22} className="text-navy" /> Teams Master</h1>
          <p>Granular functional squads, parent department mapping, and operational team leads</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Create Team Squad
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{teams.filter(t => t.status === 'Active').length}</div>
            <div className="master-stat-card__label">Active Squads &amp; Teams</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Briefcase size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{teams.filter(t => t.leadName).length}</div>
            <div className="master-stat-card__label">Assigned Squad Leads</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Layers size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {Math.round(teams.reduce((a, b) => a + (Number(b.membersCount) || 0), 0) / (teams.length || 1))}
            </div>
            <div className="master-stat-card__label">Avg Members per Squad</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <FolderKanban size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {teams.reduce((a, b) => a + (Number(b.activeProjects) || 0), 0)}
            </div>
            <div className="master-stat-card__label">Active Project Deployments</div>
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
              placeholder="Search by squad name, code, lead, or department..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Parent Departments</option>
            {departments.map(dep => (
              <option key={dep} value={dep}>{dep}</option>
            ))}
          </select>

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
            {filteredTeams.length} squads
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
                  <th>Squad code</th>
                  <th>Team / squad name</th>
                  <th>Parent department</th>
                  <th>Team lead</th>
                  <th>Headcount</th>
                  <th>Live projects</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeams.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <div className="master-empty">
                        <Users size={36} />
                        <h4>No matching squads found</h4>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTeams.map(t => (
                    <tr key={t.id}>
                      <td>
                        <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                          {t.code}
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--gray-900)' }}>{t.name}</strong>
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--gray-700)' }}>
                          <Building2 size={13} color="var(--gray-400)" /> {t.dept}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '50%',
                              background: 'var(--navy-100)',
                              color: 'var(--navy-700)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '10.5px',
                              fontWeight: 700,
                            }}
                          >
                            {(t.leadName || 'NA').split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 600 }}>{t.leadName || 'Unassigned'}</div>
                            <div style={{ fontSize: '10.5px', color: 'var(--gray-500)' }}>{t.leadEmpId || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge--gray">{t.membersCount} members</span>
                      </td>
                      <td>
                        <span className="badge badge--purple">{t.activeProjects} projects</span>
                      </td>
                      <td>
                        <span className={`badge ${t.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                          <button className="icon-btn" title="View Team" onClick={() => setViewingItem(t)}>
                            <Eye size={15} />
                          </button>
                          <button className="icon-btn" title="Edit Team" onClick={() => handleOpenEdit(t)}>
                            <Edit2 size={15} />
                          </button>
                          <button className="icon-btn icon-btn--danger" title="Delete Team" onClick={() => handleDelete(t.id)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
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
            const colItems = filteredTeams.filter(t => (t.status || 'Active') === col.key);
            return (
              <div key={col.key} className="kb-col">
                <div className="kb-col-head">
                  <span className="kb-col-title">
                    <span className="kb-col-dot" style={{ background: col.dot }} />
                    {col.key} Squads
                  </span>
                  <span className="kb-col-count">{colItems.length}</span>
                </div>
                <div className={col.key === 'Active' ? 'kb-col-body kb-col-body--grid' : 'kb-col-body'}>
                  {colItems.length === 0 ? (
                    <div className="kb-empty">No {col.key.toLowerCase()} squads</div>
                  ) : (
                    colItems.map(t => (
                      <div key={t.id} className="kb-card">
                        <div className="kb-card-top">
                          <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>{t.code}</span>
                          <span className="badge badge--purple">{t.activeProjects} projects</span>
                        </div>
                        <div className="kb-card-title">{t.name}</div>
                        <div className="kb-card-sub">{t.dept}</div>
                        <div className="kb-card-meta">
                          <span>Lead: {t.leadName || 'Unassigned'}</span>
                          <span>· {t.membersCount} members</span>
                        </div>
                        <div className="kb-card-foot">
                          <span style={{ fontSize: 11.5, color: '#64748b' }}>
                            {t.leadEmpId || 'No Lead ID'}
                          </span>
                          <div className="action-btn-group">
                            <button className="icon-btn" title="View Team" onClick={() => setViewingItem(t)}>
                              <Eye size={14} />
                            </button>
                            <button className="icon-btn" title="Edit Team" onClick={() => handleOpenEdit(t)}>
                              <Edit2 size={14} />
                            </button>
                            <button className="icon-btn icon-btn--danger" title="Delete Team" onClick={() => handleDelete(t.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────
          VIEW TEAM MODAL
         ───────────────────────────────────────── */}
      {viewingItem && (
        <div className="emp-modal-overlay" onClick={() => setViewingItem(null)}>
          <div className="emp-view-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-view-header">
              <div className="emp-view-header__left">
                <div className="emp-view-avatar">
                  <Users size={24} />
                </div>
                <div>
                  <div className="emp-view-name-row">
                    <h2 className="emp-view-name">{viewingItem.name}</h2>
                    <span className={`badge ${viewingItem.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                      {viewingItem.status}
                    </span>
                  </div>
                  <p className="emp-view-desig">
                    {viewingItem.dept} • <span className="emp-view-dept">{viewingItem.membersCount} Members</span>
                  </p>
                  <p className="emp-view-id">Squad Code: <strong>{viewingItem.code}</strong></p>
                </div>
              </div>
              <div className="emp-view-header__actions">
                <button className="emp-btn emp-btn--primary" onClick={() => handleOpenEdit(viewingItem)}>
                  <Edit2 size={14} /> Edit Team
                </button>
                <button className="emp-modal-close" onClick={() => setViewingItem(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="emp-view-body">
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Layers size={15} /> Squad Configuration
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Team Squad Name</span>
                    <span className="val">{viewingItem.name}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Parent Department</span>
                    <span className="val">{viewingItem.dept}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Live Projects</span>
                    <span className="val">{viewingItem.activeProjects} projects</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 3' }}>
                    <span className="label">Shift / Working Schedule</span>
                    <span className="val">{viewingItem.shiftPattern || 'General Day Shift'}</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 3' }}>
                    <span className="label">Squad Mandate &amp; Description</span>
                    <span className="val">{viewingItem.description || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <UserCheck size={15} /> Lead &amp; Core Roster
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Team Lead</span>
                    <span className="val">{viewingItem.leadName || 'Unassigned'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Lead Employee ID</span>
                    <span className="val">{viewingItem.leadEmpId || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Total Headcount</span>
                    <span className="val">{viewingItem.membersCount} members</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 3' }}>
                    <span className="label">Mapped Key Members</span>
                    <span className="val">
                      {Array.isArray(viewingItem.members) && viewingItem.members.length > 0
                        ? viewingItem.members.map(m => `${m.name} (${m.empId})`).join(' • ')
                        : 'No individual members mapped yet'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="emp-view-footer">
              <button className="emp-btn emp-btn--ghost" onClick={() => setViewingItem(null)}>
                Close
              </button>
              <button className="emp-btn emp-btn--primary" onClick={() => handleOpenEdit(viewingItem)}>
                <Edit2 size={14} /> Edit This Team
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          CREATE / EDIT TEAM DRAWER
         ───────────────────────────────────────── */}
      {showForm && (
        <div className="emp-form-overlay">
          <div className="emp-form-drawer">
            <div className="emp-form-drawer__header">
              <div>
                <h2 className="emp-form-drawer__title">
                  {editItem ? `Edit Team (${formData.code})` : 'Create New Team Squad'}
                </h2>
                <p className="emp-form-drawer__sub">
                  {editItem
                    ? 'Update squad hierarchy, lead assignment, and mapped roster.'
                    : 'Configure a functional squad under a parent department.'}
                </p>
              </div>
              <button type="button" className="emp-form-close" onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="emp-form-banner">
                <div className="emp-form-photo">
                  <div className="emp-form-photo__circle" style={{ borderStyle: 'solid', color: '#162b57', background: '#eff6ff' }}>
                    <Users size={26} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Team Pod</span>
                </div>
                <div className="emp-form-banner__ids">
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Squad Code <span className="req">*</span></label>
                    <input
                      type="text"
                      className={`emp-input ${formErrors.code ? 'input-error' : ''}`}
                      placeholder="e.g. TM-CLOUD"
                      style={{ textTransform: 'uppercase' }}
                      value={formData.code}
                      onChange={e => updateField('code', e.target.value.toUpperCase())}
                    />
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Parent Department <span className="req">*</span></label>
                    <select
                      className={`emp-input ${formErrors.dept ? 'input-error' : ''}`}
                      value={formData.dept}
                      onChange={e => updateField('dept', e.target.value)}
                    >
                      {departments.map(dep => (
                        <option key={dep} value={dep}>{dep}</option>
                      ))}
                    </select>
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
                {TEAM_TABS.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    className={`emp-form-tab ${formTab === t.id ? 'emp-form-tab--active' : ''}`}
                    onClick={() => setFormTab(t.id)}
                  >
                    <t.icon size={14} />
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="emp-form-body">
                {formTab === 'details' && (
                  <FormSection title="Squad Identity & Operations">
                    <Field label="Team / Squad Name" required span={2} error={formErrors.name}>
                      <input
                        className={`emp-input ${formErrors.name ? 'input-error' : ''}`}
                        placeholder="e.g. Cloud Infrastructure & DevOps"
                        value={formData.name}
                        onChange={e => updateField('name', e.target.value)}
                      />
                    </Field>
                    <Field label="Live Projects">
                      <input
                        type="number"
                        min="0"
                        className="emp-input"
                        value={formData.activeProjects}
                        onChange={e => updateField('activeProjects', Number(e.target.value) || 0)}
                      />
                    </Field>
                    <Field label="Assigned Headcount">
                      <input
                        type="number"
                        min="1"
                        className="emp-input"
                        value={formData.membersCount}
                        onChange={e => updateField('membersCount', Number(e.target.value) || 0)}
                      />
                    </Field>
                    <Field label="Shift / Working Pattern" span={2}>
                      <select
                        className="emp-input"
                        value={formData.shiftPattern}
                        onChange={e => updateField('shiftPattern', e.target.value)}
                      >
                        <option>General Day Shift (9:00 AM – 6:00 PM)</option>
                        <option>General Day Shift (9:30 AM – 6:30 PM)</option>
                        <option>Plant Rotational (Shift A / B)</option>
                        <option>Flexible Hybrid Schedule</option>
                      </select>
                    </Field>
                    <Field label="Squad Scope / Description" span={3}>
                      <textarea
                        rows={3}
                        className="emp-input"
                        style={{ resize: 'vertical', minHeight: 72 }}
                        placeholder="Key technical ownership, projects, or operational deliverables..."
                        value={formData.description}
                        onChange={e => updateField('description', e.target.value)}
                      />
                    </Field>
                  </FormSection>
                )}

                {formTab === 'roster' && (
                  <div>
                    <FormSection title="Squad Lead Assignment">
                      <Field label="Pick Lead from Employee Master">
                        <select
                          className="emp-input"
                          value={employees.some(e => e.id === formData.leadEmpId) ? formData.leadEmpId : ''}
                          onChange={e => handleSelectLead(e.target.value)}
                        >
                          <option value="">-- Select Employee --</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>
                              {emp.fullName} ({emp.id})
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Team Lead Name">
                        <input
                          className="emp-input"
                          placeholder="e.g. Aarav Sharma"
                          value={formData.leadName}
                          onChange={e => updateField('leadName', e.target.value)}
                        />
                      </Field>
                      <Field label="Lead Employee ID">
                        <input
                          className="emp-input"
                          placeholder="e.g. EMP00101"
                          value={formData.leadEmpId}
                          onChange={e => updateField('leadEmpId', e.target.value)}
                        />
                      </Field>
                    </FormSection>

                    <div className="form-section">
                      <h4 className="form-section__title">Team Roster Members</h4>
                      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                        <select
                          className="emp-input"
                          style={{ flex: 1, minWidth: 220 }}
                          value={memberToAdd}
                          onChange={e => setMemberToAdd(e.target.value)}
                        >
                          <option value="">-- Select Employee to Add --</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>
                              {emp.fullName} ({emp.id}) · {emp.designation}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="emp-btn emp-btn--secondary"
                          onClick={handleAddMember}
                        >
                          <Plus size={14} /> Add Member
                        </button>
                      </div>

                      {(formData.members || []).length === 0 ? (
                        <div style={{ fontSize: 12.5, color: '#64748b', padding: '12px', border: '1px dashed #cbd5e1', borderRadius: 8 }}>
                          No specific members mapped yet. Select an employee above to assign them to this squad.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {(formData.members || []).map(m => (
                            <span
                              key={m.empId}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '6px 10px',
                                background: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                borderRadius: 8,
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: '#162b57',
                              }}
                            >
                              <span>{m.name} ({m.empId})</span>
                              <button
                                type="button"
                                style={{ background: 'none', border: 'none', color: '#dc2626', display: 'flex', cursor: 'pointer' }}
                                title="Remove member"
                                onClick={() => handleRemoveMember(m.empId)}
                              >
                                <X size={13} />
                              </button>
                            </span>
                          ))}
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
                  {editItem ? 'Update Team' : 'Save Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="master-toast">{toast}</div>}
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
