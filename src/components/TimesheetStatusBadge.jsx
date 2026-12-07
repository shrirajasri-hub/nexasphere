import { STATUS_STYLE_MAP } from '../utils/timesheetStore';

export default function TimesheetStatusBadge({ status, correctionRequested = false }) {
  const meta = STATUS_STYLE_MAP[status] || STATUS_STYLE_MAP.Draft;
  const label =
    status === 'Rejected' && correctionRequested
      ? 'Rejected · Correction'
      : status || 'Draft';

  return (
    <span
      className="ts-status-pill"
      style={{
        background: meta.bg,
        color: meta.color,
        borderColor: meta.border,
      }}
    >
      <span className="ts-status-dot" style={{ background: meta.dot }} />
      {label}
    </span>
  );
}
