import { useState, useEffect, useMemo, Fragment } from 'react';
import {
  FolderKanban, Flag, CheckCircle2, Clock, AlertTriangle, Search,
  Plus, X, Calendar, User, Users, ChevronRight, ChevronDown,
  LayoutGrid, ListFilter, Layers, Eye, Edit2, Trash2, Download,
  Tag, CheckSquare, GitBranch
} from 'lucide-react';
import {
  getStoredProjects, saveStoredProjects,
  getStoredTasks, saveStoredTasks,
  recalculateProjectMetrics
} from '../utils/projectTaskStore';
import { getStoredEmployees } from '../utils/employeeStore';
import './Projects.css';

const formatDateDDMMYY = (dateStr) => {
  if (!dateStr) return '—';
  const parts = String(dateStr).trim().split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const [year, month, day] = parts;
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year.slice(-2)}`;
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
};

const getOverdueDays = (dateStr, status) => {
  if (!dateStr || status === 'Completed') return 0;
  const end = new Date(dateStr);
  if (isNaN(end.getTime())) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - end) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

const isWithinDays = (dateStr, days) => {
  if (!dateStr) return false;
  const end = new Date(dateStr);
  if (isNaN(end.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diff = Math.floor((end - today) / (1000 * 60 * 60 * 24));
  return diff >= 0 && diff <= days;
};

const DEPARTMENTS = [
  'All Departments',
  'Automation & Robotics',
  'Engineering',
  'Quality Assurance',
  'Maintenance & Operations',
  'Production & IT',
  'Design & UX',
  'Logistics & Supply'
];

const CLIENTS = [
  'Internal Enterprise',
  'Apex Manufacturing Ltd.',
  'Broadvision Systems',
  'Peacock Customer Portal',
  'JFarm AgroTech',
  'Global Logistics Corp'
];

const MILESTONE_VIEWS = [
  { id: 'all', label: 'All Milestones' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue & Open' },
  { id: 'week', label: 'Due this week' },
  { id: 'month', label: 'Due this month' }
];

const COMMON_MILESTONES = [
  'Project Kickoff & Charter',
  'Requirements & Scope Sign-off',
  'Solutioning & Architecture',
  'UI/UX & Technical Design',
  'Development & Integration',
  'Internal Review & Code Freeze',
  'Testing & QA Validation',
  'UAT & Client Sign-off',
  'Go-Live & Production Deployment',
  'Post Go-Live Support & Handover'
];

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'NA';
};

export default function Projects({ initialTab = 'projects' }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nexa_auth')) || { role: 'supervisor', empId: 'EMP-1002', name: 'Vikram Malhotra' };
    } catch {
      return { role: 'supervisor', empId: 'EMP-1002', name: 'Vikram Malhotra' };
    }
  });

  const [projects, setProjects] = useState(() => getStoredProjects());
  const [tasks, setTasks] = useState(() => getStoredTasks());
  const [employees, setEmployees] = useState(() => getStoredEmployees());

  // Top-level workspace tab: 'projects' | 'milestones'
  const [activeTab, setActiveTab] = useState(initialTab);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'
  const [milestoneViewMode, setMilestoneViewMode] = useState('kanban'); // 'kanban' | 'table'

  // Filters (default to Active projects; user can switch filter for other statuses)
  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('Active');
  const [deptFilter, setDeptFilter] = useState('All Departments');

  // Milestones & Breakdown tab filters
  const [milestoneProjectFilter, setMilestoneProjectFilter] = useState('All');
  const [milestoneView, setMilestoneView] = useState('all');
  const [milestoneGroupBy, setMilestoneGroupBy] = useState('none'); // 'none' | 'project'
  const [milestoneViewOpen, setMilestoneViewOpen] = useState(false);

  // Breakdown tree expand/collapse state
  const [expandedProjects, setExpandedProjects] = useState({});
  const [expandedMilestones, setExpandedMilestones] = useState({});

  // Detail modal & drawers
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [milestoneDrawerOpen, setMilestoneDrawerOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [taskDrawerOpen, setTaskDrawerOpen] = useState(false);

  const [toast, setToast] = useState('');

  // Form states
  const [projForm, setProjForm] = useState({
    id: '',
    code: '',
    name: '',
    client: 'Internal Enterprise',
    dept: 'Engineering',
    leadEmpId: '',
    teamEmpIds: [],
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    status: 'Active',
    priority: 'High',
    budgetHours: 200,
    description: ''
  });
  const [projErrors, setProjErrors] = useState({});

  const [msForm, setMsForm] = useState({
    projectId: '',
    title: '',
    ownerEmpId: '',
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    status: 'Active',
    deliverable: ''
  });
  const [msErrors, setMsErrors] = useState({});

  const [taskForm, setTaskForm] = useState({
    id: '',
    projectId: '',
    milestoneId: '',
    title: '',
    assigneeEmpId: '',
    due: '',
    priority: 'Medium',
    status: 'Open',
    tags: ''
  });
  const [taskErrors, setTaskErrors] = useState({});

  const isEmployee = currentUser?.role === 'employee';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'supervisor' || currentUser?.role === 'manager';

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3800);
  };

  useEffect(() => {
    const handleAuth = () => {
      try {
        const s = localStorage.getItem('nexa_auth');
        if (s) setCurrentUser(JSON.parse(s));
      } catch {
        // ignore
      }
    };
    const handleProjectsUpdate = () => setProjects(getStoredProjects());
    const handleTasksUpdate = () => setTasks(getStoredTasks());
    const handleEmployeesUpdate = () => setEmployees(getStoredEmployees());

    window.addEventListener('nexa_role_change', handleAuth);
    window.addEventListener('nexa_projects_updated', handleProjectsUpdate);
    window.addEventListener('nexa_tasks_updated', handleTasksUpdate);
    window.addEventListener('nexa_employees_updated', handleEmployeesUpdate);
    window.addEventListener('storage', handleAuth);
    return () => {
      window.removeEventListener('nexa_role_change', handleAuth);
      window.removeEventListener('nexa_projects_updated', handleProjectsUpdate);
      window.removeEventListener('nexa_tasks_updated', handleTasksUpdate);
      window.removeEventListener('nexa_employees_updated', handleEmployeesUpdate);
      window.removeEventListener('storage', handleAuth);
    };
  }, []);

  // Expand all projects by default in breakdown view
  useEffect(() => {
    const nextProj = {};
    const nextMs = {};
    projects.forEach(p => {
      nextProj[p.id] = true;
      (p.milestones || []).forEach(m => {
        nextMs[m.id] = true;
      });
    });
    setExpandedProjects(prev => (Object.keys(prev).length === 0 ? nextProj : prev));
    setExpandedMilestones(prev => (Object.keys(prev).length === 0 ? nextMs : prev));
  }, [projects]);

  // Staff directory options (Employee Master + Supervisor)
  const staffOptions = useMemo(() => {
    const map = new Map();
    employees.forEach(e => {
      map.set(e.id, {
        empId: e.id,
        name: e.fullName || `${e.firstName || ''} ${e.lastName || ''}`.trim(),
        role: e.designation || 'Team Member',
        dept: e.department || 'Engineering',
        avatar: getInitials(e.fullName || e.firstName)
      });
    });
    if (!map.has('EMP-1002')) {
      map.set('EMP-1002', {
        empId: 'EMP-1002',
        name: 'Vikram Malhotra',
        role: 'VP Technology & Supervisor',
        dept: 'Engineering',
        avatar: 'VM'
      });
    }
    return Array.from(map.values());
  }, [employees]);

  // Role-scoped projects
  const visibleProjects = useMemo(() => {
    return projects.filter(p => {
      if (!isEmployee) return true;
      return (
        p.leadEmpId === currentUser.empId ||
        p.team?.some(m => m.empId === currentUser.empId) ||
        tasks.some(t => t.projectId === p.id && t.assigneeEmpId === currentUser.empId)
      );
    });
  }, [projects, tasks, isEmployee, currentUser]);

  // Filtered projects for Projects tab
  const filteredProjects = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return visibleProjects.filter(p => {
      const matchStatus =
        statusFilter === 'All' ||
        p.status === statusFilter ||
        p.health === statusFilter;
      const matchDept = deptFilter === 'All Departments' || p.dept === deptFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.code || p.id).toLowerCase().includes(q) ||
        (p.lead || '').toLowerCase().includes(q) ||
        (p.client || '').toLowerCase().includes(q) ||
        (p.dept || '').toLowerCase().includes(q);
      return matchStatus && matchDept && matchSearch;
    });
  }, [visibleProjects, statusFilter, deptFilter, searchQ]);

  // Flattened milestones across visible projects
  const allMilestones = useMemo(() => {
    const list = [];
    visibleProjects.forEach(p => {
      (p.milestones || []).forEach(m => {
        const msTasks = tasks.filter(t => t.projectId === p.id && t.milestoneId === m.id);
        const doneTasks = msTasks.filter(t => t.status === 'Completed').length;
        const pct = msTasks.length > 0
          ? Math.round((doneTasks / msTasks.length) * 100)
          : (m.status === 'Completed' ? 100 : m.status === 'In Progress' ? 50 : 0);
        const overdueDays = getOverdueDays(m.dueDate, m.status);
        list.push({
          ...m,
          startDate: m.startDate || p.startDate,
          owner: m.owner || p.lead,
          ownerAvatar: m.ownerAvatar || p.leadAvatar || getInitials(m.owner || p.lead),
          projectId: p.id,
          projectName: p.name,
          projectCode: p.code || p.id,
          taskCount: msTasks.length,
          doneTaskCount: doneTasks,
          progressPct: pct,
          overdueDays
        });
      });
    });
    return list;
  }, [visibleProjects, tasks]);

  // Filtered milestones for Milestones tab
  const filteredMilestones = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return allMilestones.filter(m => {
      if (milestoneProjectFilter !== 'All' && m.projectId !== milestoneProjectFilter) return false;
      if (milestoneView === 'active' && m.status === 'Completed') return false;
      if (milestoneView === 'completed' && m.status !== 'Completed') return false;
      if (milestoneView === 'overdue' && !(m.overdueDays > 0 && m.status !== 'Completed')) return false;
      if (milestoneView === 'week' && !isWithinDays(m.dueDate, 7)) return false;
      if (milestoneView === 'month' && !isWithinDays(m.dueDate, 30)) return false;
      if (q) {
        const hit =
          (m.title || '').toLowerCase().includes(q) ||
          (m.projectName || '').toLowerCase().includes(q) ||
          (m.owner || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [allMilestones, milestoneProjectFilter, milestoneView, searchQ]);

  // KPI Metrics
  const kpiStats = useMemo(() => {
    const active = visibleProjects.filter(p => p.status === 'Active').length;
    const onTrack = visibleProjects.filter(p => p.health === 'On Track').length;
    const atRisk = visibleProjects.filter(p => p.health === 'At Risk' || p.health === 'Delayed').length;
    const avgProgress = visibleProjects.length > 0
      ? Math.round(visibleProjects.reduce((acc, p) => acc + (p.progress || 0), 0) / visibleProjects.length)
      : 0;
    return { active, onTrack, atRisk, avgProgress };
  }, [visibleProjects]);

  // ─── Project CRUD ───
  const generateNextProjectId = () => {
    const maxNum = projects.reduce((max, p) => {
      const n = parseInt((p.id || '').replace(/\D/g, ''), 10);
      return !isNaN(n) && n > max ? n : max;
    }, 100);
    return `PRJ-${maxNum + 1}`;
  };

  const openNewProject = () => {
    const nextId = generateNextProjectId();
    setEditingProject(null);
    setProjForm({
      id: nextId,
      code: nextId,
      name: '',
      client: 'Internal Enterprise',
      dept: 'Engineering',
      leadEmpId: staffOptions[0]?.empId || 'EMP-1002',
      teamEmpIds: [],
      startDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      status: 'Active',
      priority: 'High',
      budgetHours: 200,
      description: ''
    });
    setProjErrors({});
    setProjectDrawerOpen(true);
  };

  const openEditProject = (proj) => {
    setEditingProject(proj);
    setProjForm({
      id: proj.id,
      code: proj.code || proj.id,
      name: proj.name || '',
      client: proj.client || 'Internal Enterprise',
      dept: proj.dept || 'Engineering',
      leadEmpId: proj.leadEmpId || staffOptions[0]?.empId || '',
      teamEmpIds: (proj.team || []).map(t => t.empId),
      startDate: proj.startDate || '',
      dueDate: proj.dueDate || '',
      status: proj.status || 'Active',
      priority: proj.priority || 'High',
      budgetHours: proj.budgetHours || 200,
      description: proj.description || ''
    });
    setProjErrors({});
    setProjectDrawerOpen(true);
  };

  const toggleTeamMember = (empId) => {
    setProjForm(prev => {
      const exists = prev.teamEmpIds.includes(empId);
      return {
        ...prev,
        teamEmpIds: exists ? prev.teamEmpIds.filter(id => id !== empId) : [...prev.teamEmpIds, empId]
      };
    });
  };

  const handleSaveProject = (e) => {
    e.preventDefault();
    const errs = {};
    if (!projForm.name.trim()) errs.name = 'Project name is required';
    if (!projForm.dept) errs.dept = 'Department is required';
    if (!projForm.leadEmpId) errs.leadEmpId = 'Project owner / lead is required';
    if (!projForm.startDate) errs.startDate = 'Start date is required';
    if (!projForm.dueDate) errs.dueDate = 'End date is required';
    if (projForm.startDate && projForm.dueDate && new Date(projForm.dueDate) < new Date(projForm.startDate)) {
      errs.dueDate = 'End date cannot be earlier than start date';
    }
    if (!projForm.description.trim()) errs.description = 'Project description is required';

    if (Object.keys(errs).length > 0) {
      setProjErrors(errs);
      return;
    }

    const leadObj = staffOptions.find(s => s.empId === projForm.leadEmpId) || staffOptions[0];
    const teamIds = Array.from(new Set([projForm.leadEmpId, ...projForm.teamEmpIds]));
    const teamList = teamIds
      .map(id => staffOptions.find(s => s.empId === id))
      .filter(Boolean);

    if (editingProject) {
      const updated = projects.map(p =>
        p.id === editingProject.id
          ? {
              ...p,
              name: projForm.name.trim(),
              client: projForm.client,
              dept: projForm.dept,
              lead: leadObj?.name || p.lead,
              leadEmpId: leadObj?.empId || p.leadEmpId,
              leadAvatar: leadObj?.avatar || p.leadAvatar,
              team: teamList,
              startDate: projForm.startDate,
              dueDate: projForm.dueDate,
              status: projForm.status,
              priority: projForm.priority,
              budgetHours: Number(projForm.budgetHours) || 0,
              description: projForm.description.trim()
            }
          : p
      );
      setProjects(updated);
      saveStoredProjects(updated);
      flash(`Project "${projForm.name.trim()}" updated successfully.`);
    } else {
      const defaultCommonMilestones = [
        'Project Kickoff & Charter',
        'Requirements & Scope Sign-off',
        'Solutioning & Architecture',
        'Development & Integration',
        'Testing & QA Validation',
        'UAT & Client Sign-off',
        'Go-Live & Production Deployment'
      ].map((title, idx) => ({
        id: `MS-${Date.now().toString().slice(-4)}-${idx + 1}`,
        code: `M${idx + 1}`,
        title,
        owner: leadObj?.name || 'Vikram Malhotra',
        ownerEmpId: leadObj?.empId || 'EMP-1002',
        ownerAvatar: leadObj?.avatar || 'VM',
        startDate: projForm.startDate,
        dueDate: projForm.dueDate,
        status: idx === 0 ? 'Active' : 'Upcoming',
        deliverable: ''
      }));

      const newProj = {
        id: projForm.id,
        code: projForm.code || projForm.id,
        name: projForm.name.trim(),
        client: projForm.client,
        dept: projForm.dept,
        lead: leadObj?.name || 'Vikram Malhotra',
        leadEmpId: leadObj?.empId || 'EMP-1002',
        leadAvatar: leadObj?.avatar || 'VM',
        team: teamList,
        startDate: projForm.startDate,
        dueDate: projForm.dueDate,
        status: projForm.status,
        priority: projForm.priority,
        health: 'On Track',
        progress: 0,
        budgetHours: Number(projForm.budgetHours) || 0,
        loggedHours: 0,
        description: projForm.description.trim(),
        milestones: defaultCommonMilestones
      };
      const updated = [newProj, ...projects];
      setProjects(updated);
      saveStoredProjects(updated);
      flash(`Project "${newProj.name}" (${newProj.id}) created with ${defaultCommonMilestones.length} common milestones.`);
    }
    setProjectDrawerOpen(false);
  };

  const handleDeleteProject = (proj) => {
    if (!window.confirm(`Delete project "${proj.name}" (${proj.id}) and its milestones?`)) return;
    const updated = projects.filter(p => p.id !== proj.id);
    setProjects(updated);
    saveStoredProjects(updated);
    if (selectedProject?.id === proj.id) setSelectedProject(null);
    flash(`Project "${proj.name}" removed.`);
  };

  // ─── Milestone CRUD ───
  const openNewMilestone = (presetProjectId = '') => {
    setEditingMilestone(null);
    setMsForm({
      projectId: presetProjectId || visibleProjects[0]?.id || '',
      title: '',
      ownerEmpId: currentUser?.empId || staffOptions[0]?.empId || '',
      startDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      status: 'Active',
      deliverable: ''
    });
    setMsErrors({});
    setMilestoneDrawerOpen(true);
  };

  const openEditMilestone = (ms) => {
    setEditingMilestone(ms);
    const ownerMatch = staffOptions.find(s => s.name === ms.owner || s.empId === ms.ownerEmpId);
    setMsForm({
      projectId: ms.projectId,
      title: ms.title || '',
      ownerEmpId: ownerMatch?.empId || staffOptions[0]?.empId || '',
      startDate: ms.startDate || '',
      dueDate: ms.dueDate || '',
      status: ms.status || 'Active',
      deliverable: ms.deliverable || ''
    });
    setMsErrors({});
    setMilestoneDrawerOpen(true);
  };

  const saveMilestone = (keepOpen = false) => {
    const errs = {};
    if (!msForm.projectId) errs.projectId = 'Please select a project';
    if (!msForm.title.trim()) errs.title = 'Milestone name is required';
    if (!msForm.ownerEmpId) errs.ownerEmpId = 'Milestone owner is required';
    if (!msForm.startDate) errs.startDate = 'Start date is required';
    if (!msForm.dueDate) errs.dueDate = 'End date is required';
    if (msForm.startDate && msForm.dueDate && new Date(msForm.dueDate) < new Date(msForm.startDate)) {
      errs.dueDate = 'End date cannot be earlier than start date';
    }
    if (Object.keys(errs).length > 0) {
      setMsErrors(errs);
      return;
    }

    const ownerObj = staffOptions.find(s => s.empId === msForm.ownerEmpId) || staffOptions[0];

    const updated = projects.map(p => {
      if (p.id !== msForm.projectId) return p;
      const existing = p.milestones || [];
      if (editingMilestone && editingMilestone.projectId === p.id) {
        return {
          ...p,
          milestones: existing.map(m =>
            m.id === editingMilestone.id
              ? {
                  ...m,
                  title: msForm.title.trim(),
                  owner: ownerObj?.name || m.owner,
                  ownerEmpId: ownerObj?.empId,
                  ownerAvatar: ownerObj?.avatar,
                  startDate: msForm.startDate,
                  dueDate: msForm.dueDate,
                  status: msForm.status,
                  deliverable: msForm.deliverable.trim()
                }
              : m
          )
        };
      }
      const newMs = {
        id: `MS-${Date.now().toString().slice(-4)}`,
        code: `M${existing.length + 1}`,
        title: msForm.title.trim(),
        owner: ownerObj?.name || p.lead,
        ownerEmpId: ownerObj?.empId || p.leadEmpId,
        ownerAvatar: ownerObj?.avatar || p.leadAvatar,
        startDate: msForm.startDate,
        dueDate: msForm.dueDate,
        status: msForm.status,
        deliverable: msForm.deliverable.trim()
      };
      return { ...p, milestones: [...existing, newMs] };
    });

    setProjects(updated);
    saveStoredProjects(updated);
    flash(editingMilestone ? `Milestone "${msForm.title.trim()}" updated.` : `Milestone "${msForm.title.trim()}" added.`);

    if (keepOpen && !editingMilestone) {
      setMsForm(prev => ({
        ...prev,
        title: '',
        deliverable: ''
      }));
      setMsErrors({});
    } else {
      setMilestoneDrawerOpen(false);
    }
  };

  const handleDeleteMilestone = (ms) => {
    if (!window.confirm(`Delete milestone "${ms.title}"?`)) return;
    const updated = projects.map(p =>
      p.id === ms.projectId
        ? { ...p, milestones: (p.milestones || []).filter(m => m.id !== ms.id) }
        : p
    );
    setProjects(updated);
    saveStoredProjects(updated);
    flash(`Milestone "${ms.title}" removed.`);
  };

  // ─── Task Quick Add & Status Toggle ───
  const generateNextTaskId = (projectId) => {
    const prefix = (projectId || 'PRJ').replace('-', '');
    const maxNum = tasks.reduce((max, t) => {
      const n = parseInt((t.id || '').replace(/\D/g, ''), 10);
      return !isNaN(n) && n > max ? n : max;
    }, 100);
    return `${prefix}-T${maxNum + 1}`;
  };

  const openNewTask = (presetProjectId = '', presetMilestoneId = '') => {
    const projId = presetProjectId || visibleProjects[0]?.id || '';
    const proj = projects.find(p => p.id === projId);
    const msId = presetMilestoneId || proj?.milestones?.[0]?.id || '';
    setTaskForm({
      id: generateNextTaskId(projId),
      projectId: projId,
      milestoneId: msId,
      title: '',
      assigneeEmpId: isEmployee
        ? (currentUser?.empId || staffOptions[0]?.empId || '')
        : (proj?.team?.[0]?.empId || staffOptions[0]?.empId || ''),
      due: '',
      priority: 'Medium',
      status: 'Open',
      tags: ''
    });
    setTaskErrors({});
    setTaskDrawerOpen(true);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    const errs = {};
    if (!taskForm.projectId) errs.projectId = 'Project is required';
    if (!taskForm.title.trim()) errs.title = 'Task name is required';
    if (!taskForm.assigneeEmpId) errs.assigneeEmpId = 'Owner is required';
    if (!taskForm.due) errs.due = 'Due date is required';
    if (Object.keys(errs).length > 0) {
      setTaskErrors(errs);
      return;
    }

    const proj = projects.find(p => p.id === taskForm.projectId);
    const ms = (proj?.milestones || []).find(m => m.id === taskForm.milestoneId);
    const assignee = staffOptions.find(s => s.empId === taskForm.assigneeEmpId) || staffOptions[0];

    const newTask = {
      id: taskForm.id,
      title: taskForm.title.trim(),
      projectId: taskForm.projectId,
      projectName: proj?.name || '',
      milestoneId: taskForm.milestoneId || '',
      milestoneName: ms ? `${ms.code}: ${ms.title}` : 'Not Associated',
      assignee: assignee?.name || 'Unassigned',
      assigneeEmpId: assignee?.empId || '',
      assigneeAvatar: assignee?.avatar || 'NA',
      priority: taskForm.priority,
      status: taskForm.status,
      due: taskForm.due,
      tags: taskForm.tags.trim(),
      progress: taskForm.status === 'Completed' ? 100 : taskForm.status === 'In Progress' ? 50 : 0,
      subtasks: [],
      notes: []
    };

    const nextTasks = [newTask, ...tasks];
    setTasks(nextTasks);
    saveStoredTasks(nextTasks);
    const nextProjects = recalculateProjectMetrics(taskForm.projectId, projects, nextTasks);
    setProjects(nextProjects);
    saveStoredProjects(nextProjects);

    flash(`Task "${newTask.title}" (${newTask.id}) created.`);
    setTaskDrawerOpen(false);
  };

  const handleCycleTaskStatus = (task) => {
    const order = ['Open', 'In Progress', 'In Review', 'Completed'];
    const currentIdx = order.indexOf(task.status === 'To Do' ? 'Open' : task.status);
    const nextStatus = order[(currentIdx + 1) % order.length];
    const nextProgress = nextStatus === 'Completed' ? 100 : nextStatus === 'In Review' ? 80 : nextStatus === 'In Progress' ? 45 : 0;

    const nextTasks = tasks.map(t =>
      t.id === task.id ? { ...t, status: nextStatus, progress: nextProgress } : t
    );
    setTasks(nextTasks);
    saveStoredTasks(nextTasks);
    const nextProjects = recalculateProjectMetrics(task.projectId, projects, nextTasks);
    setProjects(nextProjects);
    saveStoredProjects(nextProjects);
    flash(`Task "${task.title}" marked as ${nextStatus}.`);
  };

  // Export Milestones CSV
  const handleExportMilestones = () => {
    const headers = ['Milestone Name', 'Project', 'Owner', 'Start Date', 'End Date', 'Tasks', 'Progress %', 'Status'];
    const rows = filteredMilestones.map(m => [
      `"${(m.title || '').replace(/"/g, '""')}"`,
      `"${(m.projectName || '').replace(/"/g, '""')}"`,
      `"${(m.owner || '').replace(/"/g, '""')}"`,
      formatDateDDMMYY(m.startDate),
      formatDateDDMMYY(m.dueDate),
      `${m.doneTaskCount}/${m.taskCount}`,
      `${m.progressPct}%`,
      m.status
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `milestones_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash('Milestones exported to CSV.');
  };

  // Grouped milestones helper
  const groupedMilestones = useMemo(() => {
    if (milestoneGroupBy !== 'project') return [{ groupName: null, items: filteredMilestones }];
    const map = new Map();
    filteredMilestones.forEach(m => {
      const key = m.projectName || 'Unassigned Project';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    });
    return Array.from(map.entries()).map(([groupName, items]) => ({ groupName, items }));
  }, [filteredMilestones, milestoneGroupBy]);

  const statusBadgeStyle = (status) => {
    if (status === 'Completed' || status === 'On Track') return { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' };
    if (status === 'Active' || status === 'Open') return { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' };
    if (status === 'In Progress' || status === 'In Review') return { bg: '#f5f3ff', color: '#7c3aed', border: '#ddd6fe' };
    if (status === 'At Risk' || status === 'On Hold') return { bg: '#fffbeb', color: '#d97706', border: '#fde68a' };
    return { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' };
  };

  const activeMsViewLabel = MILESTONE_VIEWS.find(v => v.id === milestoneView)?.label || 'All Milestones';

  return (
    <div className="prj-page">
      {/* Toast */}
      {toast && (
        <div className="prj-toast">
          <CheckCircle2 size={16} color="#10b981" />
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="prj-toast-close"><X size={14} /></button>
        </div>
      )}

      {/* Header */}
      <div className="prj-header">
        <div>
          <h1 className="prj-title">
            {activeTab === 'milestones'
              ? (isEmployee ? 'My Milestones' : 'Milestones')
              : (isEmployee ? 'My Projects & Milestones' : 'Projects & Milestones')}
          </h1>
          <p className="prj-sub">
            {isEmployee
              ? 'View your assigned projects, milestone timelines, and update task progress'
              : 'Plan projects, track milestone deadlines, and oversee team deliverables'}
          </p>
        </div>
        <div className="prj-header-actions">
          {canManage && activeTab === 'milestones' && (
            <button type="button" className="prj-btn prj-btn--ghost" onClick={handleExportMilestones}>
              <Download size={14} /> Export CSV
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="prj-kpi-grid">
        <div className="prj-kpi-card">
          <div className="prj-kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}><FolderKanban size={20} /></div>
          <div>
            <div className="prj-kpi-val">{kpiStats.active}</div>
            <div className="prj-kpi-lbl">Active Projects</div>
          </div>
        </div>
        <div className="prj-kpi-card">
          <div className="prj-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><CheckCircle2 size={20} /></div>
          <div>
            <div className="prj-kpi-val">{kpiStats.onTrack}</div>
            <div className="prj-kpi-lbl">On Track</div>
          </div>
        </div>
        <div className="prj-kpi-card">
          <div className="prj-kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}><AlertTriangle size={20} /></div>
          <div>
            <div className="prj-kpi-val">{kpiStats.atRisk}</div>
            <div className="prj-kpi-lbl">At Risk / Delayed</div>
          </div>
        </div>
        <div className="prj-kpi-card">
          <div className="prj-kpi-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}><Flag size={20} /></div>
          <div>
            <div className="prj-kpi-val">{kpiStats.avgProgress}%</div>
            <div className="prj-kpi-lbl">Avg. Completion</div>
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="prj-tabs-bar">
        <div className="prj-tabs">
          <button
            type="button"
            className={`prj-tab ${activeTab === 'projects' ? 'prj-tab--active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            <FolderKanban size={15} /> Projects <span className="prj-tab-count">{visibleProjects.length}</span>
          </button>
          <button
            type="button"
            className={`prj-tab ${activeTab === 'milestones' ? 'prj-tab--active' : ''}`}
            onClick={() => setActiveTab('milestones')}
          >
            <Flag size={15} /> Milestones <span className="prj-tab-count">{allMilestones.length}</span>
          </button>
        </div>

        <div className="prj-toolbar-right">
          <div className="prj-search-wrap">
            <Search size={14} className="prj-search-icon" />
            <input
              type="text"
              className="prj-search-input"
              placeholder={activeTab === 'milestones' ? 'Search milestones, project, owner...' : 'Search projects, code, owner...'}
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          TAB 1: PROJECTS PORTFOLIO (TABLE / CARD VIEW)
         ════════════════════════════════════════════════════════ */}
      {activeTab === 'projects' && (
        <>
          <div className="prj-subtoolbar">
            <div className="prj-filter-group">
              <select className="prj-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select className="prj-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="On Track">On Track</option>
                <option value="At Risk">At Risk</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="kb-toggle">
                <button
                  type="button"
                  className={`kb-toggle-btn ${viewMode === 'kanban' ? 'kb-toggle-btn--active' : ''}`}
                  onClick={() => setViewMode('kanban')}
                  title="Kanban view"
                >
                  Kanban
                </button>
                <button
                  type="button"
                  className={`kb-toggle-btn ${viewMode === 'table' ? 'kb-toggle-btn--active' : ''}`}
                  onClick={() => setViewMode('table')}
                  title="List view"
                >
                  List
                </button>
              </div>
              {canManage && (
                <button type="button" className="prj-btn prj-btn--primary" onClick={openNewProject}>
                  <Plus size={15} /> New Project
                </button>
              )}
            </div>
          </div>

          {viewMode === 'table' ? (
            <div className="prj-table-card">
              <div className="prj-table-responsive">
                <table className="prj-table">
                  <thead>
                    <tr>
                      <th>Project code</th>
                      <th>Project name</th>
                      <th>Client / dept</th>
                      <th>Project lead</th>
                      <th>Start date</th>
                      <th>End date</th>
                      <th>Milestones</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                          No projects found matching your filter criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredProjects.map(p => {
                        const msTotal = (p.milestones || []).length;
                        const msDone = (p.milestones || []).filter(m => m.status === 'Completed').length;
                        const st = statusBadgeStyle(p.status);
                        const overdue = getOverdueDays(p.dueDate, p.status);
                        return (
                          <tr key={p.id}>
                            <td><span className="prj-code-badge">{p.code || p.id}</span></td>
                            <td>
                              <div className="prj-name-cell">{p.name}</div>
                              {p.priority && <span className={`prj-prio-tag prj-prio--${p.priority.toLowerCase()}`}>{p.priority}</span>}
                            </td>
                            <td>
                              <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 12.5 }}>{p.client || 'Internal Enterprise'}</div>
                              <div style={{ fontSize: 11.5, color: '#64748b' }}>{p.dept}</div>
                            </td>
                            <td>
                              <div className="prj-owner-cell">
                                <span className="prj-avatar">{p.leadAvatar || getInitials(p.lead)}</span>
                                <span>{p.lead}</span>
                              </div>
                            </td>
                            <td>{formatDateDDMMYY(p.startDate)}</td>
                            <td>
                              <span style={{ color: overdue > 0 ? '#dc2626' : '#334155', fontWeight: overdue > 0 ? 600 : 400 }}>
                                {formatDateDDMMYY(p.dueDate)}
                              </span>
                            </td>
                            <td>
                              <span className="prj-ms-pill">{msDone}/{msTotal}</span>
                            </td>
                            <td>
                              <div className="prj-prog-cell">
                                <div className="prj-prog-bar"><div className="prj-prog-fill" style={{ width: `${p.progress || 0}%` }} /></div>
                                <span className="prj-prog-txt">{p.progress || 0}%</span>
                              </div>
                            </td>
                            <td>
                              <span className="prj-status-pill" style={{ background: st.bg, color: st.color, borderColor: st.border }}>
                                {p.status}
                              </span>
                            </td>
                            <td>
                              <div className="prj-actions">
                                <button type="button" className="prj-icon-btn" title="View Project Details" onClick={() => setSelectedProject(p)}>
                                  <Eye size={14} />
                                </button>
                                {canManage && (
                                  <>
                                    <button type="button" className="prj-icon-btn" title="Edit Project" onClick={() => openEditProject(p)}>
                                      <Edit2 size={14} />
                                    </button>
                                    <button type="button" className="prj-icon-btn prj-icon-btn--danger" title="Delete Project" onClick={() => handleDeleteProject(p)}>
                                      <Trash2 size={14} />
                                    </button>
                                  </>
                                )}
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
              {(statusFilter === 'All'
                ? [
                    { key: 'Active', color: '#2563eb' },
                    { key: 'On Hold', color: '#f59e0b' },
                    { key: 'Completed', color: '#10b981' },
                  ]
                : [
                    {
                      key: statusFilter,
                      color:
                        statusFilter === 'Active' ? '#2563eb'
                        : statusFilter === 'On Track' || statusFilter === 'Completed' ? '#10b981'
                        : statusFilter === 'At Risk' || statusFilter === 'On Hold' ? '#f59e0b'
                        : '#64748b',
                    },
                  ]
              ).map(col => {
                const colProjects = filteredProjects.filter(
                  p => (p.status || 'Active') === col.key || p.health === col.key
                );
                const isSingleCol = statusFilter !== 'All';
                return (
                  <div key={col.key} className="kb-col">
                    <div className="kb-col-head">
                      <span className="kb-col-title">
                        <span className="kb-col-dot" style={{ background: col.color }} />
                        {col.key}
                      </span>
                      <span className="kb-col-count">{colProjects.length}</span>
                    </div>
                    <div className={isSingleCol ? 'kb-col-body kb-col-body--grid' : 'kb-col-body'}>
                      {colProjects.length === 0 ? (
                        <div className="kb-empty">No {col.key.toLowerCase()} projects</div>
                      ) : (
                        colProjects.map(p => {
                          const msTotal = (p.milestones || []).length;
                          const msDone = (p.milestones || []).filter(m => m.status === 'Completed').length;
                          return (
                            <div key={p.id} className="kb-card">
                              <div className="kb-card-top">
                                <span className="prj-code-badge">{p.code || p.id}</span>
                                {p.priority && <span className={`prj-prio-tag prj-prio--${p.priority.toLowerCase()}`}>{p.priority}</span>}
                              </div>
                              <div className="kb-card-title">{p.name}</div>
                              <div className="kb-card-sub">{p.client || 'Internal Enterprise'} · {p.dept}</div>
                              <div className="kb-card-meta">
                                <span>{formatDateDDMMYY(p.startDate)} – {formatDateDDMMYY(p.dueDate)}</span>
                                <span>· {msDone}/{msTotal} MS</span>
                              </div>
                              <div className="prj-prog-cell">
                                <div className="prj-prog-bar" style={{ flex: 1 }}><div className="prj-prog-fill" style={{ width: `${p.progress || 0}%` }} /></div>
                                <span className="prj-prog-txt">{p.progress || 0}%</span>
                              </div>
                              <div className="kb-card-foot">
                                <div className="prj-owner-cell">
                                  <span className="prj-avatar prj-avatar--xs">{p.leadAvatar || getInitials(p.lead)}</span>
                                  <span style={{ fontSize: 12 }}>{p.lead}</span>
                                </div>
                                <div className="prj-actions">
                                  <button type="button" className="prj-icon-btn" title="View Project" onClick={() => setSelectedProject(p)}>
                                    <Eye size={13} />
                                  </button>
                                  {canManage && (
                                    <>
                                      <button type="button" className="prj-icon-btn" title="Edit Project" onClick={() => openEditProject(p)}>
                                        <Edit2 size={13} />
                                      </button>
                                      <button type="button" className="prj-icon-btn prj-icon-btn--danger" title="Delete Project" onClick={() => handleDeleteProject(p)}>
                                        <Trash2 size={13} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 2: MILESTONES (ZOHO-INSPIRED VIEWS, GROUP BY, OVERDUE)
         ════════════════════════════════════════════════════════ */}
      {activeTab === 'milestones' && (
        <>
          <div className="prj-subtoolbar">
            <div className="prj-filter-group">
              {/* Project-wise Filter */}
              <div className="prj-inline-ctrl">
                <span className="prj-ctrl-label">Project:</span>
                <select
                  className="prj-select"
                  value={milestoneProjectFilter}
                  onChange={e => setMilestoneProjectFilter(e.target.value)}
                >
                  <option value="All">All Projects</option>
                  {visibleProjects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* Group By */}
              <div className="prj-inline-ctrl">
                <span className="prj-ctrl-label">Group By:</span>
                <select className="prj-select" value={milestoneGroupBy} onChange={e => setMilestoneGroupBy(e.target.value)}>
                  <option value="none">None</option>
                  <option value="project">Project</option>
                </select>
              </div>

              {/* Predefined Views Dropdown */}
              <div className="prj-dropdown-wrap">
                <button
                  type="button"
                  className="prj-select prj-view-dropdown-trigger"
                  onClick={() => setMilestoneViewOpen(v => !v)}
                >
                  <span>{activeMsViewLabel}</span>
                  <ChevronDown size={14} />
                </button>
                {milestoneViewOpen && (
                  <div className="prj-dropdown-menu">
                    <div className="prj-dropdown-head">Predefined Views</div>
                    {MILESTONE_VIEWS.map(v => (
                      <button
                        key={v.id}
                        type="button"
                        className={`prj-dropdown-item ${milestoneView === v.id ? 'prj-dropdown-item--active' : ''}`}
                        onClick={() => { setMilestoneView(v.id); setMilestoneViewOpen(false); }}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="kb-toggle">
                <button
                  type="button"
                  className={`kb-toggle-btn ${milestoneViewMode === 'kanban' ? 'kb-toggle-btn--active' : ''}`}
                  onClick={() => setMilestoneViewMode('kanban')}
                  title="Kanban view"
                >
                  Kanban
                </button>
                <button
                  type="button"
                  className={`kb-toggle-btn ${milestoneViewMode === 'table' ? 'kb-toggle-btn--active' : ''}`}
                  onClick={() => setMilestoneViewMode('table')}
                  title="List view"
                >
                  List
                </button>
              </div>
              {canManage && (
                <button
                  type="button"
                  className="prj-btn prj-btn--primary"
                  onClick={() => openNewMilestone(milestoneProjectFilter !== 'All' ? milestoneProjectFilter : '')}
                >
                  <Plus size={14} /> Add Milestone
                </button>
              )}
            </div>
          </div>

          {milestoneViewMode === 'kanban' ? (
            <div className="kb-board">
              {[
                { key: 'Active', match: s => s === 'Active' || s === 'Upcoming', color: '#2563eb' },
                { key: 'In Progress', match: s => s === 'In Progress', color: '#7c3aed' },
                { key: 'Completed', match: s => s === 'Completed', color: '#10b981' },
                { key: 'Delayed', match: s => s === 'Delayed', color: '#ef4444' },
              ].map(col => {
                const colMs = filteredMilestones.filter(m => col.match(m.status || 'Active'));
                return (
                  <div key={col.key} className="kb-col">
                    <div className="kb-col-head">
                      <span className="kb-col-title">
                        <span className="kb-col-dot" style={{ background: col.color }} />
                        {col.key}
                      </span>
                      <span className="kb-col-count">{colMs.length}</span>
                    </div>
                    <div className="kb-col-body">
                      {colMs.length === 0 ? (
                        <div className="kb-empty">No {col.key.toLowerCase()} milestones</div>
                      ) : (
                        colMs.map(ms => (
                          <div key={`${ms.projectId}-${ms.id}`} className="kb-card">
                            <div className="kb-card-top">
                              <span className="prj-code-badge">{ms.projectName}</span>
                              {ms.overdueDays > 0 && <span className="prj-overdue-txt">{ms.overdueDays}d overdue</span>}
                            </div>
                            <div className="kb-card-title">{ms.title}</div>
                            <div className="kb-card-meta">
                              <span>{formatDateDDMMYY(ms.startDate)} – {formatDateDDMMYY(ms.dueDate)}</span>
                            </div>
                            <div className="prj-prog-cell">
                              <div className="prj-prog-bar" style={{ flex: 1 }}>
                                <div className="prj-prog-fill" style={{ width: `${ms.progressPct}%`, background: ms.progressPct === 100 ? '#10b981' : '#2563eb' }} />
                              </div>
                              <span className="prj-prog-txt">{ms.progressPct}%</span>
                            </div>
                            <div className="kb-card-foot">
                              <div className="prj-owner-cell">
                                <span className="prj-avatar prj-avatar--xs">{ms.ownerAvatar}</span>
                                <span style={{ fontSize: 12 }}>{ms.owner}</span>
                              </div>
                              <div className="prj-actions">
                                <button type="button" className="prj-icon-btn" title="Add Micro-Task to Milestone" onClick={() => openNewTask(ms.projectId, ms.id)}>
                                  <Plus size={13} />
                                </button>
                                {canManage && (
                                  <>
                                    <button type="button" className="prj-icon-btn" title="Edit Milestone" onClick={() => openEditMilestone(ms)}>
                                      <Edit2 size={13} />
                                    </button>
                                    <button type="button" className="prj-icon-btn prj-icon-btn--danger" title="Delete Milestone" onClick={() => handleDeleteMilestone(ms)}>
                                      <Trash2 size={13} />
                                    </button>
                                  </>
                                )}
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
          ) : (
          <div className="prj-table-card">
            <div className="prj-table-responsive">
              <table className="prj-table">
                <thead>
                  <tr>
                    <th>Milestone name</th>
                    <th>Project</th>
                    <th>Owner</th>
                    <th>Start date</th>
                    <th>End date</th>
                    <th>Tasks</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMilestones.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                        No milestones found for "{activeMsViewLabel}".
                      </td>
                    </tr>
                  ) : (
                    groupedMilestones.map((group, gIdx) => (
                      <Fragment key={group.groupName || `ungrouped-${gIdx}`}>
                        {group.groupName && (
                          <tr key={`grp-${group.groupName}`} className="prj-group-row">
                            <td colSpan={8}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#162b57' }}>
                                <FolderKanban size={14} /> {group.groupName} ({group.items.length})
                              </div>
                            </td>
                          </tr>
                        )}
                        {group.items.map(ms => {
                          const st = statusBadgeStyle(ms.overdueDays > 0 && ms.status !== 'Completed' ? 'Delayed' : ms.status);
                          return (
                            <tr key={`${ms.projectId}-${ms.id}`}>
                              <td>
                                <div className="prj-name-cell">{ms.title}</div>
                                {ms.deliverable && (
                                  <div style={{ fontSize: 11.5, color: '#64748b', maxWidth: 320, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {ms.deliverable}
                                  </div>
                                )}
                              </td>
                              <td><span className="prj-code-badge">{ms.projectName}</span></td>
                              <td>
                                <div className="prj-owner-cell">
                                  <span className="prj-avatar">{ms.ownerAvatar}</span>
                                  <span>{ms.owner}</span>
                                </div>
                              </td>
                              <td>{formatDateDDMMYY(ms.startDate)}</td>
                              <td>
                                <div style={{ color: ms.overdueDays > 0 ? '#dc2626' : '#334155', fontWeight: ms.overdueDays > 0 ? 600 : 400 }}>
                                  {formatDateDDMMYY(ms.dueDate)}
                                  {ms.overdueDays > 0 && (
                                    <span className="prj-overdue-txt"> ({ms.overdueDays}d overdue)</span>
                                  )}
                                </div>
                              </td>
                              <td>
                                {ms.taskCount === 0 ? (
                                  <span className="prj-no-tasks-pill">No tasks</span>
                                ) : (
                                  <div className="prj-prog-cell">
                                    <span style={{ fontSize: 11.5, fontWeight: 600, color: '#334155' }}>{ms.doneTaskCount}</span>
                                    <div className="prj-prog-bar" style={{ width: 64 }}>
                                      <div className="prj-prog-fill" style={{ width: `${ms.progressPct}%`, background: ms.progressPct === 100 ? '#10b981' : '#2563eb' }} />
                                    </div>
                                    <span className="prj-prog-txt">{ms.progressPct}%</span>
                                  </div>
                                )}
                              </td>
                              <td>
                                <span className="prj-status-pill" style={{ background: st.bg, color: st.color, borderColor: st.border }}>
                                  {ms.status}
                                </span>
                              </td>
                              <td>
                                <div className="prj-actions">
                                  <button type="button" className="prj-icon-btn" title="Add Micro-Task to Milestone" onClick={() => openNewTask(ms.projectId, ms.id)}>
                                    <Plus size={14} />
                                  </button>
                                  {canManage && (
                                    <>
                                      <button type="button" className="prj-icon-btn" title="Edit Milestone" onClick={() => openEditMilestone(ms)}>
                                        <Edit2 size={14} />
                                      </button>
                                      <button type="button" className="prj-icon-btn prj-icon-btn--danger" title="Delete Milestone" onClick={() => handleDeleteMilestone(ms)}>
                                        <Trash2 size={14} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 3: PROJECT BREAKDOWN TREE (PROJECT → MILESTONE → TASKS)
         ════════════════════════════════════════════════════════ */}
      {activeTab === 'breakdown' && (
        <div className="prj-table-card">
          <div className="prj-breakdown-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Layers size={15} color="#2563eb" />
                <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 13.5 }}>Project Breakdown</span>
              </div>
              <select
                className="prj-select"
                value={milestoneProjectFilter}
                onChange={e => setMilestoneProjectFilter(e.target.value)}
              >
                <option value="All">All Projects</option>
                {visibleProjects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="prj-btn prj-btn--primary"
              onClick={() => openNewTask(milestoneProjectFilter !== 'All' ? milestoneProjectFilter : '')}
            >
              <Plus size={14} /> Add Micro-Task
            </button>
          </div>
          <div className="prj-table-responsive">
            <table className="prj-table">
              <thead>
                <tr>
                  <th>Task / item</th>
                  <th>Project</th>
                  <th>Associated milestone</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Priority / tags</th>
                  <th>Due date</th>
                </tr>
              </thead>
              <tbody>
                {visibleProjects
                  .filter(p => milestoneProjectFilter === 'All' || p.id === milestoneProjectFilter)
                  .map(p => {
                  const pOpen = expandedProjects[p.id];
                  const pTasks = tasks.filter(t => t.projectId === p.id);
                  const stP = statusBadgeStyle(p.status);
                  return (
                    <Fragment key={`tree-p-wrap-${p.id}`}>
                      {/* Project Level Row */}
                      <tr key={`tree-p-${p.id}`} className="prj-tree-proj-row">
                        <td>
                          <button
                            type="button"
                            className="prj-tree-toggle"
                            onClick={() => setExpandedProjects(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                          >
                            {pOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                            <FolderKanban size={15} color="#162b57" />
                            <span style={{ fontWeight: 700, color: '#0f172a' }}>{p.name}</span>
                            <span className="prj-code-badge" style={{ marginLeft: 4 }}>{p.code || p.id}</span>
                          </button>
                        </td>
                        <td>{p.dept}</td>
                        <td>{(p.milestones || []).length} milestones</td>
                        <td>
                          <div className="prj-owner-cell">
                            <span className="prj-avatar">{p.leadAvatar || getInitials(p.lead)}</span>
                            <span>{p.lead}</span>
                          </div>
                        </td>
                        <td>
                          <span className="prj-status-pill" style={{ background: stP.bg, color: stP.color, borderColor: stP.border }}>
                            {p.status}
                          </span>
                        </td>
                        <td>{p.progress || 0}% complete</td>
                        <td>{formatDateDDMMYY(p.dueDate)}</td>
                      </tr>

                      {/* Milestones under Project */}
                      {pOpen && (p.milestones || []).map(ms => {
                        const mOpen = expandedMilestones[ms.id];
                        const mTasks = pTasks.filter(t => t.milestoneId === ms.id);
                        const stM = statusBadgeStyle(ms.status);
                        return (
                          <Fragment key={`tree-m-wrap-${ms.id}`}>
                            <tr key={`tree-m-${ms.id}`} className="prj-tree-ms-row">
                              <td style={{ paddingLeft: 32 }}>
                                <button
                                  type="button"
                                  className="prj-tree-toggle"
                                  onClick={() => setExpandedMilestones(prev => ({ ...prev, [ms.id]: !prev[ms.id] }))}
                                >
                                  {mOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                  <Flag size={13} color="#2563eb" />
                                  <span style={{ fontWeight: 600, color: '#1e293b' }}>{ms.title}</span>
                                  <span style={{ fontSize: 11, color: '#64748b' }}>({mTasks.length})</span>
                                </button>
                              </td>
                              <td>{p.name}</td>
                              <td>{ms.code}</td>
                              <td>
                                <div className="prj-owner-cell">
                                  <span className="prj-avatar">{ms.ownerAvatar || p.leadAvatar || getInitials(ms.owner || p.lead)}</span>
                                  <span>{ms.owner || p.lead}</span>
                                </div>
                              </td>
                              <td>
                                <span className="prj-status-pill" style={{ background: stM.bg, color: stM.color, borderColor: stM.border }}>
                                  {ms.status}
                                </span>
                              </td>
                              <td>—</td>
                              <td>{formatDateDDMMYY(ms.dueDate)}</td>
                            </tr>

                            {/* Tasks under Milestone */}
                            {mOpen && mTasks.map(t => {
                              const stT = statusBadgeStyle(t.status);
                              const canToggle = canManage || t.assigneeEmpId === currentUser?.empId;
                              return (
                                <tr key={`tree-t-${t.id}`} className="prj-tree-task-row">
                                  <td style={{ paddingLeft: 60 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                      <CheckSquare size={13} color={t.status === 'Completed' ? '#10b981' : '#94a3b8'} />
                                      <span className="prj-task-id">{t.id}</span>
                                      <span style={{ color: '#334155', fontWeight: 500 }}>{t.title}</span>
                                    </div>
                                  </td>
                                  <td>{p.name}</td>
                                  <td style={{ fontSize: 12, color: '#64748b' }}>{ms.title}</td>
                                  <td>
                                    <div className="prj-owner-cell">
                                      <span className="prj-avatar">{t.assigneeAvatar || getInitials(t.assignee)}</span>
                                      <span>{t.assignee}</span>
                                    </div>
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      className="prj-status-pill"
                                      style={{ background: stT.bg, color: stT.color, borderColor: stT.border, cursor: canToggle ? 'pointer' : 'default' }}
                                      onClick={() => canToggle && handleCycleTaskStatus(t)}
                                      title={canToggle ? 'Click to cycle task status' : t.status}
                                    >
                                      {t.status}
                                    </button>
                                  </td>
                                  <td>
                                    <span className={`prj-prio-tag prj-prio--${(t.priority || 'medium').toLowerCase()}`}>{t.priority || 'Medium'}</span>
                                    {t.tags && <span className="prj-tag-chip"><Tag size={10} /> {t.tags}</span>}
                                  </td>
                                  <td>{formatDateDDMMYY(t.due)}</td>
                                </tr>
                              );
                            })}

                            {/* Inline quick actions under Milestone */}
                            {mOpen && (
                              <tr key={`tree-add-${ms.id}`} className="prj-tree-inline-row">
                                <td colSpan={7} style={{ paddingLeft: 60 }}>
                                  <button type="button" className="prj-inline-link" onClick={() => openNewTask(p.id, ms.id)}>
                                    + Add Micro-Task
                                  </button>
                                  {canManage && (
                                    <>
                                      <span style={{ color: '#cbd5e1', margin: '0 8px' }}>|</span>
                                      <button type="button" className="prj-inline-link" onClick={() => openNewMilestone(p.id)}>
                                        + Add Milestone
                                      </button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          DRAWER 1: NEW / EDIT PROJECT
         ════════════════════════════════════════════════════════ */}
      {projectDrawerOpen && (
        <div className="prj-drawer-overlay" onClick={() => setProjectDrawerOpen(false)}>
          <div className="prj-drawer" onClick={e => e.stopPropagation()}>
            <div className="prj-drawer-header">
              <div>
                <h3>{editingProject ? `Edit Project (${editingProject.id})` : 'New Project'}</h3>
                <p>Define project scope, ownership, timeline, and team members</p>
              </div>
              <button type="button" className="prj-drawer-close" onClick={() => setProjectDrawerOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveProject} className="prj-drawer-body">
              <div className="prj-form-grid-2">
                <div className="prj-field">
                  <label>Project Code <span className="req">*</span></label>
                  <input type="text" className="prj-input" value={projForm.code} disabled readOnly />
                </div>
                <div className="prj-field">
                  <label>Project Name <span className="req">*</span></label>
                  <input
                    type="text"
                    className={`prj-input ${projErrors.name ? 'prj-input--err' : ''}`}
                    value={projForm.name}
                    onChange={e => setProjForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Customer Portal Revamp"
                  />
                  {projErrors.name && <span className="prj-err">{projErrors.name}</span>}
                </div>
                <div className="prj-field">
                  <label>Client / Account</label>
                  <select className="prj-input" value={projForm.client} onChange={e => setProjForm(p => ({ ...p, client: e.target.value }))}>
                    {CLIENTS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="prj-field">
                  <label>Department <span className="req">*</span></label>
                  <select className="prj-input" value={projForm.dept} onChange={e => setProjForm(p => ({ ...p, dept: e.target.value }))}>
                    {DEPARTMENTS.filter(d => d !== 'All Departments').map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="prj-field">
                  <label>Project Owner / Lead <span className="req">*</span></label>
                  <select className="prj-input" value={projForm.leadEmpId} onChange={e => setProjForm(p => ({ ...p, leadEmpId: e.target.value }))}>
                    {staffOptions.map(s => <option key={s.empId} value={s.empId}>{s.name}</option>)}
                  </select>
                </div>
                <div className="prj-field">
                  <label>Planned / Budgeted Hours</label>
                  <input
                    type="number"
                    min="0"
                    className="prj-input"
                    value={projForm.budgetHours}
                    onChange={e => setProjForm(p => ({ ...p, budgetHours: e.target.value }))}
                  />
                </div>
                <div className="prj-field">
                  <label>Start Date <span className="req">*</span></label>
                  <input
                    type="date"
                    className={`prj-input ${projErrors.startDate ? 'prj-input--err' : ''}`}
                    value={projForm.startDate}
                    onChange={e => setProjForm(p => ({ ...p, startDate: e.target.value }))}
                  />
                  {projErrors.startDate && <span className="prj-err">{projErrors.startDate}</span>}
                </div>
                <div className="prj-field">
                  <label>End Date <span className="req">*</span></label>
                  <input
                    type="date"
                    className={`prj-input ${projErrors.dueDate ? 'prj-input--err' : ''}`}
                    value={projForm.dueDate}
                    onChange={e => setProjForm(p => ({ ...p, dueDate: e.target.value }))}
                  />
                  {projErrors.dueDate && <span className="prj-err">{projErrors.dueDate}</span>}
                </div>
                <div className="prj-field">
                  <label>Status <span className="req">*</span></label>
                  <select className="prj-input" value={projForm.status} onChange={e => setProjForm(p => ({ ...p, status: e.target.value }))}>
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="prj-field">
                  <label>Priority <span className="req">*</span></label>
                  <select className="prj-input" value={projForm.priority} onChange={e => setProjForm(p => ({ ...p, priority: e.target.value }))}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="prj-field" style={{ marginTop: 14 }}>
                <label>Team Members</label>
                <select
                  className="prj-input"
                  value=""
                  onChange={e => {
                    const id = e.target.value;
                    if (id && !projForm.teamEmpIds.includes(id)) {
                      toggleTeamMember(id);
                    }
                  }}
                >
                  <option value="">Select team member to add...</option>
                  {staffOptions
                    .filter(s => !projForm.teamEmpIds.includes(s.empId) && projForm.leadEmpId !== s.empId)
                    .map(s => (
                      <option key={s.empId} value={s.empId}>
                        {s.name} — {s.dept}
                      </option>
                    ))}
                </select>
                <div className="prj-team-picker" style={{ marginTop: 8 }}>
                  {Array.from(new Set([projForm.leadEmpId, ...projForm.teamEmpIds]))
                    .map(id => staffOptions.find(s => s.empId === id))
                    .filter(Boolean)
                    .map(s => (
                      <span key={s.empId} className="prj-team-chip prj-team-chip--active">
                        <span className="prj-avatar prj-avatar--xs">{s.avatar}</span>
                        <span>{s.name}{s.empId === projForm.leadEmpId ? ' (Lead)' : ''}</span>
                        {s.empId !== projForm.leadEmpId && (
                          <button
                            type="button"
                            onClick={() => toggleTeamMember(s.empId)}
                            style={{ border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', display: 'inline-flex', padding: 0, marginLeft: 2 }}
                            title={`Remove ${s.name}`}
                          >
                            <X size={12} />
                          </button>
                        )}
                      </span>
                    ))}
                </div>
              </div>

              <div className="prj-field" style={{ marginTop: 14 }}>
                <label>Project Description / Scope <span className="req">*</span></label>
                <textarea
                  rows={3}
                  className={`prj-input ${projErrors.description ? 'prj-input--err' : ''}`}
                  value={projForm.description}
                  onChange={e => setProjForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Describe project objectives, deliverables, and success criteria..."
                />
                {projErrors.description && <span className="prj-err">{projErrors.description}</span>}
              </div>

              <div className="prj-drawer-footer">
                <button type="button" className="prj-btn prj-btn--ghost" onClick={() => setProjectDrawerOpen(false)}>Cancel</button>
                <button type="submit" className="prj-btn prj-btn--primary">{editingProject ? 'Save Changes' : 'Create Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          DRAWER 2: NEW / EDIT MILESTONE (WITH ADD & ADD MORE)
         ════════════════════════════════════════════════════════ */}
      {milestoneDrawerOpen && (
        <div className="prj-drawer-overlay" onClick={() => setMilestoneDrawerOpen(false)}>
          <div className="prj-drawer prj-drawer--sm" onClick={e => e.stopPropagation()}>
            <div className="prj-drawer-header">
              <div>
                <h3>{editingMilestone ? 'Edit Milestone' : 'New Milestone'}</h3>
                <p>Link a milestone target with start/end dates to a project</p>
              </div>
              <button type="button" className="prj-drawer-close" onClick={() => setMilestoneDrawerOpen(false)}><X size={18} /></button>
            </div>
            <div className="prj-drawer-body">
              <div className="prj-field">
                <label>Project <span className="req">*</span></label>
                <select
                  className={`prj-input ${msErrors.projectId ? 'prj-input--err' : ''}`}
                  value={msForm.projectId}
                  onChange={e => setMsForm(m => ({ ...m, projectId: e.target.value }))}
                  disabled={Boolean(editingMilestone)}
                >
                  <option value="">Select Project</option>
                  {visibleProjects.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code || p.id})</option>)}
                </select>
                {msErrors.projectId && <span className="prj-err">{msErrors.projectId}</span>}
              </div>

              <div className="prj-field" style={{ marginTop: 14 }}>
                <label>Common Milestone <span className="req">*</span></label>
                <select
                  className={`prj-input ${msErrors.title ? 'prj-input--err' : ''}`}
                  value={COMMON_MILESTONES.includes(msForm.title) ? msForm.title : (msForm.title ? '__custom__' : '')}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '__custom__') {
                      setMsForm(m => ({ ...m, title: '' }));
                    } else {
                      setMsForm(m => ({ ...m, title: val }));
                    }
                  }}
                >
                  <option value="">Select Common Milestone</option>
                  {COMMON_MILESTONES.map(cm => (
                    <option key={cm} value={cm}>{cm}</option>
                  ))}
                  <option value="__custom__">+ Custom Milestone Name...</option>
                </select>
                {!COMMON_MILESTONES.includes(msForm.title) && (
                  <input
                    type="text"
                    className={`prj-input ${msErrors.title ? 'prj-input--err' : ''}`}
                    style={{ marginTop: 8 }}
                    value={msForm.title}
                    onChange={e => setMsForm(m => ({ ...m, title: e.target.value }))}
                    placeholder="Or enter custom milestone name..."
                  />
                )}
                {msErrors.title && <span className="prj-err">{msErrors.title}</span>}
              </div>

              <div className="prj-form-grid-2" style={{ marginTop: 14 }}>
                <div className="prj-field">
                  <label>Owner <span className="req">*</span></label>
                  <select className="prj-input" value={msForm.ownerEmpId} onChange={e => setMsForm(m => ({ ...m, ownerEmpId: e.target.value }))}>
                    {staffOptions.map(s => <option key={s.empId} value={s.empId}>{s.name}</option>)}
                  </select>
                </div>
                <div className="prj-field">
                  <label>Status <span className="req">*</span></label>
                  <select className="prj-input" value={msForm.status} onChange={e => setMsForm(m => ({ ...m, status: e.target.value }))}>
                    <option value="Active">Active</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Delayed">Delayed</option>
                  </select>
                </div>
                <div className="prj-field">
                  <label>Start Date <span className="req">*</span></label>
                  <input
                    type="date"
                    className={`prj-input ${msErrors.startDate ? 'prj-input--err' : ''}`}
                    value={msForm.startDate}
                    onChange={e => setMsForm(m => ({ ...m, startDate: e.target.value }))}
                  />
                  {msErrors.startDate && <span className="prj-err">{msErrors.startDate}</span>}
                </div>
                <div className="prj-field">
                  <label>End Date <span className="req">*</span></label>
                  <input
                    type="date"
                    className={`prj-input ${msErrors.dueDate ? 'prj-input--err' : ''}`}
                    value={msForm.dueDate}
                    onChange={e => setMsForm(m => ({ ...m, dueDate: e.target.value }))}
                  />
                  {msErrors.dueDate && <span className="prj-err">{msErrors.dueDate}</span>}
                </div>
              </div>

              <div className="prj-field" style={{ marginTop: 14 }}>
                <label>Deliverable / Notes</label>
                <textarea
                  rows={2}
                  className="prj-input"
                  value={msForm.deliverable}
                  onChange={e => setMsForm(m => ({ ...m, deliverable: e.target.value }))}
                  placeholder="Key deliverable or sign-off criteria..."
                />
              </div>

              <div className="prj-drawer-footer">
                <button type="button" className="prj-btn prj-btn--primary" onClick={() => saveMilestone(false)}>
                  {editingMilestone ? 'Save Changes' : 'Add'}
                </button>
                <button type="button" className="prj-btn prj-btn--ghost" onClick={() => setMilestoneDrawerOpen(false)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          DRAWER 3: QUICK ADD TASK
         ════════════════════════════════════════════════════════ */}
      {taskDrawerOpen && (
        <div className="prj-drawer-overlay" onClick={() => setTaskDrawerOpen(false)}>
          <div className="prj-drawer prj-drawer--sm" onClick={e => e.stopPropagation()}>
            <div className="prj-drawer-header">
              <div>
                <h3>New Micro-Activity Task</h3>
                <p>Add an actionable micro-activity under a project milestone</p>
              </div>
              <button type="button" className="prj-drawer-close" onClick={() => setTaskDrawerOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveTask} className="prj-drawer-body">
              <div className="prj-form-grid-2">
                <div className="prj-field">
                  <label>Task Code</label>
                  <input type="text" className="prj-input" value={taskForm.id} disabled readOnly />
                </div>
                <div className="prj-field">
                  <label>Project <span className="req">*</span></label>
                  <select
                    className="prj-input"
                    value={taskForm.projectId}
                    onChange={e => {
                      const pId = e.target.value;
                      const prj = projects.find(p => p.id === pId);
                      setTaskForm(t => ({ ...t, projectId: pId, milestoneId: prj?.milestones?.[0]?.id || '', id: generateNextTaskId(pId) }));
                    }}
                  >
                    {visibleProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="prj-field" style={{ marginTop: 14 }}>
                <label>Associated Milestone</label>
                <select className="prj-input" value={taskForm.milestoneId} onChange={e => setTaskForm(t => ({ ...t, milestoneId: e.target.value }))}>
                  <option value="">Not Associated</option>
                  {(projects.find(p => p.id === taskForm.projectId)?.milestones || []).map(m => (
                    <option key={m.id} value={m.id}>{m.code}: {m.title}</option>
                  ))}
                </select>
              </div>

              <div className="prj-field" style={{ marginTop: 14 }}>
                <label>Task Name <span className="req">*</span></label>
                <input
                  type="text"
                  className={`prj-input ${taskErrors.title ? 'prj-input--err' : ''}`}
                  value={taskForm.title}
                  onChange={e => setTaskForm(t => ({ ...t, title: e.target.value }))}
                  placeholder="e.g. Vendor evaluation (existing / new)"
                />
                {taskErrors.title && <span className="prj-err">{taskErrors.title}</span>}
              </div>

              <div className="prj-form-grid-2" style={{ marginTop: 14 }}>
                <div className="prj-field">
                  <label>Owner / Assignee <span className="req">*</span></label>
                  <select
                    className="prj-input"
                    value={taskForm.assigneeEmpId}
                    onChange={e => setTaskForm(t => ({ ...t, assigneeEmpId: e.target.value }))}
                    disabled={isEmployee}
                  >
                    {staffOptions.map(s => <option key={s.empId} value={s.empId}>{s.name}</option>)}
                  </select>
                </div>
                <div className="prj-field">
                  <label>Due Date <span className="req">*</span></label>
                  <input
                    type="date"
                    className={`prj-input ${taskErrors.due ? 'prj-input--err' : ''}`}
                    value={taskForm.due}
                    onChange={e => setTaskForm(t => ({ ...t, due: e.target.value }))}
                  />
                  {taskErrors.due && <span className="prj-err">{taskErrors.due}</span>}
                </div>
                <div className="prj-field">
                  <label>Priority</label>
                  <select className="prj-input" value={taskForm.priority} onChange={e => setTaskForm(t => ({ ...t, priority: e.target.value }))}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div className="prj-field">
                  <label>Status</label>
                  <select className="prj-input" value={taskForm.status} onChange={e => setTaskForm(t => ({ ...t, status: e.target.value }))}>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="In Review">In Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="prj-field" style={{ marginTop: 14 }}>
                <label>Tags</label>
                <input
                  type="text"
                  className="prj-input"
                  value={taskForm.tags}
                  onChange={e => setTaskForm(t => ({ ...t, tags: e.target.value }))}
                  placeholder="e.g. Frontend, QA, Approval"
                />
              </div>

              <div className="prj-drawer-footer">
                <button type="button" className="prj-btn prj-btn--ghost" onClick={() => setTaskDrawerOpen(false)}>Cancel</button>
                <button type="submit" className="prj-btn prj-btn--primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          MODAL: PROJECT DETAIL VIEW
         ════════════════════════════════════════════════════════ */}
      {selectedProject && (
        <div className="prj-drawer-overlay" onClick={() => setSelectedProject(null)}>
          <div className="prj-drawer" onClick={e => e.stopPropagation()}>
            <div className="prj-drawer-header">
              <div>
                <span className="prj-code-badge">{selectedProject.code || selectedProject.id}</span>
                <h3 style={{ marginTop: 6 }}>{selectedProject.name}</h3>
                <p>{selectedProject.client || 'Internal Enterprise'} · {selectedProject.dept}</p>
              </div>
              <button type="button" className="prj-drawer-close" onClick={() => setSelectedProject(null)}><X size={18} /></button>
            </div>
            <div className="prj-drawer-body">
              <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.6, marginBottom: 18 }}>
                {selectedProject.description}
              </p>
              <div className="prj-detail-grid">
                <div><span className="prj-detail-lbl">Owner / Lead</span><strong>{selectedProject.lead}</strong></div>
                <div><span className="prj-detail-lbl">Timeline</span><strong>{formatDateDDMMYY(selectedProject.startDate)} – {formatDateDDMMYY(selectedProject.dueDate)}</strong></div>
                <div><span className="prj-detail-lbl">Status</span><strong>{selectedProject.status}</strong></div>
                <div><span className="prj-detail-lbl">Completion</span><strong>{selectedProject.progress || 0}%</strong></div>
              </div>

              <h4 className="prj-section-h4"><Users size={14} /> Team ({(selectedProject.team || []).length})</h4>
              <div className="prj-team-picker" style={{ marginBottom: 18 }}>
                {(selectedProject.team || []).map(m => (
                  <span key={m.empId} className="prj-team-chip prj-team-chip--active">
                    <span className="prj-avatar prj-avatar--xs">{m.avatar || getInitials(m.name)}</span>
                    <span>{m.name}</span>
                  </span>
                ))}
              </div>

              <h4 className="prj-section-h4"><Flag size={14} /> Milestones ({(selectedProject.milestones || []).length})</h4>
              {(selectedProject.milestones || []).length === 0 ? (
                <p style={{ fontSize: 13, color: '#94a3b8' }}>No milestones added yet.</p>
              ) : (
                <div className="prj-ms-list">
                  {(selectedProject.milestones || []).map(m => (
                    <div key={m.id} className="prj-ms-item">
                      <div>
                        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 13 }}>{m.code}: {m.title}</div>
                        <div style={{ fontSize: 11.5, color: '#64748b' }}>Due: {formatDateDDMMYY(m.dueDate)}</div>
                      </div>
                      <span className="prj-status-pill" style={statusBadgeStyle(m.status)}>{m.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
