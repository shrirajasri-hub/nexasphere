import { useState, useMemo } from 'react';
import {
  Users, Search, Plus, Edit2, Trash2, Building2,
  Mail, Phone, FolderKanban, DollarSign, X, CheckCircle2,
  Eye, Camera, Save, MapPin, CreditCard, FileText, Upload, Briefcase
} from 'lucide-react';
import './MastersCommon.css';
import './EmployeeMaster.css';

/* ─ Tabs matching Employee Master Add/Edit Drawer ─ */
const CUSTOMER_FORM_TABS = [
  { id: 'company',    label: 'Company Info',        icon: Building2 },
  { id: 'contact',    label: 'Contact & Address',   icon: MapPin },
  { id: 'commercial', label: 'Commercial & Billing', icon: CreditCard },
  { id: 'documents',  label: 'Documents',           icon: FileText },
];

const CUSTOMER_DOC_TYPES = [
  'MSA / Service Agreement',
  'NDA (Non-Disclosure)',
  'GST Certificate',
  'Company PAN Card',
  'Purchase Order (PO)',
  'Cancelled Cheque',
];

const STATUS_BADGE_MAP = {
  Active:     { color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0' },
  Onboarding: { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  'On Hold':  { color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
  Inactive:   { color: '#64748b', bg: '#f1f5f9', border: '#cbd5e1' },
};

const INITIAL_CUSTOMERS = [
  {
    id: 1,
    code: 'CUST-001',
    name: 'Tata Advanced Systems Ltd',
    shortName: 'TASL',
    industry: 'Aerospace & Defense',
    website: 'https://www.tataadvancedsystems.com',
    accountManager: 'Vikram Malhotra',
    companySize: '5000+ Employees',
    onboardedDate: '2024-03-15',
    contactPerson: 'Col. Sanjeev Varma',
    contactDesignation: 'VP Programs',
    email: 'sanjeev.varma@tatasystems.com',
    mobile: '+91 98450 11223',
    altContactPerson: 'Ananya Rao',
    altPhone: '+91 98450 22334',
    billingAddress: 'Plot 21, Hardware Park, Shamshabad',
    billingCity: 'Hyderabad',
    state: 'Telangana',
    pinCode: '501218',
    country: 'India',
    shippingAddress: 'Plot 21, Hardware Park, Shamshabad, Hyderabad',
    gstin: '36AAACT0011B1ZP',
    panNumber: 'AAACT0011B',
    cinNumber: 'U29100TG2007PLC054712',
    paymentTerms: 'Net 30',
    currency: 'INR (₹)',
    billingCycle: 'Milestone Based',
    activeProjects: 2,
    totalBilled: '₹3.4 Cr',
    contractStartDate: '2024-04-01',
    contractEndDate: '2027-03-31',
    billingNotes: 'Quarterly milestone invoices with PO reference mandatory.',
    bankName: 'HDFC Bank',
    accountNumber: '50200018293041',
    ifscCode: 'HDFC0000240',
    accountType: 'Current',
    documents: {},
    status: 'Active',
  },
  {
    id: 2,
    code: 'CUST-002',
    name: 'Schneider Electric Global Automation',
    shortName: 'Schneider Electric',
    industry: 'Energy & Automation',
    website: 'https://www.se.com',
    accountManager: 'Vikram Malhotra',
    companySize: '10000+ Employees',
    onboardedDate: '2024-06-10',
    contactPerson: 'Marc Dupont',
    contactDesignation: 'Director Industrial Systems',
    email: 'm.dupont@se-global.com',
    mobile: '+91 99001 44556',
    altContactPerson: 'Karthik Nair',
    altPhone: '+91 99001 77889',
    billingAddress: '63, Bearys Global Research Triangle, Whitefield',
    billingCity: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560067',
    country: 'India',
    shippingAddress: '63, Bearys Global Research Triangle, Whitefield, Bangalore',
    gstin: '29AABCS1234D1Z2',
    panNumber: 'AABCS1234D',
    cinNumber: 'U31100KA1995PTC018291',
    paymentTerms: 'Net 45',
    currency: 'INR (₹)',
    billingCycle: 'Monthly',
    activeProjects: 3,
    totalBilled: '₹5.1 Cr',
    contractStartDate: '2024-07-01',
    contractEndDate: '2026-12-31',
    billingNotes: 'Monthly T&M + SCADA deployment deliverables.',
    bankName: 'Citibank NA',
    accountNumber: '004910293847',
    ifscCode: 'CITI0000004',
    accountType: 'Current',
    documents: {},
    status: 'Active',
  },
  {
    id: 3,
    code: 'CUST-003',
    name: 'Bosch Engineering Solutions',
    shortName: 'Bosch India',
    industry: 'Automotive & IoT',
    website: 'https://www.bosch.in',
    accountManager: 'Sarah Jenkins',
    companySize: '5000+ Employees',
    onboardedDate: '2025-01-20',
    contactPerson: 'Dr. Ramesh Kulkarni',
    contactDesignation: 'Head of Factory Automation',
    email: 'ramesh.k@bosch-india.com',
    mobile: '+91 98220 88990',
    altContactPerson: 'Neha Deshmukh',
    altPhone: '+91 98220 11220',
    billingAddress: '123, Chakan Industrial Area, Phase II',
    billingCity: 'Pune',
    state: 'Maharashtra',
    pinCode: '410501',
    country: 'India',
    shippingAddress: '123, Chakan Industrial Area, Phase II, Pune',
    gstin: '27AABCB9876E1Z5',
    panNumber: 'AABCB9876E',
    cinNumber: 'U72900MH2008FTC180291',
    paymentTerms: 'Net 30',
    currency: 'INR (₹)',
    billingCycle: 'Monthly',
    activeProjects: 2,
    totalBilled: '₹2.8 Cr',
    contractStartDate: '2025-02-01',
    contractEndDate: '2027-01-31',
    billingNotes: 'Requires signed timesheet summary before invoice release.',
    bankName: 'ICICI Bank',
    accountNumber: '000505019283',
    ifscCode: 'ICIC0000005',
    accountType: 'Current',
    documents: {},
    status: 'Active',
  },
  {
    id: 4,
    code: 'CUST-004',
    name: 'Larsen & Toubro Heavy Engineering',
    shortName: 'L&T Heavy Engg',
    industry: 'Industrial Infrastructure',
    website: 'https://www.larsentoubro.com',
    accountManager: 'Vikram Malhotra',
    companySize: '10000+ Employees',
    onboardedDate: '2025-04-05',
    contactPerson: 'P. Venkatraman',
    contactDesignation: 'General Manager Operations',
    email: 'p.venkat@lntecc.com',
    mobile: '+91 97400 33221',
    altContactPerson: 'Suresh Iyer',
    altPhone: '+91 97400 66554',
    billingAddress: 'Mount Poonamallee Road, Manapakkam',
    billingCity: 'Chennai',
    state: 'Tamil Nadu',
    pinCode: '600089',
    country: 'India',
    shippingAddress: 'Mount Poonamallee Road, Manapakkam, Chennai',
    gstin: '33AAACL5566F1Z8',
    panNumber: 'AAACL5566F',
    cinNumber: 'L99999MH1946PLC004768',
    paymentTerms: 'Net 60',
    currency: 'INR (₹)',
    billingCycle: 'Milestone Based',
    activeProjects: 1,
    totalBilled: '₹1.9 Cr',
    contractStartDate: '2025-04-15',
    contractEndDate: '2026-12-31',
    billingNotes: 'Standard vendor portal submission required.',
    bankName: 'State Bank of India',
    accountNumber: '30918273645',
    ifscCode: 'SBIN0000800',
    accountType: 'Current',
    documents: {},
    status: 'Active',
  },
];

const DEFAULT_CUSTOMER_FORM = {
  code: '',
  status: 'Active',
  onboardedDate: new Date().toISOString().split('T')[0],
  name: '',
  shortName: '',
  industry: 'Energy & Automation',
  website: '',
  accountManager: 'Vikram Malhotra',
  companySize: '500–2000 Employees',
  gstin: '',
  panNumber: '',
  cinNumber: '',
  contactPerson: '',
  contactDesignation: '',
  email: '',
  mobile: '',
  altContactPerson: '',
  altPhone: '',
  billingAddress: '',
  billingCity: 'Bangalore',
  state: '',
  pinCode: '',
  country: 'India',
  shippingAddress: '',
  sameAsBilling: false,
  paymentTerms: 'Net 30',
  currency: 'INR (₹)',
  billingCycle: 'Monthly',
  activeProjects: 1,
  totalBilled: '₹1.0 Cr',
  contractStartDate: new Date().toISOString().split('T')[0],
  contractEndDate: '',
  billingNotes: '',
  bankName: '',
  accountNumber: '',
  ifscCode: '',
  accountType: 'Current',
  documents: {},
};

const formatDateDDMMYY = (dateStr) => {
  if (!dateStr) return '—';
  const parts = String(dateStr).trim().split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0].slice(-2)}`;
  }
  return dateStr;
};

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
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'

  const [showForm, setShowForm] = useState(false);
  const [formTab, setFormTab] = useState('company');
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_CUSTOMER_FORM);
  const [formErrors, setFormErrors] = useState({});

  const [viewingItem, setViewingItem] = useState(null);
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const saveToStorage = (updated) => {
    setCustomers(updated);
    localStorage.setItem('nexa_customers_master', JSON.stringify(updated));
    window.dispatchEvent(new Event('nexa_customers_updated'));
  };

  const industryOptions = useMemo(() => {
    const base = new Set([
      'Aerospace & Defense',
      'Energy & Automation',
      'Automotive & IoT',
      'Industrial Infrastructure',
      'Information Technology',
      'Manufacturing & Robotics',
    ]);
    customers.forEach(c => {
      if (c.industry) base.add(c.industry);
    });
    return Array.from(base);
  }, [customers]);

  const filtered = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return customers.filter(c => {
      const matchesSearch =
        !q ||
        (c.name || '').toLowerCase().includes(q) ||
        (c.code || '').toLowerCase().includes(q) ||
        (c.contactPerson || '').toLowerCase().includes(q) ||
        (c.billingCity || '').toLowerCase().includes(q) ||
        (c.gstin || '').toLowerCase().includes(q);
      const matchesInd = industryFilter === 'All' || c.industry === industryFilter;
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesInd && matchesStatus;
    });
  }, [customers, searchQ, industryFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    const maxCodeNum = customers.reduce((max, c) => {
      const n = parseInt(String(c.code || '').replace(/\D/g, ''), 10);
      return !isNaN(n) && n > max ? n : max;
    }, 0);
    setFormData({
      ...DEFAULT_CUSTOMER_FORM,
      code: `CUST-${String(maxCodeNum + 1).padStart(3, '0')}`,
      documents: {},
    });
    setFormErrors({});
    setFormTab('company');
    setShowForm(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setFormData({
      ...DEFAULT_CUSTOMER_FORM,
      ...item,
      documents: item.documents || {},
    });
    setFormErrors({});
    setFormTab('company');
    setShowForm(true);
    if (viewingItem) setViewingItem(null);
  };

  const updateField = (key, value) => {
    setFormData(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'billingAddress' && prev.sameAsBilling) {
        next.shippingAddress = value;
      }
      return next;
    });
    if (formErrors[key]) {
      setFormErrors(prev => ({ ...prev, [key]: '' }));
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete customer account?')) {
      const updated = customers.filter(c => c.id !== id);
      saveToStorage(updated);
      flash('Customer account removed.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Corporate / Legal Name is required';
    if (!formData.industry) errs.industry = 'Industry Domain is required';
    if (!formData.contactPerson.trim()) errs.contactPerson = 'Key Contact Person is required';
    if (!formData.email.trim()) errs.email = 'Official Contact Email is required';
    if (!formData.mobile.trim()) errs.mobile = 'Mobile Phone Number is required';
    if (!formData.billingCity.trim()) errs.billingCity = 'Billing City is required';

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      if (errs.name || errs.industry) setFormTab('company');
      else if (errs.contactPerson || errs.email || errs.mobile || errs.billingCity) setFormTab('contact');
      return;
    }

    const compiled = {
      ...formData,
      name: formData.name.trim(),
      contactPerson: formData.contactPerson.trim(),
      email: formData.email.trim(),
      gstin: (formData.gstin || '').toUpperCase().trim(),
      panNumber: (formData.panNumber || '').toUpperCase().trim(),
      ifscCode: (formData.ifscCode || '').toUpperCase().trim(),
    };

    if (editItem) {
      const updated = customers.map(c => (c.id === editItem.id ? { ...c, ...compiled } : c));
      saveToStorage(updated);
      flash(`Customer ${compiled.name} (${compiled.code}) updated successfully!`);
    } else {
      const newItem = { ...compiled, id: Date.now() };
      saveToStorage([newItem, ...customers]);
      flash(`Customer ${compiled.name} (${compiled.code}) registered successfully!`);
    }
    setShowForm(false);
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

      {/* KPI Summary Cards */}
      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Building2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {customers.filter(c => (c.status || 'Active') === 'Active').length}
            </div>
            <div className="master-stat-card__label">Active Corporate Accounts</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <FolderKanban size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {customers.reduce((a, b) => a + (Number(b.activeProjects) || 0), 0)}
            </div>
            <div className="master-stat-card__label">Live Project Contracts</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              ₹{customers.reduce((sum, c) => sum + (parseFloat(String(c.totalBilled || '0').replace(/[^0-9.]/g, '')) || 0), 0).toFixed(1)} Cr
            </div>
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

      {/* Filters & View Mode Toolbar */}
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
            {industryOptions.map(ind => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Onboarding">Onboarding</option>
            <option value="On Hold">On Hold</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filtered.length} customers
          </span>
          <div className="kb-toggle">
            <button
              type="button"
              className={`kb-toggle-btn ${viewMode === 'kanban' ? 'kb-toggle-btn--active' : ''}`}
              onClick={() => setViewMode('kanban')}
            >
              Kanban
            </button>
            <button
              type="button"
              className={`kb-toggle-btn ${viewMode === 'table' ? 'kb-toggle-btn--active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* List / Kanban Views */}
      {viewMode === 'table' ? (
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
                  filtered.map(c => {
                    const stStyle = STATUS_BADGE_MAP[c.status] || STATUS_BADGE_MAP.Active;
                    return (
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
                            {c.gstin || '—'}
                          </span>
                        </td>
                        <td>
                          <span className="badge badge--gray">{c.activeProjects} projects</span>
                        </td>
                        <td style={{ fontWeight: 700, fontSize: '12.5px', color: 'var(--navy-700)' }}>
                          {c.totalBilled}
                        </td>
                        <td>
                          <span
                            className="status-pill"
                            style={{
                              background: stStyle.bg,
                              color: stStyle.color,
                              border: `1px solid ${stStyle.border}`,
                            }}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                            <button className="icon-btn" title="View Customer" onClick={() => setViewingItem(c)}>
                              <Eye size={15} />
                            </button>
                            <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(c)}>
                              <Edit2 size={15} />
                            </button>
                            <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(c.id)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="kb-board">
          {[
            { key: 'Active', dot: '#10b981' },
            { key: 'Inactive', dot: '#64748b' },
          ].map(col => {
            const colItems = filtered.filter(c => {
              const st = c.status || 'Active';
              if (col.key === 'Active') return st === 'Active' || st === 'Onboarding';
              return st === 'Inactive' || st === 'On Hold';
            });
            return (
              <div key={col.key} className="kb-col">
                <div className="kb-col-head">
                  <span className="kb-col-title">
                    <span className="kb-col-dot" style={{ background: col.dot }} />
                    {col.key} Customers
                  </span>
                  <span className="kb-col-count">{colItems.length}</span>
                </div>
                <div className={col.key === 'Active' ? 'kb-col-body kb-col-body--grid' : 'kb-col-body'}>
                  {colItems.length === 0 ? (
                    <div className="kb-empty">No {col.key.toLowerCase()} customers</div>
                  ) : (
                    colItems.map(c => (
                      <div key={c.id} className="kb-card">
                        <div className="kb-card-top">
                          <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>{c.code}</span>
                          <span className="badge badge--purple">{c.industry}</span>
                        </div>
                        <div className="kb-card-title">{c.name}</div>
                        <div className="kb-card-sub">
                          {c.contactPerson} · {c.billingCity}
                        </div>
                        <div className="kb-card-meta">
                          <span>{c.email}</span>
                          {c.mobile && <span>· {c.mobile}</span>}
                        </div>
                        <div className="kb-card-foot">
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#162b57' }}>
                            {c.activeProjects} projects · {c.totalBilled}
                          </span>
                          <div className="action-btn-group">
                            <button className="icon-btn" title="View Customer" onClick={() => setViewingItem(c)}>
                              <Eye size={14} />
                            </button>
                            <button className="icon-btn" title="Edit Customer" onClick={() => handleOpenEdit(c)}>
                              <Edit2 size={14} />
                            </button>
                            <button className="icon-btn icon-btn--danger" title="Delete Customer" onClick={() => handleDelete(c.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────
          FULL VIEW CUSTOMER PROFILE MODAL (Matches Employee Master)
         ───────────────────────────────────────── */}
      {viewingItem && (
        <div className="emp-modal-overlay" onClick={() => setViewingItem(null)}>
          <div className="emp-view-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-view-header">
              <div className="emp-view-header__left">
                <div className="emp-view-avatar">
                  {(viewingItem.name || 'C').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="emp-view-name-row">
                    <h2 className="emp-view-name">{viewingItem.name}</h2>
                    <span
                      className="status-pill"
                      style={{
                        background: (STATUS_BADGE_MAP[viewingItem.status] || STATUS_BADGE_MAP.Active).bg,
                        color: (STATUS_BADGE_MAP[viewingItem.status] || STATUS_BADGE_MAP.Active).color,
                        border: `1px solid ${(STATUS_BADGE_MAP[viewingItem.status] || STATUS_BADGE_MAP.Active).border}`,
                      }}
                    >
                      {viewingItem.status}
                    </span>
                  </div>
                  <p className="emp-view-desig">
                    {viewingItem.industry} • <span className="emp-view-dept">{viewingItem.billingCity}</span>
                  </p>
                  <p className="emp-view-id">Customer Code: <strong>{viewingItem.code}</strong></p>
                </div>
              </div>
              <div className="emp-view-header__actions">
                <button className="emp-btn emp-btn--primary" onClick={() => handleOpenEdit(viewingItem)}>
                  <Edit2 size={14} /> Edit Customer
                </button>
                <button className="emp-modal-close" onClick={() => setViewingItem(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="emp-view-body">
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Building2 size={15} /> Company &amp; Tax Identifiers
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Corporate Name</span>
                    <span className="val">{viewingItem.name}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Industry Domain</span>
                    <span className="val">{viewingItem.industry}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Account Owner</span>
                    <span className="val">{viewingItem.accountManager || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">GSTIN Number</span>
                    <span className="val">{viewingItem.gstin || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">PAN Number</span>
                    <span className="val">{viewingItem.panNumber || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Onboarded Date</span>
                    <span className="val">{formatDateDDMMYY(viewingItem.onboardedDate)}</span>
                  </div>
                </div>
              </div>

              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Phone size={15} /> Contact &amp; Billing Address
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Key Contact Person</span>
                    <span className="val">{viewingItem.contactPerson}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Official Email</span>
                    <span className="val">{viewingItem.email || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Phone Number</span>
                    <span className="val">{viewingItem.mobile || '—'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Billing City / State</span>
                    <span className="val">
                      {viewingItem.billingCity || '—'}{viewingItem.state ? `, ${viewingItem.state}` : ''}
                    </span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 2' }}>
                    <span className="label">Billing Street Address</span>
                    <span className="val">{viewingItem.billingAddress || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <Briefcase size={15} /> Commercial Terms &amp; Documents
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">Payment Terms</span>
                    <span className="val">{viewingItem.paymentTerms || 'Net 30'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Billing Cycle / Currency</span>
                    <span className="val">{viewingItem.billingCycle || 'Monthly'} • {viewingItem.currency || 'INR (₹)'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Active Projects / Billed Value</span>
                    <span className="val">{viewingItem.activeProjects} projects · {viewingItem.totalBilled}</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 3' }}>
                    <span className="label">Uploaded Documents</span>
                    <span className="val">
                      {viewingItem.documents && Object.keys(viewingItem.documents).length > 0
                        ? Object.entries(viewingItem.documents)
                            .map(([docType, info]) => `${docType}: ${typeof info === 'string' ? info : info?.name || 'Uploaded'}`)
                            .join(' • ')
                        : 'No documents uploaded'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="emp-view-footer">
              <button className="emp-btn emp-btn--ghost" onClick={() => setViewingItem(null)}>
                Close
              </button>
              <button className="emp-btn emp-btn--primary" onClick={() => handleOpenEdit(viewingItem)}>
                <Edit2 size={14} /> Edit This Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          ADD / EDIT CUSTOMER FORM DRAWER (Matches Employee Master Drawer)
         ───────────────────────────────────────── */}
      {showForm && (
        <div className="emp-form-overlay">
          <div className="emp-form-drawer">
            {/* Drawer Header */}
            <div className="emp-form-drawer__header">
              <div>
                <h2 className="emp-form-drawer__title">
                  {editItem ? `Edit Customer (${formData.code})` : 'Add New Customer'}
                </h2>
                <p className="emp-form-drawer__sub">
                  {editItem
                    ? 'Update customer account details and save changes.'
                    : 'Fill in all required fields to onboard a new customer account.'}
                </p>
              </div>
              <button type="button" className="emp-form-close" onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              {/* Logo + Customer ID / Status / Onboarded Date Banner */}
              <div className="emp-form-banner">
                <div className="emp-form-photo">
                  <div className="emp-form-photo__circle">
                    <Camera size={22} />
                  </div>
                  <button type="button" className="emp-form-photo__btn">Upload Logo</button>
                </div>
                <div className="emp-form-banner__ids">
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Customer Code <span className="req">*</span></label>
                    <input
                      type="text"
                      className="emp-input emp-input--disabled"
                      value={formData.code}
                      disabled
                      readOnly
                      title="Customer Code is auto-generated"
                    />
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Account Status <span className="req">*</span></label>
                    <select
                      className="emp-input"
                      value={formData.status}
                      onChange={e => updateField('status', e.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Onboarding">Onboarding</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Onboarding Date</label>
                    <input
                      type="date"
                      className="emp-input"
                      value={formData.onboardedDate}
                      onChange={e => updateField('onboardedDate', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Tab Bar */}
              <div className="emp-form-tabs">
                {CUSTOMER_FORM_TABS.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    className={`emp-form-tab ${formTab === t.id ? 'emp-form-tab--active' : ''}`}
                    onClick={() => setFormTab(t.id)}
                  >
                    <t.icon size={14} />
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Form Body */}
              <div className="emp-form-body">
                {formTab === 'company' && (
                  <div>
                    <FormSection title="Organization Information">
                      <Field label="Corporate / Legal Name" required span={2} error={formErrors.name}>
                        <input
                          className={`emp-input ${formErrors.name ? 'input-error' : ''}`}
                          placeholder="e.g. Bharat Forge Precision Engineering Ltd"
                          value={formData.name}
                          onChange={e => updateField('name', e.target.value)}
                        />
                      </Field>
                      <Field label="Short / Display Name">
                        <input
                          className="emp-input"
                          placeholder="e.g. Bharat Forge"
                          value={formData.shortName}
                          onChange={e => updateField('shortName', e.target.value)}
                        />
                      </Field>
                      <Field label="Industry Domain" required error={formErrors.industry}>
                        <select
                          className={`emp-input ${formErrors.industry ? 'input-error' : ''}`}
                          value={formData.industry}
                          onChange={e => updateField('industry', e.target.value)}
                        >
                          {industryOptions.map(ind => (
                            <option key={ind} value={ind}>{ind}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Company Website">
                        <input
                          className="emp-input"
                          placeholder="https://www.company.com"
                          value={formData.website}
                          onChange={e => updateField('website', e.target.value)}
                        />
                      </Field>
                      <Field label="Account Owner / Manager">
                        <select
                          className="emp-input"
                          value={formData.accountManager}
                          onChange={e => updateField('accountManager', e.target.value)}
                        >
                          <option>Vikram Malhotra</option>
                          <option>Sarah Jenkins</option>
                          <option>Aarav Sharma</option>
                          <option>Priya Patel</option>
                        </select>
                      </Field>
                    </FormSection>

                    <FormSection title="Tax & Statutory Identifiers">
                      <Field label="GSTIN / Tax ID Number">
                        <input
                          className="emp-input"
                          style={{ textTransform: 'uppercase' }}
                          placeholder="29AABCS1234D1Z2"
                          value={formData.gstin}
                          onChange={e => updateField('gstin', e.target.value)}
                        />
                      </Field>
                      <Field label="PAN Number">
                        <input
                          className="emp-input"
                          style={{ textTransform: 'uppercase' }}
                          placeholder="AABCS1234D"
                          value={formData.panNumber}
                          onChange={e => updateField('panNumber', e.target.value)}
                        />
                      </Field>
                      <Field label="CIN / Registration No">
                        <input
                          className="emp-input"
                          style={{ textTransform: 'uppercase' }}
                          placeholder="U72900KA2020PTC..."
                          value={formData.cinNumber}
                          onChange={e => updateField('cinNumber', e.target.value)}
                        />
                      </Field>
                    </FormSection>
                  </div>
                )}

                {formTab === 'contact' && (
                  <div>
                    <FormSection title="Primary & Secondary Contacts">
                      <Field label="Key Contact Person" required error={formErrors.contactPerson}>
                        <input
                          className={`emp-input ${formErrors.contactPerson ? 'input-error' : ''}`}
                          placeholder="e.g. Rajiv Sharma"
                          value={formData.contactPerson}
                          onChange={e => updateField('contactPerson', e.target.value)}
                        />
                      </Field>
                      <Field label="Designation">
                        <input
                          className="emp-input"
                          placeholder="e.g. VP Engineering"
                          value={formData.contactDesignation}
                          onChange={e => updateField('contactDesignation', e.target.value)}
                        />
                      </Field>
                      <Field label="Official Contact Email" required error={formErrors.email}>
                        <input
                          type="email"
                          className={`emp-input ${formErrors.email ? 'input-error' : ''}`}
                          placeholder="contact@client.com"
                          value={formData.email}
                          onChange={e => updateField('email', e.target.value)}
                        />
                      </Field>
                      <Field label="Mobile Phone Number" required error={formErrors.mobile}>
                        <input
                          type="tel"
                          className={`emp-input ${formErrors.mobile ? 'input-error' : ''}`}
                          placeholder="+91 XXXXX XXXXX"
                          value={formData.mobile}
                          onChange={e => updateField('mobile', e.target.value)}
                        />
                      </Field>
                      <Field label="Alternate Contact Person">
                        <input
                          className="emp-input"
                          placeholder="Secondary SPOC name"
                          value={formData.altContactPerson}
                          onChange={e => updateField('altContactPerson', e.target.value)}
                        />
                      </Field>
                      <Field label="Alternate Phone">
                        <input
                          type="tel"
                          className="emp-input"
                          placeholder="+91 XXXXX XXXXX"
                          value={formData.altPhone}
                          onChange={e => updateField('altPhone', e.target.value)}
                        />
                      </Field>
                    </FormSection>

                    <FormSection title="Billing & Site Address">
                      <Field label="Billing Street Address" span={2}>
                        <input
                          className="emp-input"
                          placeholder="Plot / Building No., Street, Industrial Area"
                          value={formData.billingAddress}
                          onChange={e => updateField('billingAddress', e.target.value)}
                        />
                      </Field>
                      <Field label="Billing City" required error={formErrors.billingCity}>
                        <input
                          className={`emp-input ${formErrors.billingCity ? 'input-error' : ''}`}
                          placeholder="e.g. Bangalore"
                          value={formData.billingCity}
                          onChange={e => updateField('billingCity', e.target.value)}
                        />
                      </Field>
                      <Field label="State">
                        <input
                          className="emp-input"
                          placeholder="e.g. Karnataka"
                          value={formData.state}
                          onChange={e => updateField('state', e.target.value)}
                        />
                      </Field>
                      <Field label="Pin Code">
                        <input
                          className="emp-input"
                          placeholder="e.g. 560067"
                          value={formData.pinCode}
                          onChange={e => updateField('pinCode', e.target.value)}
                        />
                      </Field>
                      <Field label="Country">
                        <input
                          className="emp-input"
                          placeholder="India"
                          value={formData.country}
                          onChange={e => updateField('country', e.target.value)}
                        />
                      </Field>
                      <div className="form-section__same-check">
                        <label>
                          <input
                            type="checkbox"
                            checked={Boolean(formData.sameAsBilling)}
                            onChange={e => {
                              const checked = e.target.checked;
                              setFormData(prev => ({
                                ...prev,
                                sameAsBilling: checked,
                                shippingAddress: checked ? prev.billingAddress : prev.shippingAddress,
                              }));
                            }}
                          />
                          Site / Shipping Address same as Billing Address
                        </label>
                      </div>
                      <Field label="Site / Shipping Address" span={2}>
                        <input
                          className="emp-input"
                          placeholder="Delivery or plant site address"
                          value={formData.shippingAddress}
                          onChange={e => updateField('shippingAddress', e.target.value)}
                          disabled={Boolean(formData.sameAsBilling)}
                        />
                      </Field>
                    </FormSection>
                  </div>
                )}

                {formTab === 'commercial' && (
                  <div>
                    <FormSection title="Contract & Billing Terms">
                      <Field label="Payment Terms">
                        <select
                          className="emp-input"
                          value={formData.paymentTerms}
                          onChange={e => updateField('paymentTerms', e.target.value)}
                        >
                          <option>Advance</option>
                          <option>Net 15</option>
                          <option>Net 30</option>
                          <option>Net 45</option>
                          <option>Net 60</option>
                        </select>
                      </Field>
                      <Field label="Billing Currency">
                        <select
                          className="emp-input"
                          value={formData.currency}
                          onChange={e => updateField('currency', e.target.value)}
                        >
                          <option>INR (₹)</option>
                          <option>USD ($)</option>
                          <option>EUR (€)</option>
                          <option>GBP (£)</option>
                        </select>
                      </Field>
                      <Field label="Billing Cycle">
                        <select
                          className="emp-input"
                          value={formData.billingCycle}
                          onChange={e => updateField('billingCycle', e.target.value)}
                        >
                          <option>Monthly</option>
                          <option>Milestone Based</option>
                          <option>Quarterly</option>
                          <option>Annual</option>
                        </select>
                      </Field>
                      <Field label="Active Projects">
                        <input
                          type="number"
                          min="0"
                          className="emp-input"
                          value={formData.activeProjects}
                          onChange={e => updateField('activeProjects', Number(e.target.value) || 0)}
                        />
                      </Field>
                      <Field label="Total Billed Value">
                        <input
                          className="emp-input"
                          placeholder="e.g. ₹1.5 Cr"
                          value={formData.totalBilled}
                          onChange={e => updateField('totalBilled', e.target.value)}
                        />
                      </Field>
                      <Field label="Contract Start Date">
                        <input
                          type="date"
                          className="emp-input"
                          value={formData.contractStartDate}
                          onChange={e => updateField('contractStartDate', e.target.value)}
                        />
                      </Field>
                      <Field label="Contract End Date">
                        <input
                          type="date"
                          className="emp-input"
                          value={formData.contractEndDate}
                          onChange={e => updateField('contractEndDate', e.target.value)}
                        />
                      </Field>
                      <Field label="Billing & Invoicing Notes" span={2}>
                        <input
                          className="emp-input"
                          placeholder="PO instructions, portal submission notes..."
                          value={formData.billingNotes}
                          onChange={e => updateField('billingNotes', e.target.value)}
                        />
                      </Field>
                    </FormSection>

                    <FormSection title="Client Bank Reference">
                      <Field label="Bank Name">
                        <input
                          className="emp-input"
                          placeholder="e.g. HDFC Bank, ICICI"
                          value={formData.bankName}
                          onChange={e => updateField('bankName', e.target.value)}
                        />
                      </Field>
                      <Field label="Account Number">
                        <input
                          className="emp-input"
                          placeholder="Account number"
                          value={formData.accountNumber}
                          onChange={e => updateField('accountNumber', e.target.value)}
                        />
                      </Field>
                      <Field label="IFSC / SWIFT Code">
                        <input
                          className="emp-input"
                          style={{ textTransform: 'uppercase' }}
                          placeholder="IFSC / SWIFT"
                          value={formData.ifscCode}
                          onChange={e => updateField('ifscCode', e.target.value)}
                        />
                      </Field>
                    </FormSection>
                  </div>
                )}

                {formTab === 'documents' && (
                  <CustomerDocumentsTab
                    formData={formData}
                    updateField={updateField}
                  />
                )}
              </div>

              {/* Drawer Footer */}
              <div className="emp-form-footer">
                <button
                  type="button"
                  className="emp-btn emp-btn--ghost emp-btn--lg"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <div style={{ flex: 1 }} />
                <button type="submit" className="emp-btn emp-btn--primary emp-btn--lg">
                  <Save size={15} />
                  {editItem ? 'Update Customer' : 'Save Customer'}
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

/* ─── Form Section & Field Helpers (Matches Employee Master) ─── */
function FormSection({ title, children }) {
  return (
    <div className="form-section">
      <h4 className="form-section__title">{title}</h4>
      <div className="form-grid">{children}</div>
    </div>
  );
}

function Field({ label, required, children, span, error }) {
  return (
    <div className={`emp-form-field ${span ? `emp-form-field--span-${span}` : ''}`}>
      <label className="emp-label">
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      {error && <span className="emp-field-error">{error}</span>}
    </div>
  );
}

function CustomerDocumentsTab({ formData = {}, updateField }) {
  const uploadedDocs = formData.documents || {};

  const handleFileChange = (docType, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    updateField('documents', {
      ...uploadedDocs,
      [docType]: {
        name: file.name,
        size: file.size,
        uploadedAt: new Date().toISOString().split('T')[0],
      },
    });
    e.target.value = '';
  };

  const handleRemoveDoc = (docType) => {
    const next = { ...uploadedDocs };
    delete next[docType];
    updateField('documents', next);
  };

  return (
    <div>
      <div className="docs-info-box">
        <FileText size={16} />
        <span>Upload scanned copies of customer contracts, KYC, and statutory certificates (PDF, JPG, PNG max 5 MB).</span>
      </div>
      <div className="docs-grid">
        {CUSTOMER_DOC_TYPES.map(doc => {
          const entry = uploadedDocs[doc];
          const fileName = typeof entry === 'string' ? entry : entry?.name;
          return (
            <div key={doc} className="doc-upload-card">
              <div className="doc-upload-card__icon">
                <FileText size={20} />
              </div>
              <div className="doc-upload-card__body">
                <p className="doc-upload-card__name">{doc}</p>
                <p
                  className="doc-upload-card__status"
                  style={fileName ? { color: '#059669', fontWeight: 600 } : undefined}
                >
                  {fileName || 'No file uploaded'}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <label className="doc-upload-card__btn" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> {fileName ? 'Replace' : 'Upload'}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    onChange={e => handleFileChange(doc, e)}
                  />
                </label>
                {fileName && (
                  <button
                    type="button"
                    className="emp-action-btn emp-action-btn--danger"
                    title="Remove document"
                    onClick={() => handleRemoveDoc(doc)}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
