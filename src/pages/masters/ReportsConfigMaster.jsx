import { useState, useMemo } from 'react';
import {
  BarChart3, Search, Plus, Edit2, Trash2, Clock,
  Mail, Download, Play, CheckCircle2, X, FileSpreadsheet
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_REPORTS = [
  {
    id: 1,
    code: 'MIS-ATT-DAILY',
    title: 'Daily Employee Biometric & Attendance Exceptions',
    module: 'Attendance & Biometrics',
    frequency: 'Daily at 10:30 AM',
    format: 'Excel (.xlsx)',
    recipients: 'hr-ops@nexawork.com, hod-all@nexawork.com',
    autoDispatch: true,
    lastRun: 'Today, 10:30 AM',
    status: 'Active'
  },
  {
    id: 2,
    code: 'MIS-LEAVE-MONTH',
    title: 'Monthly Leave Utilization & Balance Ledger',
    module: 'Leave Management',
    frequency: 'Monthly (1st of Month)',
    format: 'Excel & PDF',
    recipients: 'payroll@nexawork.com, finance@nexawork.com',
    autoDispatch: true,
    lastRun: '01 Nov 2026, 06:00 AM',
    status: 'Active'
  },
  {
    id: 3,
    code: 'MIS-HEADCOUNT-QTR',
    title: 'Quarterly Organization Headcount & Attrition MIS',
    module: 'Employee Master',
    frequency: 'Quarterly',
    format: 'PDF Report',
    recipients: 'executive-board@nexawork.com',
    autoDispatch: true,
    lastRun: '01 Oct 2026, 08:00 AM',
    status: 'Active'
  },
  {
    id: 4,
    code: 'MIS-PROJ-BURNDOWN',
    title: 'Weekly Project Task Velocity & Budget Burn Rate',
    module: 'Projects & Tasks',
    frequency: 'Weekly (Every Friday 18:00)',
    format: 'Excel (.xlsx)',
    recipients: 'pm-group@nexawork.com',
    autoDispatch: true,
    lastRun: '14 Nov 2026, 18:00',
    status: 'Active'
  },
  {
    id: 5,
    code: 'MIS-STATUTORY-PF',
    title: 'EPF ECR & ESIC Monthly Remittance Statement',
    module: 'Payroll & Statutory',
    frequency: 'Monthly (10th of Month)',
    format: 'CSV & Text',
    recipients: 'compliance@nexawork.com',
    autoDispatch: false,
    lastRun: '10 Nov 2026, 11:15',
    status: 'Active'
  }
];

export default function ReportsConfigMaster() {
  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_reports_config_master');
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    module: 'Employee Master',
    frequency: 'Weekly',
    format: 'Excel (.xlsx)',
    recipients: '',
    autoDispatch: true,
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setReports(updated);
    localStorage.setItem('nexa_reports_config_master', JSON.stringify(updated));
  };

  const filtered = useMemo(() => {
    return reports.filter(r => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchQ.toLowerCase()) ||
        r.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        r.module.toLowerCase().includes(searchQ.toLowerCase());
      const matchesMod = moduleFilter === 'All' || r.module === moduleFilter;
      return matchesSearch && matchesMod;
    });
  }, [reports, searchQ, moduleFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: `MIS-0${reports.length + 1}`,
      title: '',
      module: 'Employee Master',
      frequency: 'Weekly',
      format: 'Excel (.xlsx)',
      recipients: 'hr@nexawork.com',
      autoDispatch: true,
      status: 'Active'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this report config?')) {
      const updated = reports.filter(r => r.id !== id);
      saveToStorage(updated);
      flash('Report configuration deleted');
    }
  };

  const handleRunNow = (r) => {
    flash(`Dispatching '${r.title}' — Sent to ${r.recipients}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editItem) {
      const updated = reports.map(r => r.id === editItem.id ? { ...r, ...formData } : r);
      saveToStorage(updated);
      flash('Report configuration updated');
    } else {
      const newItem = {
        ...formData,
        id: Date.now(),
        lastRun: 'Pending First Run'
      };
      saveToStorage([...reports, newItem]);
      flash('New report automation added');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><BarChart3 size={22} className="text-navy" /> MIS Reports Config Master</h1>
          <p>Scheduled analytical exports, executive dispatches, email triggers, and automated cron pipelines</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Configure New Report
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <FileSpreadsheet size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{reports.length} Reports</div>
            <div className="master-stat-card__label">Active MIS Automations</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {reports.filter(r => r.autoDispatch).length} Scheduled
            </div>
            <div className="master-stat-card__label">Automatic Recurring Dispatches</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Mail size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">SMTP Ready</div>
            <div className="master-stat-card__label">Email Gateway Attached</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">100% On-Time</div>
            <div className="master-stat-card__label">Cron Execution Reliability</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by report name, code, or module..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Source Modules</option>
            <option value="Employee Master">Employee Master</option>
            <option value="Leave Management">Leave Management</option>
            <option value="Attendance & Biometrics">Attendance & Biometrics</option>
            <option value="Projects & Tasks">Projects & Tasks</option>
            <option value="Payroll & Statutory">Payroll & Statutory</option>
          </select>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filtered.length} report templates
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Mis report title</th>
                <th>Source module</th>
                <th>Trigger frequency</th>
                <th>Output format</th>
                <th>Subscribed email recipients</th>
                <th>Last run</th>
                <th>Auto dispatch</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="master-empty">
                      <BarChart3 size={36} />
                      <h4>No reports found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(r => (
                  <tr key={r.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {r.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{r.title}</strong>
                    </td>
                    <td>
                      <span className="badge badge--purple">{r.module}</span>
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--gray-700)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} color="var(--gray-400)" /> {r.frequency}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge--gray">{r.format}</span>
                    </td>
                    <td style={{ fontSize: '11.5px', color: 'var(--gray-600)', maxWidth: '200px' }}>
                      {r.recipients}
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--gray-600)' }}>
                      {r.lastRun}
                    </td>
                    <td>
                      <span className={`badge ${r.autoDispatch ? 'badge--active' : 'badge--gray'}`}>
                        {r.autoDispatch ? 'Auto Enabled' : 'Manual Trigger'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Run & Dispatch Now" onClick={() => handleRunNow(r)}>
                          <Play size={14} color="#059669" />
                        </button>
                        <button className="icon-btn" title="Edit Config" onClick={() => handleOpenEdit(r)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(r.id)}>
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

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <BarChart3 size={18} />
                {editItem ? `Edit Report — ${editItem.code}` : 'Schedule New MIS Report'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Report Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. MIS-ATT-SUMMARY"
                    />
                  </div>

                  <div>
                    <label className="form-label">Source Module</label>
                    <select
                      value={formData.module}
                      onChange={e => setFormData({ ...formData, module: e.target.value })}
                      className="form-select"
                    >
                      <option value="Employee Master">Employee Master</option>
                      <option value="Leave Management">Leave Management</option>
                      <option value="Attendance & Biometrics">Attendance & Biometrics</option>
                      <option value="Projects & Tasks">Projects & Tasks</option>
                      <option value="Payroll & Statutory">Payroll & Statutory</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Report Title <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={e => setFormData({ ...formData, title: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Weekly Overtime & Shift Variance Audit"
                    />
                  </div>

                  <div>
                    <label className="form-label">Frequency / Schedule</label>
                    <input
                      type="text"
                      value={formData.frequency}
                      onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Daily at 09:30 AM"
                    />
                  </div>

                  <div>
                    <label className="form-label">Export Format</label>
                    <select
                      value={formData.format}
                      onChange={e => setFormData({ ...formData, format: e.target.value })}
                      className="form-select"
                    >
                      <option value="Excel (.xlsx)">Excel (.xlsx)</option>
                      <option value="PDF Document">PDF Document</option>
                      <option value="CSV Data">CSV Data</option>
                      <option value="Excel & PDF">Excel & PDF</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Email Recipients (Comma separated)</label>
                    <input
                      type="text"
                      value={formData.recipients}
                      onChange={e => setFormData({ ...formData, recipients: e.target.value })}
                      className="form-input"
                      placeholder="hr@company.com, hod@company.com"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Save Changes' : 'Schedule Report'}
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
