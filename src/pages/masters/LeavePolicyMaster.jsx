import { useState, useMemo } from 'react';
import {
  CalendarDays, Search, Plus, Edit2, Trash2, ShieldCheck,
  FileCheck, CheckCircle2, Clock, X, AlertCircle
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_POLICIES = [
  {
    id: 1,
    code: 'CL',
    name: 'Casual Leave (CL)',
    quota: 12,
    carryForward: false,
    maxCarry: 0,
    proofRequired: false,
    colorCode: '#2563eb',
    gender: 'All Employees',
    noticeDays: '2 Days in Advance',
    status: 'Active'
  },
  {
    id: 2,
    code: 'SL',
    name: 'Sick & Medical Leave (SL)',
    quota: 10,
    carryForward: false,
    maxCarry: 0,
    proofRequired: true,
    colorCode: '#10b981',
    gender: 'All Employees',
    noticeDays: 'Immediate / Tele-Block Supported',
    status: 'Active'
  },
  {
    id: 3,
    code: 'EL',
    name: 'Earned / Privilege Leave (EL)',
    quota: 18,
    carryForward: true,
    maxCarry: 30,
    proofRequired: false,
    colorCode: '#8b5cf6',
    gender: 'All Employees',
    noticeDays: '7 Days in Advance',
    status: 'Active'
  },
  {
    id: 4,
    code: 'MAT',
    name: 'Maternity Benefit Leave',
    quota: 180,
    carryForward: false,
    maxCarry: 0,
    proofRequired: true,
    colorCode: '#ec4899',
    gender: 'Female Employees',
    noticeDays: '30 Days Prior',
    status: 'Active'
  },
  {
    id: 5,
    code: 'PAT',
    name: 'Paternity Support Leave',
    quota: 15,
    carryForward: false,
    maxCarry: 0,
    proofRequired: true,
    colorCode: '#06b6d4',
    gender: 'Male Employees',
    noticeDays: '7 Days in Advance',
    status: 'Active'
  },
  {
    id: 6,
    code: 'COMP',
    name: 'Compensatory Off (Comp-Off)',
    quota: 0,
    carryForward: false,
    maxCarry: 0,
    proofRequired: false,
    colorCode: '#f59e0b',
    gender: 'All Employees',
    noticeDays: '1 Day in Advance',
    status: 'Active'
  }
];

export default function LeavePolicyMaster() {
  const [policies, setPolicies] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_leave_policies_master');
      return saved ? JSON.parse(saved) : INITIAL_POLICIES;
    } catch {
      return INITIAL_POLICIES;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    quota: 10,
    carryForward: false,
    maxCarry: 0,
    proofRequired: false,
    colorCode: '#2563eb',
    gender: 'All Employees',
    noticeDays: '3 Days in Advance',
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setPolicies(updated);
    localStorage.setItem('nexa_leave_policies_master', JSON.stringify(updated));
  };

  const filtered = useMemo(() => {
    return policies.filter(p =>
      p.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQ.toLowerCase())
    );
  }, [policies, searchQ]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: '',
      name: '',
      quota: 10,
      carryForward: false,
      maxCarry: 0,
      proofRequired: false,
      colorCode: '#2563eb',
      gender: 'All Employees',
      noticeDays: '3 Days in Advance',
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
    if (confirm('Delete leave policy?')) {
      const updated = policies.filter(p => p.id !== id);
      saveToStorage(updated);
      flash('Policy deleted');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) return;

    if (editItem) {
      const updated = policies.map(p => p.id === editItem.id ? { ...p, ...formData } : p);
      saveToStorage(updated);
      flash('Leave policy updated');
    } else {
      const newItem = { ...formData, id: Date.now() };
      saveToStorage([...policies, newItem]);
      flash('Leave policy created');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><CalendarDays size={22} className="text-navy" /> Leave Policy Master</h1>
          <p>Annual leave entitlements, rollover rules, medical attachment mandates, and SLA notice periods</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Define Leave Policy
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <CalendarDays size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{policies.length} Policies</div>
            <div className="master-stat-card__label">Active Time-Off Categories</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">40 Days</div>
            <div className="master-stat-card__label">Standard Annual Quota (CL+SL+EL)</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <FileCheck size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {policies.filter(p => p.proofRequired).length} Types
            </div>
            <div className="master-stat-card__label">Statutory Proof Mandated</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">Jan – Dec</div>
            <div className="master-stat-card__label">Calendar Year Cycle</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by policy name or code..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filtered.length} categories configured
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Leave category title</th>
                <th>Annual entitlement</th>
                <th>Carry forward</th>
                <th>Max rollover cap</th>
                <th>Mandatory proof attachment</th>
                <th>Gender applicability</th>
                <th>Minimum notice sla</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10}>
                    <div className="master-empty">
                      <CalendarDays size={36} />
                      <h4>No leave policies found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <span className="badge" style={{
                        background: `${p.colorCode}15`,
                        color: p.colorCode,
                        border: `1px solid ${p.colorCode}40`,
                        fontFamily: 'monospace',
                        fontWeight: 700
                      }}>
                        {p.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{p.name}</strong>
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--navy-700)' }}>
                        {p.quota > 0 ? `${p.quota} Days` : 'On Duty'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${p.carryForward ? 'badge--active' : 'badge--gray'}`}>
                        {p.carryForward ? 'Yes, Allowed' : 'Lapses at Year-End'}
                      </span>
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--gray-700)' }}>
                      {p.carryForward ? `${p.maxCarry} Days max` : '—'}
                    </td>
                    <td>
                      <span className={`badge ${p.proofRequired ? 'badge--warning' : 'badge--gray'}`}>
                        {p.proofRequired ? 'Mandatory Doctor Slip' : 'Optional'}
                      </span>
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--gray-700)' }}>
                      {p.gender}
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--gray-600)' }}>
                      {p.noticeDays}
                    </td>
                    <td>
                      <span className={`badge ${p.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit Policy" onClick={() => handleOpenEdit(p)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(p.id)}>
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
                <CalendarDays size={18} />
                {editItem ? `Edit Leave Policy — ${editItem.code}` : 'Configure New Leave Policy'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Leave Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. BRL"
                    />
                  </div>

                  <div>
                    <label className="form-label">Annual Quota (Days) <span className="required">*</span></label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formData.quota}
                      onChange={e => setFormData({ ...formData, quota: Number(e.target.value) })}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Full Policy Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Bereavement / Compassionate Leave"
                    />
                  </div>

                  <div>
                    <label className="form-label">Gender Eligibility</label>
                    <select
                      value={formData.gender}
                      onChange={e => setFormData({ ...formData, gender: e.target.value })}
                      className="form-select"
                    >
                      <option value="All Employees">All Employees</option>
                      <option value="Female Employees">Female Employees Only</option>
                      <option value="Male Employees">Male Employees Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">UI Accent Color</label>
                    <input
                      type="color"
                      value={formData.colorCode}
                      onChange={e => setFormData({ ...formData, colorCode: e.target.value })}
                      className="form-input"
                      style={{ height: '38px', padding: '2px 4px', cursor: 'pointer' }}
                    />
                  </div>

                  <div>
                    <label className="form-label">Carry Forward Allowed?</label>
                    <select
                      value={formData.carryForward ? 'Yes' : 'No'}
                      onChange={e => setFormData({ ...formData, carryForward: e.target.value === 'Yes' })}
                      className="form-select"
                    >
                      <option value="No">No (Lapses at year-end)</option>
                      <option value="Yes">Yes (Rolls over)</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Max Carry Forward Cap</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.maxCarry}
                      onChange={e => setFormData({ ...formData, maxCarry: Number(e.target.value) })}
                      className="form-input"
                      disabled={!formData.carryForward}
                    />
                  </div>

                  <div>
                    <label className="form-label">Medical Proof Mandated?</label>
                    <select
                      value={formData.proofRequired ? 'Yes' : 'No'}
                      onChange={e => setFormData({ ...formData, proofRequired: e.target.value === 'Yes' })}
                      className="form-select"
                    >
                      <option value="No">No (Self Declaration)</option>
                      <option value="Yes">Yes (Medical Slip / Proof Required)</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Notice SLA Requirement</label>
                    <input
                      type="text"
                      value={formData.noticeDays}
                      onChange={e => setFormData({ ...formData, noticeDays: e.target.value })}
                      className="form-input"
                      placeholder="e.g. 3 Days in Advance"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Update Policy' : 'Save Policy'}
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
