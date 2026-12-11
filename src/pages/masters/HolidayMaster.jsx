import { useState, useMemo } from 'react';
import {
  CalendarDays, Search, Plus, Edit2, Trash2, Calendar,
  MapPin, CheckCircle2, Clock, X, Eye, Save, ShieldCheck, RotateCcw
} from 'lucide-react';
import './MastersCommon.css';
import './EmployeeMaster.css';

const HOLIDAY_TABS = [
  { id: 'details',       label: 'Holiday Details',         icon: CalendarDays },
  { id: 'applicability', label: 'Applicability & Payroll', icon: ShieldCheck },
];

const HOLIDAY_TYPES = [
  'National Mandatory',
  'Gazetted Holiday',
  'Regional Gazetted',
  'Company Holiday',
  'Restricted / Optional',
];

const TYPE_STYLE_MAP = {
  'National Mandatory':   { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', dot: '#7c3aed' },
  'Gazetted Holiday':     { color: '#162b57', bg: '#eff6ff', border: '#bfdbfe', dot: '#2563eb' },
  'Regional Gazetted':    { color: '#d97706', bg: '#fffbeb', border: '#fde68a', dot: '#f59e0b' },
  'Company Holiday':      { color: '#059669', bg: '#ecfdf5', border: '#a7f3d0', dot: '#10b981' },
  'Restricted / Optional':{ color: '#475569', bg: '#f1f5f9', border: '#cbd5e1', dot: '#64748b' },
};

const LOCATION_PRESETS = [
  'All Locations (Pan-India)',
  'Headquarters (Bangalore)',
  'Bangalore, Chennai, Hyderabad',
  'Pune, Hyderabad, Bangalore',
  'Branch Mumbai',
  'Branch Delhi',
  'Whitefield Plant (Bangalore)',
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDayFromDate(dateStr) {
  if (!dateStr) return 'Monday';
  const d = new Date(`${dateStr}T12:00:00`);
  return isNaN(d.getTime()) ? 'Monday' : WEEKDAYS[d.getDay()];
}

function formatDateDDMMYY(dateStr) {
  if (!dateStr) return '—';
  const parts = String(dateStr).trim().split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0].slice(-2)}`;
  }
  return dateStr;
}

function calculateDayCount(fromDate, toDate) {
  if (!fromDate) return 0;
  const start = new Date(`${fromDate}T12:00:00`);
  const end = new Date(`${(toDate || fromDate)}T12:00:00`);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
  return Math.round((end - start) / 86400000) + 1;
}

function formatHolidayRange(fromDate, toDate) {
  const start = fromDate;
  const end = toDate || fromDate;
  if (!start) return '—';
  if (!end || start === end) return formatDateDDMMYY(start);
  return `${formatDateDDMMYY(start)} – ${formatDateDDMMYY(end)}`;
}

function formatDayLabel(fromDate, toDate) {
  const start = fromDate;
  const end = toDate || fromDate;
  if (!start) return '—';
  const startDay = getDayFromDate(start);
  if (!end || start === end) return startDay;
  const endDay = getDayFromDate(end);
  return `${startDay.slice(0, 3)} – ${endDay.slice(0, 3)}`;
}

const INITIAL_HOLIDAYS_2026 = [
  {
    id: 1,
    code: 'HOL-001',
    date: '2026-01-01',
    day: 'Thursday',
    name: 'New Year’s Day',
    type: 'Company Holiday',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Annual corporate New Year holiday across all offices and plants.',
    status: 'Active',
  },
  {
    id: 2,
    code: 'HOL-002',
    date: '2026-01-14',
    day: 'Wednesday',
    name: 'Makar Sankranti / Pongal',
    type: 'Regional Gazetted',
    branches: 'Bangalore, Chennai, Hyderabad',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Harvest festival holiday applicable to southern centers.',
    status: 'Active',
  },
  {
    id: 3,
    code: 'HOL-003',
    date: '2026-01-26',
    day: 'Monday',
    name: 'Republic Day',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Statutory national holiday.',
    status: 'Active',
  },
  {
    id: 4,
    code: 'HOL-004',
    date: '2026-03-04',
    day: 'Wednesday',
    name: 'Holi Festival of Colors',
    type: 'Gazetted Holiday',
    branches: 'Pune, Hyderabad, Bangalore',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Gazetted festival holiday.',
    status: 'Active',
  },
  {
    id: 5,
    code: 'HOL-005',
    date: '2026-04-14',
    day: 'Tuesday',
    name: 'Dr. B.R. Ambedkar Jayanti / Tamil New Year',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Mandatory national & regional observance.',
    status: 'Active',
  },
  {
    id: 6,
    code: 'HOL-006',
    date: '2026-05-01',
    day: 'Friday',
    name: 'International Workers’ Day (May Day)',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Mandatory statutory labor holiday across plants and offices.',
    status: 'Active',
  },
  {
    id: 7,
    code: 'HOL-007',
    date: '2026-08-15',
    day: 'Saturday',
    name: 'Independence Day',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Statutory national holiday.',
    status: 'Active',
  },
  {
    id: 8,
    code: 'HOL-008',
    date: '2026-10-02',
    day: 'Friday',
    name: 'Mahatma Gandhi Jayanti',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Statutory national holiday.',
    status: 'Active',
  },
  {
    id: 9,
    code: 'HOL-009',
    date: '2026-10-20',
    day: 'Tuesday',
    name: 'Vijayadashami (Dussehra)',
    type: 'Gazetted Holiday',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Pan-India festival holiday.',
    status: 'Active',
  },
  {
    id: 10,
    code: 'HOL-010',
    date: '2026-11-08',
    day: 'Sunday',
    name: 'Diwali (Deepavali Festival of Lights)',
    type: 'National Mandatory',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Mandatory festival holiday.',
    status: 'Active',
  },
  {
    id: 11,
    code: 'HOL-011',
    date: '2026-12-25',
    day: 'Friday',
    name: 'Christmas Celebration',
    type: 'Gazetted Holiday',
    branches: 'All Locations (Pan-India)',
    paid: true,
    waiveDeduction: true,
    compOffEligible: true,
    notes: 'Year-end gazetted holiday.',
    status: 'Active',
  },
];

const DEFAULT_FORM_DATA = {
  code: '',
  fromDate: '2026-12-31',
  toDate: '2026-12-31',
  date: '2026-12-31',
  day: 'Thursday',
  name: '',
  type: 'Gazetted Holiday',
  branches: 'All Locations (Pan-India)',
  paid: true,
  waiveDeduction: true,
  compOffEligible: true,
  notes: '',
  status: 'Active',
};

export default function HolidayMaster() {
  const [holidays, setHolidays] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_holidays_master');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((h, i) => {
            const fromD = h.fromDate || h.date || '2026-01-01';
            const toD = h.toDate || fromD;
            return {
              ...DEFAULT_FORM_DATA,
              ...h,
              fromDate: fromD,
              toDate: toD,
              date: fromD,
              daysCount: h.daysCount || calculateDayCount(fromD, toD) || 1,
              code: h.code || `HOL-${String(i + 1).padStart(3, '0')}`,
            };
          });
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_HOLIDAYS_2026.map(h => ({
      ...h,
      fromDate: h.date,
      toDate: h.date,
      daysCount: 1,
    }));
  });

  const [selectedYear, setSelectedYear] = useState('2026');
  const [filterFromDate, setFilterFromDate] = useState('');
  const [filterToDate, setFilterToDate] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'

  const [showForm, setShowForm] = useState(false);
  const [formTab, setFormTab] = useState('details');
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [formErrors, setFormErrors] = useState({});

  const [viewingItem, setViewingItem] = useState(null);
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const saveToStorage = (updated) => {
    setHolidays(updated);
    localStorage.setItem('nexa_holidays_master', JSON.stringify(updated));
    window.dispatchEvent(new Event('nexa_holidays_updated'));
  };

  const yearOptions = useMemo(() => {
    const years = new Set(['2025', '2026', '2027']);
    holidays.forEach(h => {
      const yr = String(h.fromDate || h.date || '').slice(0, 4);
      if (/^\d{4}$/.test(yr)) years.add(yr);
    });
    return Array.from(years).sort();
  }, [holidays]);

  const filtered = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return holidays
      .filter(h => {
        const hFrom = h.fromDate || h.date || '';
        const hTo = h.toDate || hFrom;
        const matchesYear =
          selectedYear === 'All' ||
          hFrom.startsWith(selectedYear) ||
          hTo.startsWith(selectedYear);
        const matchesRange =
          (!filterFromDate || hTo >= filterFromDate) &&
          (!filterToDate || hFrom <= filterToDate);
        const matchesSearch =
          !q ||
          (h.name || '').toLowerCase().includes(q) ||
          (h.code || '').toLowerCase().includes(q) ||
          hFrom.toLowerCase().includes(q) ||
          hTo.toLowerCase().includes(q) ||
          (h.branches || '').toLowerCase().includes(q);
        const matchesType = typeFilter === 'All' || h.type === typeFilter;
        const matchesStatus = statusFilter === 'All' || (h.status || 'Active') === statusFilter;
        return matchesYear && matchesRange && matchesSearch && matchesType && matchesStatus;
      })
      .sort((a, b) => (a.fromDate || a.date || '').localeCompare(b.fromDate || b.date || ''));
  }, [holidays, selectedYear, filterFromDate, filterToDate, searchQ, typeFilter, statusFilter]);

  const yearScoped = useMemo(() => {
    if (selectedYear === 'All') return holidays;
    return holidays.filter(h => {
      const hFrom = h.fromDate || h.date || '';
      const hTo = h.toDate || hFrom;
      return hFrom.startsWith(selectedYear) || hTo.startsWith(selectedYear);
    });
  }, [holidays, selectedYear]);

  const handleOpenAdd = () => {
    setEditItem(null);
    const maxNum = holidays.reduce((max, h) => {
      const n = parseInt(String(h.code || '').replace(/\D/g, ''), 10);
      return !isNaN(n) && n > max ? n : max;
    }, 0);
    const defaultDate = selectedYear === 'All' ? '2026-06-15' : `${selectedYear}-06-15`;
    setFormData({
      ...DEFAULT_FORM_DATA,
      code: `HOL-${String(maxNum + 1).padStart(3, '0')}`,
      fromDate: defaultDate,
      toDate: defaultDate,
      date: defaultDate,
      day: getDayFromDate(defaultDate),
    });
    setFormErrors({});
    setFormTab('details');
    setShowForm(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    const fromD = item.fromDate || item.date || '';
    const toD = item.toDate || fromD;
    setFormData({
      ...DEFAULT_FORM_DATA,
      ...item,
      fromDate: fromD,
      toDate: toD,
      date: fromD,
      day: item.day || getDayFromDate(fromD),
    });
    setFormErrors({});
    setFormTab('details');
    setShowForm(true);
    if (viewingItem) setViewingItem(null);
  };

  const updateField = (key, value) => {
    setFormData(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'fromDate') {
        next.date = value;
        next.day = getDayFromDate(value);
        if (!prev.toDate || prev.toDate < value) {
          next.toDate = value;
        }
      }
      return next;
    });
    if (formErrors[key]) {
      setFormErrors(prev => ({ ...prev, [key]: '' }));
    }
    if ((key === 'fromDate' || key === 'toDate') && formErrors.toDate) {
      setFormErrors(prev => ({ ...prev, toDate: '' }));
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this holiday from calendar?')) {
      const updated = holidays.filter(h => h.id !== id);
      saveToStorage(updated);
      flash('Holiday removed from calendar.');
    }
  };

  const formDaysCount = useMemo(
    () => calculateDayCount(formData.fromDate, formData.toDate),
    [formData.fromDate, formData.toDate]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.fromDate) errs.fromDate = 'From date is required';
    if (!formData.toDate) errs.toDate = 'To date is required';
    if (formData.fromDate && formData.toDate && formData.toDate < formData.fromDate) {
      errs.toDate = 'To date cannot be earlier than From date';
    }
    if (!formData.name.trim()) errs.name = 'Holiday / Festival title is required';
    if (!formData.type) errs.type = 'Holiday classification is required';
    if (!formData.branches.trim()) errs.branches = 'Applicable branch / location is required';

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      if (errs.fromDate || errs.toDate || errs.name || errs.type) setFormTab('details');
      else setFormTab('applicability');
      return;
    }

    const compiled = {
      ...formData,
      fromDate: formData.fromDate,
      toDate: formData.toDate || formData.fromDate,
      date: formData.fromDate,
      daysCount: calculateDayCount(formData.fromDate, formData.toDate) || 1,
      name: formData.name.trim(),
      branches: formData.branches.trim(),
      day: formatDayLabel(formData.fromDate, formData.toDate),
      notes: (formData.notes || '').trim(),
    };

    if (editItem) {
      const updated = holidays.map(h => (h.id === editItem.id ? { ...h, ...compiled } : h));
      saveToStorage(updated);
      flash(`Holiday "${compiled.name}" (${compiled.code}) updated.`);
    } else {
      const newItem = { ...compiled, id: Date.now() };
      saveToStorage([...holidays, newItem]);
      flash(`Holiday "${compiled.name}" (${compiled.code}) declared.`);
    }
    setShowForm(false);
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

      {/* Summary Cards */}
      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Calendar size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {yearScoped
                .filter(h => (h.status || 'Active') === 'Active')
                .reduce((sum, h) => sum + (h.daysCount || calculateDayCount(h.fromDate || h.date, h.toDate) || 1), 0)}{' '}
              Days
            </div>
            <div className="master-stat-card__label">
              Total Active Holidays ({selectedYear === 'All' ? 'All Years' : selectedYear})
            </div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {yearScoped.filter(h => (h.type || '').includes('National')).length} Days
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
              {yearScoped.filter(h => (h.branches || '').includes('Pan-India')).length} Days
            </div>
            <div className="master-stat-card__label">Pan-India Applicable Holidays</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {yearScoped.filter(h => h.waiveDeduction !== false).length} Exempt
            </div>
            <div className="master-stat-card__label">Auto-Waived Leave Deductions</div>
          </div>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by holiday name, code, date, or branch..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Years</option>
            {yearOptions.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Holiday Categories</option>
            {HOLIDAY_TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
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

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>From</span>
            <input
              type="date"
              value={filterFromDate}
              onChange={(e) => setFilterFromDate(e.target.value)}
              className="master-filter-select"
              title="Filter holidays from date"
            />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>To</span>
            <input
              type="date"
              value={filterToDate}
              onChange={(e) => setFilterToDate(e.target.value)}
              className="master-filter-select"
              title="Filter holidays to date"
            />
            {(filterFromDate || filterToDate || typeFilter !== 'All' || statusFilter !== 'All' || searchQ) && (
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '7px 10px', fontSize: 12 }}
                title="Reset filters"
                onClick={() => {
                  setFilterFromDate('');
                  setFilterToDate('');
                  setTypeFilter('All');
                  setStatusFilter('All');
                  setSearchQ('');
                }}
              >
                <RotateCcw size={13} /> Reset
              </button>
            )}
          </div>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filtered.length} holidays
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
                  <th>Holiday date</th>
                  <th>Day of week</th>
                  <th>Festival / holiday name</th>
                  <th>Classification</th>
                  <th>Applicable branches</th>
                  <th>Payroll paid status</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9}>
                      <div className="master-empty">
                        <CalendarDays size={36} />
                        <h4>No holidays found</h4>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map(h => {
                    const st = TYPE_STYLE_MAP[h.type] || TYPE_STYLE_MAP['Gazetted Holiday'];
                    const hFrom = h.fromDate || h.date;
                    const hTo = h.toDate || hFrom;
                    const days = h.daysCount || calculateDayCount(hFrom, hTo) || 1;
                    return (
                      <tr key={h.id}>
                        <td>
                          <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                            {h.code}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                          <div>{formatHolidayRange(hFrom, hTo)}</div>
                          {days > 1 && (
                            <span style={{ fontSize: 11, color: '#2563eb', fontWeight: 700 }}>
                              {days} days
                            </span>
                          )}
                        </td>
                        <td>
                          <strong style={{ color: 'var(--gray-800)' }}>
                            {formatDayLabel(hFrom, hTo)}
                          </strong>
                        </td>
                        <td>
                          <strong style={{ color: 'var(--navy-900)', fontSize: '13.5px' }}>{h.name}</strong>
                        </td>
                        <td>
                          <span
                            className="status-pill"
                            style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}
                          >
                            {h.type}
                          </span>
                        </td>
                        <td style={{ fontSize: '12.5px', color: 'var(--gray-700)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={13} color="var(--gray-400)" /> {h.branches}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${h.paid ? 'badge--active' : 'badge--gray'}`}>
                            {h.paid ? '100% Paid Holiday' : 'Optional / Unpaid'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${(h.status || 'Active') === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                            {h.status || 'Active'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                            <button className="icon-btn" title="View Holiday Details" onClick={() => setViewingItem(h)}>
                              <Eye size={15} />
                            </button>
                            <button className="icon-btn" title="Edit Holiday" onClick={() => handleOpenEdit(h)}>
                              <Edit2 size={15} />
                            </button>
                            <button className="icon-btn icon-btn--danger" title="Delete Holiday" onClick={() => handleDelete(h.id)}>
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
            { key: 'National Mandatory', dot: '#7c3aed' },
            { key: 'Gazetted Holiday',   dot: '#2563eb' },
            { key: 'Regional Gazetted',  dot: '#f59e0b' },
            { key: 'Company Holiday',    dot: '#10b981' },
          ].map(col => {
            const colItems = filtered.filter(h =>
              col.key === 'Company Holiday'
                ? h.type === 'Company Holiday' || h.type === 'Restricted / Optional'
                : h.type === col.key
            );
            return (
              <div key={col.key} className="kb-col">
                <div className="kb-col-head">
                  <span className="kb-col-title">
                    <span className="kb-col-dot" style={{ background: col.dot }} />
                    {col.key}
                  </span>
                  <span className="kb-col-count">{colItems.length}</span>
                </div>
                <div className="kb-col-body">
                  {colItems.length === 0 ? (
                    <div className="kb-empty">No {col.key.toLowerCase()}s</div>
                  ) : (
                    colItems.map(h => (
                      <div key={h.id} className="kb-card">
                        <div className="kb-card-top">
                          <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>{h.code}</span>
                          <span className={`badge ${(h.status || 'Active') === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                            {h.status || 'Active'}
                          </span>
                        </div>
                        <div className="kb-card-title">{h.name}</div>
                        <div className="kb-card-sub">
                          {formatHolidayRange(h.fromDate || h.date, h.toDate)} · {formatDayLabel(h.fromDate || h.date, h.toDate)}
                          {(h.daysCount || calculateDayCount(h.fromDate || h.date, h.toDate) || 1) > 1
                            ? ` (${h.daysCount || calculateDayCount(h.fromDate || h.date, h.toDate)} days)`
                            : ''}
                        </div>
                        <div className="kb-card-meta">
                          <span>{h.branches}</span>
                        </div>
                        <div className="kb-card-foot">
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: h.paid ? '#059669' : '#64748b' }}>
                            {h.paid ? 'Paid Holiday' : 'Optional'}
                          </span>
                          <div className="action-btn-group">
                            <button className="icon-btn" title="View Holiday Details" onClick={() => setViewingItem(h)}>
                              <Eye size={14} />
                            </button>
                            <button className="icon-btn" title="Edit Holiday" onClick={() => handleOpenEdit(h)}>
                              <Edit2 size={14} />
                            </button>
                            <button className="icon-btn icon-btn--danger" title="Delete Holiday" onClick={() => handleDelete(h.id)}>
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
          FULL VIEW HOLIDAY MODAL (Matches Employee Master)
         ───────────────────────────────────────── */}
      {viewingItem && (
        <div className="emp-modal-overlay" onClick={() => setViewingItem(null)}>
          <div className="emp-view-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-view-header">
              <div className="emp-view-header__left">
                <div className="emp-view-avatar">
                  <CalendarDays size={24} />
                </div>
                <div>
                  <div className="emp-view-name-row">
                    <h2 className="emp-view-name">{viewingItem.name}</h2>
                    <span className={`badge ${(viewingItem.status || 'Active') === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                      {viewingItem.status || 'Active'}
                    </span>
                  </div>
                  <p className="emp-view-desig">
                    {formatHolidayRange(viewingItem.fromDate || viewingItem.date, viewingItem.toDate)} ({formatDayLabel(viewingItem.fromDate || viewingItem.date, viewingItem.toDate)}) • <span className="emp-view-dept">{viewingItem.type}</span>
                  </p>
                  <p className="emp-view-id">Holiday Code: <strong>{viewingItem.code}</strong></p>
                </div>
              </div>
              <div className="emp-view-header__actions">
                <button className="emp-btn emp-btn--primary" onClick={() => handleOpenEdit(viewingItem)}>
                  <Edit2 size={14} /> Edit Holiday
                </button>
                <button className="emp-modal-close" onClick={() => setViewingItem(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="emp-view-body">
              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <CalendarDays size={15} /> Schedule &amp; Classification
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field">
                    <span className="label">From Date</span>
                    <span className="val">{formatDateDDMMYY(viewingItem.fromDate || viewingItem.date)}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">To Date</span>
                    <span className="val">{formatDateDDMMYY(viewingItem.toDate || viewingItem.fromDate || viewingItem.date)}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Day(s) &amp; Duration</span>
                    <span className="val">
                      {formatDayLabel(viewingItem.fromDate || viewingItem.date, viewingItem.toDate)} ({viewingItem.daysCount || calculateDayCount(viewingItem.fromDate || viewingItem.date, viewingItem.toDate) || 1}{' '}
                      {(viewingItem.daysCount || calculateDayCount(viewingItem.fromDate || viewingItem.date, viewingItem.toDate) || 1) === 1 ? 'Day' : 'Days'})
                    </span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Classification</span>
                    <span className="val">{viewingItem.type}</span>
                  </div>
                  <div className="emp-view-field" style={{ gridColumn: 'span 3' }}>
                    <span className="label">Holiday Circular / Description</span>
                    <span className="val">{viewingItem.notes || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="emp-view-section">
                <h4 className="emp-view-section-title">
                  <ShieldCheck size={15} /> Branch Applicability &amp; Payroll Rules
                </h4>
                <div className="emp-view-grid">
                  <div className="emp-view-field" style={{ gridColumn: 'span 2' }}>
                    <span className="label">Applicable Plant / Office Branches</span>
                    <span className="val">{viewingItem.branches}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Payroll Status</span>
                    <span className="val">{viewingItem.paid ? '100% Paid Holiday' : 'Optional / Unpaid'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Leave Balance Deduction Waiver</span>
                    <span className="val">{viewingItem.waiveDeduction !== false ? 'Auto-Zero Balance Debit' : 'Standard Leave Rule'}</span>
                  </div>
                  <div className="emp-view-field">
                    <span className="label">Comp-Off Eligible (if worked)</span>
                    <span className="val">{viewingItem.compOffEligible !== false ? 'Yes — Comp-Off Allowed' : 'No'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="emp-view-footer">
              <button className="emp-btn emp-btn--ghost" onClick={() => setViewingItem(null)}>
                Close
              </button>
              <button className="emp-btn emp-btn--primary" onClick={() => handleOpenEdit(viewingItem)}>
                <Edit2 size={14} /> Edit This Holiday
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          ADD / EDIT HOLIDAY DRAWER (Matches Employee Master Drawer)
         ───────────────────────────────────────── */}
      {showForm && (
        <div className="emp-form-overlay">
          <div className="emp-form-drawer">
            <div className="emp-form-drawer__header">
              <div>
                <h2 className="emp-form-drawer__title">
                  {editItem ? `Edit Holiday (${formData.code})` : 'Add New Holiday'}
                </h2>
                <p className="emp-form-drawer__sub">
                  {editItem
                    ? 'Update holiday schedule, applicable branches, and payroll rules.'
                    : 'Declare an official holiday for enterprise calendars and leave waivers.'}
                </p>
              </div>
              <button type="button" className="emp-form-close" onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              {/* Banner */}
              <div className="emp-form-banner">
                <div className="emp-form-photo">
                  <div className="emp-form-photo__circle" style={{ borderStyle: 'solid', color: '#162b57', background: '#eff6ff' }}>
                    <CalendarDays size={26} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>
                    {String(formData.fromDate || '2026').slice(0, 4)} Calendar
                  </span>
                </div>
                <div className="emp-form-banner__ids">
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Holiday Code <span className="req">*</span></label>
                    <input
                      type="text"
                      className="emp-input emp-input--disabled"
                      value={formData.code}
                      disabled
                      readOnly
                      title="Holiday Code is auto-generated"
                    />
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>Calendar Status <span className="req">*</span></label>
                    <select
                      className="emp-input"
                      value={formData.status}
                      onChange={e => updateField('status', e.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>From Date <span className="req">*</span></label>
                    <input
                      type="date"
                      className={`emp-input ${formErrors.fromDate ? 'input-error' : ''}`}
                      value={formData.fromDate}
                      onChange={e => updateField('fromDate', e.target.value)}
                    />
                  </div>
                  <div className="emp-form-field emp-form-field--inline">
                    <label>To Date <span className="req">*</span></label>
                    <input
                      type="date"
                      min={formData.fromDate || undefined}
                      className={`emp-input ${formErrors.toDate ? 'input-error' : ''}`}
                      value={formData.toDate}
                      onChange={e => updateField('toDate', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Tab Bar */}
              <div className="emp-form-tabs">
                {HOLIDAY_TABS.map(t => (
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

              {/* Scrollable Body */}
              <div className="emp-form-body">
                {formTab === 'details' && (
                  <div>
                    <FormSection title="Holiday Identification & Schedule">
                      <Field label="Holiday / Festival Title" required span={2} error={formErrors.name}>
                        <input
                          className={`emp-input ${formErrors.name ? 'input-error' : ''}`}
                          placeholder="e.g. Eid-ul-Fitr / Diwali / Pongal Break"
                          value={formData.name}
                          onChange={e => updateField('name', e.target.value)}
                        />
                      </Field>
                      <Field label="Duration & Day(s) (Auto)">
                        <input
                          className="emp-input emp-input--disabled"
                          value={
                            formDaysCount > 0
                              ? `${formDaysCount} ${formDaysCount === 1 ? 'Day' : 'Days'} (${formatDayLabel(formData.fromDate, formData.toDate)})`
                              : 'Invalid range'
                          }
                          disabled
                          readOnly
                        />
                      </Field>
                      <Field label="Holiday Classification" required error={formErrors.type}>
                        <select
                          className={`emp-input ${formErrors.type ? 'input-error' : ''}`}
                          value={formData.type}
                          onChange={e => updateField('type', e.target.value)}
                        >
                          {HOLIDAY_TYPES.map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="From Date" required error={formErrors.fromDate}>
                        <input
                          type="date"
                          className={`emp-input ${formErrors.fromDate ? 'input-error' : ''}`}
                          value={formData.fromDate}
                          onChange={e => updateField('fromDate', e.target.value)}
                        />
                      </Field>
                      <Field label="To Date" required error={formErrors.toDate}>
                        <input
                          type="date"
                          min={formData.fromDate || undefined}
                          className={`emp-input ${formErrors.toDate ? 'input-error' : ''}`}
                          value={formData.toDate}
                          onChange={e => updateField('toDate', e.target.value)}
                        />
                      </Field>
                      <Field label="Calendar Year">
                        <input
                          className="emp-input emp-input--disabled"
                          value={String(formData.fromDate || '').slice(0, 4) || '—'}
                          disabled
                          readOnly
                        />
                      </Field>
                      <Field label="Circular / Policy Notes" span={3}>
                        <textarea
                          rows={3}
                          className="emp-input"
                          style={{ resize: 'vertical', minHeight: 72 }}
                          placeholder="Optional announcement details, shift instructions, or statutory reference..."
                          value={formData.notes}
                          onChange={e => updateField('notes', e.target.value)}
                        />
                      </Field>
                    </FormSection>
                  </div>
                )}

                {formTab === 'applicability' && (
                  <div>
                    <FormSection title="Branch & Location Applicability">
                      <Field label="Quick Location Preset">
                        <select
                          className="emp-input"
                          value={LOCATION_PRESETS.includes(formData.branches) ? formData.branches : ''}
                          onChange={e => {
                            if (e.target.value) updateField('branches', e.target.value);
                          }}
                        >
                          <option value="">Custom Location Scope</option>
                          {LOCATION_PRESETS.map(loc => (
                            <option key={loc} value={loc}>{loc}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Applicable Plant / Office Branches" required span={2} error={formErrors.branches}>
                        <input
                          className={`emp-input ${formErrors.branches ? 'input-error' : ''}`}
                          placeholder="All Locations (Pan-India)"
                          value={formData.branches}
                          onChange={e => updateField('branches', e.target.value)}
                        />
                      </Field>
                    </FormSection>

                    <FormSection title="Payroll & Leave Policy Integration">
                      <Field label="Payroll Paid Status">
                        <select
                          className="emp-input"
                          value={formData.paid ? 'yes' : 'no'}
                          onChange={e => updateField('paid', e.target.value === 'yes')}
                        >
                          <option value="yes">100% Paid Holiday</option>
                          <option value="no">Optional / Unpaid</option>
                        </select>
                      </Field>
                      <Field label="Leave Deduction Waiver">
                        <select
                          className="emp-input"
                          value={formData.waiveDeduction !== false ? 'yes' : 'no'}
                          onChange={e => updateField('waiveDeduction', e.target.value === 'yes')}
                        >
                          <option value="yes">Auto-Zero Balance Debit</option>
                          <option value="no">Standard Leave Rule</option>
                        </select>
                      </Field>
                      <Field label="Comp-Off Eligible if Worked">
                        <select
                          className="emp-input"
                          value={formData.compOffEligible !== false ? 'yes' : 'no'}
                          onChange={e => updateField('compOffEligible', e.target.value === 'yes')}
                        >
                          <option value="yes">Yes — Eligible for Comp-Off</option>
                          <option value="no">No</option>
                        </select>
                      </Field>
                    </FormSection>
                  </div>
                )}
              </div>

              {/* Footer */}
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
                  {editItem ? 'Update Holiday' : 'Save Holiday'}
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
