import { useState, useMemo } from 'react';
import {
  Briefcase, Search, Plus, Edit2, Trash2, Award,
  Users, Layers, X, ChevronRight
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_DESIGNATIONS = [
  {
    id: 1,
    code: 'DES-ARCH',
    title: 'Senior Lead Enterprise Architect',
    band: 'L5 · Principal Lead',
    dept: 'Engineering & Technology',
    minExp: '8+ Years',
    activeEmployees: 4,
    status: 'Active'
  },
  {
    id: 2,
    code: 'DES-SR-ENG',
    title: 'Senior Software Development Engineer',
    band: 'L4 · Senior Specialist',
    dept: 'Engineering & Technology',
    minExp: '5+ Years',
    activeEmployees: 24,
    status: 'Active'
  },
  {
    id: 3,
    code: 'DES-UX-LEAD',
    title: 'Lead Product Experience Designer',
    band: 'L4 · Senior Specialist',
    dept: 'Design & User Experience',
    minExp: '6+ Years',
    activeEmployees: 5,
    status: 'Active'
  },
  {
    id: 4,
    code: 'DES-PLANT-MGR',
    title: 'Plant Operations & Assembly Manager',
    band: 'L5 · Principal Lead',
    dept: 'Production & Manufacturing',
    minExp: '10+ Years',
    activeEmployees: 6,
    status: 'Active'
  },
  {
    id: 5,
    code: 'DES-QA-LEAD',
    title: 'Quality Automation Lead Specialist',
    band: 'L4 · Senior Specialist',
    dept: 'Quality Assurance & Testing',
    minExp: '5+ Years',
    activeEmployees: 8,
    status: 'Active'
  },
  {
    id: 6,
    code: 'DES-DIR',
    title: 'Associate Vice President / Director',
    band: 'L6 · Executive Tier',
    dept: 'Executive Leadership',
    minExp: '14+ Years',
    activeEmployees: 3,
    status: 'Active'
  },
  {
    id: 7,
    code: 'DES-JR-ENG',
    title: 'Associate Systems Engineer',
    band: 'L2 · Professional Junior',
    dept: 'Engineering & Technology',
    minExp: '1+ Years',
    activeEmployees: 18,
    status: 'Active'
  }
];

export default function DesignationMaster() {
  const [designations, setDesignations] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_designations_master');
      return saved ? JSON.parse(saved) : INITIAL_DESIGNATIONS;
    } catch {
      return INITIAL_DESIGNATIONS;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [bandFilter, setBandFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    band: 'L4 · Senior Specialist',
    dept: 'Engineering & Technology',
    minExp: '3+ Years',
    activeEmployees: 0,
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setDesignations(updated);
    localStorage.setItem('nexa_designations_master', JSON.stringify(updated));
  };

  const filtered = useMemo(() => {
    return designations.filter(d => {
      const matchesSearch =
        d.title.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.dept.toLowerCase().includes(searchQ.toLowerCase());
      const matchesBand = bandFilter === 'All' || d.band.includes(bandFilter);
      const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
      return matchesSearch && matchesBand && matchesStatus;
    });
  }, [designations, searchQ, bandFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: `DES-0${designations.length + 1}`,
      title: '',
      band: 'L4 · Senior Specialist',
      dept: 'Engineering & Technology',
      minExp: '3+ Years',
      activeEmployees: 0,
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
    if (confirm('Delete designation?')) {
      const updated = designations.filter(d => d.id !== id);
      saveToStorage(updated);
      flash('Designation removed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editItem) {
      const updated = designations.map(d => d.id === editItem.id ? { ...d, ...formData } : d);
      saveToStorage(updated);
      flash('Designation updated');
    } else {
      const newItem = { ...formData, id: Date.now() };
      saveToStorage([...designations, newItem]);
      flash('Designation created');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Briefcase size={22} className="text-navy" /> Designation Master</h1>
          <p>Official corporate job titles, authority levels, and hierarchy salary bands</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add Designation
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Briefcase size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{designations.length}</div>
            <div className="master-stat-card__label">Configured Job Titles</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Award size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">6 Bands</div>
            <div className="master-stat-card__label">Seniority Grades (L1 to L6)</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {designations.reduce((a, b) => a + Number(b.activeEmployees), 0)}
            </div>
            <div className="master-stat-card__label">Active Workers in Roles</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Layers size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">100%</div>
            <div className="master-stat-card__label">Salary Band Linked</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by job title, code, or department..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={bandFilter}
            onChange={(e) => setBandFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Seniority Bands</option>
            <option value="L2">L2 · Junior Professional</option>
            <option value="L4">L4 · Senior Specialist</option>
            <option value="L5">L5 · Principal Lead</option>
            <option value="L6">L6 · Executive Tier</option>
          </select>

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
            {filtered.length} titles
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Official job title</th>
                <th>Corporate band / grade</th>
                <th>Target department</th>
                <th>Min experience</th>
                <th>Active employees</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="master-empty">
                      <Briefcase size={36} />
                      <h4>No designations found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(d => (
                  <tr key={d.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {d.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{d.title}</strong>
                    </td>
                    <td>
                      <span className="badge badge--purple">{d.band}</span>
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--gray-700)' }}>
                      {d.dept}
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--gray-600)' }}>
                      {d.minExp}
                    </td>
                    <td>
                      <span className="badge badge--gray">{d.activeEmployees} staff</span>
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
                <Briefcase size={18} />
                {editItem ? `Edit Designation — ${editItem.code}` : 'Add Official Designation'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Designation Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. DES-LEAD-FE"
                    />
                  </div>

                  <div>
                    <label className="form-label">Seniority Grade Band <span className="required">*</span></label>
                    <select
                      value={formData.band}
                      onChange={e => setFormData({ ...formData, band: e.target.value })}
                      className="form-select"
                    >
                      <option value="L1 · Entry Associate">L1 · Entry Associate</option>
                      <option value="L2 · Professional Junior">L2 · Professional Junior</option>
                      <option value="L3 · Mid-Level Specialist">L3 · Mid-Level Specialist</option>
                      <option value="L4 · Senior Specialist">L4 · Senior Specialist</option>
                      <option value="L5 · Principal Lead">L5 · Principal Lead</option>
                      <option value="L6 · Executive Tier">L6 · Executive Tier</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Job Title <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={e => setFormData({ ...formData, title: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Senior Principal Cloud Architect"
                    />
                  </div>

                  <div>
                    <label className="form-label">Associated Department</label>
                    <select
                      value={formData.dept}
                      onChange={e => setFormData({ ...formData, dept: e.target.value })}
                      className="form-select"
                    >
                      <option value="Engineering & Technology">Engineering & Technology</option>
                      <option value="Design & User Experience">Design & User Experience</option>
                      <option value="Production & Manufacturing">Production & Manufacturing</option>
                      <option value="Quality Assurance & Testing">Quality Assurance & Testing</option>
                      <option value="Human Resources & Talent">Human Resources & Talent</option>
                      <option value="Finance & Accounts">Finance & Accounts</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Minimum Required Experience</label>
                    <input
                      type="text"
                      value={formData.minExp}
                      onChange={e => setFormData({ ...formData, minExp: e.target.value })}
                      className="form-input"
                      placeholder="e.g. 5+ Years"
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
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Save Changes' : 'Create Designation'}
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
