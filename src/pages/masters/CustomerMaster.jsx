import { useState, useMemo } from 'react';
import {
  Users, Search, Plus, Edit2, Trash2, Building2,
  Mail, Phone, FolderKanban, DollarSign, X, CheckCircle2
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_CUSTOMERS = [
  {
    id: 1,
    code: 'CUST-001',
    name: 'Tata Advanced Systems Ltd',
    industry: 'Aerospace & Defense',
    contactPerson: 'Col. Sanjeev Varma',
    email: 'sanjeev.varma@tatasystems.com',
    mobile: '+91 98450 11223',
    billingCity: 'Hyderabad',
    gstin: '36AAACT0011B1ZP',
    activeProjects: 2,
    totalBilled: '₹3.4 Cr',
    status: 'Active'
  },
  {
    id: 2,
    code: 'CUST-002',
    name: 'Schneider Electric Global Automation',
    industry: 'Energy & Automation',
    contactPerson: 'Marc Dupont',
    email: 'm.dupont@se-global.com',
    mobile: '+91 99001 44556',
    billingCity: 'Bangalore',
    gstin: '29AABCS1234D1Z2',
    activeProjects: 3,
    totalBilled: '₹5.1 Cr',
    status: 'Active'
  },
  {
    id: 3,
    code: 'CUST-003',
    name: 'Bosch Engineering Solutions',
    industry: 'Automotive & IoT',
    contactPerson: 'Dr. Ramesh Kulkarni',
    email: 'ramesh.k@bosch-india.com',
    mobile: '+91 98220 88990',
    billingCity: 'Pune',
    gstin: '27AABCB9876E1Z5',
    activeProjects: 2,
    totalBilled: '₹2.8 Cr',
    status: 'Active'
  },
  {
    id: 4,
    code: 'CUST-004',
    name: 'Larsen & Toubro Heavy Engineering',
    industry: 'Industrial Infrastructure',
    contactPerson: 'P. Venkatraman',
    email: 'p.venkat@Intecc.com',
    mobile: '+91 97400 33221',
    billingCity: 'Chennai',
    gstin: '33AAACL5566F1Z8',
    activeProjects: 1,
    totalBilled: '₹1.9 Cr',
    status: 'Active'
  }
];

export default function CustomerMaster() {
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_customers_master');
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    industry: 'Aerospace & Defense',
    contactPerson: '',
    email: '',
    mobile: '',
    billingCity: 'Bangalore',
    gstin: '',
    activeProjects: 1,
    totalBilled: '₹1.0 Cr',
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setCustomers(updated);
    localStorage.setItem('nexa_customers_master', JSON.stringify(updated));
  };

  const filtered = useMemo(() => {
    return customers.filter(c => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        c.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        c.contactPerson.toLowerCase().includes(searchQ.toLowerCase()) ||
        c.billingCity.toLowerCase().includes(searchQ.toLowerCase());
      const matchesInd = industryFilter === 'All' || c.industry === industryFilter;
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesInd && matchesStatus;
    });
  }, [customers, searchQ, industryFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: `CUST-00${customers.length + 1}`,
      name: '',
      industry: 'Energy & Automation',
      contactPerson: '',
      email: '',
      mobile: '',
      billingCity: 'Bangalore',
      gstin: '',
      activeProjects: 1,
      totalBilled: '₹1.0 Cr',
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
    if (confirm('Delete customer account?')) {
      const updated = customers.filter(c => c.id !== id);
      saveToStorage(updated);
      flash('Customer removed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editItem) {
      const updated = customers.map(c => c.id === editItem.id ? { ...c, ...formData } : c);
      saveToStorage(updated);
      flash('Customer account updated');
    } else {
      const newItem = { ...formData, id: Date.now() };
      saveToStorage([...customers, newItem]);
      flash('New customer onboarded');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Users size={22} className="text-navy" /> Customer Master</h1>
          <p>Enterprise client accounts, project sponsors, commercial terms, and GST compliance</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Onboard New Client
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Building2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{customers.length}</div>
            <div className="master-stat-card__label">Active Corporate Accounts</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <FolderKanban size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {customers.reduce((a, b) => a + Number(b.activeProjects), 0)}
            </div>
            <div className="master-stat-card__label">Live Project Contracts</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">₹13.2 Cr</div>
            <div className="master-stat-card__label">Total Revenue Value</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">100%</div>
            <div className="master-stat-card__label">GST & Legal Verified</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by client name, code, contact person, or city..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Industries</option>
            <option value="Aerospace & Defense">Aerospace & Defense</option>
            <option value="Energy & Automation">Energy & Automation</option>
            <option value="Automotive & IoT">Automotive & IoT</option>
            <option value="Industrial Infrastructure">Industrial Infrastructure</option>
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
            {filtered.length} customers
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Client / organization name</th>
                <th>Industry domain</th>
                <th>Primary contact</th>
                <th>Email & phone</th>
                <th>Billing city</th>
                <th>Gstin number</th>
                <th>Projects</th>
                <th>Billed value</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11}>
                    <div className="master-empty">
                      <Building2 size={36} />
                      <h4>No client records found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(c => (
                  <tr key={c.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {c.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{c.name}</strong>
                    </td>
                    <td>
                      <span className="badge badge--purple">{c.industry}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, fontSize: '12.5px' }}>{c.contactPerson}</span>
                    </td>
                    <td>
                      <div style={{ fontSize: '12px', color: 'var(--gray-700)' }}>{c.email}</div>
                      <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>{c.mobile}</div>
                    </td>
                    <td style={{ fontSize: '12.5px' }}>{c.billingCity}</td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '11.5px', color: 'var(--gray-600)' }}>
                        {c.gstin}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge--gray">{c.activeProjects} projects</span>
                    </td>
                    <td style={{ fontWeight: 700, fontSize: '12.5px', color: 'var(--navy-700)' }}>
                      {c.totalBilled}
                    </td>
                    <td>
                      <span className={`badge ${c.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(c)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(c.id)}>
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
                {editItem ? `Edit Client — ${editItem.code}` : 'Onboard New Customer Account'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Customer Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. CUST-005"
                    />
                  </div>

                  <div>
                    <label className="form-label">Industry Domain</label>
                    <select
                      value={formData.industry}
                      onChange={e => setFormData({ ...formData, industry: e.target.value })}
                      className="form-select"
                    >
                      <option value="Aerospace & Defense">Aerospace & Defense</option>
                      <option value="Energy & Automation">Energy & Automation</option>
                      <option value="Automotive & IoT">Automotive & IoT</option>
                      <option value="Industrial Infrastructure">Industrial Infrastructure</option>
                      <option value="Information Technology">Information Technology</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Corporate / Legal Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Bharat Forge Precision Engineering"
                    />
                  </div>

                  <div>
                    <label className="form-label">Key Contact Person <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.contactPerson}
                      onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Rajiv Sharma"
                    />
                  </div>

                  <div>
                    <label className="form-label">Billing City</label>
                    <input
                      type="text"
                      value={formData.billingCity}
                      onChange={e => setFormData({ ...formData, billingCity: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Pune"
                    />
                  </div>

                  <div>
                    <label className="form-label">Contact Email <span className="required">*</span></label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="form-input"
                      placeholder="contact@client.com"
                    />
                  </div>

                  <div>
                    <label className="form-label">Phone Number</label>
                    <input
                      type="text"
                      value={formData.mobile}
                      onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                      className="form-input"
                      placeholder="+91 98000 00000"
                    />
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">GSTIN / Tax ID Number</label>
                    <input
                      type="text"
                      value={formData.gstin}
                      onChange={e => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="29AABCS1234D1Z2"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Save Changes' : 'Register Customer'}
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
