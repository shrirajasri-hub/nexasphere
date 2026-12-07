import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Timer, LayoutDashboard, PlusCircle, History, Clock,
  CalendarDays, Hourglass, CheckCircle2, XCircle,
  Save, Send, X, Eye, Edit2, Lock, Trash2,
  Paperclip, Upload, Filter, Search, RotateCcw,
  AlertTriangle, FolderKanban, ArrowRight
} from 'lucide-react';
import { getStoredProjects, getStoredTasks } from '../utils/projectTaskStore';
import {
  getStoredTimesheets,
  upsertTimesheetEntry,
  deleteDraftTimesheet,
  calculateWorkingHours,
  formatDateDDMMYY,
  formatHours,
  isInCurrentWeek,
  isInCurrentMonth,
  isEditableStatus,
  isPendingStatus,
  TIMESHEET_STATUSES,
  TIMESHEETS_UPDATED_EVENT,
} from '../utils/timesheetStore';
import TimesheetStatusBadge from '../components/TimesheetStatusBadge';
import TimesheetDetailModal from '../components/TimesheetDetailModal';
import './TimesheetModule.css';

function getAuthUser() {
  try {
    const saved = localStorage.getItem('nexa_auth');
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore
  }
  return {
    role: 'employee',
    name: 'Priya Sundaram',
    empId: 'EMP-2041',
    dept: 'Design & UX',
    designation: 'Senior Product Designer',
  };
}

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

export default function Timesheets({ initialView = 'dashboard' }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [currentUser, setCurrentUser] = useState(() => getAuthUser());
  const [timesheets, setTimesheets] = useState(() => getStoredTimesheets());
  const [projects, setProjects] = useState(() => getStoredProjects());
  const [tasks, setTasks] = useState(() => getStoredTasks());
  const [activeView, setActiveView] = useState(initialView);
  const [toast, setToast] = useState('');

  // Modal & Edit State
  const [detailEntry, setDetailEntry] = useState(null);
  const [editingEntry, setEditingEntry] = useState(() => location.state?.editEntry || null);

  // Entry Form State
  const [form, setForm] = useState({
    projectId: '',
    taskId: '',
    workDate: getTodayIso(),
    startTime: '09:00',
    endTime: '18:00',
    breakDuration: 60,
    workDescription: '',
    attachment: null,
  });
  const [formErrors, setFormErrors] = useState({});

  // History Filters State
  const [filterFromDate, setFilterFromDate] = useState('');
  const [filterToDate, setFilterToDate] = useState('');
  const [filterProject, setFilterProject] = useState('All');
  const [filterTask, setFilterTask] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQ, setSearchQ] = useState('');

  // Sync activeView with route prop
  useEffect(() => {
    setActiveView(initialView);
  }, [initialView]);

  // Sync location state editEntry when redirected to /timesheets/entry
  useEffect(() => {
    if (location.state?.editEntry) {
      setEditingEntry(location.state.editEntry);
    }
    if (location.state?.statusFilter) {
      setFilterStatus(location.state.statusFilter);
    }
  }, [location.state]);

  // Listen to auth & store updates
  useEffect(() => {
    const onAuth = () => setCurrentUser(getAuthUser());
    const onTs = () => setTimesheets(getStoredTimesheets());
    const onPrj = () => setProjects(getStoredProjects());
    const onTsk = () => setTasks(getStoredTasks());

    window.addEventListener('nexa_role_change', onAuth);
    window.addEventListener('storage', onAuth);
    window.addEventListener(TIMESHEETS_UPDATED_EVENT, onTs);
    window.addEventListener('nexa_projects_updated', onPrj);
    window.addEventListener('nexa_tasks_updated', onTsk);
    return () => {
      window.removeEventListener('nexa_role_change', onAuth);
      window.removeEventListener('storage', onAuth);
      window.removeEventListener(TIMESHEETS_UPDATED_EVENT, onTs);
      window.removeEventListener('nexa_projects_updated', onPrj);
      window.removeEventListener('nexa_tasks_updated', onTsk);
    };
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  // Projects assigned to current employee (or all projects for supervisor/admin)
  const assignableProjects = useMemo(() => {
    const isEmp = currentUser?.role === 'employee';
    if (!isEmp) return projects;
    const assigned = projects.filter(p =>
      p.leadEmpId === currentUser.empId ||
      p.team?.some(m => m.empId === currentUser.empId || m.name === currentUser.name) ||
      tasks.some(t => t.projectId === p.id && t.assigneeEmpId === currentUser.empId)
    );
    return assigned.length > 0 ? assigned : projects;
  }, [projects, tasks, currentUser]);

  // Tasks filtered by selected project in Entry form
  const formProjectTasks = useMemo(() => {
    if (!form.projectId) return [];
    const matched = tasks.filter(t => t.projectId === form.projectId);
    if (matched.length > 0) return matched;
    // Fallback: derive from milestones of selected project if project has no tasks yet
    const proj = projects.find(p => p.id === form.projectId);
    if (proj?.milestones?.length > 0) {
      return proj.milestones.map(m => ({
        id: m.id,
        title: `${m.code ? `${m.code}: ` : ''}${m.title}`,
        projectId: proj.id,
      }));
    }
    return [];
  }, [tasks, projects, form.projectId]);

  // Populate Entry form when editing an entry or initializing new entry
  useEffect(() => {
    if (editingEntry) {
      setForm({
        projectId: editingEntry.projectId || '',
        taskId: editingEntry.taskId || '',
        workDate: editingEntry.workDate || getTodayIso(),
        startTime: editingEntry.startTime || '09:00',
        endTime: editingEntry.endTime || '18:00',
        breakDuration: editingEntry.breakDuration ?? 60,
        workDescription: editingEntry.workDescription || '',
        attachment: editingEntry.attachment || null,
      });
      setFormErrors({});
    } else if (!form.projectId && assignableProjects.length > 0) {
      const firstProj = assignableProjects[0];
      const firstTasks = tasks.filter(t => t.projectId === firstProj.id);
      setForm(prev => ({
        ...prev,
        projectId: firstProj.id,
        taskId: firstTasks[0]?.id || '',
      }));
    }
  }, [editingEntry, assignableProjects, tasks]);

  // Live automatic working hours calculation
  const calcHours = useMemo(
    () => calculateWorkingHours(form.startTime, form.endTime, form.breakDuration),
    [form.startTime, form.endTime, form.breakDuration]
  );

  // Scoped timesheets for the current logged-in user
  const myTimesheets = useMemo(() => {
    return timesheets
      .filter(
        t =>
          t.employeeId === currentUser?.empId ||
          (t.employeeName && t.employeeName === currentUser?.name)
      )
      .sort((a, b) => (b.workDate || '').localeCompare(a.workDate || ''));
  }, [timesheets, currentUser]);

  // Dashboard Summary KPI metrics
  const kpi = useMemo(() => {
    const weekHrs = myTimesheets
      .filter(t => isInCurrentWeek(t.workDate) && t.status !== 'Rejected')
      .reduce((sum, t) => sum + (Number(t.totalHours) || 0), 0);

    const monthHrs = myTimesheets
      .filter(t => isInCurrentMonth(t.workDate) && t.status !== 'Rejected')
      .reduce((sum, t) => sum + (Number(t.totalHours) || 0), 0);

    const pendingList = myTimesheets.filter(t => isPendingStatus(t.status));
    const pendingHrs = pendingList.reduce((sum, t) => sum + (Number(t.totalHours) || 0), 0);

    const approvedList = myTimesheets.filter(t => t.status === 'Approved');
    const approvedHrs = approvedList.reduce((sum, t) => sum + (Number(t.totalHours) || 0), 0);

    const rejectedList = myTimesheets.filter(t => t.status === 'Rejected');

    return {
      weekHrs,
      monthHrs,
      pendingCount: pendingList.length,
      pendingHrs,
      approvedHrs,
      approvedCount: approvedList.length,
      rejectedCount: rejectedList.length,
    };
  }, [myTimesheets]);

  // Project hours breakdown for Dashboard right panel
  const projectSummary = useMemo(() => {
    const map = new Map();
    myTimesheets.forEach(t => {
      const key = t.projectName || 'Other';
      map.set(key, (map.get(key) || 0) + (Number(t.totalHours) || 0));
    });
    const rows = Array.from(map.entries())
      .map(([name, hours]) => ({ name, hours }))
      .sort((a, b) => b.hours - a.hours);
    const maxHours = rows[0]?.hours || 1;
    return rows.map(r => ({ ...r, pct: Math.round((r.hours / maxHours) * 100) }));
  }, [myTimesheets]);

  // History Task dropdown options dependent on Project filter
  const historyTaskOptions = useMemo(() => {
    const source = filterProject === 'All'
      ? myTimesheets
      : myTimesheets.filter(t => t.projectId === filterProject);
    const map = new Map();
    source.forEach(t => {
      if (t.taskId && t.taskName) map.set(t.taskId, t.taskName);
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [myTimesheets, filterProject]);

  // Filtered History rows
  const filteredHistory = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return myTimesheets.filter(item => {
      if (filterFromDate && item.workDate < filterFromDate) return false;
      if (filterToDate && item.workDate > filterToDate) return false;
      if (filterProject !== 'All' && item.projectId !== filterProject) return false;
      if (filterTask !== 'All' && item.taskId !== filterTask) return false;
      if (filterStatus !== 'All' && item.status !== filterStatus) return false;
      if (q) {
        const hit =
          (item.projectName || '').toLowerCase().includes(q) ||
          (item.taskName || '').toLowerCase().includes(q) ||
          (item.workDescription || '').toLowerCase().includes(q) ||
          (item.id || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [myTimesheets, filterFromDate, filterToDate, filterProject, filterTask, filterStatus, searchQ]);

  const switchView = (view, statePayload = null) => {
    setActiveView(view);
    const route =
      view === 'entry'
        ? '/timesheets/entry'
        : view === 'history'
        ? '/timesheets/history'
        : '/timesheets';
    navigate(route, statePayload ? { state: statePayload } : undefined);
  };

  const resetEntryForm = () => {
    setEditingEntry(null);
    const defaultProj = assignableProjects[0];
    const defaultTasks = defaultProj ? tasks.filter(t => t.projectId === defaultProj.id) : [];
    setForm({
      projectId: defaultProj?.id || '',
      taskId: defaultTasks[0]?.id || '',
      workDate: getTodayIso(),
      startTime: '09:00',
      endTime: '18:00',
      breakDuration: 60,
      workDescription: '',
      attachment: null,
    });
    setFormErrors({});
  };

  const handleStartNewEntry = () => {
    resetEntryForm();
    switchView('entry');
  };

  const handleEditEntry = (entry) => {
    if (!isEditableStatus(entry.status)) return;
    setDetailEntry(null);
    setEditingEntry(entry);
    switchView('entry', { editEntry: entry });
  };

  const handleProjectSelect = (projectId) => {
    const nextTasks = tasks.filter(t => t.projectId === projectId);
    const proj = projects.find(p => p.id === projectId);
    const fallbackTaskId = nextTasks[0]?.id || proj?.milestones?.[0]?.id || '';
    setForm(prev => ({
      ...prev,
      projectId,
      taskId: fallbackTaskId,
    }));
    setFormErrors(prev => ({ ...prev, projectId: '', taskId: '' }));
  };

  const handleAttachmentPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    setForm(prev => ({
      ...prev,
      attachment: { name: file.name, size: sizeLabel },
    }));
    e.target.value = '';
  };

  const validateForm = (actionType) => {
    const errs = {};
    if (!form.projectId) errs.projectId = 'Please select a project';
    if (!form.taskId) errs.taskId = 'Please select a task under the project';
    if (!form.workDate) errs.workDate = 'Work date is required';
    if (!form.startTime) errs.startTime = 'Start time is required';
    if (!form.endTime) errs.endTime = 'End time is required';
    if (!calcHours.valid) {
      errs.hours = calcHours.error || 'Working hours must be greater than zero';
    }
    if (actionType === 'submit' && !form.workDescription.trim()) {
      errs.workDescription = 'Please describe the work completed before submitting';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveEntry = (actionType) => {
    if (!validateForm(actionType)) return;
    const selectedProj = projects.find(p => p.id === form.projectId);
    const selectedTask = formProjectTasks.find(t => t.id === form.taskId);

    const payload = {
      id: editingEntry?.id,
      employeeId: currentUser?.empId || 'EMP-2041',
      employeeName: currentUser?.name || 'Priya Sundaram',
      department: currentUser?.dept || 'Design & UX',
      designation: currentUser?.designation || 'Employee',
      projectId: form.projectId,
      projectCode: selectedProj?.code || form.projectId,
      projectName: selectedProj?.name || 'Selected Project',
      taskId: form.taskId,
      taskName: selectedTask?.title || 'Project Task',
      workDate: form.workDate,
      startTime: form.startTime,
      endTime: form.endTime,
      breakDuration: parseInt(form.breakDuration, 10) || 0,
      totalHours: calcHours.hoursDecimal,
      workDescription: form.workDescription.trim() || 'Draft work log entry',
      attachment: form.attachment,
    };

    const wasRejected = editingEntry?.status === 'Rejected';
    const { updatedList } = upsertTimesheetEntry(payload, actionType, currentUser);
    setTimesheets(updatedList);
    resetEntryForm();
    switchView('history');

    if (actionType === 'submit') {
      flash(
        wasRejected
          ? 'Timesheet revised and resubmitted for manager approval.'
          : 'Timesheet submitted for manager approval.'
      );
    } else {
      flash('Timesheet saved as draft.');
    }
  };

  const handleDeleteDraft = (entry) => {
    if (entry.status !== 'Draft') return;
    if (!window.confirm(`Delete draft entry ${entry.id} for ${formatDateDDMMYY(entry.workDate)}?`)) return;
    const updated = deleteDraftTimesheet(entry.id);
    setTimesheets(updated);
    flash(`Draft ${entry.id} deleted.`);
  };

  const clearHistoryFilters = () => {
    setFilterFromDate('');
    setFilterToDate('');
    setFilterProject('All');
    setFilterTask('All');
    setFilterStatus('All');
    setSearchQ('');
  };

  return (
    <div className="ts-page">
      {/* Toast */}
      {toast && (
        <div className="ts-toast">
          <CheckCircle2 size={16} color="#10b981" />
          <span>{toast}</span>
          <button type="button" className="ts-toast-close" onClick={() => setToast('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="ts-header">
        <div>
          <h1 className="ts-title">
            <Timer size={22} color="#162b57" /> Timesheet Management
          </h1>
          <p className="ts-sub">
            Log daily effort against assigned project tasks, calculate net hours, and track supervisor approvals
          </p>
        </div>
        <div className="ts-header-actions">
          {activeView !== 'history' && (
            <button
              type="button"
              className="ts-btn ts-btn--ghost"
              onClick={() => switchView('history')}
            >
              <History size={15} /> Timesheet History
            </button>
          )}
          {activeView !== 'entry' && (
            <button
              type="button"
              className="ts-btn ts-btn--primary"
              onClick={handleStartNewEntry}
            >
              <PlusCircle size={15} /> Log Timesheet
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="ts-tabs-bar">
        <div className="ts-tabs">
          <button
            type="button"
            className={`ts-tab ${activeView === 'dashboard' ? 'ts-tab--active' : ''}`}
            onClick={() => switchView('dashboard')}
          >
            <LayoutDashboard size={15} /> My Timesheets
          </button>
          <button
            type="button"
            className={`ts-tab ${activeView === 'entry' ? 'ts-tab--active' : ''}`}
            onClick={() => {
              if (!editingEntry) resetEntryForm();
              switchView('entry');
            }}
          >
            <PlusCircle size={15} /> {editingEntry ? `Edit Entry (${editingEntry.id})` : 'Timesheet Entry'}
          </button>
          <button
            type="button"
            className={`ts-tab ${activeView === 'history' ? 'ts-tab--active' : ''}`}
            onClick={() => switchView('history')}
          >
            <History size={15} /> Timesheet History
            <span className="ts-tab-badge">{myTimesheets.length}</span>
          </button>
        </div>
        <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
          Employee: <span style={{ color: '#162b57' }}>{currentUser?.name}</span> ({currentUser?.empId})
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          VIEW 1: EMPLOYEE TIMESHEET DASHBOARD
         ═══════════════════════════════════════════════════ */}
      {activeView === 'dashboard' && (
        <>
          {/* 5 Summary Cards */}
          <div className="ts-kpi-grid">
            <div className="ts-kpi-card">
              <div className="ts-kpi-icon" style={{ background: '#eff6ff', color: '#162b57' }}>
                <Clock size={20} />
              </div>
              <div>
                <div className="ts-kpi-val">{kpi.weekHrs.toFixed(2)} hrs</div>
                <div className="ts-kpi-lbl">Total Hours This Week</div>
                <div className="ts-kpi-sub">Target: 40.00 hrs/week</div>
              </div>
            </div>

            <div className="ts-kpi-card">
              <div className="ts-kpi-icon" style={{ background: '#f0f9ff', color: '#0284c7' }}>
                <CalendarDays size={20} />
              </div>
              <div>
                <div className="ts-kpi-val">{kpi.monthHrs.toFixed(2)} hrs</div>
                <div className="ts-kpi-lbl">Total Hours This Month</div>
                <div className="ts-kpi-sub">Submitted, Draft & Approved</div>
              </div>
            </div>

            <div
              className="ts-kpi-card ts-kpi-card--clickable"
              onClick={() => {
                setFilterStatus('Submitted');
                switchView('history', { statusFilter: 'Submitted' });
              }}
              title="Click to filter pending entries"
            >
              <div className="ts-kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                <Hourglass size={20} />
              </div>
              <div>
                <div className="ts-kpi-val">{kpi.pendingCount}</div>
                <div className="ts-kpi-lbl">Pending Approval</div>
                <div className="ts-kpi-sub">{kpi.pendingHrs.toFixed(2)} hrs awaiting review</div>
              </div>
            </div>

            <div
              className="ts-kpi-card ts-kpi-card--clickable"
              onClick={() => {
                setFilterStatus('Approved');
                switchView('history', { statusFilter: 'Approved' });
              }}
              title="Click to view approved entries"
            >
              <div className="ts-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                <CheckCircle2 size={20} />
              </div>
              <div>
                <div className="ts-kpi-val">{kpi.approvedHrs.toFixed(2)} hrs</div>
                <div className="ts-kpi-lbl">Approved Hours</div>
                <div className="ts-kpi-sub">{kpi.approvedCount} approved entries</div>
              </div>
            </div>

            <div
              className="ts-kpi-card ts-kpi-card--clickable"
              onClick={() => {
                setFilterStatus('Rejected');
                switchView('history', { statusFilter: 'Rejected' });
              }}
              title="Click to fix rejected entries"
            >
              <div className="ts-kpi-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
                <XCircle size={20} />
              </div>
              <div>
                <div className="ts-kpi-val" style={{ color: kpi.rejectedCount > 0 ? '#dc2626' : '#0f172a' }}>
                  {kpi.rejectedCount}
                </div>
                <div className="ts-kpi-lbl">Rejected Entries</div>
                <div className="ts-kpi-sub">
                  {kpi.rejectedCount > 0 ? 'Requires correction & resubmit' : 'No rejected timesheets'}
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Notice for Rejected Entries */}
          {kpi.rejectedCount > 0 && (
            <div className="ts-alert-banner ts-alert-banner--danger">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertTriangle size={18} />
                <span>
                  You have <strong>{kpi.rejectedCount}</strong> rejected timesheet {kpi.rejectedCount === 1 ? 'entry' : 'entries'}. Review manager comments, correct the log, and resubmit for approval.
                </span>
              </div>
              <button
                type="button"
                className="ts-btn ts-btn--danger"
                style={{ padding: '7px 12px', fontSize: 12 }}
                onClick={() => {
                  const firstRejected = myTimesheets.find(t => t.status === 'Rejected');
                  if (firstRejected) handleEditEntry(firstRejected);
                }}
              >
                <Edit2 size={13} /> Edit Rejected Entry
              </button>
            </div>
          )}

          {/* Dashboard Two-Column Workspace */}
          <div className="ts-dash-grid">
            {/* Recent Activity Table */}
            <div className="ts-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="ts-card-head" style={{ padding: '16px 20px', marginBottom: 0 }}>
                <h3 className="ts-card-title">
                  <History size={16} color="#162b57" /> Recent Timesheet Entries
                </h3>
                <button
                  type="button"
                  className="ts-btn ts-btn--ghost"
                  style={{ padding: '6px 12px', fontSize: 12 }}
                  onClick={() => switchView('history')}
                >
                  View All History <ArrowRight size={13} />
                </button>
              </div>
              <div className="ts-table-responsive">
                <table className="ts-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Project & task</th>
                      <th>Hours</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myTimesheets.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                          No timesheets logged yet. Click &ldquo;Log Timesheet&rdquo; to add your first task entry.
                        </td>
                      </tr>
                    ) : (
                      myTimesheets.slice(0, 6).map(item => {
                        const editable = isEditableStatus(item.status);
                        return (
                          <tr key={item.id}>
                            <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                              {formatDateDDMMYY(item.workDate)}
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, color: '#162b57', fontSize: 12.5 }}>
                                {item.projectName}
                              </div>
                              <div style={{ fontSize: 12, color: '#64748b' }}>{item.taskName}</div>
                            </td>
                            <td style={{ whiteSpace: 'nowrap', fontWeight: 700 }}>
                              {formatHours(item.totalHours)}
                            </td>
                            <td>
                              <TimesheetStatusBadge
                                status={item.status}
                                correctionRequested={item.correctionRequested}
                              />
                            </td>
                            <td>
                              <div className="ts-actions">
                                <button
                                  type="button"
                                  className="ts-icon-btn"
                                  title="View Details"
                                  onClick={() => setDetailEntry(item)}
                                >
                                  <Eye size={14} />
                                </button>
                                {editable ? (
                                  <button
                                    type="button"
                                    className="ts-icon-btn"
                                    title={item.status === 'Rejected' ? 'Edit & Resubmit' : 'Edit Draft'}
                                    onClick={() => handleEditEntry(item)}
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="ts-icon-btn"
                                    disabled
                                    title={item.status === 'Approved' ? 'Approved entry is read-only' : `${item.status} entry locked`}
                                  >
                                    <Lock size={13} />
                                  </button>
                                )}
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

            {/* Project Allocation Breakdown */}
            <div className="ts-card">
              <div className="ts-card-head">
                <h3 className="ts-card-title">
                  <FolderKanban size={16} color="#162b57" /> Hours by Project
                </h3>
                <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                  {projectSummary.length} Projects
                </span>
              </div>

              {projectSummary.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                  Log time against projects to see effort breakdown.
                </div>
              ) : (
                <div>
                  {projectSummary.map(row => (
                    <div key={row.name} className="ts-proj-bar-row">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                        <strong style={{ color: '#0f172a' }}>{row.name}</strong>
                        <span style={{ color: '#162b57', fontWeight: 700 }}>{row.hours.toFixed(2)} hrs</span>
                      </div>
                      <div className="ts-proj-bar-track">
                        <div className="ts-proj-bar-fill" style={{ width: `${row.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div
                style={{
                  marginTop: 16,
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: 12, color: '#475569' }}>
                  Ready to log today&apos;s task hours?
                </div>
                <button
                  type="button"
                  className="ts-btn ts-btn--primary"
                  style={{ padding: '7px 12px', fontSize: 12 }}
                  onClick={handleStartNewEntry}
                >
                  <PlusCircle size={13} /> New Entry
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ═══════════════════════════════════════════════════
          VIEW 2: TIMESHEET ENTRY SCREEN
         ═══════════════════════════════════════════════════ */}
      {activeView === 'entry' && (
        <div className="ts-card">
          <div className="ts-card-head">
            <div>
              <h3 className="ts-card-title">
                <Clock size={17} color="#162b57" />
                {editingEntry
                  ? `Edit Timesheet Entry (${editingEntry.id})`
                  : 'New Timesheet Entry Against Task'}
              </h3>
              <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                Select an assigned project and task, enter shift timings & break duration, and working hours calculate automatically.
              </p>
            </div>
            {editingEntry && (
              <TimesheetStatusBadge
                status={editingEntry.status}
                correctionRequested={editingEntry.correctionRequested}
              />
            )}
          </div>

          {editingEntry?.status === 'Rejected' && (editingEntry.rejectionReason || editingEntry.managerComments) && (
            <div className="ts-alert-banner ts-alert-banner--danger" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong style={{ display: 'block' }}>
                    Manager Feedback ({editingEntry.reviewerName || 'Supervisor'}):
                  </strong>
                  <span>{editingEntry.rejectionReason || editingEntry.managerComments}</span>
                </div>
              </div>
            </div>
          )}

          <div className="ts-form-grid">
            {/* Employee Name */}
            <div className="ts-field">
              <label className="ts-label">Employee Name</label>
              <input
                type="text"
                className="ts-input ts-input--readonly"
                value={currentUser?.name || 'Priya Sundaram'}
                readOnly
                disabled
              />
            </div>

            {/* Employee ID */}
            <div className="ts-field">
              <label className="ts-label">Employee ID</label>
              <input
                type="text"
                className="ts-input ts-input--readonly"
                value={currentUser?.empId || 'EMP-2041'}
                readOnly
                disabled
              />
            </div>

            {/* Work Date */}
            <div className="ts-field">
              <label className="ts-label">
                Work Date <span className="ts-req">*</span>
              </label>
              <input
                type="date"
                className={`ts-input ${formErrors.workDate ? 'ts-input--error' : ''}`}
                value={form.workDate}
                onChange={e => {
                  setForm(prev => ({ ...prev, workDate: e.target.value }));
                  setFormErrors(prev => ({ ...prev, workDate: '' }));
                }}
              />
              {formErrors.workDate && <span className="ts-field-error">{formErrors.workDate}</span>}
            </div>

            {/* Project Name Dropdown */}
            <div className="ts-field">
              <label className="ts-label">
                Project Name <span className="ts-req">*</span>
              </label>
              <select
                className={`ts-select ${formErrors.projectId ? 'ts-input--error' : ''}`}
                value={form.projectId}
                onChange={e => handleProjectSelect(e.target.value)}
              >
                <option value="">-- Select Assigned Project --</option>
                {assignableProjects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.code ? `[${p.code}] ` : ''}{p.name}
                  </option>
                ))}
              </select>
              {formErrors.projectId && <span className="ts-field-error">{formErrors.projectId}</span>}
            </div>

            {/* Task Name Dropdown (dependent on selected project) */}
            <div className="ts-field ts-field--span-2">
              <label className="ts-label">
                Task Name <span className="ts-req">*</span>
              </label>
              <select
                className={`ts-select ${formErrors.taskId ? 'ts-input--error' : ''}`}
                value={form.taskId}
                disabled={!form.projectId}
                onChange={e => {
                  setForm(prev => ({ ...prev, taskId: e.target.value }));
                  setFormErrors(prev => ({ ...prev, taskId: '' }));
                }}
              >
                <option value="">
                  {formProjectTasks.length > 0 ? '-- Select Task Under Project --' : '-- No Tasks Available for Project --'}
                </option>
                {formProjectTasks.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                    {t.assigneeEmpId === currentUser?.empId ? ' (Assigned to You)' : ''}
                  </option>
                ))}
              </select>
              {formErrors.taskId && <span className="ts-field-error">{formErrors.taskId}</span>}
            </div>

            {/* Start Time */}
            <div className="ts-field">
              <label className="ts-label">
                Start Time <span className="ts-req">*</span>
              </label>
              <input
                type="time"
                className={`ts-input ${formErrors.startTime ? 'ts-input--error' : ''}`}
                value={form.startTime}
                onChange={e => {
                  setForm(prev => ({ ...prev, startTime: e.target.value }));
                  setFormErrors(prev => ({ ...prev, startTime: '', hours: '' }));
                }}
              />
              {formErrors.startTime && <span className="ts-field-error">{formErrors.startTime}</span>}
            </div>

            {/* End Time */}
            <div className="ts-field">
              <label className="ts-label">
                End Time <span className="ts-req">*</span>
              </label>
              <input
                type="time"
                className={`ts-input ${formErrors.endTime ? 'ts-input--error' : ''}`}
                value={form.endTime}
                onChange={e => {
                  setForm(prev => ({ ...prev, endTime: e.target.value }));
                  setFormErrors(prev => ({ ...prev, endTime: '', hours: '' }));
                }}
              />
              {formErrors.endTime && <span className="ts-field-error">{formErrors.endTime}</span>}
            </div>

            {/* Break Duration */}
            <div className="ts-field">
              <label className="ts-label">Break Duration (Minutes)</label>
              <input
                type="number"
                min="0"
                max="300"
                step="5"
                className="ts-input"
                value={form.breakDuration}
                onChange={e => {
                  setForm(prev => ({ ...prev, breakDuration: Math.max(0, Number(e.target.value) || 0) }));
                  setFormErrors(prev => ({ ...prev, hours: '' }));
                }}
              />
              <div className="ts-break-chips">
                {[0, 15, 30, 45, 60].map(mins => (
                  <button
                    key={mins}
                    type="button"
                    className={`ts-chip ${Number(form.breakDuration) === mins ? 'ts-chip--active' : ''}`}
                    onClick={() => setForm(prev => ({ ...prev, breakDuration: mins }))}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            {/* Total Working Hours (Auto-Calculated) */}
            <div className="ts-field ts-field--span-3">
              <label className="ts-label">Total Working Hours (Auto-Calculated)</label>
              <div className={`ts-hours-box ${!calcHours.valid ? 'ts-hours-box--invalid' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Clock size={17} />
                  <span className="ts-hours-val">
                    {calcHours.valid ? calcHours.formatted : 'Invalid Time Range'}
                  </span>
                </div>
                <span className="ts-hours-hm">
                  {calcHours.valid
                    ? `Net Effort: ${calcHours.formattedHM} (after ${form.breakDuration || 0}m break)`
                    : calcHours.error}
                </span>
              </div>
              {formErrors.hours && <span className="ts-field-error">{formErrors.hours}</span>}
            </div>

            {/* Work Description */}
            <div className="ts-field ts-field--span-3">
              <label className="ts-label">
                Work Description <span className="ts-req">*</span>
              </label>
              <textarea
                rows={4}
                className={`ts-textarea ${formErrors.workDescription ? 'ts-input--error' : ''}`}
                placeholder="Summarize key deliverables completed, testing carried out, or blockers encountered..."
                value={form.workDescription}
                onChange={e => {
                  setForm(prev => ({ ...prev, workDescription: e.target.value }));
                  setFormErrors(prev => ({ ...prev, workDescription: '' }));
                }}
              />
              {formErrors.workDescription && (
                <span className="ts-field-error">{formErrors.workDescription}</span>
              )}
            </div>

            {/* Attachment Upload (UI only) */}
            <div className="ts-field ts-field--span-3">
              <label className="ts-label">Attachment Upload (Optional supporting artifact)</label>
              <div className="ts-upload-zone">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <label className="ts-btn ts-btn--outline" style={{ cursor: 'pointer', padding: '7px 13px', fontSize: 12.5 }}>
                    <Upload size={14} /> Choose File
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.csv,.xlsx"
                      style={{ display: 'none' }}
                      onChange={handleAttachmentPick}
                    />
                  </label>
                  <span style={{ fontSize: 12, color: '#64748b' }}>
                    Supports PDF, PNG, JPG, DOCX, CSV (UI preview only)
                  </span>
                </div>

                {form.attachment && (
                  <div className="ts-upload-file">
                    <Paperclip size={14} />
                    <span>{form.attachment.name}</span>
                    <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>
                      ({form.attachment.size})
                    </span>
                    <button
                      type="button"
                      className="ts-icon-btn ts-icon-btn--reject"
                      style={{ width: 22, height: 22 }}
                      title="Remove attachment"
                      onClick={() => setForm(prev => ({ ...prev, attachment: null }))}
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Entry Action Buttons */}
          <div className="ts-form-footer">
            <button
              type="button"
              className="ts-btn ts-btn--ghost"
              onClick={() => {
                resetEntryForm();
                switchView('history');
              }}
            >
              <X size={15} /> Cancel
            </button>
            <button
              type="button"
              className="ts-btn ts-btn--outline"
              onClick={() => handleSaveEntry('draft')}
            >
              <Save size={15} /> Save as Draft
            </button>
            <button
              type="button"
              className="ts-btn ts-btn--primary"
              onClick={() => handleSaveEntry('submit')}
            >
              <Send size={15} />
              {editingEntry?.status === 'Rejected' ? 'Resubmit for Approval' : 'Submit for Approval'}
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          VIEW 3: TIMESHEET HISTORY TABLE
         ═══════════════════════════════════════════════════ */}
      {activeView === 'history' && (
        <>
          {/* Filters Toolbar */}
          <div className="ts-filters-bar">
            <div className="ts-filter-item ts-filter-item--sm">
              <span className="ts-filter-lbl">From date</span>
              <input
                type="date"
                className="ts-input"
                value={filterFromDate}
                onChange={e => setFilterFromDate(e.target.value)}
              />
            </div>

            <div className="ts-filter-item ts-filter-item--sm">
              <span className="ts-filter-lbl">To date</span>
              <input
                type="date"
                className="ts-input"
                value={filterToDate}
                onChange={e => setFilterToDate(e.target.value)}
              />
            </div>

            <div className="ts-filter-item">
              <span className="ts-filter-lbl">Project</span>
              <select
                className="ts-select"
                value={filterProject}
                onChange={e => {
                  setFilterProject(e.target.value);
                  setFilterTask('All');
                }}
              >
                <option value="All">All Projects</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="ts-filter-item">
              <span className="ts-filter-lbl">Task</span>
              <select
                className="ts-select"
                value={filterTask}
                onChange={e => setFilterTask(e.target.value)}
              >
                <option value="All">All Tasks</option>
                {historyTaskOptions.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>

            <div className="ts-filter-item ts-filter-item--sm">
              <span className="ts-filter-lbl">Status</span>
              <select
                className="ts-select"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                {TIMESHEET_STATUSES.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="ts-filter-item ts-filter-item--search">
              <span className="ts-filter-lbl">Search</span>
              <div style={{ position: 'relative' }}>
                <Search
                  size={14}
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                />
                <input
                  type="text"
                  className="ts-input"
                  style={{ paddingLeft: 32 }}
                  placeholder="Search description, task, ID..."
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                />
              </div>
            </div>

            <button
              type="button"
              className="ts-btn ts-btn--ghost"
              style={{ height: 38, padding: '0 12px' }}
              onClick={clearHistoryFilters}
              title="Reset all filters"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          {/* Professional Data Table */}
          <div className="ts-table-card">
            <div className="ts-table-responsive">
              <table className="ts-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Project</th>
                    <th>Task</th>
                    <th>Start time</th>
                    <th>End time</th>
                    <th>Total hours</th>
                    <th>Work description</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                        <Filter size={18} style={{ display: 'inline', marginBottom: 4 }} /> No timesheet records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map(item => {
                      const canEdit = isEditableStatus(item.status);
                      const isDraft = item.status === 'Draft';
                      return (
                        <tr key={item.id}>
                          <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                            <div>{formatDateDDMMYY(item.workDate)}</div>
                            <span style={{ fontSize: 11, color: '#94a3b8' }}>{item.id}</span>
                          </td>
                          <td>
                            {item.projectCode && <span className="ts-code-badge">{item.projectCode}</span>}
                            <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 12.5 }}>
                              {item.projectName}
                            </div>
                          </td>
                          <td style={{ maxWidth: 210 }}>
                            <div style={{ fontWeight: 500, color: '#334155', fontSize: 12.5 }}>
                              {item.taskName}
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>{item.startTime}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>{item.endTime}</td>
                          <td style={{ whiteSpace: 'nowrap', fontWeight: 700, color: '#162b57' }}>
                            {formatHours(item.totalHours)}
                          </td>
                          <td>
                            <div className="ts-desc-cell" title={item.workDescription}>
                              {item.workDescription}
                            </div>
                          </td>
                          <td>
                            <TimesheetStatusBadge
                              status={item.status}
                              correctionRequested={item.correctionRequested}
                            />
                          </td>
                          <td>
                            <div className="ts-actions">
                              <button
                                type="button"
                                className="ts-icon-btn"
                                title="View Details"
                                onClick={() => setDetailEntry(item)}
                              >
                                <Eye size={14} />
                              </button>
                              {canEdit ? (
                                <button
                                  type="button"
                                  className="ts-icon-btn"
                                  title={item.status === 'Rejected' ? 'Edit & Resubmit Rejected Entry' : 'Edit Draft Entry'}
                                  onClick={() => handleEditEntry(item)}
                                >
                                  <Edit2 size={14} />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="ts-icon-btn"
                                  disabled
                                  title={item.status === 'Approved' ? 'Approved entries are read-only' : `${item.status} entries cannot be edited`}
                                >
                                  <Lock size={13} />
                                </button>
                              )}
                              {isDraft && (
                                <button
                                  type="button"
                                  className="ts-icon-btn ts-icon-btn--reject"
                                  title="Delete Draft"
                                  onClick={() => handleDeleteDraft(item)}
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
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
        </>
      )}

      {/* Details Modal */}
      <TimesheetDetailModal
        entry={detailEntry}
        onClose={() => setDetailEntry(null)}
        onEdit={handleEditEntry}
      />
    </div>
  );
}
