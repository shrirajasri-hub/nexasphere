import { useState, useEffect, useRef } from 'react';
import {
  Calendar, Plus, Filter, Download,
  FileText, Send, Users, Mic, MicOff,
  UploadCloud, Paperclip, Trash2, CheckCircle2,
  Clock, User, X, Volume2, Sparkles, Eye,
  PhoneCall, FileCheck2, AlertTriangle, Lock, ShieldAlert,
  ArrowLeft, Edit2, UserCheck
} from 'lucide-react';
import { getStoredEmployees } from '../utils/employeeStore';
import { triggerPlannedFeatureModal } from '../components/YetToBeDevelopedModal';
import './LeaveManagement.css';

const ALL_STAFF_MEMBERS = [
  { empId: 'EMP-2041', name: 'Priya Sundaram', dept: 'Design & UX', manager: 'Vikram Malhotra (VP Tech)' },
  { empId: 'EMP00101', name: 'Aarav Sharma', dept: 'Engineering', manager: 'Vikram Malhotra (VP Tech)' },
  { empId: 'EMP00102', name: 'Priya Patel', dept: 'HR', manager: 'Sarah Jenkins (Director HR)' },
  { empId: 'EMP-1082', name: 'Arun Kumar', dept: 'Production', manager: 'Karthik Raja (Plant Head)' },
  { empId: 'EMP-3012', name: 'Meena Ramesh', dept: 'Quality Assurance', manager: 'Senthil Nathan (QA Head)' },
  { empId: 'EMP-2098', name: 'Vignesh M.', dept: 'Maintenance', manager: 'Suresh Babu (Operations)' }
];

const getPrefilledEmployeeInfo = (user) => {
  const empId = user?.empId || 'EMP-2041';
  const matched = ALL_STAFF_MEMBERS.find(
    m => m.empId === empId || (user?.name && m.name.toLowerCase() === user.name.toLowerCase())
  );
  const isSup = user?.role === 'supervisor' || user?.role === 'manager';
  return {
    name: user?.name || matched?.name || 'Priya Sundaram',
    empId: user?.empId || matched?.empId || 'EMP-2041',
    dept: user?.dept || matched?.dept || 'Design & UX',
    manager: matched?.manager || (isSup ? 'Sarah Jenkins (Platform Super Admin)' : 'Vikram Malhotra (VP Tech)'),
  };
};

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

const formatLeaveRangeDDMMYY = (req) => {
  if (req?.fromDate && req?.toDate) {
    const f = formatDateDDMMYY(req.fromDate);
    const t = formatDateDDMMYY(req.toDate);
    return f === t ? f : `${f} - ${t}`;
  }
  if (req?.fromDate) return formatDateDDMMYY(req.fromDate);
  return req?.dates || '—';
};

// Helper to determine if a leave request belongs to an employee reporting to the given supervisor
const isReportingToSupervisor = (req, supervisorUser) => {
  if (!supervisorUser) return false;
  const supName = (supervisorUser.name || '').toLowerCase();
  const supFirst = supName.split(' ')[0]; // e.g. "vikram" or "sarah"
  const reqMgr = (req.manager || '').toLowerCase();

  // Match manager string
  if (supFirst && reqMgr && reqMgr.includes(supFirst)) return true;

  // Match staff registry
  const matchStaff = ALL_STAFF_MEMBERS.find(
    s => s.empId === req.empId || s.name.toLowerCase() === (req.employeeName || '').toLowerCase()
  );
  if (matchStaff && matchStaff.manager && supFirst && matchStaff.manager.toLowerCase().includes(supFirst)) {
    return true;
  }

  // Fallback for Vikram Malhotra (Engineering / Design supervisor)
  if (supFirst === 'vikram') {
    const teamIds = ['EMP-2041', 'EMP00101', 'EMP-1082', 'EMP-3012', 'EMP-2098'];
    const teamNames = ['priya sundaram', 'aarav sharma', 'arun kumar'];
    if (teamIds.includes(req.empId) || teamNames.includes((req.employeeName || '').toLowerCase())) {
      return true;
    }
  }
  return false;
};

const INITIAL_REQUESTS = [
  {
    id: 'LR-2026-104',
    employeeName: 'Priya Sundaram',
    empId: 'EMP-2041',
    department: 'Design & UX',
    leaveType: 'Sick Leave (SL)',
    duration: 'Full Day',
    dates: '14 Oct 2026 - 15 Oct 2026',
    fromDate: '2026-10-14',
    toDate: '2026-10-15',
    days: 2,
    reason: 'Severe viral throat infection and fever, doctor advised 2 days rest.',
    manager: 'Sarah Jenkins (Director of Eng)',
    handoverTo: 'Arun Kumar',
    emergencyPhone: '+91 98401 23456',
    attachmentName: 'Medical_Prescription.pdf',
    attachmentSize: '512 KB',
    status: 'Pending Approval',
    submittedOn: '07 Oct 2026',
    regularised: true
  },
  {
    id: 'LR-2026-092',
    employeeName: 'Priya Sundaram',
    empId: 'EMP-2041',
    department: 'Design & UX',
    leaveType: 'Casual Leave (CL)',
    duration: 'Full Day',
    dates: '26 Sep 2026 - 28 Sep 2026',
    fromDate: '2026-09-26',
    toDate: '2026-09-28',
    days: 3,
    reason: 'Attending family wedding reception in hometown.',
    manager: 'Sarah Jenkins (Director of Eng)',
    handoverTo: 'Arun Kumar',
    emergencyPhone: '+91 98401 23456',
    attachmentName: 'Wedding_Invite.pdf',
    attachmentSize: '310 KB',
    status: 'Approved',
    submittedOn: '20 Sep 2026',
    regularised: true
  },
  {
    id: 'LR-2026-089',
    employeeName: 'Elena Rostova',
    empId: 'EMP-4421',
    department: 'Product & Design',
    leaveType: 'Earned Leave (EL)',
    duration: 'Full Day',
    dates: '12 Oct 2026 - 15 Oct 2026',
    fromDate: '2026-10-12',
    toDate: '2026-10-15',
    days: 4,
    reason: 'Annual family vacation approved during sprint planning.',
    manager: 'Sarah Jenkins',
    handoverTo: 'Marcus Vance',
    emergencyPhone: '+1 (555) 382-9912',
    attachmentName: 'Travel_Itinerary.pdf',
    attachmentSize: '420 KB',
    status: 'Approved',
    submittedOn: '04 Oct 2026',
    regularised: true
  }
];

const INITIAL_BALANCES = [
  { id: 'cl', label: 'Casual Leave (CL)', allocated: 12, used: 4, color: '#2563eb' },
  { id: 'sl', label: 'Sick Leave (SL)', allocated: 10, used: 2, color: '#ef4444' },
  { id: 'el', label: 'Earned Leave (EL)', allocated: 18, used: 6, color: '#10b981' },
  { id: 'mat', label: 'Maternity/Paternity', allocated: 90, used: 0, color: '#8b5cf6' },
];

const PRESET_REASONS = [
  'Viral Fever & Doctor Advised Rest',
  'Family Urgent Commitment',
  'Annual Health Checkup',
  'Personal Work / Relocation',
  'Attending Wedding Ceremony',
  'Dental Procedure Recovery'
];

export default function LeaveManagement({ personalMode = false, onBehalfMode = false }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_auth');
      return saved ? JSON.parse(saved) : { role: 'employee', name: 'Priya Sundaram', empId: 'EMP-2041', dept: 'Design & UX' };
    } catch {
      return { role: 'employee', name: 'Priya Sundaram', empId: 'EMP-2041', dept: 'Design & UX' };
    }
  });

  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    const handleAuthChange = () => {
      try {
        const saved = localStorage.getItem('nexa_auth');
        if (saved) {
          const parsed = JSON.parse(saved);
          setCurrentUser(parsed);
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('nexa_role_change', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    return () => {
      window.removeEventListener('nexa_role_change', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  const [showApplyForm, setShowApplyForm] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('action') === 'apply';
    }
    return false;
  });

  const [balances, setBalances] = useState(INITIAL_BALANCES);

  // Load from persistent localStorage or seed
  const [submittedRequests, setSubmittedRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_leave_requests');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_REQUESTS;
  });

  const persistRequests = (next) => {
    setSubmittedRequests(next);
    try {
      localStorage.setItem('nexa_leave_requests', JSON.stringify(next));
      window.dispatchEvent(new Event('nexa_leave_updated'));
    } catch (e) {
      console.warn('Failed to persist leave requests', e);
    }
  };

  // Listen to cross-tab or cross-component leave updates
  useEffect(() => {
    const handleLeaveSync = () => {
      try {
        const saved = localStorage.getItem('nexa_leave_requests');
        if (saved) setSubmittedRequests(JSON.parse(saved));
      } catch {}
    };
    window.addEventListener('nexa_leave_updated', handleLeaveSync);
    return () => window.removeEventListener('nexa_leave_updated', handleLeaveSync);
  }, []);

  // Manager On-Behalf Emergency Block Modal State
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockEmpId, setBlockEmpId] = useState('EMP-2041');
  const [blockLeaveType, setBlockLeaveType] = useState('Sick Leave (SL)');
  const [blockDuration, setBlockDuration] = useState('Full Day');
  const [blockFromDate, setBlockFromDate] = useState('2026-10-16');
  const [blockToDate, setBlockToDate] = useState('2026-10-17');
  const [blockNote, setBlockNote] = useState('Employee called via phone citing emergency outside office premises. Dates reserved pending employee regularisation with medical proof upon return.');

  // Employee Regularisation Modal State
  const [regularisingRequest, setRegularisingRequest] = useState(null);
  const [regReason, setRegReason] = useState('');
  const [regHandover, setRegHandover] = useState('Arun Kumar');
  const [regEmergencyPhone, setRegEmergencyPhone] = useState('+91 98450 67890');
  const [regAttachment, setRegAttachment] = useState(null);

  // Edit Pending Leave Application State
  const [editingRequest, setEditingRequest] = useState(null);
  const [editLeaveType, setEditLeaveType] = useState('Sick Leave (SL)');
  const [editDuration, setEditDuration] = useState('Full Day');
  const [editFromDate, setEditFromDate] = useState('');
  const [editToDate, setEditToDate] = useState('');
  const [editReason, setEditReason] = useState('');
  const [editHandover, setEditHandover] = useState('');
  const [editEmergencyPhone, setEditEmergencyPhone] = useState('');
  const [editAttachment, setEditAttachment] = useState(null);
  const [editFormErrors, setEditFormErrors] = useState({});
  const editFileInputRef = useRef(null);

  // Supervisor Team View & Filter State
  const [supervisorFilter, setSupervisorFilter] = useState('All Submissions');
  const [leaveViewMode, setLeaveViewMode] = useState('kanban'); // 'kanban' | 'list'
  // Form State initialized with logged-in user details
  const prefilled = getPrefilledEmployeeInfo(currentUser);
  const [employeeName, setEmployeeName] = useState(prefilled.name);
  const [employeeId, setEmployeeId] = useState(prefilled.empId);
  const [department, setDepartment] = useState(prefilled.dept);
  const [reportingManager, setReportingManager] = useState(prefilled.manager);

  useEffect(() => {
    const info = getPrefilledEmployeeInfo(currentUser);
    setEmployeeName(info.name);
    setEmployeeId(info.empId);
    setDepartment(info.dept);
    setReportingManager(info.manager);
  }, [currentUser]);
  const [leaveType, setLeaveType] = useState('Sick Leave (SL)');
  const [durationMode, setDurationMode] = useState('Full Day');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [handoverTo, setHandoverTo] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Voice to Text State
  const [isListening, setIsListening] = useState(false);
  const [speechSupported] = useState(() => typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition));
  const [voiceNotice, setVoiceNotice] = useState('');
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  // Success Notification Toast
  const [toastMessage, setToastMessage] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceNotice('Listening... Speak your reason clearly into your microphone.');
      };

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          }
        }
        if (finalTranscript) {
          setReason(prev => (prev ? `${prev.trim()} ${finalTranscript.trim()}` : finalTranscript.trim()));
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceNotice('Microphone access blocked. Please allow mic permission in your browser.');
        } else {
          setVoiceNotice(`Speech recognition error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Toggle Voice Recognition
  const toggleListening = () => {
    if (!speechSupported) {
      // Simulate voice input fallback so user can test the experience anytime
      setVoiceNotice('Web Speech API not detected in this browser. Simulating voice transcription...');
      setTimeout(() => {
        const sampleSpokenTexts = [
          'Suffering from acute migraine and physician recommended 2 days bed rest.',
          'Need urgent personal leave to attend an urgent family emergency out of town.',
          'High fever and throat infection, consulting physician today.'
        ];
        const randomSpeech = sampleSpokenTexts[Math.floor(Math.random() * sampleSpokenTexts.length)];
        setReason(prev => (prev ? `${prev.trim()} ${randomSpeech}` : randomSpeech));
        setVoiceNotice('Simulated speech-to-text converted successfully!');
        setTimeout(() => setVoiceNotice(''), 3500);
      }, 700);
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      setVoiceNotice('');
    } else {
      try {
        setVoiceNotice('Requesting microphone access...');
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Recognition start failed', err);
        // If already started, restart
        try {
          recognitionRef.current.stop();
          setTimeout(() => recognitionRef.current.start(), 200);
        } catch {
          // fallback
        }
      }
    }
  };

  // Calculate Days
  const calculateDays = () => {
    if (!fromDate || !toDate) return 1;
    const start = new Date(fromDate);
    const end = new Date(toDate);
    if (isNaN(start) || isNaN(end) || end < start) return 1;
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return durationMode.includes('Half') ? 0.5 : diffDays;
  };

  const calculatedDays = calculateDays();

  // File Handling
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file) => {
    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds the 10MB limit. Please upload a smaller file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type,
        previewUrl: file.type.startsWith('image/') ? reader.result : null
      });
      setFormErrors(prev => ({ ...prev, attachment: null }));
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Validate and Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (!employeeName.trim()) errors.employeeName = 'Employee Name is required';
    if (!employeeId.trim()) errors.employeeId = 'Employee ID is required';
    if (!department.trim()) errors.department = 'Department is required';
    if (!reportingManager.trim()) errors.reportingManager = 'Reporting Manager is required';
    if (!leaveType) errors.leaveType = 'Please select a leave type';
    if (!fromDate) errors.fromDate = 'Start Date is required';
    if (!toDate) errors.toDate = 'End Date is required';
    if (!reason.trim()) errors.reason = 'Please provide a reason (type or use mic)';
    if (!handoverTo.trim()) errors.handoverTo = 'Please assign a work handover colleague';
    if (!emergencyPhone.trim()) errors.emergencyPhone = 'Emergency contact is required';

    if (fromDate && toDate && new Date(toDate) < new Date(fromDate)) {
      errors.toDate = 'End date cannot be earlier than start date';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const formattedDates = fromDate === toDate ? fromDate : `${fromDate} to ${toDate}`;

    if (regularisingRequest) {
      // Regularise existing blocked leave request in-place
      const updated = submittedRequests.map(r => {
        if (r.id === regularisingRequest.id) {
          return {
            ...r,
            leaveType,
            duration: durationMode,
            dates: formattedDates,
            fromDate,
            toDate,
            days: calculatedDays,
            reason: reason.trim(),
            handoverTo,
            emergencyPhone,
            attachmentName: attachment ? attachment.name : (r.attachmentName || null),
            attachmentSize: attachment ? attachment.size : (r.attachmentSize || null),
            status: 'Approved (Regularised)',
            regularised: true,
            regularisedOn: todayStr,
          };
        }
        return r;
      });
      persistRequests(updated);

      setBalances(prev => prev.map(b => {
        if (leaveType.toLowerCase().includes(b.id)) {
          return { ...b, used: Math.min(b.allocated, b.used + calculatedDays) };
        }
        return b;
      }));

      setToastMessage(`Leave request ${regularisingRequest.id} regularised and submitted successfully!`);
      setTimeout(() => setToastMessage(''), 5000);
      setRegularisingRequest(null);
    } else {
      // Create New Request
      const newReq = {
        id: `LR-2026-${Math.floor(100 + Math.random() * 900)}`,
        employeeName,
        empId: employeeId,
        department,
        leaveType,
        duration: durationMode,
        dates: formattedDates,
        days: calculatedDays,
        reason,
        manager: reportingManager,
        handoverTo,
        emergencyPhone,
        fromDate,
        toDate,
        attachmentName: attachment ? attachment.name : null,
        attachmentSize: attachment ? attachment.size : null,
        status: 'Pending Approval',
        submittedOn: todayStr,
        regularised: true
      };

      persistRequests([newReq, ...submittedRequests]);

      // Update balance preview
      setBalances(prev => prev.map(b => {
        if (leaveType.toLowerCase().includes(b.id)) {
          return { ...b, used: Math.min(b.allocated, b.used + calculatedDays) };
        }
        return b;
      }));

      // Trigger toast notification
      setToastMessage(`Leave request ${newReq.id} submitted successfully! Handed over to ${handoverTo}.`);
      setTimeout(() => setToastMessage(''), 5000);
    }

    // Reset Form Fields
    setReason('');
    setFromDate('');
    setToDate('');
    setHandoverTo('');
    setEmergencyPhone('');
    setAttachment(null);
    setShowApplyForm(false);
  };

  const handleWithdrawRequest = (reqId) => {
    const target = submittedRequests.find(r => r.id === reqId);
    if (!target) return;
    if (window.confirm(`Are you sure you want to withdraw leave request ${reqId}?`)) {
      persistRequests(submittedRequests.filter(r => r.id !== reqId));
      setBalances(prev => prev.map(b => {
        if (target.leaveType.toLowerCase().includes(b.id)) {
          return { ...b, used: Math.max(0, b.used - target.days) };
        }
        return b;
      }));
      setToastMessage(`Leave request ${reqId} was withdrawn successfully.`);
      setTimeout(() => setToastMessage(''), 4000);
      if (selectedRequest?.id === reqId) setSelectedRequest(null);
    }
  };

  const handleApprove = (reqId) => {
    persistRequests(submittedRequests.map(r => r.id === reqId ? { ...r, status: 'Approved' } : r));
    setToastMessage(`Leave request ${reqId} has been approved.`);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleReject = (reqId) => {
    const target = submittedRequests.find(r => r.id === reqId);
    persistRequests(submittedRequests.map(r => r.id === reqId ? { ...r, status: 'Rejected' } : r));
    if (target) {
      setBalances(prev => prev.map(b => {
        if (target.leaveType.toLowerCase().includes(b.id)) {
          return { ...b, used: Math.max(0, b.used - target.days) };
        }
        return b;
      }));
    }
    setToastMessage(`Leave request ${reqId} has been rejected.`);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Build employee list for On Behalf Of dropdown (Employee Master + preset staff, excluding self)
  const onBehalfEmployeeOptions = (() => {
    const map = new Map();
    ALL_STAFF_MEMBERS.forEach(s => {
      if (s.empId !== currentUser?.empId) {
        map.set(s.empId, s);
      }
    });
    try {
      const stored = getStoredEmployees();
      if (Array.isArray(stored)) {
        stored.forEach(emp => {
          if (emp.id && emp.id !== currentUser?.empId && !map.has(emp.id)) {
            map.set(emp.id, {
              empId: emp.id,
              name: emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim(),
              dept: emp.department || 'General',
              manager: emp.reportingManager || currentUser?.name || 'Reporting Manager',
            });
          }
        });
      }
    } catch {
      // ignore
    }
    return Array.from(map.values());
  })();

  const selectedOnBehalfStaff =
    onBehalfEmployeeOptions.find(s => s.empId === blockEmpId) || onBehalfEmployeeOptions[0] || ALL_STAFF_MEMBERS[0];

  const calculateBlockDays = () => {
    if (!blockFromDate || !blockToDate) return 0;
    const start = new Date(blockFromDate);
    const end = new Date(blockToDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
    if (blockDuration.includes('Half')) return 0.5;
    return Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;
  };

  // ─── Manager On-Behalf Emergency Leave Blocking Handler ───
  const handleManagerBlockLeave = (e) => {
    e.preventDefault();
    const staff = selectedOnBehalfStaff;
    const daysCount = calculateBlockDays() || 1;
    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const roleLabel =
      currentUser?.role === 'supervisor' || currentUser?.role === 'manager'
        ? 'Supervisor'
        : currentUser?.role === 'hr'
        ? 'HR'
        : 'Admin';

    const newBlockedReq = {
      id: `LR-2026-BLK${Math.floor(100 + Math.random() * 900)}`,
      employeeName: staff.name,
      empId: staff.empId,
      department: staff.dept,
      leaveType: 'Pending Employee Selection',
      duration: blockDuration,
      dates: blockFromDate === blockToDate ? blockFromDate : `${blockFromDate} to ${blockToDate}`,
      fromDate: blockFromDate,
      toDate: blockToDate,
      days: daysCount,
      reason: `[On Behalf Of Intake]: ${blockNote}`,
      manager: currentUser.name || staff.manager || 'Reporting Manager',
      handoverTo: 'Pending Employee Regularisation',
      emergencyPhone: 'Reported via Phone Call',
      attachmentName: null,
      attachmentSize: null,
      status: 'Dates Blocked (Pending Regularisation)',
      submittedOn: todayStr,
      isManagerBlocked: true,
      appliedOnBehalf: true,
      appliedByName: currentUser.name || 'Reporting Manager',
      appliedByRole: roleLabel,
      appliedById: currentUser.empId || 'EMP-1002',
      blockedBy: currentUser.name || 'Reporting Manager',
      blockedOn: todayStr,
      regularised: false
    };

    persistRequests([newBlockedReq, ...submittedRequests]);
    setShowBlockModal(false);
    setBlockNote('');
    setToastMessage(`Leave submitted on behalf of ${staff.name} (${staff.empId}) by ${newBlockedReq.appliedByName} (${roleLabel}). The employee will be prompted to regularise upon returning.`);
    setTimeout(() => setToastMessage(''), 6000);
  };

  // ─── Employee Regularisation Handlers (Opens Apply Leave form with prefilled data) ───
  const handleOpenRegularise = (req) => {
    setRegularisingRequest(req);
    setLeaveType(
      req.leaveType && req.leaveType !== 'Pending Employee Selection'
        ? req.leaveType
        : ''
    );
    setDurationMode(req.duration || 'Full Day');
    setFromDate(req.fromDate || '');
    setToDate(req.toDate || '');
    setReason('');
    setHandoverTo(
      req.handoverTo && req.handoverTo !== 'Pending Employee Regularisation'
        ? req.handoverTo
        : ''
    );
    setEmergencyPhone(
      req.emergencyPhone && req.emergencyPhone !== 'Reported via Phone Call'
        ? req.emergencyPhone
        : ''
    );
    setAttachment(null);
    setFormErrors({});
    setShowApplyForm(true);
  };

  const handleRegFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds the 10MB limit.');
        return;
      }
      setRegAttachment({
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`
      });
    }
  };

  const toggleRegListening = () => {
    if (!speechSupported) {
      const sample = 'Suffering from severe acute migraine and throat infection. Attended medical clinic and attached prescription.';
      setRegReason(prev => (prev ? `${prev.trim()} ${sample}` : sample));
      setToastMessage('Simulated speech transcription converted successfully!');
      setTimeout(() => setToastMessage(''), 3000);
      return;
    }
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        if (recognitionRef.current) {
          recognitionRef.current.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript + ' ';
            }
            if (finalTranscript) {
              setRegReason(prev => (prev ? `${prev.trim()} ${finalTranscript.trim()}` : finalTranscript.trim()));
            }
          };
          recognitionRef.current.start();
          setIsListening(true);
        }
      } catch (err) {
        console.warn('Speech recognition error:', err);
      }
    }
  };

  const handleSubmitRegularisation = (e) => {
    e.preventDefault();
    if (!regReason.trim()) {
      alert('Please state the reason for your emergency leave.');
      return;
    }
    const updated = submittedRequests.map(r => {
      if (r.id === regularisingRequest.id) {
        return {
          ...r,
          status: 'Approved (Regularised)',
          reason: regReason.trim(),
          handoverTo: regHandover,
          emergencyPhone: regEmergencyPhone,
          attachmentName: regAttachment ? regAttachment.name : (r.attachmentName || null),
          attachmentSize: regAttachment ? regAttachment.size : (r.attachmentSize || null),
          regularised: true,
          regularisedOn: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        };
      }
      return r;
    });

    persistRequests(updated);
    setRegularisingRequest(null);
    setToastMessage(`Leave request ${regularisingRequest.id} has been regularised successfully with reason and proof documents!`);
    setTimeout(() => setToastMessage(''), 6000);
  };

  // ─── Employee Leave Edit Handlers ───
  const handleOpenEdit = (req) => {
    if (req.status !== 'Pending Approval') {
      alert('Only applications with "Pending Approval" status can be edited.');
      return;
    }
    setEditingRequest(req);
    setEditLeaveType(req.leaveType || 'Sick Leave (SL)');
    setEditDuration(req.duration || 'Full Day');
    setEditFromDate(req.fromDate || '');
    setEditToDate(req.toDate || '');
    setEditReason(req.reason || '');
    setEditHandover(req.handoverTo || '');
    setEditEmergencyPhone(req.emergencyPhone || '');
    setEditAttachment(req.attachmentName ? { name: req.attachmentName, size: req.attachmentSize || 'Uploaded' } : null);
    setEditFormErrors({});
  };

  const calculateEditDays = () => {
    if (!editFromDate || !editToDate) return 1;
    const start = new Date(editFromDate);
    const end = new Date(editToDate);
    if (isNaN(start) || isNaN(end) || end < start) return 1;
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return editDuration.includes('Half') ? 0.5 : diffDays;
  };

  const handleEditFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds the 10MB limit.');
        return;
      }
      setEditAttachment({
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`
      });
    }
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const errors = {};
    if (!editLeaveType) errors.leaveType = 'Please select a leave type';
    if (!editFromDate) errors.fromDate = 'Start Date is required';
    if (!editToDate) errors.toDate = 'End Date is required';
    if (editFromDate && editToDate && new Date(editToDate) < new Date(editFromDate)) {
      errors.toDate = 'End date cannot be earlier than start date';
    }
    if (!editReason.trim()) errors.reason = 'Please provide a reason';
    if (!editHandover.trim()) errors.handoverTo = 'Handover colleague is required';
    if (!editEmergencyPhone.trim()) errors.emergencyPhone = 'Emergency contact is required';

    if (Object.keys(errors).length > 0) {
      setEditFormErrors(errors);
      return;
    }

    const calculatedDaysCount = calculateEditDays();
    const originalReq = editingRequest;

    const updated = submittedRequests.map(r => {
      if (r.id === originalReq.id) {
        return {
          ...r,
          leaveType: editLeaveType,
          duration: editDuration,
          fromDate: editFromDate,
          toDate: editToDate,
          dates: editFromDate === editToDate ? editFromDate : `${editFromDate} to ${editToDate}`,
          days: calculatedDaysCount,
          reason: editReason.trim(),
          handoverTo: editHandover.trim(),
          emergencyPhone: editEmergencyPhone.trim(),
          attachmentName: editAttachment ? editAttachment.name : null,
          attachmentSize: editAttachment ? editAttachment.size : null
        };
      }
      return r;
    });

    persistRequests(updated);

    // Recalculate balance if needed
    if (originalReq.leaveType !== editLeaveType || originalReq.days !== calculatedDaysCount) {
      setBalances(prev => prev.map(b => {
        let currentUsed = b.used;
        if (originalReq.leaveType.toLowerCase().includes(b.id)) {
          currentUsed = Math.max(0, currentUsed - originalReq.days);
        }
        if (editLeaveType.toLowerCase().includes(b.id)) {
          currentUsed = Math.min(b.allocated, currentUsed + calculatedDaysCount);
        }
        return { ...b, used: currentUsed };
      }));
    }

    setToastMessage(`Leave request ${originalReq.id} updated successfully!`);
    setTimeout(() => setToastMessage(''), 4500);
    setEditingRequest(null);
  };

  const isEmployee = personalMode || currentUser?.role === 'employee';
  const isSupervisor = !personalMode && (currentUser?.role === 'supervisor' || currentUser?.role === 'manager');

  useEffect(() => {
    if (isSupervisor && showApplyForm) {
      setShowApplyForm(false);
    }
  }, [isSupervisor, showApplyForm]);

  const myRequests = submittedRequests.filter(req =>
    (currentUser?.empId && req.empId === currentUser.empId) ||
    (currentUser?.name && req.employeeName.toLowerCase() === currentUser.name.toLowerCase())
  );

  const supervisorTeamRequests = submittedRequests.filter(req =>
    isReportingToSupervisor(req, currentUser)
  );

  const supervisorFilteredRequests = supervisorTeamRequests.filter(req => {
    if (supervisorFilter === 'Pending My Approval') return req.status === 'Pending Approval';
    if (supervisorFilter === 'Approved') return req.status === 'Approved' || req.status === 'Approved (Regularised)';
    if (supervisorFilter === 'Rejected') return req.status === 'Rejected';
    return true; // All Submissions
  });

  const pendingBlockedRequests = myRequests.filter(req =>
    req.status === 'Dates Blocked (Pending Regularisation)' && !req.regularised
  );

  const displayedRequests = isEmployee
    ? myRequests
    : isSupervisor
    ? supervisorFilteredRequests
    : submittedRequests;

  return (
    <div className="leave-page">
      {/* ─── Notification Toast ─── */}
      {toastMessage && (
        <div className="leave-toast">
          <CheckCircle2 size={18} color="#10b981" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage('')} className="toast-close-btn"><X size={14} /></button>
        </div>
      )}

      {/* ─── Page Header ─── */}
      <div className="leave-header">
        <div>
          <h1 className="leave-title">
            {onBehalfMode
              ? 'On Behalf Of Leave'
              : showApplyForm
              ? 'Apply for Leave'
              : isSupervisor
              ? 'Supervisor Leave Approvals & Team Oversight'
              : 'Leave Management System'
            }
          </h1>
          <p className="leave-sub">
            {onBehalfMode
              ? `Record emergency or unplanned leave on behalf of team members under ${currentUser?.name || 'your supervision'}`
              : showApplyForm
              ? 'Complete the form below to submit a new leave request application'
              : isSupervisor
              ? `Review, approve and track leave requests for direct reports under ${currentUser?.name || 'your supervision'}`
              : 'Configure leave policies, view real-time balances, and manage workforce requests'
            }
          </p>
        </div>
        {!onBehalfMode && (
          <div className="leave-header-actions">
            {showApplyForm ? (
              <button
                type="button"
                className="leave-btn-outline"
                onClick={() => { setShowApplyForm(false); setRegularisingRequest(null); }}
              >
                <ArrowLeft size={14} /> Back to Leave History
              </button>
            ) : (
              <>
                {!isEmployee && !isSupervisor && (
                  <button
                    type="button"
                    className="leave-btn-block-manager"
                    onClick={() => setShowBlockModal(true)}
                    title="Block leave dates on behalf of an employee who called with an emergency outside office premises"
                  >
                    <PhoneCall size={14} /> Block Leave for Employee (Emergency Call)
                  </button>
                )}
                <button
                  type="button"
                  className="leave-btn-outline"
                  onClick={() => triggerPlannedFeatureModal('Export Leave Policy & Reports')}
                >
                  <Download size={14} /> Export Policy
                </button>
                {!isSupervisor && (
                  <button className="leave-btn-primary" onClick={() => { setRegularisingRequest(null); setShowApplyForm(true); }}>
                    <Plus size={15} /> Apply for Leave
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* ─── Dedicated Supervisor On Behalf Of Leave Screen ─── */}
      {onBehalfMode && (
        <>
          <div className="leave-apply-card">
            <div className="leave-apply-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="leave-icon-badge" style={{ background: '#fffbeb', color: '#b45309' }}>
                    <UserCheck size={18} />
                  </div>
                  <div>
                    <h3 className="leave-apply-title">Apply / Block Leave On Behalf Of Employee</h3>
                    <p className="leave-apply-sub">
                      Dates are reserved immediately and tagged with your Supervisor audit trail. The employee will be prompted to regularise with proof upon returning.
                    </p>
                  </div>
                </div>
              </div>
              <div className="leave-form-req-pill">
                <span className="req-star">*</span> Required fields
              </div>
            </div>

            <div className="leave-block-notice" style={{ marginBottom: 20 }}>
              <ShieldAlert size={16} />
              <span>
                <strong>Audit Trail Active:</strong> This entry will be automatically recorded as submitted by{' '}
                <strong>{currentUser?.name || 'Reporting Manager'} ({currentUser?.empId || 'EMP-1002'}) · Supervisor</strong>.
              </span>
            </div>

            <form onSubmit={handleManagerBlockLeave}>
              <div className="form-section-title">
                <User size={14} /> 1. Employee & Submitted By Information
              </div>
              <div className="leave-form-grid">
                <div className="leave-field">
                  <label>Select Employee <span className="req-star">*</span></label>
                  <select
                    className="leave-input"
                    value={blockEmpId}
                    onChange={e => setBlockEmpId(e.target.value)}
                    required
                  >
                    {onBehalfEmployeeOptions.map(staff => (
                      <option key={staff.empId} value={staff.empId}>
                        {staff.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="leave-field">
                  <label>Employee No</label>
                  <input
                    type="text"
                    className="leave-input"
                    value={selectedOnBehalfStaff?.empId || ''}
                    disabled
                    readOnly
                  />
                </div>

                <div className="leave-field">
                  <label>Department</label>
                  <input
                    type="text"
                    className="leave-input"
                    value={selectedOnBehalfStaff?.dept || ''}
                    disabled
                    readOnly
                  />
                </div>

                <div className="leave-field">
                  <label>Submitted On Behalf By</label>
                  <input
                    type="text"
                    className="leave-input"
                    value={`${currentUser?.name || 'Reporting Manager'} (${currentUser?.empId || 'EMP-1002'}) · Supervisor`}
                    disabled
                    readOnly
                  />
                </div>
              </div>

              <div className="form-section-title">
                <Clock size={14} /> 2. Leave Schedule & Duration
              </div>
              <div className="leave-form-grid">
                <div className="leave-field">
                  <label>Duration Mode <span className="req-star">*</span></label>
                  <select
                    className="leave-input"
                    value={blockDuration}
                    onChange={e => setBlockDuration(e.target.value)}
                  >
                    <option value="Full Day">Full Day</option>
                    <option value="Half Day (First Half)">Half Day (First Half)</option>
                    <option value="Half Day (Second Half)">Half Day (Second Half)</option>
                  </select>
                </div>

                <div className="leave-field">
                  <label>From Date <span className="req-star">*</span></label>
                  <input
                    type="date"
                    className="leave-input"
                    value={blockFromDate}
                    onChange={e => setBlockFromDate(e.target.value)}
                    required
                  />
                </div>

                <div className="leave-field">
                  <label>To Date <span className="req-star">*</span></label>
                  <input
                    type="date"
                    className="leave-input"
                    value={blockToDate}
                    onChange={e => setBlockToDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              {calculateBlockDays() > 0 && (
                <div style={{ margin: '10px 0 18px', fontSize: 13, color: '#162b57', fontWeight: 600 }}>
                  Calculated Leave Duration: <strong>{calculateBlockDays()} {calculateBlockDays() === 1 ? 'day' : 'days'}</strong> ({blockDuration})
                </div>
              )}

              <div className="form-section-title">
                <PhoneCall size={14} /> 3. Emergency Call Log / Manager's Notes
              </div>
              <div className="leave-field">
                <label>Reason / Call Notes <span className="req-star">*</span></label>
                <textarea
                  className="leave-input leave-textarea"
                  rows={3}
                  value={blockNote}
                  onChange={e => setBlockNote(e.target.value)}
                  placeholder="Record what the employee stated over the phone call or emergency reason..."
                  required
                />
              </div>

              <div className="leave-form-footer" style={{ marginTop: 20 }}>
                <button
                  type="submit"
                  className="leave-btn-primary"
                  style={{ background: '#d97706' }}
                >
                  <Lock size={15} /> Submit On Behalf Of Employee
                </button>
              </div>
            </form>
          </div>

          {/* Recent On Behalf Of Submissions Table */}
          <div className="leave-table-card" style={{ marginTop: 24 }}>
            <div className="leave-table-card__header">
              <div>
                <h3 className="leave-table-card__title">On Behalf Of Leave History</h3>
                <p className="leave-table-card__sub">
                  Audit log of leave applications submitted on behalf of employees
                </p>
              </div>
              <div className="leave-table-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="kb-toggle">
                  <button
                    type="button"
                    className={`kb-toggle-btn ${leaveViewMode === 'kanban' ? 'kb-toggle-btn--active' : ''}`}
                    onClick={() => setLeaveViewMode('kanban')}
                    title="Kanban view"
                  >
                    Kanban
                  </button>
                  <button
                    type="button"
                    className={`kb-toggle-btn ${leaveViewMode === 'list' ? 'kb-toggle-btn--active' : ''}`}
                    onClick={() => setLeaveViewMode('list')}
                    title="List view"
                  >
                    List
                  </button>
                </div>
                <div className="leave-filter-pill">
                  <Users size={12} /> Total ({submittedRequests.filter(r => r.appliedOnBehalf || r.isManagerBlocked || r.blockedBy).length})
                </div>
              </div>
            </div>
            {leaveViewMode === 'kanban' ? (
              <div style={{ padding: '16px 20px' }}>
                <div className="kb-board">
                  {[
                    { key: 'Pending Approval', label: 'Pending Approval', match: s => s === 'Pending Approval', color: '#f59e0b' },
                    { key: 'Blocked', label: 'Blocked (Regularise)', match: s => s === 'Dates Blocked (Pending Regularisation)', color: '#d97706' },
                    { key: 'Approved', label: 'Approved', match: s => s === 'Approved' || s === 'Approved (Regularised)', color: '#10b981' },
                    { key: 'Rejected', label: 'Rejected', match: s => s === 'Rejected', color: '#ef4444' },
                  ].map(col => {
                    const colReqs = submittedRequests
                      .filter(r => r.appliedOnBehalf || r.isManagerBlocked || r.blockedBy)
                      .filter(r => col.match(r.status));
                    return (
                      <div key={col.key} className="kb-col">
                        <div className="kb-col-head">
                          <span className="kb-col-title">
                            <span className="kb-col-dot" style={{ background: col.color }} />
                            {col.label}
                          </span>
                          <span className="kb-col-count">{colReqs.length}</span>
                        </div>
                        <div className="kb-col-body">
                          {colReqs.length === 0 ? (
                            <div className="kb-empty">No requests</div>
                          ) : (
                            colReqs.map(req => (
                              <div key={req.id} className="kb-card">
                                <div className="kb-card-top">
                                  <span className="emp-id-badge">{req.id}</span>
                                  <strong style={{ fontSize: 11.5, color: '#162b57', background: '#f0f5fc', padding: '1px 6px', borderRadius: 4 }}>
                                    {req.days} {req.days === 1 ? 'day' : 'days'}
                                  </strong>
                                </div>
                                {!isEmployee && (
                                  <div className="kb-card-title">{req.employeeName} <span style={{ fontWeight: 500, fontSize: 11.5, color: '#64748b' }}>({req.empId})</span></div>
                                )}
                                <div className="kb-card-meta">
                                  <span>{formatLeaveRangeDDMMYY(req)}</span>
                                  <span>· {req.duration}</span>
                                </div>
                                {isEmployee && req.leaveType && req.leaveType !== 'Pending Employee Selection' && (
                                  <div><span className="leave-tag">{req.leaveType}</span></div>
                                )}
                                <div className="kb-card-sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                  "{req.reason}"
                                </div>
                                {(req.appliedOnBehalf || req.blockedBy) && (
                                  <div style={{ fontSize: 10.5, color: '#64748b' }}>
                                    On behalf: <strong style={{ color: '#334155' }}>{req.appliedByName || req.blockedBy}</strong> ({req.appliedByRole || 'Supervisor'})
                                  </div>
                                )}
                                <div className="kb-card-foot">
                                  <span style={{ fontSize: 11, color: '#64748b' }}>{!isEmployee ? req.department : (req.handoverTo || '—')}</span>
                                  {isEmployee ? (
                                    <div className="action-row">
                                      {req.status === 'Dates Blocked (Pending Regularisation)' && !req.regularised && (
                                        <button type="button" className="btn-action-icon btn-action-icon--regularise" onClick={() => handleOpenRegularise(req)} title="Regularise Blocked Leave">
                                          <FileCheck2 size={14} />
                                        </button>
                                      )}
                                      <button type="button" className="btn-action-icon btn-action-icon--view" onClick={() => setSelectedRequest(req)} title="View Request Details">
                                        <Eye size={14} />
                                      </button>
                                      {req.status === 'Pending Approval' && (
                                        <button type="button" className="btn-action-icon btn-action-icon--edit" onClick={() => handleOpenEdit(req)} title="Edit Application / Withdraw">
                                          <Edit2 size={14} />
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="action-row">
                                      {req.status === 'Pending Approval' ? (
                                        <>
                                          <button type="button" className="btn-approve" onClick={() => handleApprove(req.id)} title="Approve Request">Approve</button>
                                          <button type="button" className="btn-reject" onClick={() => handleReject(req.id)} title="Reject Request">Reject</button>
                                        </>
                                      ) : (
                                        <button type="button" className="btn-action-icon btn-action-icon--view" onClick={() => setSelectedRequest(req)} title="View Request Details">
                                          <Eye size={14} />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
            <div className="leave-table-responsive">
              <table className="leave-custom-table">
                <thead>
                  <tr>
                    <th>Employee / request id</th>
                    <th>Leave days</th>
                    <th>Submitted by</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submittedRequests.filter(r => r.appliedOnBehalf || r.isManagerBlocked || r.blockedBy).length === 0 ? (
                    <tr className="leave-empty-row">
                      <td colSpan={5}>
                        <div className="leave-empty-state">
                          <UserCheck size={34} />
                          <h4>No On Behalf Of Requests Yet</h4>
                          <p>Use the form above to record leave on behalf of a team member.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    submittedRequests
                      .filter(r => r.appliedOnBehalf || r.isManagerBlocked || r.blockedBy)
                      .map(req => (
                        <tr key={req.id}>
                          <td>
                            <div className="emp-cell">
                              <div className="emp-cell-avatar">{req.employeeName.charAt(0)}</div>
                              <div>
                                <div className="emp-cell-name">{req.employeeName}</div>
                                <div className="emp-cell-id">{req.id} • {req.empId}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="duration-cell">
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span className="date-range">{formatLeaveRangeDDMMYY(req)}</span>
                                <strong style={{ color: '#162b57', background: '#f0f5fc', border: '1px solid #a8c0eb', padding: '1px 6px', borderRadius: 4, fontSize: 11.5 }}>
                                  {req.days} {req.days === 1 ? 'day' : 'days'}
                                </strong>
                              </div>
                              <div className="mode-sub">{req.duration}</div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0f172a' }}>
                              {req.appliedByName || req.blockedBy || 'Supervisor'}
                            </div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>
                              {req.appliedByRole || 'Supervisor'}{req.appliedById ? ` · ${req.appliedById}` : ''}
                            </div>
                          </td>
                          <td>
                            <span className={`status-pill ${
                              req.status === 'Approved' || req.status === 'Approved (Regularised)' ? 'status-approved' :
                              req.status === 'Dates Blocked (Pending Regularisation)' ? 'status-blocked' :
                              req.status === 'Pending Approval' ? 'status-pending' : 'status-rejected'
                            }`}>
                              {req.status === 'Dates Blocked (Pending Regularisation)' ? '⚠️ Blocked (Action Req.)' : req.status}
                            </span>
                          </td>
                          <td>
                            <div className="action-row">
                              <button
                                type="button"
                                className="btn-action-icon btn-action-icon--view"
                                onClick={() => setSelectedRequest(req)}
                                title="View Request Details"
                              >
                                <Eye size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
            )}
          </div>
        </>
      )}

      {/* ─── Emergency Blocked Leave Alert Banner for Employee ─── */}
      {!onBehalfMode && !showApplyForm && isEmployee && pendingBlockedRequests.length > 0 && (
        <div className="leave-blocked-alert-banner">
          <div className="blocked-alert-content">
            <div className="blocked-alert-icon">
              <PhoneCall size={22} color="#b45309" />
            </div>
            <div>
              <div className="blocked-alert-badge">Action Required · Emergency Leave Regularisation</div>
              <h4 className="blocked-alert-title">
                Dates Reserved On Your Behalf: {pendingBlockedRequests[0].dates} ({pendingBlockedRequests[0].days} {pendingBlockedRequests[0].days === 1 ? 'Day' : 'Days'}) — {pendingBlockedRequests[0].leaveType}
              </h4>
              <p className="blocked-alert-desc">
                Submitted on your behalf by <strong>{pendingBlockedRequests[0].appliedByName || pendingBlockedRequests[0].blockedBy || 'your Supervisor'} ({pendingBlockedRequests[0].appliedByRole || 'Supervisor'})</strong>. Please complete your application with your reason (voice/text) and upload supporting proof documents.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-regularise-banner"
            onClick={() => handleOpenRegularise(pendingBlockedRequests[0])}
          >
            <FileCheck2 size={15} /> Regularise Leave & Submit Proof
          </button>
        </div>
      )}

      {/* ─── Enhanced Enterprise Leave Application Form ─── */}
      {!onBehalfMode && showApplyForm && (
        <div className="leave-apply-card">
          <div className="leave-apply-header">
            <div className="leave-apply-header-left">
              <button
                type="button"
                className="btn-back-breadcrumb"
                onClick={() => { setShowApplyForm(false); setRegularisingRequest(null); }}
                title="Return to Leave Applications & History"
              >
                <ArrowLeft size={13} /> Back to Leave History
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                <div className="leave-icon-badge">
                  <Calendar size={18} />
                </div>
                <div>
                  <h3 className="leave-apply-title">
                    {regularisingRequest ? `Regularise Leave Application (${regularisingRequest.id})` : 'New Leave Request Application'}
                  </h3>
                  <p className="leave-apply-sub">
                    {regularisingRequest
                      ? 'Dates are prefilled from the on-behalf entry. Select your leave type, add your formal reason, handover & optional proof document.'
                      : <>Complete the required fields below. You can <strong>type</strong> your reason or click the <strong>microphone</strong> to speak and convert voice into text.</>
                    }
                  </p>
                </div>
              </div>
            </div>
            <div className="leave-form-req-pill">
              <span className="req-star">*</span> All fields required
            </div>
          </div>

          {regularisingRequest && (
            <div className="leave-block-notice" style={{ marginBottom: 18 }}>
              <ShieldAlert size={16} />
              <span>
                <strong>On behalf by {regularisingRequest.appliedByName || regularisingRequest.blockedBy || 'Supervisor'}</strong> · {formatLeaveRangeDDMMYY(regularisingRequest)} ({regularisingRequest.id})
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Section 1: Employee & Manager Information */}
            <div className="form-section-title">
              <User size={14} /> 1. Employee & Approver Information
            </div>
            <div className="leave-form-grid">
              <div className="leave-field">
                <label>Employee Name <span className="req-star">*</span></label>
                <input
                  type="text"
                  className={`leave-input ${formErrors.employeeName ? 'input-error' : ''}`}
                  value={employeeName}
                  disabled
                  readOnly
                />
                {formErrors.employeeName && <span className="err-msg">{formErrors.employeeName}</span>}
              </div>

              <div className="leave-field">
                <label>Employee No <span className="req-star">*</span></label>
                <input
                  type="text"
                  className={`leave-input ${formErrors.employeeId ? 'input-error' : ''}`}
                  value={employeeId}
                  disabled
                  readOnly
                />
                {formErrors.employeeId && <span className="err-msg">{formErrors.employeeId}</span>}
              </div>

              <div className="leave-field">
                <label>Department <span className="req-star">*</span></label>
                <input
                  type="text"
                  className={`leave-input ${formErrors.department ? 'input-error' : ''}`}
                  value={department}
                  disabled
                  readOnly
                />
                {formErrors.department && <span className="err-msg">{formErrors.department}</span>}
              </div>

              <div className="leave-field">
                <label>Reporting Manager / Approver <span className="req-star">*</span></label>
                <input
                  type="text"
                  className={`leave-input ${formErrors.reportingManager ? 'input-error' : ''}`}
                  value={reportingManager}
                  disabled
                  readOnly
                />
                {formErrors.reportingManager && <span className="err-msg">{formErrors.reportingManager}</span>}
              </div>
            </div>

            {/* Section 2: Leave Type, Mode & Dates */}
            <div className="form-section-title">
              <Clock size={14} /> 2. Leave Schedule & Duration
            </div>
            <div className="leave-form-grid">
              <div className="leave-field">
                <label>Leave Type <span className="req-star">*</span></label>
                <select
                  className={`leave-input ${formErrors.leaveType ? 'input-error' : ''}`}
                  value={leaveType}
                  onChange={e => setLeaveType(e.target.value)}
                >
                  <option value="">Select Leave Category</option>
                  <option value="Casual Leave (CL)">Casual Leave (CL) — Available: 8 days</option>
                  <option value="Sick Leave (SL)">Sick Leave (SL) — Available: 8 days</option>
                  <option value="Earned Leave (EL)">Earned Leave (EL) — Available: 12 days</option>
                  <option value="Maternity/Paternity">Maternity / Paternity Leave — 90 days</option>
                  <option value="Compensatory Off">Compensatory Off (Comp-Off)</option>
                  <option value="Bereavement Leave">Bereavement Leave</option>
                  <option value="Leave Without Pay (LWP)">Leave Without Pay (LWP)</option>
                </select>
                {formErrors.leaveType && <span className="err-msg">{formErrors.leaveType}</span>}
              </div>

              <div className="leave-field">
                <label>Duration Mode <span className="req-star">*</span></label>
                {regularisingRequest ? (
                  <input
                    type="text"
                    className="leave-input"
                    value={durationMode}
                    disabled
                    readOnly
                  />
                ) : (
                  <select
                    className="leave-input"
                    value={durationMode}
                    onChange={e => setDurationMode(e.target.value)}
                  >
                    <option value="Full Day">Full Day</option>
                    <option value="Half Day (First Half / Morning)">Half Day (First Half: 9:00 AM - 1:00 PM)</option>
                    <option value="Half Day (Second Half / Evening)">Half Day (Second Half: 1:30 PM - 5:30 PM)</option>
                  </select>
                )}
              </div>

              <div className="leave-field">
                <label>From Date <span className="req-star">*</span></label>
                <input
                  type="date"
                  className={`leave-input ${formErrors.fromDate ? 'input-error' : ''}`}
                  value={fromDate}
                  onChange={e => setFromDate(e.target.value)}
                  disabled={Boolean(regularisingRequest)}
                  readOnly={Boolean(regularisingRequest)}
                />
                {formErrors.fromDate && <span className="err-msg">{formErrors.fromDate}</span>}
              </div>

              <div className="leave-field">
                <label>To Date <span className="req-star">*</span></label>
                <input
                  type="date"
                  className={`leave-input ${formErrors.toDate ? 'input-error' : ''}`}
                  value={toDate}
                  onChange={e => setToDate(e.target.value)}
                  disabled={Boolean(regularisingRequest)}
                  readOnly={Boolean(regularisingRequest)}
                />
                {formErrors.toDate && <span className="err-msg">{formErrors.toDate}</span>}
              </div>
            </div>

            {/* Calculated Days Preview Ribbon */}
            {fromDate && toDate && (
              <div className="leave-days-badge">
                <Clock size={14} color="#0284c7" />
                <span>Calculated Total Duration: <strong>{calculatedDays} {calculatedDays === 1 ? 'Working Day' : 'Working Days'}</strong></span>
                {durationMode.includes('Half') && <span className="half-pill">Half-day applied</span>}
              </div>
            )}

            {/* Section 3: Reason for Leave with Voice Dictation (Mic) + Typing */}
            <div className="form-section-title">
              <Sparkles size={14} /> 3. Reason for Leave (Type or Speak via Microphone)
            </div>
            <div className="leave-field leave-field--full">
              <div className="reason-header-bar">
                <label>
                  Reason / Justification <span className="req-star">*</span>
                </label>

                {/* Voice Input Mic Trigger Button */}
                <div className="voice-control-group">
                  <button
                    type="button"
                    className={`mic-btn ${isListening ? 'mic-btn--active' : ''}`}
                    onClick={toggleListening}
                    title={isListening ? 'Click to Stop Recording' : 'Click to Speak via Microphone'}
                  >
                    {isListening ? (
                      <>
                        <MicOff size={15} />
                        <span>Stop Voice Input</span>
                      </>
                    ) : (
                      <>
                        <Mic size={15} />
                        <span>Speak to Type (Mic)</span>
                      </>
                    )}
                  </button>

                  {reason && (
                    <button
                      type="button"
                      className="clear-voice-btn"
                      onClick={() => setReason('')}
                      title="Clear text"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Listening Indicator Wave */}
              {isListening && (
                <div className="listening-indicator">
                  <div className="listening-pulse">
                    <span className="pulse-bar" />
                    <span className="pulse-bar" />
                    <span className="pulse-bar" />
                    <span className="pulse-bar" />
                    <span className="pulse-bar" />
                  </div>
                  <span className="listening-text">
                    Listening to your voice... Speak your leave reason clearly.
                  </span>
                </div>
              )}

              {voiceNotice && !isListening && (
                <div className="voice-notice-banner">
                  <Volume2 size={14} />
                  <span>{voiceNotice}</span>
                </div>
              )}

              <div className="reason-textarea-container">
                <textarea
                  rows={3}
                  className={`leave-textarea ${formErrors.reason ? 'input-error' : ''}`}
                  placeholder="Type your leave reason in detail, or click 'Speak to Type (Mic)' to dictate hands-free..."
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                />
              </div>
              {formErrors.reason && <span className="err-msg">{formErrors.reason}</span>}

              {/* Quick Reason Suggestion Chips */}
              <div className="preset-reasons">
                <span className="preset-label">Quick suggestions:</span>
                {PRESET_REASONS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="preset-chip"
                    onClick={() => setReason(prev => (prev ? `${prev} • ${p}` : p))}
                  >
                    + {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Section 4: Handover & Emergency Contact */}
            <div className="form-section-title">
              <Users size={14} /> 4. Work Delegation & Emergency Contact
            </div>
            <div className="leave-form-grid">
              <div className="leave-field leave-field--span-2">
                <label>Work Handover / Backup Colleague <span className="req-star">*</span></label>
                <input
                  type="text"
                  className={`leave-input ${formErrors.handoverTo ? 'input-error' : ''}`}
                  value={handoverTo}
                  onChange={e => setHandoverTo(e.target.value)}
                  placeholder="e.g. David Kumar (Lead Frontend Dev)"
                />
                {formErrors.handoverTo && <span className="err-msg">{formErrors.handoverTo}</span>}
              </div>

              <div className="leave-field leave-field--span-2">
                <label>Emergency Contact Number During Leave <span className="req-star">*</span></label>
                <input
                  type="text"
                  className={`leave-input ${formErrors.emergencyPhone ? 'input-error' : ''}`}
                  value={emergencyPhone}
                  onChange={e => setEmergencyPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 749-2810"
                />
                {formErrors.emergencyPhone && <span className="err-msg">{formErrors.emergencyPhone}</span>}
              </div>
            </div>

            {/* Section 5: Supporting Documents / File Upload Section */}
            <div className="form-section-title">
              <Paperclip size={14} /> 5. Supporting Documents / File Attachment
            </div>
            <div className="leave-field leave-field--full">
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".pdf,.jpg,.jpeg,.png,.docx"
                onChange={handleFileChange}
              />

              {!attachment ? (
                <div
                  className={`file-dropzone ${isDragOver ? 'file-dropzone--drag' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                >
                  <div className="dropzone-icon">
                    <UploadCloud size={30} color="#0284c7" />
                  </div>
                  <div className="dropzone-content">
                    <div className="dropzone-title">
                      Click to browse or drag & drop supporting files
                    </div>
                    <div className="dropzone-subtitle">
                      Required for Sick Leave exceeding 2 days, medical certificates, or travel tickets (PDF, PNG, JPG, DOCX up to 10MB)
                    </div>
                  </div>
                  <button type="button" className="dropzone-btn">
                    Browse File
                  </button>
                </div>
              ) : (
                <div className="attachment-preview-card">
                  <div className="attachment-left">
                    <div className="attachment-icon">
                      <FileText size={22} color="#0284c7" />
                    </div>
                    <div>
                      <div className="attachment-name">{attachment.name}</div>
                      <div className="attachment-meta">
                        <span>{attachment.size}</span>
                        <span className="dot-sep">•</span>
                        <span className="badge-ready">Ready for upload</span>
                      </div>
                    </div>
                  </div>
                  <div className="attachment-right">
                    {attachment.previewUrl && (
                      <img
                        src={attachment.previewUrl}
                        alt="Preview"
                        className="attachment-thumb"
                      />
                    )}
                    <button
                      type="button"
                      className="attachment-remove-btn"
                      onClick={removeAttachment}
                      title="Remove Attachment"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="leave-form-actions">
              <button
                type="button"
                className="leave-btn-outline"
                onClick={() => { setShowApplyForm(false); setRegularisingRequest(null); }}
              >
                Cancel
              </button>
              <button type="submit" className="leave-btn-primary">
                <Send size={15} /> {regularisingRequest ? 'Regularise & Submit Application' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ─── Leave Summary Cards & Applications History Queue (Hidden while applying) ─── */}
      {!onBehalfMode && !showApplyForm && (
        <>
          {isSupervisor ? (
            <div className="leave-summary-grid">
              {[
                {
                  id: 'pending',
                  filterKey: 'Pending My Approval',
                  label: 'Pending My Approval',
                  count: supervisorTeamRequests.filter(r => r.status === 'Pending Approval').length,
                  sub: 'requests awaiting action',
                  footLeft: 'Needs review',
                  color: '#f59e0b',
                },
                {
                  id: 'approved',
                  filterKey: 'Approved',
                  label: 'Approved Team Leaves',
                  count: supervisorTeamRequests.filter(r => r.status === 'Approved' || r.status === 'Approved (Regularised)').length,
                  sub: 'approved requests',
                  footLeft: 'Confirmed',
                  color: '#10b981',
                },
                {
                  id: 'rejected',
                  filterKey: 'Rejected',
                  label: 'Rejected Requests',
                  count: supervisorTeamRequests.filter(r => r.status === 'Rejected').length,
                  sub: 'declined requests',
                  footLeft: 'Closed',
                  color: '#ef4444',
                },
                {
                  id: 'all',
                  filterKey: 'All Submissions',
                  label: 'Total Team Submissions',
                  count: supervisorTeamRequests.length,
                  sub: 'from direct reportees',
                  footLeft: 'All statuses',
                  color: '#2563eb',
                },
              ].map(card => {
                const total = supervisorTeamRequests.length || 1;
                const pct = Math.round((card.count / total) * 100);
                return (
                  <div
                    key={card.id}
                    className="leave-stat-card"
                    style={{ cursor: 'pointer', borderColor: supervisorFilter === card.filterKey ? card.color : undefined }}
                    onClick={() => setSupervisorFilter(card.filterKey)}
                    title={`Filter by ${card.label}`}
                  >
                    <div className="leave-stat-card__top">
                      <span className="leave-stat-card__dot" style={{ background: card.color }} />
                      <span className="leave-stat-card__label">{card.label}</span>
                    </div>
                    <div className="leave-stat-card__main">
                      <span className="leave-stat-card__bal">{card.count}</span>
                      <span className="leave-stat-card__sub">{card.sub}</span>
                    </div>
                    <div className="leave-stat-card__bar-bg">
                      <div
                        className="leave-stat-card__bar-fill"
                        style={{ width: `${card.id === 'all' ? (supervisorTeamRequests.length > 0 ? 100 : 0) : pct}%`, background: card.color }}
                      />
                    </div>
                    <div className="leave-stat-card__foot">
                      <span>{card.footLeft}</span>
                      <span>{card.id === 'all' ? `${supervisorTeamRequests.length} Total` : `${pct}% of Team`}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="leave-summary-grid">
              {balances.map(item => {
                const remaining = item.allocated - item.used;
                const percentage = Math.round((item.used / item.allocated) * 100);
                return (
                  <div key={item.id} className="leave-stat-card">
                    <div className="leave-stat-card__top">
                      <span className="leave-stat-card__dot" style={{ background: item.color }} />
                      <span className="leave-stat-card__label">{item.label}</span>
                    </div>
                    <div className="leave-stat-card__main">
                      <span className="leave-stat-card__bal">{remaining}</span>
                      <span className="leave-stat-card__sub">/ {item.allocated} days available</span>
                    </div>
                    <div className="leave-stat-card__bar-bg">
                      <div
                        className="leave-stat-card__bar-fill"
                        style={{ width: `${percentage}%`, background: item.color }}
                      />
                    </div>
                    <div className="leave-stat-card__foot">
                      <span>{item.used} Days Used</span>
                      <span>{percentage}% Utilized</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="leave-table-card">
            <div className="leave-table-card__header">
              <div>
                <h3 className="leave-table-card__title">
                  {isEmployee
                    ? 'My Leave Applications & History'
                    : isSupervisor
                    ? 'Supervisor Leave Approvals Queue (Direct Reportees)'
                    : 'Leave Requests & Approvals Queue'
                  }
                </h3>
                <p className="leave-table-card__sub">
                  {isEmployee
                    ? 'Your personal leave submissions, approval status & audit trail'
                    : isSupervisor
                    ? `Showing leave requests submitted by team members reporting to ${currentUser?.name || 'you'}`
                    : 'Real-time workflow approval queue across departments'
                  }
                </p>
              </div>
              <div className="leave-table-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="kb-toggle">
                  <button
                    type="button"
                    className={`kb-toggle-btn ${leaveViewMode === 'kanban' ? 'kb-toggle-btn--active' : ''}`}
                    onClick={() => setLeaveViewMode('kanban')}
                    title="Kanban view"
                  >
                    Kanban
                  </button>
                  <button
                    type="button"
                    className={`kb-toggle-btn ${leaveViewMode === 'list' ? 'kb-toggle-btn--active' : ''}`}
                    onClick={() => setLeaveViewMode('list')}
                    title="List view"
                  >
                    List
                  </button>
                </div>
                {isEmployee ? (
                  <div className="leave-filter-pill">
                    <Filter size={12} /> My Records ({myRequests.length})
                  </div>
                ) : isSupervisor ? (
                  <div className="leave-filter-pill" style={{ background: '#f0fdf4', color: '#166534', borderColor: '#bbf7d0' }}>
                    <Users size={12} /> Team Submissions ({supervisorTeamRequests.length})
                  </div>
                ) : (
                  <div className="leave-filter-pill">
                    <Filter size={12} /> Total Records ({submittedRequests.length})
                  </div>
                )}
              </div>
            </div>

            {isSupervisor && (
              <div style={{ padding: '0 24px 16px', borderBottom: '1px solid #f1f5f9' }}>
                <div className="supervisor-filter-bar">
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--t-text-muted, #64748b)', marginRight: 4 }}>
                    Team Status Filters:
                  </span>
                  {[
                    { key: 'Pending My Approval', label: 'Pending My Approval', count: supervisorTeamRequests.filter(r => r.status === 'Pending Approval').length },
                    { key: 'Approved', label: 'Approved', count: supervisorTeamRequests.filter(r => r.status === 'Approved' || r.status === 'Approved (Regularised)').length },
                    { key: 'Rejected', label: 'Rejected', count: supervisorTeamRequests.filter(r => r.status === 'Rejected').length },
                    { key: 'All Submissions', label: 'All Submissions', count: supervisorTeamRequests.length },
                  ].map(tab => (
                    <button
                      key={tab.key}
                      type="button"
                      className={`supervisor-chip ${supervisorFilter === tab.key ? 'supervisor-chip--active' : ''}`}
                      onClick={() => setSupervisorFilter(tab.key)}
                    >
                      <span>{tab.label}</span>
                      <span className="supervisor-chip-count">{tab.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {leaveViewMode === 'kanban' ? (
              <div style={{ padding: '16px 20px' }}>
                <div className="kb-board">
                  {[
                    { key: 'Pending Approval', label: 'Pending Approval', match: s => s === 'Pending Approval', color: '#f59e0b' },
                    { key: 'Blocked', label: 'Blocked (Regularise)', match: s => s === 'Dates Blocked (Pending Regularisation)', color: '#d97706' },
                    { key: 'Approved', label: 'Approved', match: s => s === 'Approved' || s === 'Approved (Regularised)', color: '#10b981' },
                    { key: 'Rejected', label: 'Rejected', match: s => s === 'Rejected', color: '#ef4444' },
                  ].map(col => {
                    const colReqs = displayedRequests.filter(r => col.match(r.status));
                    return (
                      <div key={col.key} className="kb-col">
                        <div className="kb-col-head">
                          <span className="kb-col-title">
                            <span className="kb-col-dot" style={{ background: col.color }} />
                            {col.label}
                          </span>
                          <span className="kb-col-count">{colReqs.length}</span>
                        </div>
                        <div className="kb-col-body">
                          {colReqs.length === 0 ? (
                            <div className="kb-empty">No requests</div>
                          ) : (
                            colReqs.map(req => (
                              <div key={req.id} className="kb-card">
                                <div className="kb-card-top">
                                  <span className="emp-id-badge">{req.id}</span>
                                  <strong style={{ fontSize: 11.5, color: '#162b57', background: '#f0f5fc', padding: '1px 6px', borderRadius: 4 }}>
                                    {req.days} {req.days === 1 ? 'day' : 'days'}
                                  </strong>
                                </div>
                                {!isEmployee && (
                                  <div className="kb-card-title">{req.employeeName} <span style={{ fontWeight: 500, fontSize: 11.5, color: '#64748b' }}>({req.empId})</span></div>
                                )}
                                <div className="kb-card-meta">
                                  <span>{formatLeaveRangeDDMMYY(req)}</span>
                                  <span>· {req.duration}</span>
                                </div>
                                {isEmployee && req.leaveType && req.leaveType !== 'Pending Employee Selection' && (
                                  <div><span className="leave-tag">{req.leaveType}</span></div>
                                )}
                                <div className="kb-card-sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                  "{req.reason}"
                                </div>
                                {(req.appliedOnBehalf || req.blockedBy) && (
                                  <div style={{ fontSize: 10.5, color: '#64748b' }}>
                                    On behalf: <strong style={{ color: '#334155' }}>{req.appliedByName || req.blockedBy}</strong> ({req.appliedByRole || 'Supervisor'})
                                  </div>
                                )}
                                <div className="kb-card-foot">
                                  <span style={{ fontSize: 11, color: '#64748b' }}>{!isEmployee ? req.department : (req.handoverTo || '—')}</span>
                                  {isEmployee ? (
                                    <div className="action-row">
                                      {req.status === 'Dates Blocked (Pending Regularisation)' && !req.regularised && (
                                        <button type="button" className="btn-action-icon btn-action-icon--regularise" onClick={() => handleOpenRegularise(req)} title="Regularise Blocked Leave">
                                          <FileCheck2 size={14} />
                                        </button>
                                      )}
                                      <button type="button" className="btn-action-icon btn-action-icon--view" onClick={() => setSelectedRequest(req)} title="View Request Details">
                                        <Eye size={14} />
                                      </button>
                                      {req.status === 'Pending Approval' && (
                                        <button type="button" className="btn-action-icon btn-action-icon--edit" onClick={() => handleOpenEdit(req)} title="Edit Application / Withdraw">
                                          <Edit2 size={14} />
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="action-row">
                                      {req.status === 'Pending Approval' ? (
                                        <>
                                          <button type="button" className="btn-approve" onClick={() => handleApprove(req.id)} title="Approve Request">Approve</button>
                                          <button type="button" className="btn-reject" onClick={() => handleReject(req.id)} title="Reject Request">Reject</button>
                                        </>
                                      ) : (
                                        <button type="button" className="btn-action-icon btn-action-icon--view" onClick={() => setSelectedRequest(req)} title="View Request Details">
                                          <Eye size={14} />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
            <div className="leave-table-responsive">
              <table className="leave-custom-table">
                <thead>
                  <tr>
                    {isEmployee ? (
                      <>
                        <th>Request id</th>
                        <th>Leave type</th>
                        <th>Duration & days</th>
                        <th>Reason & handover</th>
                        <th>Attachment</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </>
                    ) : (
                      <>
                        <th>Employee / request id</th>
                        <th>Department</th>
                        <th>Leave days</th>
                        <th>Days</th>
                        <th>Reason & handover</th>
                        <th>Attachment</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {displayedRequests.length === 0 ? (
                    <tr className="leave-empty-row">
                      <td colSpan={isEmployee ? 7 : 8}>
                        <div className="leave-empty-state">
                          <Calendar size={36} />
                          <h4>No Leave Requests Found</h4>
                          <p>
                            {isEmployee
                              ? 'You have no submitted leave applications in this view. Click "Apply for Leave" above to create an entry.'
                              : isSupervisor
                              ? 'No team leave requests match the selected status filter.'
                              : 'Click "Apply for Leave" above to create your first leave request entry.'
                            }
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    displayedRequests.map((req) => (
                      <tr key={req.id}>
                        {isEmployee ? (
                          <td>
                            <span className="emp-id-badge">{req.id}</span>
                          </td>
                        ) : (
                          <td>
                            <div className="emp-cell">
                              <div className="emp-cell-avatar">
                                {req.employeeName.charAt(0)}
                              </div>
                              <div>
                                <div className="emp-cell-name">{req.employeeName}</div>
                                <div className="emp-cell-id">{req.id} • {req.empId}</div>
                              </div>
                            </div>
                          </td>
                        )}
                        {!isEmployee && (
                          <td>
                            <span className="dept-tag">{req.department}</span>
                          </td>
                        )}
                        {isEmployee && (
                          <td>
                            <span className="leave-tag">{req.leaveType}</span>
                          </td>
                        )}
                        {isEmployee ? (
                          <td>
                            <div className="duration-cell">
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                <span className="date-range">{formatLeaveRangeDDMMYY(req)}</span>
                                <strong style={{
                                  color: 'var(--navy-700, #162b57)',
                                  background: 'var(--navy-50, #f0f5fc)',
                                  border: '1px solid var(--navy-200, #a8c0eb)',
                                  padding: '1px 6px',
                                  borderRadius: 4,
                                  fontSize: 11.5
                                }}>
                                  {req.days} {req.days === 1 ? 'day' : 'days'}
                                </strong>
                              </div>
                              <div className="mode-sub">{req.duration}</div>
                            </div>
                          </td>
                        ) : (
                          <>
                            <td>
                              <div className="duration-cell">
                                <div className="date-range">{formatLeaveRangeDDMMYY(req)}</div>
                                <div className="mode-sub">{req.duration}</div>
                              </div>
                            </td>
                            <td>
                              <strong>{req.days}d</strong>
                            </td>
                          </>
                        )}
                        <td>
                          <div className="reason-cell">
                            <div className="reason-text" title={req.reason}>"{req.reason}"</div>
                            <div className="handover-sub">
                              Handover: <span>{req.handoverTo}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          {req.attachmentName ? (
                            <div
                              className="file-badge"
                              title={req.attachmentName}
                              onClick={() => setSelectedRequest(req)}
                              role="button"
                              tabIndex={0}
                            >
                              <Paperclip size={12} />
                              <span>{req.attachmentName}</span>
                            </div>
                          ) : (
                            <span className="no-file-text">None</span>
                          )}
                        </td>
                        <td>
                          <span className={`status-pill ${
                            req.status === 'Approved' || req.status === 'Approved (Regularised)' ? 'status-approved' :
                            req.status === 'Dates Blocked (Pending Regularisation)' ? 'status-blocked' :
                            req.status === 'Pending Approval' ? 'status-pending' : 'status-rejected'
                          }`}>
                            {req.status === 'Dates Blocked (Pending Regularisation)' ? '⚠️ Blocked (Action Req.)' : req.status}
                          </span>
                          {(req.appliedOnBehalf || req.blockedBy) && (
                            <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 4 }}>
                              On behalf: <strong style={{ color: '#334155' }}>{req.appliedByName || req.blockedBy}</strong> ({req.appliedByRole || 'Supervisor'})
                            </div>
                          )}
                        </td>
                        <td>
                          {isEmployee ? (
                            <div className="action-row">
                              {req.status === 'Dates Blocked (Pending Regularisation)' && !req.regularised && (
                                <button
                                  type="button"
                                  className="btn-action-icon btn-action-icon--regularise"
                                  onClick={() => handleOpenRegularise(req)}
                                  title="Regularise Blocked Leave"
                                >
                                  <FileCheck2 size={14} />
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn-action-icon btn-action-icon--view"
                                onClick={() => setSelectedRequest(req)}
                                title="View Request Details"
                              >
                                <Eye size={14} />
                              </button>
                              {req.status === 'Pending Approval' && (
                                <button
                                  type="button"
                                  className="btn-action-icon btn-action-icon--edit"
                                  onClick={() => handleOpenEdit(req)}
                                  title="Edit Application / Withdraw"
                                >
                                  <Edit2 size={14} />
                                </button>
                              )}
                            </div>
                          ) : (
                            <div className="action-row">
                              {req.status === 'Dates Blocked (Pending Regularisation)' && (
                                <span className="manager-blocked-tag" title="Dates were reserved via emergency phone call intake">
                                  <PhoneCall size={11} /> Blocked via Call
                                </span>
                              )}
                              {req.status === 'Pending Approval' ? (
                                <>
                                  <button
                                    type="button"
                                    className="btn-approve"
                                    onClick={() => handleApprove(req.id)}
                                    title="Approve Request"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-reject"
                                    onClick={() => handleReject(req.id)}
                                    title="Reject Request"
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="btn-action-icon btn-action-icon--view"
                                  onClick={() => setSelectedRequest(req)}
                                  title="View Request Details"
                                >
                                  <Eye size={14} />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            )}
          </div>
        </>
      )}

      {/* ─── Manager On-Behalf Emergency Block Modal ─── */}
      {showBlockModal && (
        <div className="leave-modal-backdrop" onClick={() => setShowBlockModal(false)}>
          <div className="leave-block-modal" onClick={e => e.stopPropagation()}>
            <div className="leave-block-header">
              <div className="leave-block-icon-wrap">
                <PhoneCall size={20} color="#b45309" />
              </div>
              <div style={{ flex: 1 }}>
                <h3 className="leave-block-title">Block Emergency Leave for Employee</h3>
                <p className="leave-block-sub">
                  Record emergency leave on behalf of an employee who phoned in outside office premises.
                </p>
              </div>
              <button className="leave-modal-close" onClick={() => setShowBlockModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="leave-block-notice">
              <ShieldAlert size={16} />
              <span>
                <strong>Office-Premise Offline Guard:</strong> Dates will be blocked immediately in system attendance and team roster. When the employee returns to the office, they must regularise this entry with their reason and medical/proof documents.
              </span>
            </div>

            <form onSubmit={handleManagerBlockLeave} className="leave-block-form">
              <div className="leave-block-grid">
                <div className="leave-field">
                  <label className="leave-label">Select Employee *</label>
                  <select
                    className="leave-input"
                    value={blockEmpId}
                    onChange={e => setBlockEmpId(e.target.value)}
                    required
                  >
                    {ALL_STAFF_MEMBERS.map(staff => (
                      <option key={staff.empId} value={staff.empId}>
                        {staff.name} ({staff.empId}) — {staff.dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="leave-field">
                  <label className="leave-label">Leave Classification *</label>
                  <select
                    className="leave-input"
                    value={blockLeaveType}
                    onChange={e => setBlockLeaveType(e.target.value)}
                    required
                  >
                    <option value="Sick Leave (SL)">Sick Leave (SL) — Emergency / Medical</option>
                    <option value="Casual Leave (CL)">Casual Leave (CL) — Family / Urgent</option>
                    <option value="Unplanned Leave">Unplanned / Special Emergency Leave</option>
                  </select>
                </div>

                <div className="leave-field">
                  <label className="leave-label">From Date *</label>
                  <input
                    type="date"
                    className="leave-input"
                    value={blockFromDate}
                    onChange={e => setBlockFromDate(e.target.value)}
                    required
                  />
                </div>

                <div className="leave-field">
                  <label className="leave-label">To Date *</label>
                  <input
                    type="date"
                    className="leave-input"
                    value={blockToDate}
                    onChange={e => setBlockToDate(e.target.value)}
                    required
                  />
                </div>

                <div className="leave-field">
                  <label className="leave-label">Duration Mode</label>
                  <select
                    className="leave-input"
                    value={blockDuration}
                    onChange={e => setBlockDuration(e.target.value)}
                  >
                    <option value="Full Day">Full Day</option>
                    <option value="Half Day (First Half)">Half Day (First Half)</option>
                    <option value="Half Day (Second Half)">Half Day (Second Half)</option>
                  </select>
                </div>

                <div className="leave-field">
                  <label className="leave-label">Authorized By (Manager)</label>
                  <input
                    type="text"
                    className="leave-input"
                    value={currentUser.name || 'Reporting Manager'}
                    readOnly
                    disabled
                  />
                </div>
              </div>

              <div className="leave-field" style={{ marginTop: 14 }}>
                <label className="leave-label">Emergency Phone Call Log / Manager's Notes *</label>
                <textarea
                  className="leave-input leave-textarea"
                  rows={3}
                  value={blockNote}
                  onChange={e => setBlockNote(e.target.value)}
                  placeholder="Record what the employee stated over the emergency phone call..."
                  required
                />
              </div>

              <div className="leave-modal-footer">
                <button
                  type="button"
                  className="dash-btn-ghost"
                  onClick={() => setShowBlockModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="leave-btn-primary" style={{ background: '#d97706' }}>
                  <Lock size={14} /> Block Leave Dates for Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Regularisation now opens the main Apply Leave form directly with prefilled data */}

      {/* ─── View Request Details Modal ─── */}
      {selectedRequest && (
        <div className="leave-modal-backdrop" onClick={() => setSelectedRequest(null)}>
          <div className="leave-details-modal" onClick={e => e.stopPropagation()}>
            <div className="leave-details-header">
              <div>
                <span className={`status-pill ${
                  selectedRequest.status === 'Approved' ? 'status-approved' :
                  selectedRequest.status === 'Pending Approval' ? 'status-pending' : 'status-rejected'
                }`}>
                  {selectedRequest.status}
                </span>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginTop: 8, color: '#0f172a' }}>
                  {selectedRequest.leaveType} · {selectedRequest.days} {selectedRequest.days === 1 ? 'Day' : 'Days'}
                </h3>
                <p style={{ fontSize: 12, color: '#64748b' }}>Reference ID: {selectedRequest.id}</p>
              </div>
              <button className="leave-modal-close" onClick={() => setSelectedRequest(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="leave-details-body">
              <div className="leave-details-grid">
                <div>
                  <label className="details-lbl">Employee</label>
                  <p className="details-val">{selectedRequest.employeeName} ({selectedRequest.empId})</p>
                </div>
                <div>
                  <label className="details-lbl">Department</label>
                  <p className="details-val">{selectedRequest.department}</p>
                </div>
                <div>
                  <label className="details-lbl">Dates & Duration</label>
                  <p className="details-val">{selectedRequest.dates} ({selectedRequest.duration})</p>
                </div>
                <div>
                  <label className="details-lbl">Reporting Manager</label>
                  <p className="details-val">{selectedRequest.manager}</p>
                </div>
                <div>
                  <label className="details-lbl">Work Handover Colleague</label>
                  <p className="details-val">{selectedRequest.handoverTo}</p>
                </div>
                <div>
                  <label className="details-lbl">Emergency Contact</label>
                  <p className="details-val">{selectedRequest.emergencyPhone}</p>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <label className="details-lbl">Full Stated Reason</label>
                <div className="details-reason-box">
                  "{selectedRequest.reason}"
                </div>
              </div>

              {selectedRequest.attachmentName && (
                <div style={{ marginTop: 14 }}>
                  <label className="details-lbl">Supporting Document / Proof</label>
                  <div className="file-badge file-badge--lg">
                    <Paperclip size={14} />
                    <span>{selectedRequest.attachmentName} ({selectedRequest.attachmentSize || 'Uploaded'})</span>
                  </div>
                </div>
              )}

              {(selectedRequest.appliedOnBehalf || selectedRequest.blockedBy) && (
                <div
                  style={{
                    marginTop: 14,
                    padding: '10px 14px',
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    borderRadius: 10,
                    fontSize: 12.5,
                    color: '#92400e',
                  }}
                >
                  <strong>Submitted On Behalf By:</strong>{' '}
                  {selectedRequest.appliedByName || selectedRequest.blockedBy}
                  {selectedRequest.appliedById ? ` (${selectedRequest.appliedById})` : ''} ·{' '}
                  <strong>{selectedRequest.appliedByRole || 'Supervisor'}</strong>
                  {selectedRequest.blockedOn ? ` on ${selectedRequest.blockedOn}` : ''}
                </div>
              )}

              <div className="details-audit-trail">
                <CheckCircle2 size={14} style={{ color: '#10b981' }} />
                <span>Submitted on {selectedRequest.submittedOn || selectedRequest.blockedOn} · WhatsApp & Email notifications triggered</span>
              </div>
            </div>

            <div className="leave-details-footer">
              <button className="dash-btn-ghost" onClick={() => setSelectedRequest(null)}>
                Close
              </button>
              {isEmployee && selectedRequest.status === 'Pending Approval' && (
                <>
                  <button
                    type="button"
                    className="btn-edit-leave"
                    style={{ padding: '8px 14px', fontSize: 13 }}
                    onClick={() => {
                      const req = selectedRequest;
                      setSelectedRequest(null);
                      handleOpenEdit(req);
                    }}
                  >
                    <Edit2 size={13} /> Edit Application
                  </button>
                  <button
                    type="button"
                    className="btn-withdraw"
                    style={{ padding: '8px 14px', fontSize: 13 }}
                    onClick={() => handleWithdrawRequest(selectedRequest.id)}
                  >
                    <Trash2 size={14} /> Withdraw Application
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Employee Edit Leave Application Modal ─── */}
      {editingRequest && (
        <div className="leave-modal-backdrop" onClick={() => setEditingRequest(null)}>
          <div className="leave-edit-modal" onClick={e => e.stopPropagation()}>
            <div className="leave-edit-header">
              <div className="leave-edit-icon-wrap">
                <Edit2 size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--t-text-title, #0f172a)' }}>
                  Edit Pending Leave Application
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--t-text-muted, #64748b)' }}>
                  Ref: <strong>{editingRequest.id}</strong> · Modify your application before manager decision
                </p>
              </div>
              <button
                type="button"
                className="leave-modal-close"
                onClick={() => setEditingRequest(null)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="leave-edit-body">
                <div className="leave-edit-meta-banner">
                  <div>
                    <span>Applicant: </span>
                    <strong>{editingRequest.employeeName} ({editingRequest.empId})</strong>
                  </div>
                  <div>
                    <span>Dept: </span>
                    <strong>{editingRequest.department}</strong>
                  </div>
                  <div>
                    <span>Status: </span>
                    <span className="status-pill status-pending" style={{ fontSize: 11, padding: '2px 8px' }}>
                      {editingRequest.status}
                    </span>
                  </div>
                </div>

                <div className="leave-form-grid" style={{ marginTop: 4 }}>
                  <div className="leave-field">
                    <label>Leave Type <span className="req-star">*</span></label>
                    <select
                      className={`leave-select ${editFormErrors.leaveType ? 'input-error' : ''}`}
                      value={editLeaveType}
                      onChange={e => setEditLeaveType(e.target.value)}
                    >
                      <option value="Casual Leave (CL)">Casual Leave (CL)</option>
                      <option value="Sick Leave (SL)">Sick Leave (SL)</option>
                      <option value="Earned Leave (EL)">Earned Leave (EL)</option>
                      <option value="Maternity/Paternity">Maternity/Paternity</option>
                      <option value="Compensatory Off">Compensatory Off</option>
                    </select>
                    {editFormErrors.leaveType && <span className="err-msg">{editFormErrors.leaveType}</span>}
                  </div>

                  <div className="leave-field">
                    <label>Duration Mode <span className="req-star">*</span></label>
                    <select
                      className="leave-select"
                      value={editDuration}
                      onChange={e => setEditDuration(e.target.value)}
                    >
                      <option value="Full Day">Full Day</option>
                      <option value="Half Day - First Half">Half Day - First Half</option>
                      <option value="Half Day - Second Half">Half Day - Second Half</option>
                    </select>
                  </div>

                  <div className="leave-field">
                    <label>From Date <span className="req-star">*</span></label>
                    <input
                      type="date"
                      className={`leave-input ${editFormErrors.fromDate ? 'input-error' : ''}`}
                      value={editFromDate}
                      onChange={e => setEditFromDate(e.target.value)}
                    />
                    {editFormErrors.fromDate && <span className="err-msg">{editFormErrors.fromDate}</span>}
                  </div>

                  <div className="leave-field">
                    <label>To Date <span className="req-star">*</span></label>
                    <input
                      type="date"
                      className={`leave-input ${editFormErrors.toDate ? 'input-error' : ''}`}
                      value={editToDate}
                      min={editFromDate}
                      onChange={e => setEditToDate(e.target.value)}
                    />
                    {editFormErrors.toDate && <span className="err-msg">{editFormErrors.toDate}</span>}
                  </div>
                </div>

                <div style={{ background: '#f1f5f9', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Recalculated Duration:</span>
                  <span style={{ fontWeight: 700, color: 'var(--t-primary, #059669)', fontSize: 14 }}>
                    {calculateEditDays()} {calculateEditDays() === 1 ? 'Day' : 'Days'} ({editDuration})
                  </span>
                </div>

                <div className="leave-field">
                  <label>Reason for Leave <span className="req-star">*</span></label>
                  <textarea
                    rows={3}
                    className={`leave-textarea ${editFormErrors.reason ? 'input-error' : ''}`}
                    value={editReason}
                    onChange={e => setEditReason(e.target.value)}
                    placeholder="Provide justification or reason for this leave application..."
                  />
                  {editFormErrors.reason && <span className="err-msg">{editFormErrors.reason}</span>}
                </div>

                <div className="leave-form-grid">
                  <div className="leave-field">
                    <label>Work Handover Colleague <span className="req-star">*</span></label>
                    <input
                      type="text"
                      className={`leave-input ${editFormErrors.handoverTo ? 'input-error' : ''}`}
                      value={editHandover}
                      onChange={e => setEditHandover(e.target.value)}
                      placeholder="Colleague taking over tasks"
                    />
                    {editFormErrors.handoverTo && <span className="err-msg">{editFormErrors.handoverTo}</span>}
                  </div>

                  <div className="leave-field">
                    <label>Emergency Contact Phone <span className="req-star">*</span></label>
                    <input
                      type="text"
                      className={`leave-input ${editFormErrors.emergencyPhone ? 'input-error' : ''}`}
                      value={editEmergencyPhone}
                      onChange={e => setEditEmergencyPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                    {editFormErrors.emergencyPhone && <span className="err-msg">{editFormErrors.emergencyPhone}</span>}
                  </div>
                </div>

                <div className="leave-field">
                  <label>Supporting Document / Attachment</label>
                  {editAttachment ? (
                    <div className="file-preview-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Paperclip size={15} color="#2563eb" />
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{editAttachment.name}</span>
                        <span style={{ fontSize: 11, color: '#64748b' }}>({editAttachment.size})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditAttachment(null);
                          if (editFileInputRef.current) editFileInputRef.current.value = '';
                        }}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <input
                        type="file"
                        ref={editFileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleEditFileChange}
                      />
                      <button
                        type="button"
                        className="leave-btn-outline"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => editFileInputRef.current?.click()}
                      >
                        <UploadCloud size={14} /> Upload New Document / Prescription
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="leave-details-footer" style={{ borderTop: '1px solid #e2e8f0', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn-withdraw"
                  style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '7px 14px', borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
                  onClick={() => {
                    const idToWithdraw = editingRequest.id;
                    setEditingRequest(null);
                    handleWithdrawRequest(idToWithdraw);
                  }}
                  title="Withdraw this pending request"
                >
                  <Trash2 size={13} /> Withdraw Application
                </button>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="dash-btn-ghost"
                    onClick={() => setEditingRequest(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="leave-btn-primary"
                    style={{ minWidth: 130 }}
                  >
                    <CheckCircle2 size={15} /> Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
