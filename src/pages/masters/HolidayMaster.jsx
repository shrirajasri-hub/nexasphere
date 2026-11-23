import { useState, useMemo } from 'react';
import {
  CalendarDays, Search, Plus, Edit2, Trash2, Calendar,
  MapPin, CheckCircle2, Clock, X, Tag
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_HOLIDAYS_2026 = [
  {
    id: 1,
    date: '2026-01-01',
    day: 'Thursday',
    name: 'New Year’s Day',
    type: 'Company Holiday',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 2,
    date: '2026-01-14',
    day: 'Wednesday',
    name: 'Makar Sankranti / Pongal',
    type: 'Regional Gazetted',
    branches: 'Bangalore, Chennai, Hyderabad',
    paid: true,
    status: 'Active'
  },
  {
    id: 3,
    date: '2026-01-26',
    day: 'Monday',
    name: 'Republic Day',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 4,
    date: '2026-03-04',
    day: 'Wednesday',
    name: 'Holi Festival of Colors',
    type: 'Gazetted Holiday',
    branches: 'Pune, Hyderabad, Bangalore',
    paid: true,
    status: 'Active'
  },
  {
    id: 5,
    date: '2026-04-14',
    day: 'Tuesday',
    name: 'Dr. B.R. Ambedkar Jayanti / Tamil New Year',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 6,
    date: '2026-05-01',
    day: 'Friday',
    name: 'International Workers’ Day (May Day)',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 7,
    date: '2026-08-15',
    day: 'Saturday',
    name: 'Independence Day',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 8,
    date: '2026-10-02',
    day: 'Friday',
    name: 'Mahatma Gandhi Jayanti',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 9,
    date: '2026-10-20',
    day: 'Tuesday',
    name: 'Vijayadashami (Dussehra)',
    type: 'Gazetted Holiday',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 10,
    date: '2026-11-08',
    day: 'Sunday',
    name: 'Diwali (Deepavali Festival of Lights)',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  },
  {
    id: 11,
    date: '2026-12-25',
    day: 'Friday',
    name: 'Christmas Celebration',
    type: 'Gazetted Holiday',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  }
];

export default function HolidayMaster() {
  const [holidays, setHolidays] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_holidays_master');
      return saved ? JSON.parse(saved) : INITIAL_HOLIDAYS_2026;
    } catch {
      return INITIAL_HOLIDAYS_2026;
    }
  });

  const [selectedYear, setSelectedYear] = useState('2026');
  const [searchQ, setSearchQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    date: '2026-06-15',
    day: 'Monday',
    name: '',
    type: 'Gazetted Holiday',
    branches: 'All Locations (Pan-India)',
    paid: true,
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setHolidays(updated);
    localStorage.setItem('nexa_holidays_master', JSON.stringify(updated));
  };

  const filtered = useMemo(() => {
    return holidays.filter(h => {
      const matchesSearch =
        h.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        h.date.toLowerCase().includes(searchQ.toLowerCase()) ||
        h.branches.toLowerCase().includes(searchQ.toLowerCase());
      const matchesType = typeFilter === 'All' || h.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [holidays, searchQ, typeFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      date: '2026-06-15',
      day: 'Monday',
      name: '',
      type: 'Gazetted Holiday',
      branches: 'All Locations (Pan-India)',
      paid: true,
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
    if (confirm('Delete this holiday?')) {
      const updated = holidays.filter(h => h.id !== id);
      saveToStorage(updated);
      flash('Holiday removed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editItem) {
      const updated = holidays.map(h => h.id === editItem.id ? { ...h, ...formData } : h);
      saveToStorage(updated);
      flash('Holiday calendar updated');
    } else {
      const newItem = { ...formData, id: Date.now() };
      saveToStorage([...holidays, newItem]);
      flash('Holiday registered');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><CalendarDays size={22} className="text-navy" /> Holiday Calendar Master</h1>
          <p>Official corporate holidays, statutory gazetted dates, and automated leave deduction waivers</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add Holiday
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Calendar size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{holidays.length} Days</div>
            <div className="master-stat-card__label">Total Declared Holidays ({selectedYear})</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {holidays.filter(h => h.type.includes('National')).length} Days
            </div>
            <div className="master-stat-card__label">National Mandatory Holidays</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <MapPin size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {holidays.filter(h => h.branches.includes('Pan-India')).length} Days
            </div>
            <div className="master-stat-card__label">Pan-India Applicable Holidays</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">Auto-Exempt</div>
            <div className="master-stat-card__label">Leave Deductions Excluded</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by holiday name, date, or applicable branch..."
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
            <option value="All">All Holiday Categories</option>
            <option value="National Mandatory">National Mandatory</option>
            <option value="Gazetted Holiday">Gazetted Holiday</option>
            <option value="Regional Gazetted">Regional Gazetted</option>
            <option value="Company Holiday">Company Holiday</option>
          </select>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filtered.length} holidays
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Holiday date</th>
                <th>Day of week</th>
                <th>Festival / holiday name</th>
                <th>Classification</th>
                <th>Applicable plant / office branches</th>
                <th>Payroll paid status</th>
                <th>System deductions</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="master-empty">
                      <CalendarDays size={36} />
                      <h4>No holidays found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(h => (
                  <tr key={h.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace', fontSize: '12px' }}>
                        {h.date}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-800)' }}>{h.day}</strong>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--navy-900)', fontSize: '13.5px' }}>{h.name}</strong>
                    </td>
                    <td>
                      <span className={`badge ${h.type.includes('National') ? 'badge--purple' : 'badge--gray'}`}>
                        {h.type}
                      </span>
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--gray-700)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={13} color="var(--gray-400)" /> {h.branches}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge--active">100% Paid Holiday</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '11.5px', color: '#059669', fontWeight: 600 }}>
                        Auto-Zero Balance Debit
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(h)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(h.id)}>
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
                {editItem ? `Edit Holiday — ${editItem.name}` : 'Declare New Official Holiday'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Holiday Date <span className="required">*</span></label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={e => setFormData({ ...formData, date: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Day of Week</label>
                    <select
                      value={formData.day}
                      onChange={e => setFormData({ ...formData, day: e.target.value })}
                      className="form-select"
                    >
                      <option value="Monday">Monday</option>
                      <option value="Tuesday">Tuesday</option>
                      <option value="Wednesday">Wednesday</option>
                      <option value="Thursday">Thursday</option>
                      <option value="Friday">Friday</option>
                      <option value="Saturday">Saturday</option>
                      <option value="Sunday">Sunday</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Holiday / Festival Title <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Eid-ul-Fitr / Ramzan"
                    />
                  </div>

                  <div>
                    <label className="form-label">Holiday Category</label>
                    <select
                      value={formData.type}
                      onChange={e => setFormData({ ...formData, type: e.target.value })}
                      className="form-select"
                    >
                      <option value="National Mandatory">National Mandatory</option>
                      <option value="Gazetted Holiday">Gazetted Holiday</option>
                      <option value="Regional Gazetted">Regional Gazetted</option>
                      <option value="Company Holiday">Company Holiday</option>
                      <option value="Restricted / Optional">Restricted / Optional</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Applicable Locations</label>
                    <input
                      type="text"
                      value={formData.branches}
                      onChange={e => setFormData({ ...formData, branches: e.target.value })}
                      className="form-input"
                      placeholder="All Locations (Pan-India)"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Save Changes' : 'Declare Holiday'}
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
