import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, LayoutDashboard, Hourglass, History,
  FileCheck2, CheckCircle2, XCircle, Clock, Eye,
  RotateCcw, Search, X, AlertTriangle, ShieldAlert,
  Users
} from 'lucide-react';
import { getStoredProjects } from '../utils/projectTaskStore';
import {
  getStoredTimesheets,
  reviewTimesheetEntry,
  formatDateDDMMYY,
  formatHours,
  isPendingStatus,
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
  return { role: 'supervisor', name: 'Vikram Malhotra', empId: 'EMP-1002' };
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('') || 'U';
}

export default function TimesheetApproval({ initialView = 'dashboard' }) {
  const [currentUser, setCurrentUser] = useState(() => getAuthUser());
  const [timesheets, setTimesheets] = useState(() => getStoredTimesheets());
  const [projects, setProjects] = useState(() => getStoredProjects());
  const [activeView, setActiveView] = useState(initialView);
  const [toast, setToast] = useState('');

  // Filters
  const [filterEmployee, setFilterEmployee] = useState('All');
  const [filterProject, setFilterProject] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterFromDate, setFilterFromDate] = useState('');
  const [filterToDate, setFilterToDate] = useState('');
  const [searchQ, setSearchQ] = useState('');

  // Modals
  const [reviewEntry, setReviewEntry] = useState(null);
  const [reasonModal, setReasonModal] = useState(null); // { entry, mode: 'reject' | 'correction' }
  const [reasonText, setReasonText] = useState('');
  const [reasonError, setReasonError] = useState('');

  useEffect(() => {
    setActiveView(initialView);
    setFilterStatus('All');
  }, [initialView]);

  useEffect(() => {
    const onAuth = () => setCurrentUser(getAuthUser());
    const onTs = () => setTimesheets(getStoredTimesheets());
    const onPrj = () => setProjects(getStoredProjects());

    window.addEventListener('nexa_role_change', onAuth);
    window.addEventListener('storage', onAuth);
    window.addEventListener(TIMESHEETS_UPDATED_EVENT, onTs);
    window.addEventListener('nexa_projects_updated', onPrj);
    return () => {
      window.removeEventListener('nexa_role_change', onAuth);
      window.removeEventListener('storage', onAuth);
      window.removeEventListener(TIMESHEETS_UPDATED_EVENT, onTs);
      window.removeEventListener('nexa_projects_updated', onPrj);
    };
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  // Non-draft submissions visible to Manager/Supervisor
  const submittedEntries = useMemo(() => {
    return timesheets
      .filter(t => t.status !== 'Draft')
      .sort((a, b) => (b.submittedDate || b.workDate || '').localeCompare(a.submittedDate || a.workDate || ''));
  }, [timesheets]);

  // Unique employees for filter dropdown
  const employeeOptions = useMemo(() => {
    const map = new Map();
    submittedEntries.forEach(t => {
      if (t.employeeId && t.employeeName) map.set(t.employeeId, t.employeeName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [submittedEntries]);

  // 5 Summary KPI Metrics
  const kpi = useMemo(() => {
    const totalSubmissions = submittedEntries.length;
    const pendingList = submittedEntries.filter(t => isPendingStatus(t.status));
    const approvedList = submittedEntries.filter(t => t.status === 'Approved');
    const rejectedList = submittedEntries.filter(t => t.status === 'Rejected');
    const totalTeamHours = submittedEntries
      .filter(t => t.status !== 'Rejected')
      .reduce((sum, t) => sum + (Number(t.totalHours) || 0), 0);

    return {
      totalSubmissions,
      pendingCount: pendingList.length,
      approvedCount: approvedList.length,
      rejectedCount: rejectedList.length,
      totalTeamHours,
    };
  }, [submittedEntries]);

  // View-scoped + filtered table rows
  const filteredRows = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return submittedEntries.filter(item => {
      if (activeView === 'pending' && !isPendingStatus(item.status)) return false;
      if (activeView === 'history' && isPendingStatus(item.status)) return false;

      if (filterEmployee !== 'All' && item.employeeId !== filterEmployee) return false;
      if (filterProject !== 'All' && item.projectId !== filterProject) return false;
      if (filterStatus !== 'All' && item.status !== filterStatus) return false;
      if (filterFromDate && item.workDate < filterFromDate) return false;
      if (filterToDate && item.workDate > filterToDate) return false;

      if (q) {
        const hit =
          (item.employeeName || '').toLowerCase().includes(q) ||
          (item.employeeId || '').toLowerCase().includes(q) ||
          (item.projectName || '').toLowerCase().includes(q) ||
          (item.taskName || '').toLowerCase().includes(q) ||
          (item.workDescription || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    submittedEntries,
    activeView,
    filterEmployee,
    filterProject,
    filterStatus,
    filterFromDate,
    filterToDate,
    searchQ,
  ]);

  const switchView = (view) => {
    setActiveView(view);
    setFilterStatus('All');
  };

  // Approval Actions
  const handleApprove = (entry) => {
    const updated = reviewTimesheetEntry(entry.id, {
      action: 'approve',
      comment: `Verified ${formatHours(entry.totalHours)} on ${entry.taskName}. Approved.`,
      reviewer: currentUser,
    });
    setTimesheets(updated);
    if (reviewEntry?.id === entry.id) {
      setReviewEntry(updated.find(t => t.id === entry.id) || null);
    }
    flash(`Approved ${entry.employeeName}'s timesheet (${entry.id}).`);
  };

  const handleMarkUnderReview = (entry) => {
    const updated = reviewTimesheetEntry(entry.id, {
      action: 'under_review',
      comment: 'Moved to Under Review for detailed verification.',
      reviewer: currentUser,
    });
    setTimesheets(updated);
    if (reviewEntry?.id === entry.id) {
      setReviewEntry(updated.find(t => t.id === entry.id) || null);
    }
    flash(`${entry.id} marked Under Review.`);
  };

  const openReasonPopup = (entry, mode) => {
    setReasonModal({ entry, mode });
    setReasonText('');
    setReasonError('');
  };

  const handleConfirmReason = (e) => {
    e.preventDefault();
    if (!reasonText.trim()) {
      setReasonError(
        reasonModal.mode === 'reject'
          ? 'Please enter a rejection reason before confirming.'
          : 'Please specify what needs to be corrected.'
      );
      return;
    }
    const { entry, mode } = reasonModal;
    const updated = reviewTimesheetEntry(entry.id, {
      action: mode === 'reject' ? 'reject' : 'correction',
      comment: reasonText.trim(),
      reviewer: currentUser,
    });
    setTimesheets(updated);
    setReasonModal(null);
    if (reviewEntry?.id === entry.id) {
      setReviewEntry(updated.find(t => t.id === entry.id) || null);
    }
    flash(
      mode === 'reject'
        ? `Rejected ${entry.employeeName}'s timesheet (${entry.id}).`
        : `Requested correction from ${entry.employeeName} on ${entry.id}.`
    );
  };

  const resetFilters = () => {
    setFilterEmployee('All');
    setFilterProject('All');
    setFilterStatus('All');
    setFilterFromDate('');
    setFilterToDate('');
    setSearchQ('');
  };

  // Role guard: Supervisor / Manager / Admin authorized
  const isManagerRole =
    currentUser?.role === 'supervisor' ||
    currentUser?.role === 'manager' ||
    currentUser?.role === 'admin';

  if (!isManagerRole) {
    return (
      <div
        style={{
          maxWidth: 540,
          margin: '48px auto',
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
          padding: 32,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: '#fef2f2',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}
        >
          <ShieldAlert size={30} color="#dc2626" />
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
          Manager Authorization Required
        </h2>
        <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 20 }}>
          Timesheet Approval & Review is restricted to Team Supervisors and Admins.
        </p>
        <Link to="/timesheets" className="ts-btn ts-btn--primary">
          Go to My Timesheets
        </Link>
      </div>
    );
  }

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
            <ShieldCheck size={22} color="#162b57" /> Timesheet Approval &amp; Review
          </h1>
          <p className="ts-sub">
            Review employee project time logs, inspect task descriptions, approve hours, or request corrections
          </p>
        </div>
        <div className="ts-header-actions">
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: 9,
              fontSize: 12,
              fontWeight: 700,
              color: '#162b57',
            }}
          >
            <Users size={14} /> Reviewer: {currentUser?.name}
          </span>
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
            <LayoutDashboard size={15} /> Approval Dashboard
            <span className="ts-tab-badge">{kpi.totalSubmissions}</span>
          </button>
          <button
            type="button"
            className={`ts-tab ${activeView === 'pending' ? 'ts-tab--active' : ''}`}
            onClick={() => switchView('pending')}
          >
            <Hourglass size={15} /> Pending Reviews
            <span className="ts-tab-badge">{kpi.pendingCount}</span>
          </button>
          <button
            type="button"
            className={`ts-tab ${activeView === 'history' ? 'ts-tab--active' : ''}`}
            onClick={() => switchView('history')}
          >
            <History size={15} /> Approval History
            <span className="ts-tab-badge">{kpi.approvedCount + kpi.rejectedCount}</span>
          </button>
        </div>
      </div>

      {/* 5 Summary Cards */}
      <div className="ts-kpi-grid">
        <div
          className="ts-kpi-card ts-kpi-card--clickable"
          onClick={() => switchView('dashboard')}
        >
          <div className="ts-kpi-icon" style={{ background: '#eff6ff', color: '#162b57' }}>
            <FileCheck2 size={20} />
          </div>
          <div>
            <div className="ts-kpi-val">{kpi.totalSubmissions}</div>
            <div className="ts-kpi-lbl">Total Submissions</div>
            <div className="ts-kpi-sub">All team entries</div>
          </div>
        </div>

        <div
          className="ts-kpi-card ts-kpi-card--clickable"
          onClick={() => switchView('pending')}
        >
          <div className="ts-kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Hourglass size={20} />
          </div>
          <div>
            <div className="ts-kpi-val" style={{ color: kpi.pendingCount > 0 ? '#b45309' : '#0f172a' }}>
              {kpi.pendingCount}
            </div>
            <div className="ts-kpi-lbl">Pending Reviews</div>
            <div className="ts-kpi-sub">Submitted, Under Review, Resubmitted</div>
          </div>
        </div>

        <div
          className="ts-kpi-card ts-kpi-card--clickable"
          onClick={() => {
            setActiveView('history');
            setFilterStatus('Approved');
          }}
        >
          <div className="ts-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="ts-kpi-val">{kpi.approvedCount}</div>
            <div className="ts-kpi-lbl">Approved</div>
            <div className="ts-kpi-sub">Verified team logs</div>
          </div>
        </div>

        <div
          className="ts-kpi-card ts-kpi-card--clickable"
          onClick={() => {
            setActiveView('history');
            setFilterStatus('Rejected');
          }}
        >
          <div className="ts-kpi-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
            <XCircle size={20} />
          </div>
          <div>
            <div className="ts-kpi-val">{kpi.rejectedCount}</div>
            <div className="ts-kpi-lbl">Rejected</div>
            <div className="ts-kpi-sub">Sent back for revision</div>
          </div>
        </div>

        <div className="ts-kpi-card">
          <div className="ts-kpi-icon" style={{ background: '#f0f9ff', color: '#0284c7' }}>
            <Clock size={20} />
          </div>
          <div>
            <div className="ts-kpi-val">{kpi.totalTeamHours.toFixed(2)} hrs</div>
            <div className="ts-kpi-lbl">Total Team Hours</div>
            <div className="ts-kpi-sub">Pending + Approved effort</div>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="ts-filters-bar">
        <div className="ts-filter-item">
          <span className="ts-filter-lbl">Employee</span>
          <select
            className="ts-select"
            value={filterEmployee}
            onChange={e => setFilterEmployee(e.target.value)}
          >
            <option value="All">All Employees</option>
            {employeeOptions.map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({emp.id})
              </option>
            ))}
          </select>
        </div>

        <div className="ts-filter-item">
          <span className="ts-filter-lbl">Project</span>
          <select
            className="ts-select"
            value={filterProject}
            onChange={e => setFilterProject(e.target.value)}
          >
            <option value="All">All Projects</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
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
            {activeView === 'pending' ? (
              <>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Resubmitted">Resubmitted</option>
              </>
            ) : activeView === 'history' ? (
              <>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </>
            ) : (
              <>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Resubmitted">Resubmitted</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </>
            )}
          </select>
        </div>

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
              placeholder="Search employee, task, description..."
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          className="ts-btn ts-btn--ghost"
          style={{ height: 38, padding: '0 12px' }}
          onClick={resetFilters}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* Approval Management Data Table */}
      <div className="ts-table-card">
        <div className="ts-table-responsive">
          <table className="ts-table">
            <thead>
              <tr>
                <th>Employee name</th>
                <th>Employee id</th>
                <th>Project</th>
                <th>Task</th>
                <th>Work date</th>
                <th>Reported hours</th>
                <th>Work description</th>
                <th>Submitted date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                    {activeView === 'pending'
                      ? 'All caught up! No pending timesheets awaiting review.'
                      : 'No timesheet submissions matched your filter criteria.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map(item => {
                  const canReview = isPendingStatus(item.status);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="ts-emp-cell">
                          <span className="ts-avatar">{getInitials(item.employeeName)}</span>
                          <div>
                            <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 13 }}>
                              {item.employeeName}
                            </div>
                            <div style={{ fontSize: 11.5, color: '#64748b' }}>{item.department}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="ts-code-badge">{item.employeeId}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#162b57', fontSize: 12.5 }}>
                          {item.projectName}
                        </div>
                        {item.projectCode && (
                          <div style={{ fontSize: 11, color: '#64748b' }}>{item.projectCode}</div>
                        )}
                      </td>
                      <td style={{ maxWidth: 190 }}>
                        <div style={{ fontWeight: 500, fontSize: 12.5, color: '#334155' }}>
                          {item.taskName}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                        {formatDateDDMMYY(item.workDate)}
                      </td>
                      <td style={{ whiteSpace: 'nowrap', fontWeight: 700, color: '#162b57' }}>
                        <div>{formatHours(item.totalHours)}</div>
                        <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>
                          {item.startTime}–{item.endTime}
                        </span>
                      </td>
                      <td>
                        <div className="ts-desc-cell" title={item.workDescription}>
                          {item.workDescription}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: '#475569' }}>
                        {formatDateDDMMYY(item.submittedDate)}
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
                            onClick={() => setReviewEntry(item)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="ts-icon-btn ts-icon-btn--approve"
                            title={canReview ? 'Approve' : 'Already reviewed'}
                            disabled={!canReview}
                            onClick={() => handleApprove(item)}
                          >
                            <CheckCircle2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="ts-icon-btn ts-icon-btn--reject"
                            title={canReview ? 'Reject' : 'Already reviewed'}
                            disabled={!canReview}
                            onClick={() => openReasonPopup(item, 'reject')}
                          >
                            <XCircle size={14} />
                          </button>
                          <button
                            type="button"
                            className="ts-icon-btn ts-icon-btn--warn"
                            title={canReview ? 'Request Correction' : 'Already reviewed'}
                            disabled={!canReview}
                            onClick={() => openReasonPopup(item, 'correction')}
                          >
                            <RotateCcw size={13} />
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

      {/* Review Details Modal */}
      <TimesheetDetailModal
        entry={reviewEntry}
        reviewMode
        onClose={() => setReviewEntry(null)}
        onApprove={handleApprove}
        onMarkUnderReview={handleMarkUnderReview}
        onOpenRejectModal={(entry) => openReasonPopup(entry, 'reject')}
        onOpenCorrectionModal={(entry) => openReasonPopup(entry, 'correction')}
      />

      {/* Reject / Request Correction Reason Popup */}
      {reasonModal && (
        <div className="ts-modal-overlay" onClick={() => setReasonModal(null)}>
          <div className="ts-modal ts-modal--sm" onClick={e => e.stopPropagation()}>
            <div className={`ts-modal-head ${reasonModal.mode === 'reject' ? 'ts-modal-head--danger' : ''}`}>
              <div>
                <h3 className="ts-modal-title">
                  {reasonModal.mode === 'reject' ? 'Reject Timesheet Entry' : 'Request Correction'}
                </h3>
                <p className="ts-modal-sub">
                  {reasonModal.entry.employeeName} ({reasonModal.entry.employeeId}) • {formatDateDDMMYY(reasonModal.entry.workDate)}
                </p>
              </div>
              <button
                type="button"
                className="ts-modal-close"
                onClick={() => setReasonModal(null)}
                aria-label="Close popup"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleConfirmReason}>
              <div className="ts-modal-body">
                <div className={`ts-alert-banner ${reasonModal.mode === 'reject' ? 'ts-alert-banner--danger' : 'ts-alert-banner--warning'}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={16} />
                    <span>
                      {reasonModal.mode === 'reject'
                        ? 'A rejection reason is required. The employee can edit and resubmit this entry after review.'
                        : 'Specify the correction required so the employee can update and resubmit.'}
                    </span>
                  </div>
                </div>

                <div className="ts-field">
                  <label className="ts-label">
                    {reasonModal.mode === 'reject' ? 'Rejection Reason' : 'Correction Instructions'}{' '}
                    <span className="ts-req">*</span>
                  </label>
                  <textarea
                    rows={4}
                    className={`ts-textarea ${reasonError ? 'ts-input--error' : ''}`}
                    placeholder={
                      reasonModal.mode === 'reject'
                        ? 'Enter specific reason for rejecting this timesheet entry...'
                        : 'Explain what timings, break duration, or task notes need correction...'
                    }
                    value={reasonText}
                    onChange={e => {
                      setReasonText(e.target.value);
                      setReasonError('');
                    }}
                    autoFocus
                  />
                  {reasonError && <span className="ts-field-error">{reasonError}</span>}
                </div>
              </div>

              <div className="ts-modal-foot">
                <button
                  type="button"
                  className="ts-btn ts-btn--ghost"
                  onClick={() => setReasonModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`ts-btn ${reasonModal.mode === 'reject' ? 'ts-btn--danger' : 'ts-btn--primary'}`}
                >
                  {reasonModal.mode === 'reject' ? (
                    <>
                      <XCircle size={15} /> Confirm Rejection
                    </>
                  ) : (
                    <>
                      <RotateCcw size={15} /> Send Correction Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
