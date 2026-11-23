import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, Wrench } from 'lucide-react';

export default function UnderDevelopment({ pageName = 'This Module' }) {
  const navigate = useNavigate();

  let role = 'employee';
  try {
    const saved = localStorage.getItem('nexa_auth');
    if (saved) {
      role = JSON.parse(saved)?.role || 'employee';
    }
  } catch {
    // ignore
  }

  const isHRorAdmin = role === 'hr' || role === 'admin';
  const isSupervisor = role === 'supervisor' || role === 'manager';

  const targetRoute = isHRorAdmin ? '/masters/employees' : '/leave';
  const targetLabel = isHRorAdmin
    ? 'Go to Employee Master'
    : isSupervisor
    ? 'Go to Team Leave Approvals'
    : 'Go to Apply Leave';

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 20,
          maxWidth: 520,
          width: '100%',
          padding: '44px 36px',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: '#fffbeb',
            color: '#b45309',
            border: '1px solid #fde68a',
            borderRadius: 999,
            padding: '5px 14px',
            fontSize: 12,
            fontWeight: 600,
            marginBottom: 22,
          }}
        >
          <Clock size={13} />
          <span>Under Development · Coming Soon</span>
        </div>

        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: 18,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
          }}
        >
          <Wrench size={30} />
        </div>

        <h2
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: '#0f172a',
            marginBottom: 10,
          }}
        >
          Page Under Development
        </h2>

        <div
          style={{
            display: 'inline-block',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            padding: '5px 14px',
            fontSize: 13,
            color: '#475569',
            marginBottom: 16,
          }}
        >
          Module: <strong style={{ color: '#0f172a' }}>{pageName}</strong>
        </div>

        <p
          style={{
            fontSize: 14,
            color: '#64748b',
            lineHeight: 1.65,
            marginBottom: 28,
          }}
        >
          This page is currently under development and will be enabled in an upcoming release.
          Currently active modules are <strong>Employee Master (HR)</strong>,{' '}
          <strong>Apply Leave (Employee)</strong>, and{' '}
          <strong>Team Leave Approvals (Supervisor)</strong>.
        </p>

        <button
          type="button"
          onClick={() => navigate(targetRoute)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: '#162b57',
            color: '#ffffff',
            border: 'none',
            borderRadius: 10,
            padding: '11px 22px',
            fontSize: 13.5,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <span>{targetLabel}</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
