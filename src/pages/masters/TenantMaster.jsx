import { useState, useMemo } from 'react';
import {
  Building2, Search, Plus, Edit2, Trash2, CheckCircle2,
  XCircle, Globe, Shield, Database, Users, ExternalLink, X
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_TENANTS = [
  {
    id: 1,
    code: 'TEN-001',
    name: 'NexaSpheres Technologies Pvt Ltd',
    subdomain: 'nexaspheres.nexawork.internal',
    deployment: 'Cloud SaaS',
    database: 'hrms_tenant_nexaspheres',
    activeUsers: 248,
    maxSeats: 500,
    adminContact: 'admin@nexaspheres.com',
    status: 'Active',
    createdDate: '15 Jan 2025'
  },
  {
    id: 2,
    code: 'TEN-002',
    name: 'Alpha Apex Heavy Industries Ltd',
    subdomain: 'apex-ind.nexawork.internal',
    deployment: 'On-Premise Private',
    database: 'hrms_apex_prod',
    activeUsers: 1180,
    maxSeats: 1500,
    adminContact: 'it-lead@apexind.com',
    status: 'Active',
    createdDate: '02 Mar 2025'
  },
  {
    id: 3,
    code: 'TEN-003',
    name: 'Horizon FinTech Solutions Corp',
    subdomain: 'horizon-pay.nexawork.internal',
    deployment: 'Cloud SaaS',
    database: 'hrms_horizon_live',
    activeUsers: 412,
    maxSeats: 500,
    adminContact: 'hr@horizonfintech.com',
    status: 'Active',
    createdDate: '20 Jun 2025'
  },
  {
    id: 4,
    code: 'TEN-004',
    name: 'Bharat Dynamics & Logistics Ltd',
    subdomain: 'bdl-logistics.nexawork.internal',
    deployment: 'Private Cloud',
    database: 'hrms_bdl_db',
    activeUsers: 195,
    maxSeats: 250,
    adminContact: 'sysadmin@bdllogistics.in',
    status: 'Active',
    createdDate: '10 Aug 2025'
  },
  {
    id: 5,
    code: 'TEN-005',
    name: 'Zenith Global Healthcare',
    subdomain: 'zenith-health.nexawork.internal',
    deployment: 'Cloud SaaS',
    database: 'hrms_zenith_db',
    activeUsers: 64,
    maxSeats: 200,
    adminContact: 'ops@zenithhealth.org',
    status: 'Trial',
    createdDate: '01 Nov 2026'
  }
];

export default function TenantMaster() {
  const [tenants, setTenants] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_tenants_master');
      return saved ? JSON.parse(saved) : INITIAL_TENANTS;
    } catch {
      return INITIAL_TENANTS;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [deploymentFilter, setDeploymentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    subdomain: '',
    deployment: 'Cloud SaaS',
    database: '',
    maxSeats: 200,
    adminContact: '',
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setTenants(updated);
    localStorage.setItem('nexa_tenants_master', JSON.stringify(updated));
  };

  const filteredTenants = useMemo(() => {
    return tenants.filter(t => {
      const matchesSearch =
        t.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        t.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        t.subdomain.toLowerCase().includes(searchQ.toLowerCase());
      const matchesDeploy = deploymentFilter === 'All' || t.deployment === deploymentFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesSearch && matchesDeploy && matchesStatus;
    });
  }, [tenants, searchQ, deploymentFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    const nextNum = tenants.length + 1;
    setFormData({
      code: `TEN-00${nextNum}`,
      name: '',
      subdomain: '',
      deployment: 'Cloud SaaS',
      database: `hrms_tenant_t0${nextNum}`,
      maxSeats: 250,
      adminContact: '',
      status: 'Active'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tenant) => {
    setEditItem(tenant);
    setFormData({ ...tenant });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to deactivate or remove this tenant?')) {
      const updated = tenants.filter(t => t.id !== id);
      saveToStorage(updated);
      flash('Tenant removed successfully');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editItem) {
      const updated = tenants.map(t => t.id === editItem.id ? { ...t, ...formData } : t);
      saveToStorage(updated);
      flash('Tenant updated successfully');
    } else {
      const newTenant = {
        ...formData,
        id: Date.now(),
        activeUsers: 1,
        createdDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      };
      saveToStorage([...tenants, newTenant]);
      flash('New tenant registered successfully');
    }
    setIsModalOpen(false);
  };

  const totalSeats = tenants.reduce((acc, t) => acc + Number(t.maxSeats || 0), 0);
  const totalActiveUsers = tenants.reduce((acc, t) => acc + Number(t.activeUsers || 0), 0);

  return (
    <div className="master-page">
      {/* Header */}
      <div className="master-header">
        <div className="master-header__left">
          <h1><Building2 size={22} className="text-navy" /> Tenant Master</h1>
          <p>Multi-tenant organization registry, instance isolation, and database routing</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Onboard New Tenant
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Building2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{tenants.length}</div>
            <div className="master-stat-card__label">Total Enrolled Tenants</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{tenants.filter(t => t.status === 'Active').length}</div>
            <div className="master-stat-card__label">Active Enterprises</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{totalActiveUsers.toLocaleString()}</div>
            <div className="master-stat-card__label">Active Provisioned Users</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Database size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{totalSeats.toLocaleString()}</div>
            <div className="master-stat-card__label">Total Licensed Seat Capacity</div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by company name, tenant code, or domain..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={deploymentFilter}
            onChange={(e) => setDeploymentFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Deployments</option>
            <option value="Cloud SaaS">Cloud SaaS</option>
            <option value="On-Premise Private">On-Premise Private</option>
            <option value="Private Cloud">Private Cloud</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Trial">Trial</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            Showing {filteredTenants.length} of {tenants.length} tenants
          </span>
        </div>
      </div>

      {/* Data Table */}
      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Tenant code</th>
                <th>Organization / company name</th>
                <th>Subdomain / host url</th>
                <th>Deployment model</th>
                <th>Database schema</th>
                <th>Capacity & usage</th>
                <th>Admin contact</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="master-empty">
                      <Building2 size={36} />
                      <h4>No matching tenants found</h4>
                      <p>Try clearing your search query or reset filters</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTenants.map(t => (
                  <tr key={t.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {t.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{t.name}</strong>
                      <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '2px' }}>
                        Registered: {t.createdDate}
                      </div>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--navy-600)', fontSize: '12px' }}>
                        <Globe size={13} /> {t.subdomain}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${t.deployment === 'Cloud SaaS' ? 'badge--purple' : 'badge--gray'}`}>
                        {t.deployment}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--gray-600)' }}>
                        {t.database}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '12px', fontWeight: 600 }}>
                        {t.activeUsers} <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>/ {t.maxSeats} seats</span>
                      </div>
                      <div style={{
                        width: '80px', height: '5px', background: 'var(--gray-200)',
                        borderRadius: '3px', marginTop: '4px', overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${Math.min(100, (t.activeUsers / t.maxSeats) * 100)}%`,
                          height: '100%',
                          background: t.activeUsers / t.maxSeats > 0.8 ? '#ef4444' : '#10b981'
                        }} />
                      </div>
                    </td>
                    <td style={{ fontSize: '12px' }}>{t.adminContact}</td>
                    <td>
                      <span className={`badge ${t.status === 'Active' ? 'badge--active' : 'badge--warning'}`}>
                        {t.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit Tenant Details" onClick={() => handleOpenEdit(t)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Deactivate Tenant" onClick={() => handleDelete(t.id)}>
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

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <Building2 size={18} />
                {editItem ? `Edit Tenant — ${editItem.code}` : 'Onboard New Tenant Enterprise'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Tenant Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value })}
                      className="form-input"
                      placeholder="e.g. TEN-006"
                    />
                  </div>

                  <div>
                    <label className="form-label">Deployment Model</label>
                    <select
                      value={formData.deployment}
                      onChange={e => setFormData({ ...formData, deployment: e.target.value })}
                      className="form-select"
                    >
                      <option value="Cloud SaaS">Cloud SaaS</option>
                      <option value="On-Premise Private">On-Premise Private</option>
                      <option value="Private Cloud">Private Cloud</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Company / Legal Entity Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Acme Global Innovations Ltd"
                    />
                  </div>

                  <div>
                    <label className="form-label">Subdomain Slug <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.subdomain}
                      onChange={e => setFormData({ ...formData, subdomain: e.target.value })}
                      className="form-input"
                      placeholder="acme.nexawork.internal"
                    />
                  </div>

                  <div>
                    <label className="form-label">Database Identifier / Schema</label>
                    <input
                      type="text"
                      value={formData.database}
                      onChange={e => setFormData({ ...formData, database: e.target.value })}
                      className="form-input"
                      placeholder="hrms_acme_db"
                    />
                  </div>

                  <div>
                    <label className="form-label">Licensed Seat Limit</label>
                    <input
                      type="number"
                      min={10}
                      value={formData.maxSeats}
                      onChange={e => setFormData({ ...formData, maxSeats: Number(e.target.value) })}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Tenant Status</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                      className="form-select"
                    >
                      <option value="Active">Active</option>
                      <option value="Trial">Trial</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Primary Admin Email <span className="required">*</span></label>
                    <input
                      type="email"
                      required
                      value={formData.adminContact}
                      onChange={e => setFormData({ ...formData, adminContact: e.target.value })}
                      className="form-input"
                      placeholder="admin@acme.com"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Save Changes' : 'Create & Provision Tenant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {toast && <div className="master-toast">{toast}</div>}
    </div>
  );
}
