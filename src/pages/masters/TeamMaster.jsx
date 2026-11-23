import { useState, useMemo } from 'react';
import {
  Users, Search, Plus, Edit2, Trash2, CheckCircle2,
  Building2, Layers, Briefcase, X, FolderKanban
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_TEAMS = [
  {
    id: 1,
    code: 'TM-FE',
    name: 'Frontend & UI Squad',
    dept: 'Engineering & Technology',
    leadName: 'Priya Sundaram',
    leadEmpId: 'EMP-2041',
    membersCount: 14,
    activeProjects: 3,
    status: 'Active'
  },
  {
    id: 2,
    code: 'TM-BE',
    name: 'Backend & Cloud Platform',
    dept: 'Engineering & Technology',
    leadName: 'Aarav Sharma',
    leadEmpId: 'EMP-1042',
    membersCount: 18,
    activeProjects: 4,
    status: 'Active'
  },
  {
    id: 3,
    code: 'TM-DESIGN',
    name: 'Design System & UX',
    dept: 'Design & User Experience',
    leadName: 'Ananya Deshmukh',
    leadEmpId: 'EMP-1014',
    membersCount: 10,
    activeProjects: 2,
    status: 'Active'
  },
  {
    id: 4,
    code: 'TM-AUTO',
    name: 'Robotics & Automation',
    dept: 'Production & Manufacturing',
    leadName: 'Rajesh Nair',
    leadEmpId: 'EMP-1045',
    membersCount: 26,
    activeProjects: 3,
    status: 'Active'
  },
  {
    id: 5,
    code: 'TM-QA-AUTO',
    name: 'Automated QA & Security',
    dept: 'Quality Assurance & Testing',
    leadName: 'Meena Ramesh',
    leadEmpId: 'EMP-1092',
    membersCount: 12,
    activeProjects: 2,
    status: 'Active'
  },
  {
    id: 6,
    code: 'TM-TALENT',
    name: 'Talent Acquisition & Ops',
    dept: 'Human Resources & Talent',
    leadName: 'Kavita Menon',
    leadEmpId: 'EMP-1010',
    membersCount: 6,
    activeProjects: 1,
    status: 'Active'
  }
];

export default function TeamMaster() {
  const [teams, setTeams] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_teams_master');
      return saved ? JSON.parse(saved) : INITIAL_TEAMS;
    } catch {
      return INITIAL_TEAMS;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    dept: 'Engineering & Technology',
    leadName: '',
    leadEmpId: '',
    membersCount: 6,
    activeProjects: 1,
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setTeams(updated);
    localStorage.setItem('nexa_teams_master', JSON.stringify(updated));
  };

  const filteredTeams = useMemo(() => {
    return teams.filter(t => {
      const matchesSearch =
        t.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        t.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        t.leadName.toLowerCase().includes(searchQ.toLowerCase()) ||
        t.dept.toLowerCase().includes(searchQ.toLowerCase());
      const matchesDept = deptFilter === 'All' || t.dept === deptFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [teams, searchQ, deptFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: `TM-0${teams.length + 1}`,
      name: '',
      dept: 'Engineering & Technology',
      leadName: '',
      leadEmpId: '',
      membersCount: 6,
      activeProjects: 1,
      status: 'Active'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (team) => {
    setEditItem(team);
    setFormData({ ...team });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this team?')) {
      const updated = teams.filter(t => t.id !== id);
      saveToStorage(updated);
      flash('Team deleted');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) return;

    if (editItem) {
      const updated = teams.map(t => t.id === editItem.id ? { ...t, ...formData } : t);
      saveToStorage(updated);
      flash('Team updated successfully');
    } else {
      const newTeam = { ...formData, id: Date.now() };
      saveToStorage([...teams, newTeam]);
      flash('New team created');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><Users size={22} className="text-navy" /> Teams Master</h1>
          <p>Granular functional squads, sub-departments, and operational project pods</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Create Team Squad
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{teams.length}</div>
            <div className="master-stat-card__label">Active Squads & Teams</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Briefcase size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{teams.filter(t => t.leadName).length}</div>
            <div className="master-stat-card__label">Assigned Squad Leads</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <Layers size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {Math.round(teams.reduce((a, b) => a + Number(b.membersCount), 0) / (teams.length || 1))}
            </div>
            <div className="master-stat-card__label">Avg Members per Squad</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <FolderKanban size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {teams.reduce((a, b) => a + Number(b.activeProjects), 0)}
            </div>
            <div className="master-stat-card__label">Active Project Deployments</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by squad name, code, lead, or department..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Parent Departments</option>
            <option value="Engineering & Technology">Engineering</option>
            <option value="Design & User Experience">Design & UX</option>
            <option value="Production & Manufacturing">Production</option>
            <option value="Quality Assurance & Testing">QA</option>
            <option value="Human Resources & Talent">Human Resources</option>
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
            {filteredTeams.length} squads
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Squad code</th>
                <th>Team / squad name</th>
                <th>Parent department</th>
                <th>Team lead</th>
                <th>Headcount</th>
                <th>Live projects</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeams.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="master-empty">
                      <Users size={36} />
                      <h4>No matching squads found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTeams.map(t => (
                  <tr key={t.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {t.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{t.name}</strong>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--gray-700)' }}>
                        <Building2 size={13} color="var(--gray-400)" /> {t.dept}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '26px', height: '26px', borderRadius: '50%',
                          background: 'var(--navy-100)', color: 'var(--navy-700)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '10.5px', fontWeight: 700
                        }}>
                          {t.leadName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600 }}>{t.leadName}</div>
                          <div style={{ fontSize: '10.5px', color: 'var(--gray-500)' }}>{t.leadEmpId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge--gray">{t.membersCount} members</span>
                    </td>
                    <td>
                      <span className="badge badge--purple">{t.activeProjects} projects</span>
                    </td>
                    <td>
                      <span className={`badge ${t.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                        {t.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(t)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(t.id)}>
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
                <Users size={18} />
                {editItem ? `Edit Squad — ${editItem.code}` : 'Create New Team Squad'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Squad Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. TM-CLOUD"
                    />
                  </div>

                  <div>
                    <label className="form-label">Parent Department <span className="required">*</span></label>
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

                  <div className="form-group--full">
                    <label className="form-label">Team Squad Name <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Cloud Infrastructure & DevOps"
                    />
                  </div>

                  <div>
                    <label className="form-label">Team Lead Name</label>
                    <input
                      type="text"
                      value={formData.leadName}
                      onChange={e => setFormData({ ...formData, leadName: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Aarav Sharma"
                    />
                  </div>

                  <div>
                    <label className="form-label">Lead Employee ID</label>
                    <input
                      type="text"
                      value={formData.leadEmpId}
                      onChange={e => setFormData({ ...formData, leadEmpId: e.target.value })}
                      className="form-input"
                      placeholder="e.g. EMP-1042"
                    />
                  </div>

                  <div>
                    <label className="form-label">Assigned Member Count</label>
                    <input
                      type="number"
                      min={1}
                      value={formData.membersCount}
                      onChange={e => setFormData({ ...formData, membersCount: Number(e.target.value) })}
                      className="form-input"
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
                  {editItem ? 'Save Changes' : 'Create Team'}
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
