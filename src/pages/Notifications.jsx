import { useState } from 'react';
import {
  Bell, CheckCircle2, Clock, Calendar, AlertTriangle,
  FileCheck, Trash2, Check, ArrowRight, ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './masters/MastersCommon.css';

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    category: 'leave',
    title: 'Leave Application Filed: Arun Kumar (Production)',
    description: 'Applied for Casual Leave from 19 Nov 2026 to 20 Nov 2026 (2.0 Days). Requires supervisor approval.',
    time: '10 mins ago',
    unread: true,
    actionLink: '/leave',
    actionText: 'Review Leave Application'
  },
  {
    id: 2,
    category: 'attendance',
    title: 'Emergency Leave Regularisation Pending: Priya Sundaram',
    description: 'Medical Leave tele-blocked by manager. Please upload sickness proof / doctor certificate to complete regularisation.',
    time: '45 mins ago',
    unread: true,
    actionLink: '/leave',
    actionText: 'Regularise Now'
  },
  {
    id: 3,
    category: 'task',
    title: 'Task Assigned: Schneider Electric IoT Harness',
    description: 'Vikram Malhotra assigned you to "Automated Device Telemetry Test Harness". Due on 24 Nov 2026.',
    time: '2 hours ago',
    unread: true,
    actionLink: '/tasks',
    actionText: 'Open Task'
  },
  {
    id: 4,
    category: 'system',
    title: 'Holiday Reminder: Deepavali Festival of Lights',
    description: 'Offices and plant sites will remain closed on 08 Nov 2026. Zero leave deductions applicable.',
    time: 'Yesterday',
    unread: false,
    actionLink: '/masters/holidays',
    actionText: 'View Calendar'
  },
  {
    id: 5,
    category: 'leave',
    title: 'Leave Approved: Earned Leave Request (LR-2026-092)',
    description: 'Your leave application for 02 Dec – 04 Dec has been formally approved by Vikram Malhotra.',
    time: '2 days ago',
    unread: false,
    actionLink: '/leave',
    actionText: 'View Status'
  }
];

export default function Notifications() {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_notifications_data');
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [filter, setFilter] = useState('All'); // 'All', 'Unread', 'Leave', 'Tasks'
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setNotifications(updated);
    localStorage.setItem('nexa_notifications_data', JSON.stringify(updated));
  };

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, unread: false }));
    saveToStorage(updated);
    flash('All notifications marked as read');
  };

  const toggleRead = (id) => {
    const updated = notifications.map(n => n.id === id ? { ...n, unread: !n.unread } : n);
    saveToStorage(updated);
  };

  const handleDelete = (id) => {
    const updated = notifications.filter(n => n.id !== id);
    saveToStorage(updated);
    flash('Notification dismissed');
  };

  const filtered = notifications.filter(n => {
    if (filter === 'Unread') return n.unread;
    if (filter === 'Leave') return n.category === 'leave';
    if (filter === 'Tasks') return n.category === 'task';
    return true;
  });

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Bell size={22} className="text-navy" /> Notifications & Approvals Center</h1>
          <p>Real-time system events, supervisor action alerts, pending regularisations, and task assignments</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-secondary" onClick={markAllRead}>
            <Check size={16} /> Mark All as Read
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Bell size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{notifications.length} Alerts</div>
            <div className="master-stat-card__label">Total Notifications</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{unreadCount} Unread</div>
            <div className="master-stat-card__label">Requires Attention</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Calendar size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">2 Approvals</div>
            <div className="master-stat-card__label">Pending Leave Decisions</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">Real-Time</div>
            <div className="master-stat-card__label">Instant WebSocket Sync</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="master-toolbar">
        <div className="master-toolbar__left">
          {['All', 'Unread', 'Leave', 'Tasks'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: '13px',
                fontWeight: 600,
                border: filter === f ? '1.5px solid var(--navy-600)' : '1px solid var(--gray-200)',
                background: filter === f ? 'var(--navy-600)' : 'var(--white)',
                color: filter === f ? 'var(--white)' : 'var(--gray-700)',
                cursor: 'pointer'
              }}
            >
              {f} {f === 'Unread' && unreadCount > 0 && `(${unreadCount})`}
            </button>
          ))}
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
            Showing {filtered.length} alerts
          </span>
        </div>
      </div>

      {/* Notifications List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filtered.length === 0 ? (
          <div className="master-table-card" style={{ padding: '48px', textAlign: 'center' }}>
            <Bell size={40} color="var(--gray-300)" style={{ margin: '0 auto 10px' }} />
            <h4>No notifications found in this view</h4>
            <p style={{ color: 'var(--gray-500)', fontSize: '13px' }}>You are completely caught up!</p>
          </div>
        ) : (
          filtered.map(n => (
            <div
              key={n.id}
              className="master-table-card"
              style={{
                padding: '16px 20px',
                borderLeft: n.unread ? '4px solid var(--navy-600)' : '1px solid var(--gray-200)',
                background: n.unread ? 'var(--navy-50)' : 'var(--white)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                transition: 'all 0.15s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1 }}>
                <div style={{
                  width: '38px', height: '38px', borderRadius: '50%',
                  background: n.category === 'leave' ? '#ecfdf5' : n.category === 'task' ? '#eff6ff' : '#f5f3ff',
                  color: n.category === 'leave' ? '#059669' : n.category === 'task' ? '#2563eb' : '#7c3aed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px'
                }}>
                  {n.category === 'leave' ? <Calendar size={18} /> : n.category === 'task' ? <Clock size={18} /> : <Bell size={18} />}
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '14px', color: 'var(--gray-900)' }}>{n.title}</strong>
                    {n.unread && <span className="badge badge--blue" style={{ fontSize: '10px' }}>NEW</span>}
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '3px' }}>
                    {n.description}
                  </p>
                  <div style={{ fontSize: '11.5px', color: 'var(--gray-400)', marginTop: '4px' }}>
                    {n.time}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Link to={n.actionLink} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12.5px' }}>
                  {n.actionText} <ArrowRight size={13} />
                </Link>
                <button className="icon-btn" title="Toggle Read/Unread" onClick={() => toggleRead(n.id)}>
                  <Check size={16} color={n.unread ? '#2563eb' : 'var(--gray-400)'} />
                </button>
                <button className="icon-btn icon-btn--danger" title="Dismiss" onClick={() => handleDelete(n.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {toast && <div className="master-toast">{toast}</div>}
    </div>
  );
}
