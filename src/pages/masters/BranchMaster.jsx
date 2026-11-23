import { useState, useMemo } from 'react';
import {
  Globe, Search, Plus, Edit2, Trash2, MapPin,
  Building, ShieldCheck, Users, X, Radio
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_BRANCHES = [
  {
    id: 1,
    code: 'BR-HQ-BLR',
    name: 'Corporate Headquarters & Innovation Hub',
    type: 'Headquarters',
    city: 'Bangalore',
    state: 'Karnataka',
    address: 'NexaSpheres Tech Tower, Outer Ring Road, Bellandur',
    pincode: '560103',
    geofenceRadius: '150 meters',
    headcount: 142,
    biometricStatus: 'Online (2 Devices)',
    status: 'Active'
  },
  {
    id: 2,
    code: 'BR-PLANT-WFD',
    name: 'Whitefield Industrial Plant & Assembly Floor',
    type: 'Manufacturing Plant',
    city: 'Bangalore',
    state: 'Karnataka',
    address: 'Plot 44-B, EPIP Industrial Zone, Whitefield Phase II',
    pincode: '560066',
    geofenceRadius: '400 meters',
    headcount: 78,
    biometricStatus: 'Online (4 Turnstiles)',
    status: 'Active'
  },
  {
    id: 3,
    code: 'BR-RDC-HYD',
    name: 'Hyderabad Cyber Towers R&D Center',
    type: 'Regional Office',
    city: 'Hyderabad',
    state: 'Telangana',
    address: 'Level 6, HITEC City, Madhapur',
    pincode: '500081',
    geofenceRadius: '100 meters',
    headcount: 36,
    biometricStatus: 'Online (1 Device)',
    status: 'Active'
  },
  {
    id: 4,
    code: 'BR-PUNE-AUTO',
    name: 'Pune Automotive Engineering Facility',
    type: 'Engineering Lab',
    city: 'Pune',
    state: 'Maharashtra',
    address: 'Hinjawadi Infotech Park, Phase 1',
    pincode: '411057',
    geofenceRadius: '250 meters',
    headcount: 24,
    biometricStatus: 'Online (1 Device)',
    status: 'Active'
  }
];

export default function BranchMaster() {
  const [branches, setBranches] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_branches_master');
      return saved ? JSON.parse(saved) : INITIAL_BRANCHES;
    } catch {
      return INITIAL_BRANCHES;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'Regional Office',
    city: 'Bangalore',
    state: 'Karnataka',
    address: '',
    pincode: '',
    geofenceRadius: '150 meters',
    headcount: 10,
    biometricStatus: 'Online (1 Device)',
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setBranches(updated);
    localStorage.setItem('nexa_branches_master', JSON.stringify(updated));
  };

  const filtered = useMemo(() => {
    return branches.filter(b => {
      const matchesSearch =
        b.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        b.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        b.city.toLowerCase().includes(searchQ.toLowerCase()) ||
        b.state.toLowerCase().includes(searchQ.toLowerCase());
      const matchesType = typeFilter === 'All' || b.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [branches, searchQ, typeFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: `BR-0${branches.length + 1}`,
      name: '',
      type: 'Regional Office',
      city: 'Bangalore',
      state: 'Karnataka',
      address: '',
      pincode: '',
      geofenceRadius: '150 meters',
      headcount: 10,
      biometricStatus: 'Online (1 Device)',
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
    if (confirm('Delete branch facility?')) {
      const updated = branches.filter(b => b.id !== id);
      saveToStorage(updated);
      flash('Branch removed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editItem) {
      const updated = branches.map(b => b.id === editItem.id ? { ...b, ...formData } : b);
      saveToStorage(updated);
      flash('Branch facility updated');
    } else {
      const newItem = { ...formData, id: Date.now() };
      saveToStorage([...branches, newItem]);
      flash('Branch facility added');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Globe size={22} className="text-navy" /> Branch & Location Master</h1>
          <p>Physical plant sites, corporate hubs, geofenced zones, and biometric hardware terminals</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Register New Facility
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Building size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{branches.length}</div>
            <div className="master-stat-card__label">Configured Locations</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <MapPin size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">4 Cities</div>
            <div className="master-stat-card__label">Active Geographic Presence</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {branches.reduce((a, b) => a + Number(b.headcount), 0)}
            </div>
            <div className="master-stat-card__label">Staff Assigned to Facilities</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Radio size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">8 Terminals</div>
            <div className="master-stat-card__label">Matrix / Biometric Turnstiles</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by facility name, code, city, or state..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Facility Types</option>
            <option value="Headquarters">Headquarters</option>
            <option value="Manufacturing Plant">Manufacturing Plant</option>
            <option value="Regional Office">Regional Office</option>
            <option value="Engineering Lab">Engineering Lab</option>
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
            {filtered.length} locations
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Facility name</th>
                <th>Facility category</th>
                <th>City & state</th>
                <th>Street address</th>
                <th>Headcount</th>
                <th>Geofencing radius</th>
                <th>Biometric terminal</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10}>
                    <div className="master-empty">
                      <Globe size={36} />
                      <h4>No facilities found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(b => (
                  <tr key={b.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {b.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{b.name}</strong>
                    </td>
                    <td>
                      <span className="badge badge--purple">{b.type}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={13} color="var(--navy-500)" />
                        <span style={{ fontWeight: 600 }}>{b.city}</span>, {b.state}
                      </div>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--gray-600)', maxWidth: '240px' }}>
                      {b.address} - {b.pincode}
                    </td>
                    <td>
                      <span className="badge badge--gray">{b.headcount} staff</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', color: 'var(--gray-700)', fontWeight: 500 }}>
                        {b.geofenceRadius}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge--active" style={{ fontSize: '11px' }}>
                        {b.biometricStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${b.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(b)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(b.id)}>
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
                <Globe size={18} />
                {editItem ? `Edit Facility — ${editItem.code}` : 'Register New Branch / Plant Location'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Branch Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. BR-CHN-01"
                    />
                  </div>

                  <div>
                    <label className="form-label">Facility Type</label>
                    <select
                      value={formData.type}
                      onChange={e => setFormData({ ...formData, type: e.target.value })}
                      className="form-select"
                    >
                      <option value="Headquarters">Headquarters</option>
                      <option value="Manufacturing Plant">Manufacturing Plant</option>
                      <option value="Regional Office">Regional Office</option>
                      <option value="Engineering Lab">Engineering Lab</option>
                      <option value="Warehouse / Hub">Warehouse / Hub</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Facility Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Chennai Offshore Delivery Center"
                    />
                  </div>

                  <div>
                    <label className="form-label">City <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={e => setFormData({ ...formData, city: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Chennai"
                    />
                  </div>

                  <div>
                    <label className="form-label">State <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.state}
                      onChange={e => setFormData({ ...formData, state: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Tamil Nadu"
                    />
                  </div>

                  <div>
                    <label className="form-label">PIN / Postal Code</label>
                    <input
                      type="text"
                      value={formData.pincode}
                      onChange={e => setFormData({ ...formData, pincode: e.target.value })}
                      className="form-input"
                      placeholder="e.g. 600096"
                    />
                  </div>

                  <div>
                    <label className="form-label">Geofence Radius</label>
                    <input
                      type="text"
                      value={formData.geofenceRadius}
                      onChange={e => setFormData({ ...formData, geofenceRadius: e.target.value })}
                      className="form-input"
                      placeholder="e.g. 200 meters"
                    />
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Full Street Address</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                      className="form-input"
                      placeholder="Building name, road, sector..."
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Update Facility' : 'Save Facility'}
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
