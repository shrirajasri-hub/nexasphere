import { useState, useMemo } from 'react';
import {
  Shield, Search, Plus, Edit2, Trash2, CheckCircle2,
  Users, Lock, Key, Check, X, ShieldAlert
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_ROLES = [
  {
    id: 1,
    roleCode: 'ROLE_ADMIN',
    name: 'Enterprise Super Admin',
    description: 'Full administrative governance, system configuration, all masters, and tenant management.',
    assignedUsers: 4,
    isSystem: true,
    status: 'Active',
    permissions: {
      'Employee Master': ['View', 'Create', 'Edit', 'Delete', 'Export'],
      'Leave Management': ['View', 'Apply', 'Approve', 'Override', 'Reports'],
      'Attendance & Biometrics': ['View', 'Punch', 'Regularise', 'Config', 'Export'],
      'Projects & Tasks': ['View', 'Create', 'Assign', 'Budget', 'Close'],
      'Masters & Config': ['View', 'Manage All', 'DDL Sync'],
      'System Settings': ['View', 'Edit', 'Security', 'Tenant Provision']
    }
  },
  {
    id: 2,
    roleCode: 'ROLE_HR',
    name: 'Human Resources Manager',
    description: 'Employee onboarding, statutory verification, payroll compliance, and company-wide leave records.',
    assignedUsers: 8,
    isSystem: false,
    status: 'Active',
    permissions: {
      'Employee Master': ['View', 'Create', 'Edit', 'Export'],
      'Leave Management': ['View', 'Apply', 'Approve', 'Reports'],
      'Attendance & Biometrics': ['View', 'Regularise', 'Export'],
      'Projects & Tasks': ['View'],
      'Masters & Config': ['View', 'Edit Policy'],
      'System Settings': ['View']
    }
  },
  {
    id: 3,
    roleCode: 'ROLE_SUPERVISOR',
    name: 'Reporting Supervisor / Team Lead',
    description: 'Team performance, leave approvals, emergency tele-blocking, task delegation, and timesheet signoffs.',
    assignedUsers: 22,
    isSystem: false,
    status: 'Active',
    permissions: {
      'Employee Master': ['View (Team Only)'],
      'Leave Management': ['View (Team)', 'Apply', 'Approve (Team)', 'Emergency Block'],
      'Attendance & Biometrics': ['View (Team)', 'Punch'],
      'Projects & Tasks': ['View', 'Create', 'Assign'],
      'Masters & Config': ['View Lookups'],
      'System Settings': []
    }
  },
  {
    id: 4,
    code: 'ROLE_EMPLOYEE',
    name: 'Standard Employee (Self-Service)',
    description: 'Personal self-service portal, apply leave, log attendance punches, view profile dossier, and complete assigned tasks.',
    assignedUsers: 214,
    isSystem: true,
    status: 'Active',
    permissions: {
      'Employee Master': ['View Self Profile'],
      'Leave Management': ['View Self', 'Apply Self', 'Regularise'],
      'Attendance & Biometrics': ['View Self', 'Punch In/Out'],
      'Projects & Tasks': ['View Assigned', 'Update Task Status'],
      'Masters & Config': [],
      'System Settings': []
    }
  }
];

const MODULE_PERMISSIONS_LIST = [
  { module: 'Employee Master', actions: ['View', 'Create', 'Edit', 'Delete', 'Export'] },
  { module: 'Leave Management', actions: ['View', 'Apply', 'Approve', 'Emergency Block', 'Reports'] },
  { module: 'Attendance & Biometrics', actions: ['View', 'Punch', 'Regularise', 'Export'] },
  { module: 'Projects & Tasks', actions: ['View', 'Create', 'Assign', 'Budget'] },
  { module: 'Masters & Config', actions: ['View', 'Manage All'] },
  { module: 'System Settings', actions: ['View', 'Edit', 'Security'] }
];

export default function RolesMaster() {
  const [roles, setRoles] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_roles_master');
      return saved ? JSON.parse(saved) : INITIAL_ROLES;
    } catch {
      return INITIAL_ROLES;
    }
  });

  const [selectedRole, setSelectedRole] = useState(roles[0]);
  const [searchQ, setSearchQ] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [newRoleData, setNewRoleData] = useState({
    roleCode: '',
    name: '',
    description: ''
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setRoles(updated);
    localStorage.setItem('nexa_roles_master', JSON.stringify(updated));
  };

  const togglePermission = (modName, action) => {
    if (!selectedRole || selectedRole.roleCode === 'ROLE_ADMIN') {
      flash('Super Admin permissions are fixed and cannot be modified');
      return;
    }

    const currentPerms = { ...selectedRole.permissions };
    const modPerms = currentPerms[modName] ? [...currentPerms[modName]] : [];
    const hasPerm = modPerms.includes(action);

    const updatedModPerms = hasPerm
      ? modPerms.filter(a => a !== action)
      : [...modPerms, action];

    currentPerms[modName] = updatedModPerms;

    const updatedRole = { ...selectedRole, permissions: currentPerms };
    setSelectedRole(updatedRole);

    const updatedRoles = roles.map(r => r.id === selectedRole.id ? updatedRole : r);
    saveToStorage(updatedRoles);
    flash(`Updated '${action}' for ${selectedRole.name}`);
  };

  const handleCreateRole = (e) => {
    e.preventDefault();
    if (!newRoleData.name.trim()) return;

    const newRole = {
      id: Date.now(),
      roleCode: newRoleData.roleCode || `ROLE_CUSTOM_${roles.length + 1}`,
      name: newRoleData.name,
      description: newRoleData.description,
      assignedUsers: 0,
      isSystem: false,
      status: 'Active',
      permissions: {
        'Employee Master': ['View'],
        'Leave Management': ['View', 'Apply'],
        'Attendance & Biometrics': ['View', 'Punch'],
        'Projects & Tasks': ['View'],
        'Masters & Config': [],
        'System Settings': []
      }
    };

    const updated = [...roles, newRole];
    saveToStorage(updated);
    setSelectedRole(newRole);
    setIsModalOpen(false);
    flash('New security role created');
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Shield size={22} className="text-navy" /> Roles & Permissions (RBAC)</h1>
          <p>Role-based access control, granular module authorizations, and security policy matrix</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Create Security Role
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Shield size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{roles.length} Roles</div>
            <div className="master-stat-card__label">Active Access Tiers</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {roles.reduce((a, b) => a + Number(b.assignedUsers), 0)} Users
            </div>
            <div className="master-stat-card__label">Mapped to Security Roles</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Key size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">28 Flags</div>
            <div className="master-stat-card__label">Granular Permission Switches</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Lock size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">RBAC Level 3</div>
            <div className="master-stat-card__label">Enterprise Security Standard</div>
          </div>
        </div>
      </div>

      {/* Role Selector & Permission Matrix Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '18px' }}>
        {/* Left: Role List */}
        <div className="master-table-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--gray-900)', marginBottom: '12px' }}>
            Security Roles ({roles.length})
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {roles.map(r => (
              <div
                key={r.id}
                onClick={() => setSelectedRole(r)}
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: selectedRole?.id === r.id ? '2px solid var(--navy-500)' : '1px solid var(--gray-200)',
                  background: selectedRole?.id === r.id ? 'var(--navy-50)' : 'var(--white)',
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <strong style={{ color: 'var(--navy-900)', fontSize: '13px' }}>{r.name}</strong>
                  <span className="badge badge--gray" style={{ fontSize: '10.5px' }}>{r.assignedUsers} users</span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '4px' }}>
                  {r.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Permission Matrix for Selected Role */}
        <div className="master-table-card" style={{ padding: '20px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            borderBottom: '1px solid var(--gray-200)', paddingBottom: '14px', marginBottom: '18px'
          }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--navy-900)' }}>
                Permissions Matrix: {selectedRole?.name}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>
                Click on any permission pill to toggle grant / revoke authorization
              </p>
            </div>
            {selectedRole?.isSystem && (
              <span className="badge badge--blue">System Protected Role</span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {MODULE_PERMISSIONS_LIST.map(mod => {
              const activePerms = selectedRole?.permissions?.[mod.module] || [];
              return (
                <div key={mod.module} style={{
                  padding: '14px', borderRadius: 'var(--radius-md)',
                  background: 'var(--gray-50)', border: '1px solid var(--gray-200)'
                }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--gray-900)', marginBottom: '8px' }}>
                    {mod.module}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {mod.actions.map(action => {
                      const isGranted = activePerms.includes(action) || selectedRole?.roleCode === 'ROLE_ADMIN';
                      return (
                        <button
                          key={action}
                          type="button"
                          onClick={() => togglePermission(mod.module, action)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '999px',
                            fontSize: '12px',
                            fontWeight: 600,
                            border: isGranted ? '1.5px solid #10b981' : '1.5px solid var(--gray-300)',
                            background: isGranted ? '#ecfdf5' : 'var(--white)',
                            color: isGranted ? '#065f46' : 'var(--gray-500)',
                            cursor: selectedRole?.roleCode === 'ROLE_ADMIN' ? 'default' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          {isGranted ? <Check size={13} /> : <X size={13} />}
                          {action}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><Shield size={18} /> Define New Security Role</h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateRole}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Role Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={newRoleData.roleCode}
                      onChange={e => setNewRoleData({ ...newRoleData, roleCode: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. ROLE_PROJECT_COORDINATOR"
                    />
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Role Title / Display Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={newRoleData.name}
                      onChange={e => setNewRoleData({ ...newRoleData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Project Delivery Coordinator"
                    />
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Description / Scope</label>
                    <textarea
                      value={newRoleData.description}
                      onChange={e => setNewRoleData({ ...newRoleData, description: e.target.value })}
                      className="form-textarea"
                      placeholder="Outline who should be assigned this role..."
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Role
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
