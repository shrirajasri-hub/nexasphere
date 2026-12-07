import {
  X, User, FolderKanban, Clock, FileText, Paperclip,
  MessageSquare, History, CheckCircle2, XCircle, RotateCcw,
  Edit2, Lock, AlertTriangle, Eye
} from 'lucide-react';
import TimesheetStatusBadge from './TimesheetStatusBadge';
import {
  formatDateDDMMYY,
  formatTimestamp,
  formatHours,
  isEditableStatus,
  isPendingStatus,
  STATUS_STYLE_MAP,
} from '../utils/timesheetStore';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('') || 'U';
}

export default function TimesheetDetailModal({
  entry,
  onClose,
  reviewMode = false,
  onEdit,
  onApprove,
  onOpenRejectModal,
  onOpenCorrectionModal,
  onMarkUnderReview,
}) {
  if (!entry) return null;

  const isPending = isPendingStatus(entry.status);
  const canEdit = !reviewMode && isEditableStatus(entry.status);

  return (
    <div className="ts-modal-overlay" onClick={onClose}>
      <div className="ts-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="ts-modal-head">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h3 className="ts-modal-title">
                {reviewMode ? 'Timesheet Review Details' : 'Timesheet Entry Details'}
              </h3>
              <TimesheetStatusBadge
                status={entry.status}
                correctionRequested={entry.correctionRequested}
              />
            </div>
            <p className="ts-modal-sub">
              Entry ID: <strong>{entry.id}</strong> • Work Date: <strong>{formatDateDDMMYY(entry.workDate)}</strong>
              {entry.submittedDate ? ` • Submitted: ${formatDateDDMMYY(entry.submittedDate)}` : ''}
            </p>
          </div>
          <button type="button" className="ts-modal-close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="ts-modal-body">
          {/* Rejection / Correction Notice */}
          {(entry.rejectionReason || (entry.status === 'Rejected' && entry.managerComments)) && (
            <div className="ts-alert-banner ts-alert-banner--danger">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong style={{ display: 'block', marginBottom: 2 }}>
                    {entry.correctionRequested ? 'Correction Requested by Manager' : 'Rejection Reason'}
                  </strong>
                  <span>{entry.rejectionReason || entry.managerComments}</span>
                </div>
              </div>
            </div>
          )}

          {/* Employee Information */}
          <div className="ts-detail-section">
            <h4 className="ts-detail-heading">
              <User size={14} /> Employee Information
            </h4>
            <div className="ts-detail-grid">
              <div className="ts-detail-item">
                <span className="lbl">Employee Name</span>
                <span className="val" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <span className="ts-avatar" style={{ width: 24, height: 24, fontSize: 10 }}>
                    {getInitials(entry.employeeName)}
                  </span>
                  {entry.employeeName}
                </span>
              </div>
              <div className="ts-detail-item">
                <span className="lbl">Employee ID</span>
                <span className="val">{entry.employeeId}</span>
              </div>
              <div className="ts-detail-item">
                <span className="lbl">Department / Role</span>
                <span className="val">
                  {entry.department || '—'}{entry.designation ? ` · ${entry.designation}` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Project & Task Details */}
          <div className="ts-detail-section">
            <h4 className="ts-detail-heading">
              <FolderKanban size={14} /> Project & Task Details
            </h4>
            <div className="ts-detail-grid">
              <div className="ts-detail-item">
                <span className="lbl">Project</span>
                <span className="val">
                  {entry.projectCode ? `${entry.projectCode} — ` : ''}{entry.projectName}
                </span>
              </div>
              <div className="ts-detail-item" style={{ gridColumn: 'span 2' }}>
                <span className="lbl">Task Name</span>
                <span className="val">{entry.taskName}</span>
              </div>
            </div>
          </div>

          {/* Date, Hours & Break Duration */}
          <div className="ts-detail-section">
            <h4 className="ts-detail-heading">
              <Clock size={14} /> Working Hours & Break Breakdown
            </h4>
            <div className="ts-detail-grid">
              <div className="ts-detail-item">
                <span className="lbl">Work Date</span>
                <span className="val">{formatDateDDMMYY(entry.workDate)}</span>
              </div>
              <div className="ts-detail-item">
                <span className="lbl">Shift Time</span>
                <span className="val">{entry.startTime} – {entry.endTime}</span>
              </div>
              <div className="ts-detail-item">
                <span className="lbl">Break Duration</span>
                <span className="val">{entry.breakDuration || 0} mins</span>
              </div>
              <div className="ts-detail-item">
                <span className="lbl">Total Working Hours</span>
                <span className="val" style={{ color: '#162b57', fontSize: 15, fontWeight: 800 }}>
                  {formatHours(entry.totalHours)}
                </span>
              </div>
              <div className="ts-detail-item">
                <span className="lbl">Assigned Reviewer</span>
                <span className="val">{entry.reviewerName || 'Vikram Malhotra'}</span>
              </div>
              <div className="ts-detail-item">
                <span className="lbl">Submitted Date</span>
                <span className="val">{entry.submittedDate ? formatDateDDMMYY(entry.submittedDate) : 'Not submitted'}</span>
              </div>
            </div>
          </div>

          {/* Work Description & Attachment */}
          <div className="ts-detail-section">
            <h4 className="ts-detail-heading">
              <FileText size={14} /> Work Description & Attachment
            </h4>
            <p style={{ fontSize: 13, color: '#1e293b', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
              {entry.workDescription || 'No work description provided.'}
            </p>
            <div style={{ marginTop: 10 }}>
              {entry.attachment ? (
                <div className="ts-upload-file">
                  <Paperclip size={14} />
                  <span>{entry.attachment.name}</span>
                  {entry.attachment.size && (
                    <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>
                      ({entry.attachment.size})
                    </span>
                  )}
                </div>
              ) : (
                <span style={{ fontSize: 12, color: '#94a3b8' }}>No attachment uploaded</span>
              )}
            </div>
          </div>

          {/* Previous Approval Comments */}
          <div className="ts-detail-section">
            <h4 className="ts-detail-heading">
              <MessageSquare size={14} /> Previous Approval Comments
            </h4>
            <p style={{ fontSize: 13, color: entry.managerComments ? '#0f172a' : '#94a3b8' }}>
              {entry.managerComments || 'No manager comments recorded yet.'}
            </p>
          </div>

          {/* Approval History */}
          <div className="ts-detail-section">
            <h4 className="ts-detail-heading">
              <History size={14} /> Approval History
            </h4>
            {entry.approvalHistory && entry.approvalHistory.length > 0 ? (
              <div className="ts-timeline">
                {entry.approvalHistory.map(ev => {
                  const stMeta = STATUS_STYLE_MAP[ev.statusAfter] || STATUS_STYLE_MAP.Draft;
                  return (
                    <div key={ev.id} className="ts-timeline-item">
                      <span className="ts-timeline-dot" style={{ background: stMeta.dot }} />
                      <div style={{ flex: 1 }}>
                        <div className="ts-timeline-top">
                          <span>
                            {ev.action} • <span style={{ color: '#475569', fontWeight: 600 }}>{ev.actorName} ({ev.actorRole})</span>
                          </span>
                          <span className="ts-timeline-time">{formatTimestamp(ev.timestamp)}</span>
                        </div>
                        {ev.comment && <p className="ts-timeline-comment">{ev.comment}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <span style={{ fontSize: 12.5, color: '#94a3b8' }}>No activity history available.</span>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="ts-modal-foot">
          {!reviewMode && entry.status === 'Approved' && (
            <span style={{ marginRight: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#047857', fontWeight: 600 }}>
              <Lock size={13} /> Approved entry is locked (Read-only)
            </span>
          )}

          <button type="button" className="ts-btn ts-btn--ghost" onClick={onClose}>
            Close
          </button>

          {canEdit && onEdit && (
            <button
              type="button"
              className="ts-btn ts-btn--primary"
              onClick={() => onEdit(entry)}
            >
              <Edit2 size={14} /> {entry.status === 'Rejected' ? 'Edit & Resubmit' : 'Edit Draft'}
            </button>
          )}

          {reviewMode && isPending && (
            <>
              {(entry.status === 'Submitted' || entry.status === 'Resubmitted') && onMarkUnderReview && (
                <button
                  type="button"
                  className="ts-btn ts-btn--outline"
                  onClick={() => onMarkUnderReview(entry)}
                >
                  <Eye size={14} /> Mark Under Review
                </button>
              )}
              {onOpenCorrectionModal && (
                <button
                  type="button"
                  className="ts-btn ts-btn--warning"
                  onClick={() => onOpenCorrectionModal(entry)}
                >
                  <RotateCcw size={14} /> Request Correction
                </button>
              )}
              {onOpenRejectModal && (
                <button
                  type="button"
                  className="ts-btn ts-btn--danger"
                  onClick={() => onOpenRejectModal(entry)}
                >
                  <XCircle size={14} /> Reject
                </button>
              )}
              {onApprove && (
                <button
                  type="button"
                  className="ts-btn ts-btn--success"
                  onClick={() => onApprove(entry)}
                >
                  <CheckCircle2 size={14} /> Approve
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
