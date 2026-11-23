import { useState, useMemo } from 'react';
import {
  Building2, Search, Plus, Edit2, Trash2, CheckCircle2,
  Users, DollarSign, Layers, X, Briefcase
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_DEPARTMENTS = [
  {
    id: 1,
    code: 'ENG',
    name: 'Engineering & Technology',
    headName: 'Vikram Malhotra',
    headEmpId: 'EMP-1002',
    costCenter: 'CC-ENG-01',
    headcount: 58,
    budget: '₹4.8 Cr',
    status: 'Active',
    description: 'Core software architecture, full-stack systems, mobile apps, and cloud DevOps engineering.'
  },
  {
    id: 2,
    code: 'DES',
    name: 'Design & User Experience',
    headName: 'Ananya Deshmukh',
    headEmpId: 'EMP-1014',
    costCenter: 'CC-UX-02',
    headcount: 16,
    budget: '₹1.4 Cr',
    status: 'Active',
    description: 'Product design, UI components, usability research, accessibility, and motion graphics.'
  },
  {
    id: 3,
    code: 'PROD',
    name: 'Production & Manufacturing',
    headName: 'Rajesh Nair',
    headEmpId: 'EMP-1045',
    costCenter: 'CC-PLANT-03',
    headcount: 84,
    budget: '₹6.2 Cr',
    status: 'Active',
    description: 'Plant shop-floor automation, assembly operations, line management, and safety protocols.'
  },
  {
    id: 4,
    code: 'QA',
    name: 'Quality Assurance & Testing',
    headName: 'Meena Ramesh',
    headEmpId: 'EMP-1092',
    costCenter: 'CC-QA-04',
    headcount: 22,
    budget: '₹1.8 Cr',
    status: 'Active',
    description: 'Automated test pipelines, ISO compliance checks, security penetration audits, and certification.'
  },
  {
    id: 5,
    code: 'HR',
    name: 'Human Resources & Talent',
    headName: 'Kavita Menon',
    headEmpId: 'EMP-1010',
    costCenter: 'CC-HR-05',
    headcount: 12,
    budget: '₹1.1 Cr',
    status: 'Active',
    description: 'Talent acquisition, employee engagement, compensation, payroll compliance, and benefits.'
  },
  {
    id: 6,
    code: 'FIN',
    name: 'Finance & Accounts',
    headName: 'Suresh Venkat',
    headEmpId: 'EMP-1033',
    costCenter: 'CC-FIN-06',
    headcount: 14,
    budget: '₹1.6 Cr',
    status: 'Active',
    description: 'Statutory audit, corporate taxation, billing reconciliation, ledger accounting, and treasury.'
  }
];

export default function DepartmentMaster() {
  const [departments, setDepartments] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_departments_master');
      return saved ? JSON.parse(saved) : INITIAL_DEPARTMENTS;
    } catch {
      return INITIAL_DEPARTMENTS;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    headName: '',
    headEmpId: '',
    costCenter: '',
    headcount: 0,
    budget: '',
    status: 'Active',
    description: ''
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setDepartments(updated);
    localStorage.setItem('nexa_departments_master', JSON.stringify(updated));
  };

  const filteredDepts = useMemo(() => {
    return departments.filter(d => {
      const matchesSearch =
        d.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.headName.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.costCenter.toLowerCase().includes(searchQ.toLowerCase());
      const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [departments, searchQ, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: '',
      name: '',
      headName: '',
      headEmpId: '',
      costCenter: `CC-D0${departments.length + 1}`,
      headcount: 0,
      budget: '₹1.0 Cr',
      status: 'Active',
      description: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept) => {
    setEditItem(dept);
    setFormData({ ...dept });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this department?')) {
      const updated = departments.filter(d => d.id !== id);
      saveToStorage(updated);
      flash('Department removed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) return;

    if (editItem) {
      const updated = departments.map(d => d.id === editItem.id ? { ...d, ...formData } : d);
      saveToStorage(updated);
      flash('Department updated');
    } else {
      const newDept = { ...formData, id: Date.now() };
      saveToStorage([...departments, newDept]);
      flash('New department registered');
    }
    setIsModalOpen(false);
  };

  const totalHeadcount = departments.reduce((acc, d) => acc + Number(d.headcount || 0), 0);

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Building2 size={22} className="text-navy" /> Department Master</h1>
          <p>Organizational divisions, high-level cost centers, and departmental leadership</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add Department
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Building2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{departments.length}</div>
            <div className="master-stat-card__label">Total Departments</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{totalHeadcount}</div>
            <div className="master-stat-card__label">Total Department Staff</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Briefcase size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{departments.filter(d => d.headName).length}</div>
            <div className="master-stat-card__label">Active Department Heads (HODs)</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">₹16.5 Cr</div>
            <div className="master-stat-card__label">Total Annual Budget Pool</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by department name, code, cost center, or HOD..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filteredDepts.length} departments
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Department name</th>
                <th>Head of department (hod)</th>
                <th>Cost center</th>
                <th>Staff count</th>
                <th>Budget</th>
                <th>Description</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepts.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="master-empty">
                      <Building2 size={36} />
                      <h4>No matching departments found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDepts.map(d => (
                  <tr key={d.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {d.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{d.name}</strong>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '28px', height: '28px', borderRadius: '50%',
                          background: 'var(--navy-100)', color: 'var(--navy-700)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '11px', fontWeight: 700
                        }}>
                          {d.headName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{d.headName}</div>
                          <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>{d.headEmpId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--gray-700)' }}>
                        {d.costCenter}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge--gray">{d.headcount} members</span>
                    </td>
                    <td style={{ fontWeight: 600, fontSize: '12.5px' }}>{d.budget}</td>
                    <td style={{ fontSize: '12px', color: 'var(--gray-600)', maxWidth: '280px' }}>
                      {d.description}
                    </td>
                    <td>
                      <span className={`badge ${d.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                        {d.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(d)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(d.id)}>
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
                <Building2 size={18} />
                {editItem ? `Edit Department — ${editItem.code}` : 'Add New Department'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Department Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. MKT"
                    />
                  </div>

                  <div>
                    <label className="form-label">Cost Center Code</label>
                    <input
                      type="text"
                      value={formData.costCenter}
                      onChange={e => setFormData({ ...formData, costCenter: e.target.value })}
                      className="form-input"
                      placeholder="e.g. CC-MKT-07"
                    />
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Department Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Marketing & Corporate Communications"
                    />
                  </div>

                  <div>
                    <label className="form-label">Department Head Name</label>
                    <input
                      type="text"
                      value={formData.headName}
                      onChange={e => setFormData({ ...formData, headName: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Rohini Sen"
                    />
                  </div>

                  <div>
                    <label className="form-label">Head Employee ID</label>
                    <input
                      type="text"
                      value={formData.headEmpId}
                      onChange={e => setFormData({ ...formData, headEmpId: e.target.value })}
                      className="form-input"
                      placeholder="e.g. EMP-1055"
                    />
                  </div>

                  <div>
                    <label className="form-label">Annual Budget Allocation</label>
                    <input
                      type="text"
                      value={formData.budget}
                      onChange={e => setFormData({ ...formData, budget: e.target.value })}
                      className="form-input"
                      placeholder="e.g. ₹2.2 Cr"
                    />
                  </div>

                  <div>
                    <label className="form-label">Status</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                      className="form-select"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Department Scope / Description</label>
                    <textarea
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="form-textarea"
                      placeholder="Brief overview of department mandate and responsibilities..."
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Update Department' : 'Save Department'}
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
