import { useState, useMemo } from 'react';
import {
  Timer, Calendar, Plus, CheckCircle2, Clock,
  Save, Send, ChevronLeft, ChevronRight, AlertCircle,
  FolderKanban, CheckSquare, Trash2
} from 'lucide-react';
import './masters/MastersCommon.css';

const INITIAL_ROWS = [
  {
    id: 1,
    project: 'NexaSpheres Platform Architecture',
    task: 'React UI Master Components & Theme Integration',
    mon: 8, tue: 8, wed: 8, thu: 7.5, fri: 8, sat: 0, sun: 0
  },
  {
    id: 2,
    project: 'Schneider Electric Smart IoT',
    task: 'Automated Device Telemetry Test Harness',
    mon: 0, tue: 0, wed: 1, thu: 1, fri: 0, sat: 0, sun: 0
  }
];

export default function Timesheets() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nexa_auth')) || { name: 'Priya Sundaram', empId: 'EMP-2041', role: 'employee' };
    } catch {
      return { name: 'Priya Sundaram', empId: 'EMP-2041', role: 'employee' };
    }
  });

  const [currentWeekIndex, setCurrentWeekIndex] = useState(0); // 0 = current week
  const [timesheetStatus, setTimesheetStatus] = useState('Draft'); // Draft, Submitted, Approved
  const [rows, setRows] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_timesheets_data');
      return saved ? JSON.parse(saved) : INITIAL_ROWS;
    } catch {
      return INITIAL_ROWS;
    }
  });

  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleCellChange = (id, field, value) => {
    const num = Math.max(0, Math.min(16, parseFloat(value) || 0));
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: num } : r));
  };

  const handleAddRow = () => {
    const newRow = {
      id: Date.now(),
      project: 'Internal Product Enhancement',
      task: 'Documentation & Sprint Retrospective',
      mon: 0, tue: 0, wed: 0, thu: 0, fri: 0, sat: 0, sun: 0
    };
    setRows([...rows, newRow]);
    flash('New project work log added');
  };

  const handleDeleteRow = (id) => {
    if (rows.length <= 1) {
      flash('At least one task row is required');
      return;
    }
    setRows(rows.filter(r => r.id !== id));
  };

  const handleSaveDraft = () => {
    localStorage.setItem('nexa_timesheets_data', JSON.stringify(rows));
    flash('Timesheet saved to draft');
  };

  const handleSubmit = () => {
    localStorage.setItem('nexa_timesheets_data', JSON.stringify(rows));
    setTimesheetStatus('Submitted (Pending Approval)');
    flash('Timesheet submitted to Reporting Manager for signoff');
  };

  // Day columns totals
  const totalMon = rows.reduce((acc, r) => acc + (r.mon || 0), 0);
  const totalTue = rows.reduce((acc, r) => acc + (r.tue || 0), 0);
  const totalWed = rows.reduce((acc, r) => acc + (r.wed || 0), 0);
  const totalThu = rows.reduce((acc, r) => acc + (r.thu || 0), 0);
  const totalFri = rows.reduce((acc, r) => acc + (r.fri || 0), 0);
  const totalSat = rows.reduce((acc, r) => acc + (r.sat || 0), 0);
  const totalSun = rows.reduce((acc, r) => acc + (r.sun || 0), 0);
  const grandTotal = totalMon + totalTue + totalWed + totalThu + totalFri + totalSat + totalSun;

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Timer size={22} className="text-navy" /> Timesheet Management</h1>
          <p>Weekly billable project effort tracking, task log verification, and supervisor signoff</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-secondary" onClick={handleSaveDraft}>
            <Save size={16} /> Save Draft
          </button>
          <button className="btn-primary" onClick={handleSubmit}>
            <Send size={16} /> Submit Timesheet
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{grandTotal} / 40.0 hrs</div>
            <div className="master-stat-card__label">Logged This Week</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{Math.round((grandTotal / 40) * 100)}%</div>
            <div className="master-stat-card__label">Weekly Target Completion</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <FolderKanban size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{rows.length} Projects</div>
            <div className="master-stat-card__label">Active Project Allocations</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Timer size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{timesheetStatus}</div>
            <div className="master-stat-card__label">Current Week Workflow State</div>
          </div>
        </div>
      </div>

      {/* Week Navigator Bar */}
      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="btn-secondary" style={{ padding: '6px 10px' }} onClick={() => setCurrentWeekIndex(prev => prev - 1)}>
              <ChevronLeft size={16} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 8px' }}>
              <Calendar size={16} color="var(--navy-600)" />
              <strong style={{ fontSize: '13.5px', color: 'var(--gray-900)' }}>
                Week 46 (16 Nov 2026 – 22 Nov 2026)
              </strong>
            </div>
            <button className="btn-secondary" style={{ padding: '6px 10px' }} onClick={() => setCurrentWeekIndex(prev => prev + 1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="master-toolbar__right">
          <button className="btn-secondary" onClick={handleAddRow}>
            <Plus size={15} /> Add Project Row
          </button>
        </div>
      </div>

      {/* Timesheet Grid */}
      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th style={{ minWidth: '220px' }}>Project engagement</th>
                <th style={{ minWidth: '240px' }}>Deliverable task description</th>
                <th style={{ textAlign: 'center', width: '70px' }}>Mon 16</th>
                <th style={{ textAlign: 'center', width: '70px' }}>Tue 17</th>
                <th style={{ textAlign: 'center', width: '70px' }}>Wed 18</th>
                <th style={{ textAlign: 'center', width: '70px' }}>Thu 19</th>
                <th style={{ textAlign: 'center', width: '70px' }}>Fri 20</th>
                <th style={{ textAlign: 'center', width: '70px', color: 'var(--gray-400)' }}>Sat 21</th>
                <th style={{ textAlign: 'center', width: '70px', color: 'var(--gray-400)' }}>Sun 22</th>
                <th style={{ textAlign: 'center', width: '80px' }}>Total</th>
                <th style={{ textAlign: 'right', width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const rowTotal = (r.mon || 0) + (r.tue || 0) + (r.wed || 0) + (r.thu || 0) + (r.fri || 0) + (r.sat || 0) + (r.sun || 0);
                return (
                  <tr key={r.id}>
                    <td>
                      <strong style={{ color: 'var(--navy-900)', fontSize: '13px' }}>{r.project}</strong>
                    </td>
                    <td>
                      <input
                        type="text"
                        value={r.task}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRows(prev => prev.map(row => row.id === r.id ? { ...row, task: val } : row));
                        }}
                        style={{
                          width: '100%', border: '1px solid var(--gray-200)',
                          borderRadius: '6px', padding: '6px 10px', fontSize: '12.5px'
                        }}
                      />
                    </td>
                    {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(day => (
                      <td key={day} style={{ textAlign: 'center', padding: '6px' }}>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="16"
                          value={r[day]}
                          onChange={(e) => handleCellChange(r.id, day, e.target.value)}
                          style={{
                            width: '54px', textAlign: 'center', padding: '6px 2px',
                            border: r[day] > 0 ? '1.5px solid var(--navy-400)' : '1px solid var(--gray-200)',
                            borderRadius: '6px', fontWeight: r[day] > 0 ? 700 : 400,
                            background: r[day] > 0 ? 'var(--navy-50)' : 'var(--white)',
                            fontSize: '13px'
                          }}
                        />
                      </td>
                    ))}
                    <td style={{ textAlign: 'center', fontWeight: 800, fontSize: '13.5px', color: 'var(--navy-700)' }}>
                      {rowTotal.toFixed(1)}h
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="icon-btn icon-btn--danger" title="Remove Row" onClick={() => handleDeleteRow(r.id)}>
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {/* Grand Total Footer Row */}
              <tr style={{ background: 'var(--gray-50)', fontWeight: 700 }}>
                <td colSpan={2} style={{ textAlign: 'right', paddingRight: '16px' }}>
                  <strong>Daily Effort Sum</strong>
                </td>
                <td style={{ textAlign: 'center' }}>{totalMon.toFixed(1)}h</td>
                <td style={{ textAlign: 'center' }}>{totalTue.toFixed(1)}h</td>
                <td style={{ textAlign: 'center' }}>{totalWed.toFixed(1)}h</td>
                <td style={{ textAlign: 'center' }}>{totalThu.toFixed(1)}h</td>
                <td style={{ textAlign: 'center' }}>{totalFri.toFixed(1)}h</td>
                <td style={{ textAlign: 'center', color: 'var(--gray-500)' }}>{totalSat.toFixed(1)}h</td>
                <td style={{ textAlign: 'center', color: 'var(--gray-500)' }}>{totalSun.toFixed(1)}h</td>
                <td style={{ textAlign: 'center', color: 'var(--navy-700)', fontSize: '14px' }}>
                  {grandTotal.toFixed(1)}h
                </td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {toast && <div className="master-toast">{toast}</div>}
    </div>
  );
}
