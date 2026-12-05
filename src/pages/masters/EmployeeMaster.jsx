import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';

// Employees that have a full profile dossier (see pages/EmployeeProfile.jsx)
const PROFILE_IDS = ['EMP00101', 'EMP00102', 'EMP-2041'];
import {
  UserPlus, Search, Download, Upload,
  Edit2, Trash2, Eye, ChevronLeft, ChevronRight,
  X, Camera, Save, Users, UserCheck, UserX, Briefcase,
  Phone, Mail, MapPin, Building2, Shield,
  FileText, CreditCard, Clock, ChevronDown, CheckCircle2,
  AlertTriangle, Lock, ShieldAlert
} from 'lucide-react';
import { getStoredEmployees, saveStoredEmployees } from '../../utils/employeeStore';
import { triggerPlannedFeatureModal } from '../../components/YetToBeDevelopedModal';
import './EmployeeMaster.css';

/* ─ Tabs for Add/Edit form ─ */
const FORM_TABS = [
  { id: 'personal',    label: 'Personal Info',    icon: UserCheck },
  { id: 'employment',  label: 'Employment',        icon: Briefcase },
  { id: 'contact',     label: 'Contact & Address', icon: MapPin },
  { id: 'bank',        label: 'Bank & Statutory',  icon: CreditCard },
  { id: 'documents',   label: 'Documents',         icon: FileText },
  { id: 'access',      label: 'Access & Role',     icon: Shield },
];

const STATUS_COLORS = {
  Active:     { color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0' },
  Inactive:   { color: '#64748b', bg: '#f1f5f9', border: '#cbd5e1' },
  Probation:  { color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
  Terminated: { color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
};

// Format ISO/Date string into dd/mm/yy format
const formatDateDDMMYY = (dateStr) => {
  if (!dateStr) return '—';
  const parts = String(dateStr).trim().split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const [year, month, day] = parts;
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year.slice(-2)}`;
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
};

const TABLE_COLUMNS = [
  'Employee no', 'Employee name | email', 'Designation', 'Department', 'Date of joining', 'Status', 'Actions'
];

/* ─ Department filter options ─ */
const DEPARTMENTS = ['All Departments', 'Engineering', 'HR', 'Finance', 'Sales', 'Operations', 'Quality', 'Maintenance', 'Design', 'Production'];
const STATUSES    = ['All Status', 'Active', 'Inactive', 'Probation', 'Terminated'];

const DEFAULT_FORM_DATA = {
  id: '',
  firstName: '',
  lastName: '',
  gender: 'Male',
  dob: '',
  bloodGroup: 'O+',
  maritalStatus: 'Single',
  nationality: 'Indian',
  designation: '',
  department: 'Engineering',
  branch: 'Headquarters (Bangalore)',
  doj: new Date().toISOString().split('T')[0],
  status: 'Active',
  workEmail: '',
  personalEmail: '',
  phone: '',
  emergencyContactName: '',
  emergencyPhone: '',
  currentAddress: '',
  bankName: '',
  branchName: '',
  accountNumber: '',
  ifscCode: '',
  accountType: 'Savings',
  panNumber: '',
  uanNumber: '',
  esiNumber: '',
  role: 'Employee',
  portalAccess: 'Enabled',
  reportingManager: '',
  fatherName: '',
  motherName: '',
  spouseName: '',
  permanentAddress: '',
  city: '',
  pinCode: '',
  workLocation: '',
  dateOfExit: '',
  documents: {}
};

export default function EmployeeMaster() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_auth');
      return saved ? JSON.parse(saved) : { role: 'admin', name: 'Enterprise Admin', empId: 'ADM-0001' };
    } catch {
      return { role: 'admin', name: 'Enterprise Admin', empId: 'ADM-0001' };
    }
  });

  useEffect(() => {
    const handleAuth = () => {
      try {
        const saved = localStorage.getItem('nexa_auth');
        if (saved) setCurrentUser(JSON.parse(saved));
      } catch {}
    };
    window.addEventListener('nexa_role_change', handleAuth);
    window.addEventListener('storage', handleAuth);
    return () => {
      window.removeEventListener('nexa_role_change', handleAuth);
      window.removeEventListener('storage', handleAuth);
    };
  }, []);

  const [employees, setEmployees] = useState(() => getStoredEmployees());

  // Listen for cross-tab or cross-component employee updates
  useEffect(() => {
    const handleSync = () => {
      setEmployees(getStoredEmployees());
    };
    window.addEventListener('nexa_employees_updated', handleSync);
    return () => window.removeEventListener('nexa_employees_updated', handleSync);
  }, []);

  const [showForm, setShowForm]   = useState(false);
  const [formTab, setFormTab]     = useState('personal');
  const [searchQ, setSearchQ]     = useState('');
  const [dept,    setDept]        = useState('All Departments');
  const [status,  setStatus]      = useState('All Status');
  const [formMode, setFormMode]   = useState('add'); // 'add' | 'edit'
  const [viewMode, setViewMode]   = useState('kanban'); // 'kanban' | 'table'

  // Form State
  const [formData, setFormData]     = useState(DEFAULT_FORM_DATA);
  const [formErrors, setFormErrors] = useState({});

  // Full View State & Delete Logic State
  const [viewingEmployee, setViewingEmployee]   = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(null);
  const [confirmPermanent, setConfirmPermanent] = useState(false);
  const [toastMsg, setToastMsg]                 = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4500);
  };

  // Open Add Form
  const openAdd = () => {
    const maxNum = employees.reduce((max, emp) => {
      const num = parseInt((emp.id || '').replace(/\D/g, ''), 10);
      return !isNaN(num) && num > max ? num : max;
    }, 0);
    const nextNum = maxNum > 0 ? maxNum + 1 : employees.length + 101;
    const generatedId = `EMP00${nextNum}`;
    setFormData({ ...DEFAULT_FORM_DATA, id: generatedId });
    setFormErrors({});
    setFormMode('add');
    setFormTab('personal');
    setShowForm(true);
  };

  // Open Edit Form
  const openEdit = (emp) => {
    setFormData({ ...DEFAULT_FORM_DATA, ...emp, documents: emp.documents || {} });
    setFormErrors({});
    setFormMode('edit');
    setFormTab('personal');
    setShowForm(true);
    if (viewingEmployee) {
      setViewingEmployee(null);
    }
  };

  const updateField = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors(prev => ({ ...prev, [key]: null }));
    }
  };

  // Save / Submit Form
  const handleSave = (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.firstName.trim()) errors.firstName = 'First Name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last Name is required';
    if (!formData.designation.trim()) errors.designation = 'Designation is required';
    if (!formData.department) errors.department = 'Department is required';
    if (!formData.doj) errors.doj = 'Date of Joining is required';
    if (!formData.workEmail.trim()) errors.workEmail = 'Work Email is required';
    if (!formData.phone.trim()) errors.phone = 'Mobile Phone Number is required';

    // Bank & Statutory mandatory fields
    if (!formData.bankName.trim()) errors.bankName = 'Bank Name is required';
    if (!formData.accountNumber.trim()) errors.accountNumber = 'Account Number is required';
    if (!formData.ifscCode.trim()) errors.ifscCode = 'IFSC Code is required';
    if (!formData.accountType) errors.accountType = 'Account Type is required';
    if (!formData.panNumber.trim()) errors.panNumber = 'PAN Card Number is required';
    if (!formData.uanNumber.trim()) errors.uanNumber = 'UAN / PF Number is required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      // Switch to tab with error
      if (errors.firstName || errors.lastName) setFormTab('personal');
      else if (errors.designation || errors.department || errors.doj) setFormTab('employment');
      else if (errors.workEmail || errors.phone) setFormTab('contact');
      else if (errors.bankName || errors.accountNumber || errors.ifscCode || errors.accountType || errors.panNumber || errors.uanNumber) setFormTab('bank');
      return;
    }

    const compiledEmployee = {
      ...formData,
      fullName: `${formData.firstName.trim()} ${formData.lastName.trim()}`
    };

    if (formMode === 'add') {
      const next = [compiledEmployee, ...employees];
      setEmployees(next);
      saveStoredEmployees(next);
      showToast(`Employee ${compiledEmployee.fullName} (${compiledEmployee.id}) added successfully!`);
    } else {
      const next = employees.map(emp => emp.id === compiledEmployee.id ? compiledEmployee : emp);
      setEmployees(next);
      saveStoredEmployees(next);
      showToast(`Employee record for ${compiledEmployee.fullName} updated successfully!`);
    }

    setShowForm(false);
  };

  // Delete Logic Handlers
  const handleDeactivate = (empId) => {
    const next = employees.map(emp => emp.id === empId ? { ...emp, status: 'Inactive' } : emp);
    setEmployees(next);
    saveStoredEmployees(next);
    showToast(`Employee ${deletingEmployee?.fullName} deactivated. Historical attendance & leave records preserved for audit compliance.`);
    setDeletingEmployee(null);
    setConfirmPermanent(false);
  };

  const handlePermanentDelete = (empId) => {
    const next = employees.filter(emp => emp.id !== empId);
    setEmployees(next);
    saveStoredEmployees(next);
    showToast(`Employee ${deletingEmployee?.fullName} (${empId}) permanently removed from database.`);
    setDeletingEmployee(null);
    setConfirmPermanent(false);
  };

  // Filter & Order Employees: Latest employee number on top
  const filteredEmployees = employees
    .filter(e => {
      const q = searchQ.toLowerCase();
      const matchSearch = searchQ === '' ||
        e.fullName.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        (e.workEmail && e.workEmail.toLowerCase().includes(q));
      const matchDept = dept === 'All Departments' || e.department === dept;
      const matchStatus = status === 'All Status' || e.status === status;
      return matchSearch && matchDept && matchStatus;
    })
    .sort((a, b) => {
      const numA = parseInt((a.id || '').replace(/\D/g, ''), 10);
      const numB = parseInt((b.id || '').replace(/\D/g, ''), 10);
      if (!isNaN(numA) && !isNaN(numB) && numA !== numB) {
        return numB - numA;
      }
      return (b.id || '').localeCompare(a.id || '', undefined, { numeric: true, sensitivity: 'base' });
    });

  // Dynamic Statistics
  const totalCount     = employees.length;
  const activeCount    = employees.filter(e => e.status === 'Active').length;
  const probationCount = employees.filter(e => e.status === 'Probation').length;
  const inactiveCount  = employees.filter(e => e.status === 'Inactive' || e.status === 'Terminated').length;

  // Role-based Page Protection: Only Admin / HR authorized
  const isAuthorizedRole = currentUser?.role === 'admin' || currentUser?.role === 'hr';
  if (!isAuthorizedRole) {
    return (
      <div className="emp-restricted-page">
        <div className="emp-restricted-card">
          <div className="emp-restricted-icon-wrap">
            <ShieldAlert size={38} color="#dc2626" />
          </div>
          <h2>Access Restricted</h2>
          <span className="emp-restricted-badge">Admin & HR Authorization Required</span>
          <p className="emp-restricted-desc">
            You are currently signed in as <strong>{currentUser?.name || 'User'}</strong> ({currentUser?.role === 'supervisor' ? 'Team Supervisor' : 'Employee Self-Service'}). 
            Access to the Employee Master registry is restricted to authorized Enterprise Admin and HR Operations roles.
          </p>
          <div className="emp-restricted-actions">
            <Link to="/dashboard" className="emp-btn emp-btn--primary">
              Return to My Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const dynamicStats = [
    { icon: Users,     label: 'Total Employees', count: totalCount,     color: '#2563eb', bg: '#eff6ff' },
    { icon: UserCheck, label: 'Active',          count: activeCount,    color: '#10b981', bg: '#ecfdf5' },
    { icon: Clock,     label: 'On Probation',    count: probationCount, color: '#f59e0b', bg: '#fffbeb' },
    { icon: UserX,     label: 'Inactive',        count: inactiveCount,  color: '#64748b', bg: '#f1f5f9' },
  ];

  return (
    <div className="emp-master">
      {/* ── Toast Notification ── */}
      {toastMsg && (
        <div className="emp-toast">
          <CheckCircle2 size={18} color="#10b981" />
          <span>{toastMsg}</span>
          <button className="emp-toast-close" onClick={() => setToastMsg('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── Top Summary Stats ── */}
      <div className="emp-stats">
        {dynamicStats.map(s => (
          <div key={s.label} className="emp-stat-card">
            <div className="emp-stat-card__icon" style={{ background: s.bg, color: s.color }}>
              <s.icon size={20} />
            </div>
            <div>
              <p className="emp-stat-card__val" style={{ color: s.color }}>{s.count}</p>
              <p className="emp-stat-card__label">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div className="emp-toolbar">
        <div className="emp-toolbar__left">
          {/* Search */}
          <div className="emp-search-wrap">
            <Search size={14} className="emp-search-icon" />
            <input
              className="emp-search"
              placeholder="Search by name, ID, designation..."
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
            />
            {searchQ && (
              <button className="emp-search-clear" onClick={() => setSearchQ('')}>
                <X size={12} />
              </button>
            )}
          </div>

          {/* Department filter */}
          <div className="emp-select-wrap">
            <Building2 size={13} className="emp-select-icon" />
            <select className="emp-select" value={dept} onChange={e => setDept(e.target.value)}>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
            <ChevronDown size={12} className="emp-select-chevron" />
          </div>

          {/* Status filter */}
          <div className="emp-select-wrap">
            <Shield size={13} className="emp-select-icon" />
            <select className="emp-select" value={status} onChange={e => setStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={12} className="emp-select-chevron" />
          </div>

          {(searchQ || dept !== 'All Departments' || status !== 'All Status') && (
            <button
              className="emp-btn emp-btn--ghost"
              onClick={() => { setSearchQ(''); setDept('All Departments'); setStatus('All Status'); }}
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="emp-toolbar__right">
          {/* View toggle: Kanban (default) | List */}
          <div className="kb-toggle">
            <button
              type="button"
              className={`kb-toggle-btn ${viewMode === 'kanban' ? 'kb-toggle-btn--active' : ''}`}
              onClick={() => setViewMode('kanban')}
              title="Kanban view"
            >
              Kanban
            </button>
            <button
              type="button"
              className={`kb-toggle-btn ${viewMode === 'table' ? 'kb-toggle-btn--active' : ''}`}
              onClick={() => setViewMode('table')}
              title="List view"
            >
              List
            </button>
          </div>

          <button
            className="emp-btn emp-btn--ghost"
            onClick={() => triggerPlannedFeatureModal('Bulk Employee Import (Excel / CSV)')}
            title="Bulk import employee data"
          >
            <Upload size={14} /> Import
          </button>
          <button
            className="emp-btn emp-btn--ghost"
            onClick={() => triggerPlannedFeatureModal('Employee Master Export (CSV / Excel)')}
            title="Export master records"
          >
            <Download size={14} /> Export
          </button>
          <button className="emp-btn emp-btn--primary" onClick={openAdd}>
            <UserPlus size={15} /> Add Employee
          </button>
        </div>
      </div>

      {/* ── Table / Card View ── */}
      {viewMode === 'table' ? (
        <div className="emp-table-card">
          <table className="emp-table">
            <thead>
              <tr>
                <th><input type="checkbox" /></th>
                {TABLE_COLUMNS.map(c => <th key={c}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                /* Clean Empty State without any flashy skeleton lines */
                <tr className="emp-table__empty-row">
                  <td colSpan={TABLE_COLUMNS.length + 1}>
                    <div className="emp-empty-state">
                      <Users size={38} />
                      <h3>No employee records found</h3>
                      <p>
                        {employees.length === 0
                          ? 'No employees have been added to the master directory yet.'
                          : 'No employees matched your current search or filter criteria.'}
                      </p>
                      <button className="emp-btn emp-btn--primary" onClick={openAdd}>
                        <UserPlus size={15} /> Add New Employee
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map(emp => {
                  const statusStyle = STATUS_COLORS[emp.status] || STATUS_COLORS.Active;
                  return (
                    <tr key={emp.id} className="emp-table__row">
                      <td><input type="checkbox" /></td>
                      <td>
                        <span className="emp-id-badge">{emp.id}</span>
                      </td>
                      <td>
                        <div className="emp-table__name-cell">
                          <div className="emp-table__avatar">
                            {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                          </div>
                          <div>
                            <div className="emp-name-text">{emp.fullName}</div>
                            <div className="emp-email-sub">{emp.workEmail || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="emp-text-primary">{emp.designation}</span>
                      </td>
                      <td>
                        <span className="emp-dept-pill">{emp.department}</span>
                      </td>
                      <td>{formatDateDDMMYY(emp.doj)}</td>
                      <td>
                        <span
                          className="status-pill"
                          style={{
                            background: statusStyle.bg,
                            color: statusStyle.color,
                            border: `1px solid ${statusStyle.border}`
                          }}
                        >
                          {emp.status}
                        </span>
                      </td>
                      <td>
                        <div className="emp-table__actions">
                          <button
                            className="emp-action-btn"
                            title="Full View Profile"
                            onClick={() => setViewingEmployee(emp)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            className="emp-action-btn"
                            title="Edit Employee"
                            onClick={() => openEdit(emp)}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="emp-action-btn emp-action-btn--danger"
                            title="Delete / Deactivate"
                            onClick={() => {
                              setDeletingEmployee(emp);
                              setConfirmPermanent(false);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="emp-pagination">
            <span className="emp-pagination__info">
              Showing {filteredEmployees.length} of {employees.length} employees
            </span>
            <div className="emp-pagination__controls">
              <span className="emp-pagination__page-size-label">Rows per page:</span>
              <select className="emp-pagination__size">
                <option>10</option><option>25</option><option>50</option>
              </select>
              <button className="emp-page-btn" disabled><ChevronLeft size={14} /></button>
              <span className="emp-page-info">Page 1 of 1</span>
              <button className="emp-page-btn" disabled><ChevronRight size={14} /></button>
            </div>
          </div>
        </div>
      ) : (
        /* Kanban View (Default) */
        <div className="kb-board">
          {['Active', 'Probation', 'Inactive', 'Terminated'].map(colStatus => {
            const colEmps = filteredEmployees.filter(e => (e.status || 'Active') === colStatus);
            const colColor = STATUS_COLORS[colStatus]?.color || '#64748b';
            return (
              <div key={colStatus} className="kb-col">
                <div className="kb-col-head">
                  <span className="kb-col-title">
                    <span className="kb-col-dot" style={{ background: colColor }} />
                    {colStatus}
                  </span>
                  <span className="kb-col-count">{colEmps.length}</span>
                </div>
                <div className="kb-col-body">
                  {colEmps.length === 0 ? (
                    <div className="kb-empty">No {colStatus.toLowerCase()} employees</div>
                  ) : (
                    colEmps.map(emp => (
                      <div key={emp.id} className="kb-card">
                        <div className="kb-card-top">
                          <span className="emp-id-badge">{emp.id}</span>
                          <span className="emp-dept-pill">{emp.department}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="emp-table__avatar">
                            {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div className="kb-card-title">{emp.fullName}</div>
                            <div className="kb-card-sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {emp.workEmail || '—'}
                            </div>
                          </div>
                        </div>
                        <div className="kb-card-meta">
                          <span>{emp.designation}</span>
                          <span>· DOJ: {formatDateDDMMYY(emp.doj)}</span>
                        </div>
                        <div className="kb-card-foot">
                          <span style={{ fontSize: 11.5, color: '#64748b' }}>{emp.phone || '—'}</span>
                          <div style={{ display: 'flex', gap: 5 }}>
                            <button className="emp-action-btn" title="Full View Profile" onClick={() => setViewingEmployee(emp)}>
                              <Eye size={13} />
                            </button>
                            <button className="emp-action-btn" title="Edit Employee" onClick={() => openEdit(emp)}>
                              <Edit2 size={13} />
                            </button>
                            <button
                              className="emp-action-btn emp-action-btn--danger"
                              title="Delete / Deactivate"
                              onClick={() => { setDeletingEmployee(emp); setConfirmPermanent(false); }}
                            >
                              <Trash2 size={13} />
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
          FULL VIEW EMPLOYEE PROFILE MODAL
         ───────────────────────────────────────── */}
      {viewingEmployee && (
        <div className="emp-modal-overlay" onClick={() => setViewingEmployee(null)}>
          <div className="emp-view-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-view-header">
              <div className="emp-view-header__left">
                <div className="emp-view-avatar">
                  {viewingEmployee.firstName.charAt(0)}{viewingEmployee.lastName.charAt(0)}
                </div>
                <div>
                  <div className="emp-view-name-row">
                    <h2 className="emp-view-name">{viewingEmployee.fullName}</h2>
                    <span
                      className="status-pill"
                      style={{
                        background: STATUS_COLORS[viewingEmployee.status]?.bg || '#ecfdf5',
                        color: STATUS_COLORS[viewingEmployee.status]?.color || '#10b981',
                        border: `1px solid ${STATUS_COLORS[viewingEmployee.status]?.border || '#a7f3d0'}`
                      }}
                    >
                      {viewingEmployee.status}
                    </span>
                  </div>
                  <p className="emp-view-desig">
                    {viewingEmployee.designation} • <span className="emp-view-dept">{viewingEmployee.department}</span>
                  </p>
                  <p className="emp-view-id">Employee No: <strong>{viewingEmployee.id}</strong></p>
                </div>
              </div>
              <div className="emp-view-header__actions">
                {PROFILE_IDS.includes(viewingEmployee.id) && (
                  <Link className="emp-btn emp-btn--ghost" to={`/profile?id=${viewingEmployee.id}`}>
                    <Eye size={14} /> Open Full Profile
                  </Link>
                )}
                <button className="emp-btn emp-btn--primary" onClick={() => openEdit(viewingEmployee)}>
                  <Edit2 size={14} /> Edit Profile
                </button>
                <button className="emp-modal-close" onClick={() => setViewingEmployee(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="emp-view-body">
              {/* Section 1: Employment Details */}
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Briefcase size={15} /> Employment & Organization Details
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Department</span>
                    <span className="val">{viewingEmployee.department}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Designation</span>
                    <span className="val">{viewingEmployee.designation}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Branch / Location</span>
                    <span className="val">{viewingEmployee.branch || 'Headquarters'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Work Location</span>
                    <span className="val">{viewingEmployee.workLocation || viewingEmployee.branch || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Date of Joining</span>
                    <span className="val">{formatDateDDMMYY(viewingEmployee.doj)}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Date of Exit</span>
                    <span className="val">{viewingEmployee.dateOfExit ? formatDateDDMMYY(viewingEmployee.dateOfExit) : '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Reporting Manager</span>
                    <span className="val">{viewingEmployee.reportingManager || 'Not Assigned'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Role Access</span>
                    <span className="val">{viewingEmployee.role || 'Employee'}</span>
                  </div>
                </div>
              </div>

              {/* Section 2: Contact & Personal Details */}
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Phone size={15} /> Contact & Personal Details
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Work Email</span>
                    <span className="val">{viewingEmployee.workEmail || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Phone Number</span>
                    <span className="val">{viewingEmployee.phone || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Personal Email</span>
                    <span className="val">{viewingEmployee.personalEmail || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Gender</span>
                    <span className="val">{viewingEmployee.gender || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Date of Birth</span>
                    <span className="val">{viewingEmployee.dob || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Blood Group</span>
                    <span className="val">{viewingEmployee.bloodGroup || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Father Name</span>
                    <span className="val">{viewingEmployee.fatherName || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Mother Name</span>
                    <span className="val">{viewingEmployee.motherName || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Spouse Name</span>
                    <span className="val">{viewingEmployee.spouseName || '—'}</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 2' }}>
                    <span className="label">Current Residential Address</span>
                    <span className="val">{viewingEmployee.currentAddress || '—'}</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 2' }}>
                    <span className="label">Permanent Address</span>
                    <span className="val">{viewingEmployee.permanentAddress || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">City</span>
                    <span className="val">{viewingEmployee.city || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Pin Code</span>
                    <span className="val">{viewingEmployee.pinCode || '—'}</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 2' }}>
                    <span className="label">Emergency Contact</span>
                    <span className="val">{viewingEmployee.emergencyContactName || '—'} ({viewingEmployee.emergencyPhone || '—'})</span>
                  </div>
                </div>
              </div>

              {/* Section 3: Bank & Statutory Details */}
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <CreditCard size={15} /> Bank & Statutory Identifiers
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Bank Name</span>
                    <span className="val">{viewingEmployee.bankName || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Account Number</span>
                    <span className="val">{viewingEmployee.accountNumber ? `•••• •••• ${viewingEmployee.accountNumber.slice(-4)}` : '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">IFSC Code</span>
                    <span className="val">{viewingEmployee.ifscCode || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Account Type</span>
                    <span className="val">{viewingEmployee.accountType || 'Savings'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">PAN Number</span>
                    <span className="val">{viewingEmployee.panNumber || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">UAN / PF Number</span>
                    <span className="val">{viewingEmployee.uanNumber || '—'}</span>
                  </div>
                </div>
              </div>

              {/* Section 4: Documents & Access */}
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Shield size={15} /> Documents & Access Role
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Access & Role</span>
                    <span className="val">{viewingEmployee.role || 'Employee'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Portal Access Status</span>
                    <span className="val">{viewingEmployee.portalAccess || 'Enabled'}</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 2' }}>
                    <span className="label">Uploaded Documents</span>
                    <span className="val">
                      {viewingEmployee.documents && Object.keys(viewingEmployee.documents).length > 0
                        ? Object.entries(viewingEmployee.documents)
                            .map(([docType, info]) => `${docType}: ${typeof info === 'string' ? info : info?.name || 'Uploaded'}`)
                            .join(' • ')
                        : 'No documents uploaded'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="emp-view-footer">
              <button className="emp-btn emp-btn--ghost" onClick={() => setViewingEmployee(null)}>
                Close
              </button>
              <button className="emp-btn emp-btn--primary" onClick={() => openEdit(viewingEmployee)}>
                <Edit2 size={14} /> Edit This Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          THOUGHTFUL DELETE DECISION MODAL
         ───────────────────────────────────────── */}
      {deletingEmployee && (
        <div className="emp-modal-overlay" onClick={() => setDeletingEmployee(null)}>
          <div className="emp-delete-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-delete-modal__header">
              <div className="emp-delete-icon-wrap">
                <AlertTriangle size={24} color="#dc2626" />
              </div>
              <div>
                <h3 className="emp-delete-title">Employee Deletion Decision</h3>
                <p className="emp-delete-sub">
                  How should <strong>{deletingEmployee.fullName}</strong> ({deletingEmployee.id}) be handled?
                </p>
              </div>
            </div>

            <div className="emp-delete-notice">
              <Shield size={16} />
              <span>
                <strong>HR Compliance Advisory:</strong> Deleting an employee impacts historical audit trails, past biometric logs, and project deliverables. Enterprise best practice recommends <strong>Deactivating</strong> rather than permanent deletion.
              </span>
            </div>

            {/* Strategic Options */}
            <div className="emp-delete-strategies">
              {/* Option A: Soft Delete / Deactivate */}
              <div className="emp-delete-strategy-card emp-delete-strategy-card--recommended">
                <div className="strategy-top">
                  <span className="strategy-tag">Recommended (Safe)</span>
                  <h4 className="strategy-title">Option 1: Deactivate & Archive</h4>
                </div>
                <p className="strategy-desc">
                  Changes status to <strong>Inactive</strong>. Immediately revokes system access and hides employee from active rosters, while <strong>preserving all past attendance, leave records, and audit logs</strong> for legal compliance.
                </p>
                <button
                  className="emp-btn emp-btn--secondary"
                  onClick={() => handleDeactivate(deletingEmployee.id)}
                >
                  <Lock size={14} /> Deactivate Employee (Safe)
                </button>
              </div>

              {/* Option B: Permanent Hard Delete */}
              <div className="emp-delete-strategy-card emp-delete-strategy-card--danger">
                <div className="strategy-top">
                  <span className="strategy-tag strategy-tag--danger">Permanent Purge</span>
                  <h4 className="strategy-title">Option 2: Permanent Removal</h4>
                </div>
                <p className="strategy-desc">
                  Completely erases the employee profile and credentials from the database. <strong>This action cannot be undone.</strong>
                </p>
                <div className="strategy-confirm-check">
                  <label>
                    <input
                      type="checkbox"
                      checked={confirmPermanent}
                      onChange={e => setConfirmPermanent(e.target.checked)}
                    />
                    I understand this permanently removes all data for {deletingEmployee.id}
                  </label>
                </div>
                <button
                  className="emp-btn emp-btn--danger"
                  disabled={!confirmPermanent}
                  onClick={() => handlePermanentDelete(deletingEmployee.id)}
                >
                  <Trash2 size={14} /> Permanently Delete Record
                </button>
              </div>
            </div>

            <div className="emp-delete-modal__footer">
              <button
                className="emp-btn emp-btn--ghost"
                onClick={() => {
                  setDeletingEmployee(null);
                  setConfirmPermanent(false);
                }}
              >
                Cancel & Keep Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          ADD / EDIT EMPLOYEE FORM DRAWER
         ───────────────────────────────────────── */}
      {showForm && (
        <div className="emp-form-overlay">
          <div className="emp-form-drawer">
            {/* Drawer Header */}
            <div className="emp-form-drawer__header">
              <div>
                <h2 className="emp-form-drawer__title">
                  {formMode === 'add' ? 'Add New Employee' : `Edit Employee (${formData.id})`}
                </h2>
                <p className="emp-form-drawer__sub">
                  {formMode === 'add'
                    ? 'Fill in all required fields to create a new employee record.'
                    : 'Update employee details and save changes.'}
                </p>
              </div>
              <button className="emp-form-close" onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              {/* Photo + Employee ID banner */}
              <div className="emp-form-banner">
                <div className="emp-form-photo">
                  <div className="emp-form-photo__circle">
                    <Camera size={22} />
                  </div>
                  <button type="button" className="emp-form-photo__btn">Upload Photo</button>
                </div>
                <div className="emp-form-banner__ids">
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Employee No <span className="req">*</span></label>
                    <input
                      type="text"
                      className="emp-input emp-input--disabled"
                      value={formData.id}
                      disabled
                      readOnly
                      title="Employee No is auto-generated (auto inc)"
                    />
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Employment Status <span className="req">*</span></label>
                    <select
                      className="emp-input"
                      value={formData.status}
                      onChange={e => updateField('status', e.target.value)}
                    >
                      <option>Active</option>
                      <option>Probation</option>
                      <option>Inactive</option>
                      <option>Terminated</option>
                    </select>
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Date of Joining <span className="req">*</span></label>
                    <input
                      type="date"
                      className={`emp-input ${formErrors.doj ? 'input-error' : ''}`}
                      value={formData.doj}
                      onChange={e => updateField('doj', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Tab bar */}
              <div className="emp-form-tabs">
                {FORM_TABS.map(t => (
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

              {/* Tab content */}
              <div className="emp-form-body">
                {formTab === 'personal' && (
                  <PersonalInfoTab
                    formData={formData}
                    updateField={updateField}
                    formErrors={formErrors}
                  />
                )}
                {formTab === 'employment' && (
                  <EmploymentTab
                    formData={formData}
                    updateField={updateField}
                    formErrors={formErrors}
                    employees={employees}
                  />
                )}
                {formTab === 'contact' && (
                  <ContactTab
                    formData={formData}
                    updateField={updateField}
                    formErrors={formErrors}
                  />
                )}
                {formTab === 'bank' && (
                  <BankTab
                    formData={formData}
                    updateField={updateField}
                    formErrors={formErrors}
                  />
                )}
                {formTab === 'documents' && (
                  <DocumentsTab
                    formData={formData}
                    updateField={updateField}
                  />
                )}
                {formTab === 'access' && (
                  <AccessTab
                    formData={formData}
                    updateField={updateField}
                  />
                )}
              </div>

              {/* Drawer Footer */}
              <div className="emp-form-footer">
                <button type="button" className="emp-btn emp-btn--ghost emp-btn--lg" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <div style={{ flex: 1 }} />
                <button type="submit" className="emp-btn emp-btn--primary emp-btn--lg">
                  <Save size={15} />
                  {formMode === 'add' ? 'Save Employee' : 'Update Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   Tab Panels & Form Helpers
─────────────────────────────────────────── */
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

function PersonalInfoTab({ formData, updateField, formErrors }) {
  return (
    <div>
      <FormSection title="Basic Information">
        <Field label="First Name" required error={formErrors.firstName}>
          <input
            className={`emp-input ${formErrors.firstName ? 'input-error' : ''}`}
            placeholder="Enter first name"
            value={formData.firstName}
            onChange={e => updateField('firstName', e.target.value)}
          />
        </Field>
        <Field label="Last Name" required error={formErrors.lastName}>
          <input
            className={`emp-input ${formErrors.lastName ? 'input-error' : ''}`}
            placeholder="Enter last name"
            value={formData.lastName}
            onChange={e => updateField('lastName', e.target.value)}
          />
        </Field>
        <Field label="Date of Birth">
          <input
            className="emp-input"
            type="date"
            value={formData.dob}
            onChange={e => updateField('dob', e.target.value)}
          />
        </Field>
        <Field label="Gender">
          <select
            className="emp-input"
            value={formData.gender}
            onChange={e => updateField('gender', e.target.value)}
          >
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </Field>
        <Field label="Blood Group">
          <select
            className="emp-input"
            value={formData.bloodGroup}
            onChange={e => updateField('bloodGroup', e.target.value)}
          >
            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Marital Status">
          <select
            className="emp-input"
            value={formData.maritalStatus}
            onChange={e => updateField('maritalStatus', e.target.value)}
          >
            <option>Single</option>
            <option>Married</option>
            <option>Divorced</option>
          </select>
        </Field>
      </FormSection>

      <FormSection title="Family Details">
        <Field label="Father Name">
          <input
            className="emp-input"
            placeholder="Father's full name"
            value={formData.fatherName}
            onChange={e => updateField('fatherName', e.target.value)}
          />
        </Field>
        <Field label="Mother Name">
          <input
            className="emp-input"
            placeholder="Mother's full name"
            value={formData.motherName}
            onChange={e => updateField('motherName', e.target.value)}
          />
        </Field>
        <Field label="Spouse Name">
          <input
            className="emp-input"
            placeholder="If applicable"
            value={formData.spouseName}
            onChange={e => updateField('spouseName', e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Permanent Address">
        <Field label="Permanent Address" span={2}>
          <textarea
            className="emp-input"
            rows={2}
            placeholder="Address"
            style={{ resize: 'vertical', minHeight: 56 }}
            value={formData.permanentAddress}
            onChange={e => updateField('permanentAddress', e.target.value)}
          />
        </Field>
        <Field label="City">
          <input
            className="emp-input"
            placeholder="City"
            value={formData.city}
            onChange={e => updateField('city', e.target.value)}
          />
        </Field>
        <Field label="Pin Code">
          <input
            className="emp-input"
            placeholder="Pin code"
            value={formData.pinCode}
            onChange={e => updateField('pinCode', e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Emergency Contact">
        <Field label="Emergency Contact Person">
          <input
            className="emp-input"
            placeholder="e.g. Sibling, Spouse, Parent"
            value={formData.emergencyContactName}
            onChange={e => updateField('emergencyContactName', e.target.value)}
          />
        </Field>
        <Field label="Emergency Contact Phone">
          <input
            className="emp-input"
            placeholder="+91 XXXXX XXXXX"
            value={formData.emergencyPhone}
            onChange={e => updateField('emergencyPhone', e.target.value)}
          />
        </Field>
      </FormSection>
    </div>
  );
}

function EmploymentTab({ formData, updateField, formErrors, employees = [] }) {
  // Available designations retrieved dynamically
  const designationsList = useMemo(() => {
    const baseList = [
      'Senior Lead Enterprise Architect',
      'Senior Lead Architect',
      'Senior Software Development Engineer',
      'Associate Systems Engineer',
      'Lead Product Experience Designer',
      'Senior Product Designer',
      'Plant Operations & Assembly Manager',
      'Plant Maintenance Engineer',
      'Robotics & Automation Lead',
      'Quality Automation Lead Specialist',
      'QA Validation Specialist',
      'Associate Vice President / Director',
      'HR Operations Lead',
      'HR Manager',
      'Engineering Lead',
      'Product Manager',
      'DevOps & Cloud Engineer',
      'Full Stack Developer',
      'Business Analyst'
    ];

    try {
      const saved = localStorage.getItem('nexa_designations_master');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          parsed.forEach(d => {
            if (d.title && !baseList.includes(d.title)) {
              baseList.push(d.title);
            }
          });
        }
      }
    } catch {}

    employees.forEach(emp => {
      if (emp.designation && !baseList.includes(emp.designation)) {
        baseList.push(emp.designation);
      }
    });

    if (formData.designation && !baseList.includes(formData.designation)) {
      baseList.push(formData.designation);
    }

    return baseList.sort((a, b) => a.localeCompare(b));
  }, [employees, formData.designation]);

  // Available reporting managers
  const managersList = useMemo(() => {
    const defaultLeaders = [
      'Vikram Malhotra (VP Tech)',
      'Sarah Jenkins (Director of HR)',
      'Rajesh Menon (VP Operations)',
      'Anita Desai (Head of Quality)',
      'Siddharth Roy (Engineering Director)'
    ];

    const list = [...defaultLeaders];

    employees.forEach(emp => {
      if (emp.id !== formData.id && emp.fullName) {
        const label = `${emp.fullName} (${emp.designation || emp.role || 'Employee'})`;
        if (!list.includes(label) && !list.includes(emp.fullName)) {
          list.push(label);
        }
      }
    });

    if (formData.reportingManager && !list.includes(formData.reportingManager)) {
      list.push(formData.reportingManager);
    }

    return list;
  }, [employees, formData.id, formData.reportingManager]);

  return (
    <div>
      <FormSection title="Position & Organization">
        <Field label="Department" required error={formErrors.department}>
          <select
            className={`emp-input ${formErrors.department ? 'input-error' : ''}`}
            value={formData.department}
            onChange={e => updateField('department', e.target.value)}
          >
            {['Engineering','HR','Finance','Sales','Operations','Quality','Maintenance','Design','Production'].map(d => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </Field>
        <Field label="Designation / Job Title" required error={formErrors.designation}>
          <select
            className={`emp-input ${formErrors.designation ? 'input-error' : ''}`}
            value={formData.designation}
            onChange={e => updateField('designation', e.target.value)}
          >
            <option value="">Select Designation</option>
            {designationsList.map(desig => (
              <option key={desig} value={desig}>{desig}</option>
            ))}
          </select>
        </Field>
        <Field label="Branch / Location">
          <select
            className="emp-input"
            value={formData.branch}
            onChange={e => updateField('branch', e.target.value)}
          >
            <option>Headquarters (Bangalore)</option>
            <option>Branch Mumbai</option>
            <option>Branch Delhi</option>
            <option>Remote</option>
          </select>
        </Field>
        <Field label="Reporting Manager">
          <select
            className="emp-input"
            value={formData.reportingManager}
            onChange={e => updateField('reportingManager', e.target.value)}
          >
            <option value="">Select Reporting Manager (or None)</option>
            {managersList.map(mgr => (
              <option key={mgr} value={mgr}>{mgr}</option>
            ))}
          </select>
        </Field>
        <Field label="Work Location">
          <select
            className="emp-input"
            value={formData.workLocation}
            onChange={e => updateField('workLocation', e.target.value)}
          >
            <option value="">Select Work Location (Office / Site / Branch)</option>
            <option>Headquarters (Bangalore)</option>
            <option>Whitefield Plant (Bangalore)</option>
            <option>Branch Mumbai</option>
            <option>Branch Delhi</option>
            <option>Site / Client Location</option>
            <option>Remote</option>
          </select>
        </Field>
        <Field label="Date of Exit">
          <input
            className="emp-input"
            type="date"
            title="Required when employee exits"
            value={formData.dateOfExit}
            onChange={e => updateField('dateOfExit', e.target.value)}
          />
          <span style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
            Required when employee exits
          </span>
        </Field>
      </FormSection>

      <FormSection title="Bank Details">
        <Field label="Bank Name" required error={formErrors.bankName}>
          <input
            className={`emp-input ${formErrors.bankName ? 'input-error' : ''}`}
            placeholder="e.g. HDFC Bank, SBI, ICICI"
            value={formData.bankName}
            onChange={e => updateField('bankName', e.target.value)}
          />
        </Field>
        <Field label="Account Number" required error={formErrors.accountNumber}>
          <input
            className={`emp-input ${formErrors.accountNumber ? 'input-error' : ''}`}
            placeholder="Account number"
            value={formData.accountNumber}
            onChange={e => updateField('accountNumber', e.target.value)}
          />
        </Field>
        <Field label="IFSC Code" required error={formErrors.ifscCode}>
          <input
            className={`emp-input ${formErrors.ifscCode ? 'input-error' : ''}`}
            placeholder="IFSC Code"
            style={{ textTransform: 'uppercase' }}
            value={formData.ifscCode}
            onChange={e => updateField('ifscCode', e.target.value)}
          />
        </Field>
        <Field label="Account Type" required error={formErrors.accountType}>
          <select
            className={`emp-input ${formErrors.accountType ? 'input-error' : ''}`}
            value={formData.accountType}
            onChange={e => updateField('accountType', e.target.value)}
          >
            <option value="Savings">Savings</option>
            <option value="Current">Current</option>
          </select>
        </Field>
      </FormSection>

      <div className="form-section">
        <h4 className="form-section__title">Documents</h4>
        <DocumentsTab formData={formData} updateField={updateField} />
      </div>

      <FormSection title="Access & Role">
        <Field label="Role / Permission Level">
          <select
            className="emp-input"
            value={formData.role}
            onChange={e => updateField('role', e.target.value)}
          >
            <option>Employee</option>
            <option>Manager</option>
            <option>HR Manager</option>
            <option>Super Admin</option>
          </select>
        </Field>
        <Field label="Self-Service Portal Access">
          <select
            className="emp-input"
            value={formData.portalAccess}
            onChange={e => updateField('portalAccess', e.target.value)}
          >
            <option>Enabled</option>
            <option>Disabled</option>
          </select>
        </Field>
      </FormSection>
    </div>
  );
}

function ContactTab({ formData, updateField, formErrors }) {
  return (
    <div>
      <FormSection title="Contact Information">
        <Field label="Official Work Email" required error={formErrors.workEmail}>
          <input
            className={`emp-input ${formErrors.workEmail ? 'input-error' : ''}`}
            type="email"
            placeholder="employee@nexasphere.com"
            value={formData.workEmail}
            onChange={e => updateField('workEmail', e.target.value)}
          />
        </Field>
        <Field label="Mobile Phone Number" required error={formErrors.phone}>
          <input
            className={`emp-input ${formErrors.phone ? 'input-error' : ''}`}
            type="tel"
            placeholder="+91 XXXXX XXXXX"
            value={formData.phone}
            onChange={e => updateField('phone', e.target.value)}
          />
        </Field>
        <Field label="Personal Email">
          <input
            className="emp-input"
            type="email"
            placeholder="personal@gmail.com"
            value={formData.personalEmail}
            onChange={e => updateField('personalEmail', e.target.value)}
          />
        </Field>
        <Field label="Current Residential Address" span={2}>
          <input
            className="emp-input"
            placeholder="House / Flat No., Street, City, State"
            value={formData.currentAddress}
            onChange={e => updateField('currentAddress', e.target.value)}
          />
        </Field>
      </FormSection>
    </div>
  );
}

function BankTab({ formData, updateField, formErrors = {} }) {
  return (
    <div>
      <FormSection title="Bank Details">
        <Field label="Bank Name" required error={formErrors.bankName}>
          <input
            className={`emp-input ${formErrors.bankName ? 'input-error' : ''}`}
            placeholder="e.g. HDFC Bank, SBI, ICICI"
            value={formData.bankName}
            onChange={e => updateField('bankName', e.target.value)}
          />
        </Field>
        <Field label="Account Number" required error={formErrors.accountNumber}>
          <input
            className={`emp-input ${formErrors.accountNumber ? 'input-error' : ''}`}
            placeholder="Account number"
            value={formData.accountNumber}
            onChange={e => updateField('accountNumber', e.target.value)}
          />
        </Field>
        <Field label="IFSC Code" required error={formErrors.ifscCode}>
          <input
            className={`emp-input ${formErrors.ifscCode ? 'input-error' : ''}`}
            placeholder="IFSC Code"
            style={{ textTransform: 'uppercase' }}
            value={formData.ifscCode}
            onChange={e => updateField('ifscCode', e.target.value)}
          />
        </Field>
        <Field label="Account Type" required error={formErrors.accountType}>
          <select
            className={`emp-input ${formErrors.accountType ? 'input-error' : ''}`}
            value={formData.accountType}
            onChange={e => updateField('accountType', e.target.value)}
          >
            <option value="Savings">Savings</option>
            <option value="Current">Current</option>
          </select>
        </Field>
      </FormSection>

      <FormSection title="Statutory Identifiers">
        <Field label="PAN Card Number" required error={formErrors.panNumber}>
          <input
            className={`emp-input ${formErrors.panNumber ? 'input-error' : ''}`}
            placeholder="PAN Number"
            style={{ textTransform: 'uppercase' }}
            value={formData.panNumber}
            onChange={e => updateField('panNumber', e.target.value)}
          />
        </Field>
        <Field label="UAN / PF Number" required error={formErrors.uanNumber}>
          <input
            className={`emp-input ${formErrors.uanNumber ? 'input-error' : ''}`}
            placeholder="UAN Number"
            value={formData.uanNumber}
            onChange={e => updateField('uanNumber', e.target.value)}
          />
        </Field>
      </FormSection>
    </div>
  );
}

function DocumentsTab({ formData = {}, updateField }) {
  const DOC_TYPES = [
    'Offer Letter', 'Appointment Letter', 'Aadhaar Card',
    'PAN Card', 'Passport', 'Educational Certificate',
  ];
  const uploadedDocs = formData.documents || {};

  const handleFileChange = (docType, e) => {
    const file = e.target.files?.[0];
    if (!file || !updateField) return;
    updateField('documents', {
      ...uploadedDocs,
      [docType]: {
        name: file.name,
        size: file.size,
        uploadedAt: new Date().toISOString().split('T')[0],
      },
    });
    e.target.value = '';
  };

  const handleRemoveDoc = (docType) => {
    if (!updateField) return;
    const next = { ...uploadedDocs };
    delete next[docType];
    updateField('documents', next);
  };

  return (
    <div>
      <div className="docs-info-box">
        <FileText size={16} />
        <span>Upload scanned copies or photographs of required documents (PDF, JPG, PNG max 5 MB).</span>
      </div>
      <div className="docs-grid">
        {DOC_TYPES.map(doc => {
          const entry = uploadedDocs[doc];
          const fileName = typeof entry === 'string' ? entry : entry?.name;
          return (
            <div key={doc} className="doc-upload-card">
              <div className="doc-upload-card__icon">
                <FileText size={20} />
              </div>
              <div className="doc-upload-card__body">
                <p className="doc-upload-card__name">{doc}</p>
                <p
                  className="doc-upload-card__status"
                  style={fileName ? { color: '#059669', fontWeight: 600 } : undefined}
                >
                  {fileName || 'No file uploaded'}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <label className="doc-upload-card__btn" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> {fileName ? 'Replace' : 'Upload'}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    onChange={e => handleFileChange(doc, e)}
                  />
                </label>
                {fileName && (
                  <button
                    type="button"
                    className="emp-action-btn emp-action-btn--danger"
                    title="Remove document"
                    onClick={() => handleRemoveDoc(doc)}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AccessTab({ formData, updateField }) {
  return (
    <div>
      <FormSection title="System Access">
        <Field label="Role / Permission Level">
          <select
            className="emp-input"
            value={formData.role}
            onChange={e => updateField('role', e.target.value)}
          >
            <option>Employee</option>
            <option>Manager</option>
            <option>HR Manager</option>
            <option>Super Admin</option>
          </select>
        </Field>
        <Field label="Self-Service Portal Access">
          <select
            className="emp-input"
            value={formData.portalAccess}
            onChange={e => updateField('portalAccess', e.target.value)}
          >
            <option>Enabled</option>
            <option>Disabled</option>
          </select>
        </Field>
      </FormSection>
    </div>
  );
}
