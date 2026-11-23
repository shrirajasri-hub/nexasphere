import { useState } from 'react';
import {
  Settings as SettingsIcon, Building2, Clock, Calendar,
  Shield, Globe, Mail, Save, CheckCircle2, RotateCcw, AlertTriangle
} from 'lucide-react';
import './masters/MastersCommon.css';

const DEFAULT_CONFIG = {
  // Company Profile
  companyName: 'NexaSpheres Technologies Pvt Ltd',
  tenantCode: 'TEN-001',
  cinNumber: 'U72900KA2025PTC123456',
  panNumber: 'AAACN1234F',
  gstinNumber: '29AAACN1234F1Z8',
  supportEmail: 'support@nexaspheres.com',
  corporateAddress: 'Tower 4, Outer Ring Road, Bellandur, Bangalore, Karnataka - 560103',

  // Shift & Attendance
  standardShiftStart: '09:00',
  standardShiftEnd: '18:00',
  shiftGracePeriodMins: 15, // Example from Projext Planning.xlsx!
  halfDayHoursThreshold: 4.5,
  minFullDayHours: 8.5,
  biometricSyncIntervalMins: 10,
  overtimeAllowed: true,

  // Calendar & Leave
  workingDaysPerWeek: '5 Days (Mon - Fri)',
  leaveYearCycle: 'Calendar Year (01 Jan – 31 Dec)',
  autoLapseUnusedLeave: false,
  probationDurationMonths: 6,

  // Security & Authentication
  enableMFA: true,
  sessionTimeoutMins: 60,
  passwordMinLength: 8,
  restrictIpAccess: false,

  // Localization & Currency
  defaultCurrency: 'INR (₹)',
  dateFormat: 'DD/MM/YYYY',
  timeZone: 'Asia/Kolkata (IST +05:30)',
  defaultLanguage: 'English (UK/India)',

  // Notifications & SMTP
  smtpHost: 'smtp.sendgrid.net',
  smtpPort: 587,
  senderEmail: 'notifications@nexawork.internal',
  notifyOnLeaveApplied: true,
  notifyOnPunchMissing: true
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState('company'); // 'company', 'shift', 'calendar', 'security', 'locale', 'smtp'
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_system_settings');
      return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('nexa_system_settings', JSON.stringify(config));
    flash('System settings successfully saved and applied to tenant');
  };

  const handleReset = () => {
    if (confirm('Reset system settings back to default parameters?')) {
      setConfig(DEFAULT_CONFIG);
      localStorage.setItem('nexa_system_settings', JSON.stringify(DEFAULT_CONFIG));
      flash('Settings restored to defaults');
    }
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><SettingsIcon size={22} className="text-navy" /> System Settings & Tenant Configurations</h1>
          <p>Global organizational parameters, shift grace periods, leave cycles, security rules, and localization</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-secondary" onClick={handleReset}>
            <RotateCcw size={15} /> Reset to Defaults
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <Save size={16} /> Save All Changes
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--gray-200)', paddingBottom: '12px', flexWrap: 'wrap' }}>
        {[
          { id: 'company', label: '🏢 Company Profile', icon: Building2 },
          { id: 'shift', label: '⏰ Shift & Biometrics', icon: Clock },
          { id: 'calendar', label: '📅 Calendar & Leave Policy', icon: Calendar },
          { id: 'security', label: '🔒 Security & Access Control', icon: Shield },
          { id: 'locale', label: '🌐 Currency & Localization', icon: Globe },
          { id: 'smtp', label: '🔔 Email SMTP Gateway', icon: Mail }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-md)',
              border: activeTab === tab.id ? '1.5px solid var(--navy-600)' : '1px solid var(--gray-200)',
              background: activeTab === tab.id ? 'var(--navy-600)' : 'var(--white)',
              color: activeTab === tab.id ? 'var(--white)' : 'var(--gray-700)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave}>
        <div className="master-table-card" style={{ padding: '24px' }}>
          {/* TAB 1: Company Profile */}
          {activeTab === 'company' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: '10px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)' }}>
                  Enterprise Organization Profile
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                  Statutory corporate identifiers and legal entity details displayed on payslips and reports
                </p>
              </div>

              <div className="form-grid">
                <div>
                  <label className="form-label">Company / Legal Entity Name</label>
                  <input
                    type="text"
                    value={config.companyName}
                    onChange={e => setConfig({ ...config, companyName: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Tenant Identifier Code</label>
                  <input
                    type="text"
                    disabled
                    value={config.tenantCode}
                    className="form-input"
                    style={{ background: 'var(--gray-100)', cursor: 'not-allowed' }}
                  />
                </div>

                <div>
                  <label className="form-label">Corporate CIN Number</label>
                  <input
                    type="text"
                    value={config.cinNumber}
                    onChange={e => setConfig({ ...config, cinNumber: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Income Tax PAN</label>
                  <input
                    type="text"
                    value={config.panNumber}
                    onChange={e => setConfig({ ...config, panNumber: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Corporate GSTIN</label>
                  <input
                    type="text"
                    value={config.gstinNumber}
                    onChange={e => setConfig({ ...config, gstinNumber: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Official Support / HR Email</label>
                  <input
                    type="email"
                    value={config.supportEmail}
                    onChange={e => setConfig({ ...config, supportEmail: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group--full">
                  <label className="form-label">Registered Corporate Address</label>
                  <input
                    type="text"
                    value={config.corporateAddress}
                    onChange={e => setConfig({ ...config, corporateAddress: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Shift & Biometrics */}
          {activeTab === 'shift' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: '10px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)' }}>
                  Shift Timings & Punctuality Grace Period Rules
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                  Configures the backend C# / Python engine to calculate late arrival flags against biometric turnstiles
                </p>
              </div>

              <div className="form-grid">
                <div>
                  <label className="form-label">Standard Shift Start Time</label>
                  <input
                    type="time"
                    value={config.standardShiftStart}
                    onChange={e => setConfig({ ...config, standardShiftStart: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Standard Shift End Time</label>
                  <input
                    type="time"
                    value={config.standardShiftEnd}
                    onChange={e => setConfig({ ...config, standardShiftEnd: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Login Grace Period Window (Minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={config.shiftGracePeriodMins}
                    onChange={e => setConfig({ ...config, shiftGracePeriodMins: Number(e.target.value) })}
                    className="form-input"
                  />
                  <div style={{ fontSize: '11px', color: 'var(--gray-500)', marginTop: '4px' }}>
                    Employees logging in within {config.shiftGracePeriodMins} minutes of shift start will not be penalized as late.
                  </div>
                </div>

                <div>
                  <label className="form-label">Biometric Polling Sync Frequency (Minutes)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={config.biometricSyncIntervalMins}
                    onChange={e => setConfig({ ...config, biometricSyncIntervalMins: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Minimum Work Hours for Full Day</label>
                  <input
                    type="number"
                    step="0.5"
                    value={config.minFullDayHours}
                    onChange={e => setConfig({ ...config, minFullDayHours: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Half-Day Threshold Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={config.halfDayHoursThreshold}
                    onChange={e => setConfig({ ...config, halfDayHoursThreshold: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Calendar & Leave Policy */}
          {activeTab === 'calendar' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: '10px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)' }}>
                  Work Calendar & Leave Entitlement Cycles
                </h3>
              </div>

              <div className="form-grid">
                <div>
                  <label className="form-label">Official Working Days Per Week</label>
                  <select
                    value={config.workingDaysPerWeek}
                    onChange={e => setConfig({ ...config, workingDaysPerWeek: e.target.value })}
                    className="form-select"
                  >
                    <option value="5 Days (Mon - Fri)">5 Days (Monday – Friday, Weekends Off)</option>
                    <option value="6 Days (Mon - Sat)">6 Days (Monday – Saturday, Sunday Off)</option>
                    <option value="Alternate Saturdays">Alternate Saturdays Off (1st & 3rd)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Annual Leave Year Cycle</label>
                  <select
                    value={config.leaveYearCycle}
                    onChange={e => setConfig({ ...config, leaveYearCycle: e.target.value })}
                    className="form-select"
                  >
                    <option value="Calendar Year (01 Jan – 31 Dec)">Calendar Year (01 Jan – 31 Dec)</option>
                    <option value="Fiscal Financial Year (01 Apr – 31 Mar)">Fiscal Financial Year (01 Apr – 31 Mar)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Probation Period Duration (Months)</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={config.probationDurationMonths}
                    onChange={e => setConfig({ ...config, probationDurationMonths: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Auto-Lapse Unused Leave at Year End?</label>
                  <select
                    value={config.autoLapseUnusedLeave ? 'Yes' : 'No'}
                    onChange={e => setConfig({ ...config, autoLapseUnusedLeave: e.target.value === 'Yes' })}
                    className="form-select"
                  >
                    <option value="No">No (Permit carry-forward up to policy limit)</option>
                    <option value="Yes">Yes (Lapse all unconsumed balance)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Security */}
          {activeTab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: '10px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)' }}>
                  Security & Access Authorization
                </h3>
              </div>

              <div className="form-grid">
                <div>
                  <label className="form-label">Two-Factor Authentication (2FA)</label>
                  <select
                    value={config.enableMFA ? 'Enabled' : 'Disabled'}
                    onChange={e => setConfig({ ...config, enableMFA: e.target.value === 'Enabled' })}
                    className="form-select"
                  >
                    <option value="Enabled">Enabled (Mandatory for Admin & HR)</option>
                    <option value="Disabled">Disabled (Password Only)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Session Idle Timeout (Minutes)</label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    value={config.sessionTimeoutMins}
                    onChange={e => setConfig({ ...config, sessionTimeoutMins: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Minimum Password Length</label>
                  <input
                    type="number"
                    min={8}
                    max={32}
                    value={config.passwordMinLength}
                    onChange={e => setConfig({ ...config, passwordMinLength: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Localization & Currency */}
          {activeTab === 'locale' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: '10px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)' }}>
                  Currency & Regional Localization
                </h3>
              </div>

              <div className="form-grid">
                <div>
                  <label className="form-label">Default Accounting Currency</label>
                  <select
                    value={config.defaultCurrency}
                    onChange={e => setConfig({ ...config, defaultCurrency: e.target.value })}
                    className="form-select"
                  >
                    <option value="INR (₹)">INR (₹ - Indian Rupee)</option>
                    <option value="USD ($)">USD ($ - US Dollar)</option>
                    <option value="EUR (€)">EUR (€ - Euro)</option>
                    <option value="GBP (£)">GBP (£ - British Pound)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Display Date Format</label>
                  <select
                    value={config.dateFormat}
                    onChange={e => setConfig({ ...config, dateFormat: e.target.value })}
                    className="form-select"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY (Standard)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Timezone</label>
                  <input
                    type="text"
                    value={config.timeZone}
                    onChange={e => setConfig({ ...config, timeZone: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Portal Language</label>
                  <input
                    type="text"
                    value={config.defaultLanguage}
                    onChange={e => setConfig({ ...config, defaultLanguage: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Email SMTP */}
          {activeTab === 'smtp' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: '10px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)' }}>
                  Email SMTP & Notification Gateway
                </h3>
              </div>

              <div className="form-grid">
                <div>
                  <label className="form-label">SMTP Hostname</label>
                  <input
                    type="text"
                    value={config.smtpHost}
                    onChange={e => setConfig({ ...config, smtpHost: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">SMTP Port</label>
                  <input
                    type="number"
                    value={config.smtpPort}
                    onChange={e => setConfig({ ...config, smtpPort: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>

                <div className="form-group--full">
                  <label className="form-label">Default Sender Email</label>
                  <input
                    type="email"
                    value={config.senderEmail}
                    onChange={e => setConfig({ ...config, senderEmail: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn-secondary" onClick={handleReset}>
              Reset
            </button>
            <button type="submit" className="btn-primary">
              <Save size={16} /> Save Changes
            </button>
          </div>
        </div>
      </form>

      {toast && <div className="master-toast">{toast}</div>}
    </div>
  );
}
