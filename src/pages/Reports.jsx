import { useState } from 'react';
import {
  BarChart3, Download, Filter, Calendar, Users,
  Clock, CheckCircle2, TrendingUp, FileText, Printer, ArrowUpRight
} from 'lucide-react';
import './masters/MastersCommon.css';

export default function Reports() {
  const [activeCategory, setActiveCategory] = useState('workforce'); // 'workforce', 'leave', 'attendance', 'projects'
  const [dateRange, setDateRange] = useState('Q4 2026 (Oct - Dec)');
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleExportCSV = () => {
    flash(`Exporting ${activeCategory.toUpperCase()} Report to Excel CSV... Download starting`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><BarChart3 size={22} className="text-navy" /> Reports & MIS Analytics</h1>
          <p>Real-time workforce intelligence, attendance ratios, leave liability audits, and project burn rates</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-secondary" onClick={handlePrint}>
            <Printer size={16} /> Print View
          </button>
          <button className="btn-primary" onClick={handleExportCSV}>
            <Download size={16} /> Export CSV / Excel
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--gray-200)', paddingBottom: '12px' }}>
        {[
          { id: 'workforce', label: '👥 Workforce & Headcount' },
          { id: 'leave', label: '🏖️ Leave Utilization & Liability' },
          { id: 'attendance', label: '⏱️ Biometric Attendance & Punctuality' },
          { id: 'projects', label: '🚀 Project Resource Allocation' }
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-md)',
              border: activeCategory === cat.id ? '1.5px solid var(--navy-600)' : '1px solid var(--gray-200)',
              background: activeCategory === cat.id ? 'var(--navy-600)' : 'var(--white)',
              color: activeCategory === cat.id ? 'var(--white)' : 'var(--gray-700)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">248 Active</div>
            <div className="master-stat-card__label">Total Enrolled Workforce</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">96.4%</div>
            <div className="master-stat-card__label">Average Daily Attendance Rate</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">2.8%</div>
            <div className="master-stat-card__label">Annual Attrition Rate (Low)</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">1,840h</div>
            <div className="master-stat-card__label">Billable Client Deliverables</div>
          </div>
        </div>
      </div>

      {/* Analytical Visual Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '18px' }}>
        {/* Breakdown Card 1 */}
        <div className="master-table-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '14px' }}>
            Departmental Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { name: 'Engineering & Technology', count: 58, pct: 58, color: '#2563eb' },
              { name: 'Production & Manufacturing', count: 84, pct: 84, color: '#0ea5e9' },
              { name: 'Quality Assurance & Testing', count: 22, pct: 22, color: '#10b981' },
              { name: 'Design & User Experience', count: 16, pct: 16, color: '#8b5cf6' },
              { name: 'Human Resources & Finance', count: 26, pct: 26, color: '#f59e0b' }
            ].map(item => (
              <div key={item.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{item.name}</span>
                  <span style={{ color: 'var(--gray-500)', fontWeight: 600 }}>{item.count} staff</span>
                </div>
                <div style={{ width: '100%', height: '7px', background: 'var(--gray-200)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${(item.count / 84) * 100}%`, height: '100%', background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown Card 2 */}
        <div className="master-table-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '14px' }}>
            Leave Consumption & Balances
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { type: 'Casual Leave (CL)', consumed: 184, total: 297, color: '#2563eb' },
              { type: 'Sick & Medical Leave (SL)', consumed: 112, total: 248, color: '#10b981' },
              { type: 'Earned / Privilege Leave (EL)', consumed: 340, total: 446, color: '#8b5cf6' },
              { type: 'Maternity Benefit (MAT)', consumed: 180, total: 180, color: '#ec4899' }
            ].map(item => (
              <div key={item.type}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{item.type}</span>
                  <span style={{ color: 'var(--gray-500)', fontWeight: 600 }}>{item.consumed} / {item.total} days</span>
                </div>
                <div style={{ width: '100%', height: '7px', background: 'var(--gray-200)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${(item.consumed / item.total) * 100}%`, height: '100%', background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabular Executive Drilldown */}
      <div className="master-table-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--navy-900)' }}>
            Executive Audit & Compliance Log — {activeCategory.toUpperCase()}
          </h3>
          <span className="badge badge--blue">Quarterly Live Synchronized</span>
        </div>

        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Audit parameter</th>
                <th>Benchmark metric</th>
                <th>Current performance</th>
                <th>Target variance</th>
                <th>Compliance status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Statutory Aadhaar / PAN Verification</strong></td>
                <td>100.0% Required</td>
                <td>98.8% Verified</td>
                <td style={{ color: '#059669', fontWeight: 600 }}>+1.2% (3 in review)</td>
                <td><span className="badge badge--active">Compliant</span></td>
              </tr>
              <tr>
                <td><strong>Biometric Daily Punch In-Time Compliance</strong></td>
                <td>&gt; 92.0% within Grace Window</td>
                <td>94.6% On Time</td>
                <td style={{ color: '#059669', fontWeight: 600 }}>+2.6% Above Target</td>
                <td><span className="badge badge--active">Excellent</span></td>
              </tr>
              <tr>
                <td><strong>Leave Regularisation Proof Submission SLA</strong></td>
                <td>&lt; 48 Hours upon return</td>
                <td>36 Hours average</td>
                <td style={{ color: '#059669', fontWeight: 600 }}>12 Hours under SLA</td>
                <td><span className="badge badge--active">Compliant</span></td>
              </tr>
              <tr>
                <td><strong>Project Billable Utilization Rate</strong></td>
                <td>&gt; 80.0% Hours</td>
                <td>84.2% Billable</td>
                <td style={{ color: '#059669', fontWeight: 600 }}>+4.2% Efficiency</td>
                <td><span className="badge badge--active">Profitable</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {toast && <div className="master-toast">{toast}</div>}
    </div>
  );
}
