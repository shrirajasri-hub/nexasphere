// src/utils/timesheetStore.js
// Centralized store, calculations, and mock data for Timesheet Management & Approval

const STORAGE_KEY = 'nexa_timesheets';
export const TIMESHEETS_UPDATED_EVENT = 'nexa_timesheets_updated';

export const TIMESHEET_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Rejected',
  'Resubmitted',
];

export const STATUS_STYLE_MAP = {
  Approved: {
    color: '#047857',
    bg: '#ecfdf5',
    border: '#a7f3d0',
    dot: '#10b981',
    group: 'approved',
  },
  Submitted: {
    color: '#b45309',
    bg: '#fffbeb',
    border: '#fde68a',
    dot: '#f59e0b',
    group: 'pending',
  },
  'Under Review': {
    color: '#b45309',
    bg: '#fef3c7',
    border: '#fcd34d',
    dot: '#d97706',
    group: 'pending',
  },
  Resubmitted: {
    color: '#92400e',
    bg: '#fffbeb',
    border: '#fbbf24',
    dot: '#f59e0b',
    group: 'pending',
  },
  Rejected: {
    color: '#b91c1c',
    bg: '#fef2f2',
    border: '#fecaca',
    dot: '#ef4444',
    group: 'rejected',
  },
  Draft: {
    color: '#475569',
    bg: '#f1f5f9',
    border: '#cbd5e1',
    dot: '#64748b',
    group: 'draft',
  },
};

export function isEditableStatus(status) {
  return status === 'Draft' || status === 'Rejected';
}

export function isPendingStatus(status) {
  return status === 'Submitted' || status === 'Under Review' || status === 'Resubmitted';
}

// Date helper: ISO YYYY-MM-DD for N days ago
function isoDaysAgo(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

// Format YYYY-MM-DD to dd/mm/yy (consistent with HRMS app convention)
export function formatDateDDMMYY(dateStr) {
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
}

export function formatTimestamp(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return String(ts);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yy} ${hh}:${min}`;
}

// Calculate net working hours from start time, end time, and break duration (minutes)
export function calculateWorkingHours(startTime, endTime, breakDuration = 0) {
  if (!startTime || !endTime) {
    return { valid: false, hoursDecimal: 0, netMinutes: 0, formatted: '0.00 hrs', formattedHM: '0h 00m', error: '' };
  }
  const [sh, sm] = String(startTime).split(':').map(Number);
  const [eh, em] = String(endTime).split(':').map(Number);
  if ([sh, sm, eh, em].some(n => Number.isNaN(n))) {
    return { valid: false, hoursDecimal: 0, netMinutes: 0, formatted: '0.00 hrs', formattedHM: '0h 00m', error: 'Invalid time format' };
  }
  const startMins = sh * 60 + sm;
  const endMins = eh * 60 + em;
  if (endMins <= startMins) {
    return {
      valid: false,
      hoursDecimal: 0,
      netMinutes: 0,
      formatted: '0.00 hrs',
      formattedHM: '0h 00m',
      error: 'End time must be later than start time',
    };
  }
  const breakMins = Math.max(0, parseInt(breakDuration, 10) || 0);
  const netMinutes = endMins - startMins - breakMins;
  if (netMinutes <= 0) {
    return {
      valid: false,
      hoursDecimal: 0,
      netMinutes: 0,
      formatted: '0.00 hrs',
      formattedHM: '0h 00m',
      error: 'Break duration exceeds or equals shift duration',
    };
  }
  const hoursDecimal = Math.round((netMinutes / 60) * 100) / 100;
  const h = Math.floor(netMinutes / 60);
  const m = netMinutes % 60;
  return {
    valid: true,
    hoursDecimal,
    netMinutes,
    formatted: `${hoursDecimal.toFixed(2)} hrs`,
    formattedHM: `${h}h ${String(m).padStart(2, '0')}m`,
    error: '',
  };
}

export function formatHours(hrs) {
  const num = Number(hrs) || 0;
  return `${num.toFixed(2)} hrs`;
}

// Calendar helpers for KPI calculations
export function isInCurrentWeek(dateStr) {
  if (!dateStr) return false;
  const target = new Date(`${dateStr}T12:00:00`);
  if (isNaN(target.getTime())) return false;
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  // Start of current week (Monday)
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() + diffToMon);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  return target >= weekStart && target <= weekEnd;
}

export function isInCurrentMonth(dateStr) {
  if (!dateStr) return false;
  const target = new Date(`${dateStr}T12:00:00`);
  if (isNaN(target.getTime())) return false;
  const now = new Date();
  return target.getFullYear() === now.getFullYear() && target.getMonth() === now.getMonth();
}

export const INITIAL_TIMESHEETS = [
  {
    id: 'TS-2026-101',
    employeeId: 'EMP-2041',
    employeeName: 'Priya Sundaram',
    department: 'Design & UX',
    designation: 'Senior Product Designer',
    projectId: 'PRJ-101',
    projectCode: 'ALA-2026',
    projectName: 'Automation Line A',
    taskId: 'TSK-101',
    taskName: 'Design High-Contrast Operator Warning & E-Stop States',
    workDate: isoDaysAgo(0),
    startTime: '09:00',
    endTime: '18:00',
    breakDuration: 60,
    totalHours: 8.0,
    workDescription: 'Designed high-contrast amber/red E-Stop alert overlays, ISA-101 state machine transitions, and validated color contrast ratios on HMI panel prototypes.',
    attachment: { name: 'EStop_HMI_States_v2.pdf', size: '1.8 MB' },
    status: 'Draft',
    submittedDate: null,
    reviewerName: 'Vikram Malhotra',
    managerComments: '',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-101-1',
        action: 'Saved as Draft',
        actorName: 'Priya Sundaram',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(0)}T17:45:00`,
        comment: 'Initial draft logged before finalizing attachment checklist.',
        statusAfter: 'Draft',
      },
    ],
  },
  {
    id: 'TS-2026-102',
    employeeId: 'EMP-2041',
    employeeName: 'Priya Sundaram',
    department: 'Design & UX',
    designation: 'Senior Product Designer',
    projectId: 'PRJ-101',
    projectCode: 'ALA-2026',
    projectName: 'Automation Line A',
    taskId: 'TSK-102',
    taskName: 'HMI Safety Interlock Wireframe Review with Plant Lead',
    workDate: isoDaysAgo(1),
    startTime: '09:30',
    endTime: '18:00',
    breakDuration: 45,
    totalHours: 7.75,
    workDescription: 'Conducted plant walkthrough with safety compliance engineer, documented operator confirmation dialog flows, and updated alarm acknowledgment screen.',
    attachment: { name: 'Safety_Interlock_Signoff.png', size: '640 KB' },
    status: 'Submitted',
    submittedDate: isoDaysAgo(1),
    reviewerName: 'Vikram Malhotra',
    managerComments: '',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-102-1',
        action: 'Submitted for Approval',
        actorName: 'Priya Sundaram',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(1)}T18:15:00`,
        comment: 'Submitted end-of-day effort for HMI safety interlock review.',
        statusAfter: 'Submitted',
      },
    ],
  },
  {
    id: 'TS-2026-103',
    employeeId: 'EMP-2041',
    employeeName: 'Priya Sundaram',
    department: 'Design & UX',
    designation: 'Senior Product Designer',
    projectId: 'PRJ-102',
    projectCode: 'VIS-2026',
    projectName: 'Vision Inspection System',
    taskId: 'TSK-104',
    taskName: 'Camera Lighting Rig Defect Threshold UI Calibration View',
    workDate: isoDaysAgo(2),
    startTime: '09:00',
    endTime: '17:30',
    breakDuration: 30,
    totalHours: 8.0,
    workDescription: 'Built side-by-side optical defect heat map viewer allowing QA operators to tune pixel sensitivity thresholds cleanly.',
    attachment: null,
    status: 'Under Review',
    submittedDate: isoDaysAgo(2),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Checking alignment with Vision QA sprint estimates.',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-103-1',
        action: 'Submitted for Approval',
        actorName: 'Priya Sundaram',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(2)}T17:45:00`,
        comment: 'Completed defect UI threshold calibration views.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-103-2',
        action: 'Marked Under Review',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(1)}T10:20:00`,
        comment: 'Checking alignment with Vision QA sprint estimates.',
        statusAfter: 'Under Review',
      },
    ],
  },
  {
    id: 'TS-2026-104',
    employeeId: 'EMP-2041',
    employeeName: 'Priya Sundaram',
    department: 'Design & UX',
    designation: 'Senior Product Designer',
    projectId: 'PRJ-104',
    projectCode: 'PMD-2026',
    projectName: 'Production MIS Dashboard',
    taskId: 'TSK-109',
    taskName: 'Accessibility Audit (WCAG 2.1) for Plant Operator Terminals',
    workDate: isoDaysAgo(3),
    startTime: '09:00',
    endTime: '18:30',
    breakDuration: 60,
    totalHours: 8.5,
    workDescription: 'Completed WCAG 2.1 Level AA touch-target audit across 14 operator terminal views and verified leather safety glove ergonomics.',
    attachment: { name: 'WCAG_Terminal_Audit_Report.pdf', size: '2.1 MB' },
    status: 'Approved',
    submittedDate: isoDaysAgo(3),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Thorough audit report and verified signoff with EHS team. Approved.',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-104-1',
        action: 'Submitted for Approval',
        actorName: 'Priya Sundaram',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(3)}T18:40:00`,
        comment: 'Attached finalized WCAG 2.1 accessibility checklist.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-104-2',
        action: 'Approved',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(2)}T11:05:00`,
        comment: 'Thorough audit report and verified signoff with EHS team. Approved.',
        statusAfter: 'Approved',
      },
    ],
  },
  {
    id: 'TS-2026-105',
    employeeId: 'EMP-2041',
    employeeName: 'Priya Sundaram',
    department: 'Design & UX',
    designation: 'Senior Product Designer',
    projectId: 'PRJ-103',
    projectCode: 'TLC-2026',
    projectName: 'Tool Life & Calibration Tracking',
    taskId: 'TSK-107',
    taskName: 'Mobile Calibration Scanner UX Prototype & QR Flow',
    workDate: isoDaysAgo(4),
    startTime: '09:00',
    endTime: '19:00',
    breakDuration: 30,
    totalHours: 9.5,
    workDescription: 'Prototyped handheld RFID/QR calibration scan screens and offline retry flow.',
    attachment: null,
    status: 'Rejected',
    submittedDate: isoDaysAgo(4),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Please break out overtime justification or adjust break duration (60 mins lunch break was missed) and attach prototype link/screenshot.',
    rejectionReason: 'Break duration appears under-reported for a 10-hour shift and task deliverables link is missing.',
    correctionRequested: true,
    approvalHistory: [
      {
        id: 'AH-105-1',
        action: 'Submitted for Approval',
        actorName: 'Priya Sundaram',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(4)}T19:15:00`,
        comment: 'Logged calibration scanner prototype work.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-105-2',
        action: 'Rejected',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(3)}T09:50:00`,
        comment: 'Break duration appears under-reported for a 10-hour shift and task deliverables link is missing.',
        statusAfter: 'Rejected',
      },
    ],
  },
  {
    id: 'TS-2026-106',
    employeeId: 'EMP-2041',
    employeeName: 'Priya Sundaram',
    department: 'Design & UX',
    designation: 'Senior Product Designer',
    projectId: 'PRJ-101',
    projectCode: 'ALA-2026',
    projectName: 'Automation Line A',
    taskId: 'TSK-103',
    taskName: 'Alarm Banner Responsive Grid & Shift Handover Summary',
    workDate: isoDaysAgo(5),
    startTime: '09:30',
    endTime: '18:00',
    breakDuration: 60,
    totalHours: 7.5,
    workDescription: 'Updated shift handover alarm summary cards with priority color tokens and verified responsive tablet layout at 1024px.',
    attachment: { name: 'Shift_Handover_Specs_v2.pdf', size: '950 KB' },
    status: 'Resubmitted',
    submittedDate: isoDaysAgo(2),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Corrected break duration to 60 mins and clarified handover layout scope per prior feedback.',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-106-1',
        action: 'Submitted for Approval',
        actorName: 'Priya Sundaram',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(5)}T18:10:00`,
        comment: 'Initial submission for alarm grid task.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-106-2',
        action: 'Correction Requested',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(4)}T11:30:00`,
        comment: 'Please include break duration and attach updated tablet mockup specs.',
        statusAfter: 'Rejected',
      },
      {
        id: 'AH-106-3',
        action: 'Resubmitted',
        actorName: 'Priya Sundaram',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(2)}T14:25:00`,
        comment: 'Corrected break duration to 60 mins and attached Shift_Handover_Specs_v2.pdf.',
        statusAfter: 'Resubmitted',
      },
    ],
  },
  {
    id: 'TS-2026-107',
    employeeId: 'EMP00101',
    employeeName: 'Aarav Sharma',
    department: 'Engineering',
    designation: 'Senior Lead Architect',
    projectId: 'PRJ-101',
    projectCode: 'ALA-2026',
    projectName: 'Automation Line A',
    taskId: 'TSK-103',
    taskName: 'Siemens S7-1500 OPC-UA Telemetry Driver & Keepalive',
    workDate: isoDaysAgo(1),
    startTime: '09:00',
    endTime: '18:30',
    breakDuration: 45,
    totalHours: 8.75,
    workDescription: 'Implemented deterministic OPC-UA subscription reconnect loop and stress-tested 2,000 tags/sec burst load against plant PLC.',
    attachment: { name: 'OPCUA_LoadTest_Trace.csv', size: '420 KB' },
    status: 'Submitted',
    submittedDate: isoDaysAgo(1),
    reviewerName: 'Vikram Malhotra',
    managerComments: '',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-107-1',
        action: 'Submitted for Approval',
        actorName: 'Aarav Sharma',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(1)}T19:00:00`,
        comment: 'OPC-UA driver load testing completed.',
        statusAfter: 'Submitted',
      },
    ],
  },
  {
    id: 'TS-2026-108',
    employeeId: 'EMP-1082',
    employeeName: 'Arun Kumar',
    department: 'Production',
    designation: 'Robotics & Automation Lead',
    projectId: 'PRJ-102',
    projectCode: 'VIS-2026',
    projectName: 'Vision Inspection System',
    taskId: 'TSK-105',
    taskName: 'Deep Learning Edge Inference Latency Benchmarking',
    workDate: isoDaysAgo(2),
    startTime: '08:45',
    endTime: '17:30',
    breakDuration: 45,
    totalHours: 8.0,
    workDescription: 'Quantized YOLOv8-nano defect model to FP16 TensorRT engine; measured 9.4ms average inference frame latency on Jetson Orin.',
    attachment: { name: 'TensorRT_Benchmark_FP16.pdf', size: '1.1 MB' },
    status: 'Under Review',
    submittedDate: isoDaysAgo(2),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Verifying 12ms PLC reject window margin with QA lead.',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-108-1',
        action: 'Submitted for Approval',
        actorName: 'Arun Kumar',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(2)}T17:50:00`,
        comment: 'Edge inference latency report uploaded.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-108-2',
        action: 'Marked Under Review',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(1)}T15:10:00`,
        comment: 'Verifying 12ms PLC reject window margin with QA lead.',
        statusAfter: 'Under Review',
      },
    ],
  },
  {
    id: 'TS-2026-109',
    employeeId: 'EMP-3012',
    employeeName: 'Meena Ramesh',
    department: 'Quality',
    designation: 'QA Validation Specialist',
    projectId: 'PRJ-103',
    projectCode: 'TLC-2026',
    projectName: 'Tool Life & Calibration Tracking',
    taskId: 'TSK-108',
    taskName: 'Digital Calibration Report Template & PDF Engine',
    workDate: isoDaysAgo(3),
    startTime: '09:15',
    endTime: '17:45',
    breakDuration: 30,
    totalHours: 8.0,
    workDescription: 'Finalized NABL ISO-17025 certificate sections, SHA-256 verification footer, and automated QR signature validation.',
    attachment: { name: 'NABL_Cert_Sample_v3.pdf', size: '830 KB' },
    status: 'Approved',
    submittedDate: isoDaysAgo(3),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Approved — ready for staging QA print run.',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-109-1',
        action: 'Submitted for Approval',
        actorName: 'Meena Ramesh',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(3)}T18:00:00`,
        comment: 'NABL template ready for signoff.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-109-2',
        action: 'Approved',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(2)}T09:40:00`,
        comment: 'Approved — ready for staging QA print run.',
        statusAfter: 'Approved',
      },
    ],
  },
  {
    id: 'TS-2026-110',
    employeeId: 'EMP-2098',
    employeeName: 'Vignesh M.',
    department: 'Maintenance',
    designation: 'Plant Maintenance Engineer',
    projectId: 'PRJ-105',
    projectCode: 'SWI-2026',
    projectName: 'Smart Warehouse IoT Integration',
    taskId: 'TSK-111',
    taskName: 'BLE Beacon Grid Survey & Signal Attenuation Mapping',
    workDate: isoDaysAgo(4),
    startTime: '08:30',
    endTime: '17:00',
    breakDuration: 30,
    totalHours: 8.0,
    workDescription: 'Surveyed steel pallet bays C1-C6 and recorded RSSI signal floor attenuation across 36 gateway anchor points.',
    attachment: null,
    status: 'Resubmitted',
    submittedDate: isoDaysAgo(1),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Resubmitted with gateway zone coordinates as requested.',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-110-1',
        action: 'Submitted for Approval',
        actorName: 'Vignesh M.',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(4)}T17:20:00`,
        comment: 'Initial beacon survey hours.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-110-2',
        action: 'Rejected',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(3)}T13:15:00`,
        comment: 'Please specify exact warehouse bay IDs covered in the description.',
        statusAfter: 'Rejected',
      },
      {
        id: 'AH-110-3',
        action: 'Resubmitted',
        actorName: 'Vignesh M.',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(1)}T09:10:00`,
        comment: 'Added bay IDs C1-C6 and 36 gateway count.',
        statusAfter: 'Resubmitted',
      },
    ],
  },
  {
    id: 'TS-2026-111',
    employeeId: 'EMP00101',
    employeeName: 'Aarav Sharma',
    department: 'Engineering',
    designation: 'Senior Lead Architect',
    projectId: 'PRJ-104',
    projectCode: 'PMD-2026',
    projectName: 'Production MIS Dashboard',
    taskId: 'TSK-110',
    taskName: 'MQTT Broker Deployment & Plant Network Firewall Rules',
    workDate: isoDaysAgo(6),
    startTime: '09:00',
    endTime: '17:30',
    breakDuration: 30,
    totalHours: 8.0,
    workDescription: 'Configured clustered EMQX MQTT nodes with mutual TLS on OT VLAN and validated 50k msg/sec throughput.',
    attachment: { name: 'EMQX_Cluster_Firewall.txt', size: '18 KB' },
    status: 'Approved',
    submittedDate: isoDaysAgo(6),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Clean OT VLAN isolation verified. Approved.',
    rejectionReason: '',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-111-1',
        action: 'Submitted for Approval',
        actorName: 'Aarav Sharma',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(6)}T18:05:00`,
        comment: 'Submitted MQTT broker deployment log.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-111-2',
        action: 'Approved',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(5)}T10:30:00`,
        comment: 'Clean OT VLAN isolation verified. Approved.',
        statusAfter: 'Approved',
      },
    ],
  },
  {
    id: 'TS-2026-112',
    employeeId: 'EMP-1082',
    employeeName: 'Arun Kumar',
    department: 'Production',
    designation: 'Robotics & Automation Lead',
    projectId: 'PRJ-102',
    projectCode: 'VIS-2026',
    projectName: 'Vision Inspection System',
    taskId: 'TSK-106',
    taskName: 'Pneumatic Ejection Solenoid Timing Verification',
    workDate: isoDaysAgo(5),
    startTime: '09:00',
    endTime: '16:30',
    breakDuration: 30,
    totalHours: 7.0,
    workDescription: 'Bench tested solenoid valve actuation curves at 6 bar air supply.',
    attachment: null,
    status: 'Rejected',
    submittedDate: isoDaysAgo(5),
    reviewerName: 'Vikram Malhotra',
    managerComments: 'Oscilloscope trace reading mismatch against 12ms SLA; please attach waveform capture before resubmitting.',
    rejectionReason: 'Missing oscilloscope waveform timing capture for 12ms SLA verification.',
    correctionRequested: false,
    approvalHistory: [
      {
        id: 'AH-112-1',
        action: 'Submitted for Approval',
        actorName: 'Arun Kumar',
        actorRole: 'Employee',
        timestamp: `${isoDaysAgo(5)}T17:00:00`,
        comment: 'Bench timing work logged.',
        statusAfter: 'Submitted',
      },
      {
        id: 'AH-112-2',
        action: 'Rejected',
        actorName: 'Vikram Malhotra',
        actorRole: 'Supervisor',
        timestamp: `${isoDaysAgo(4)}T14:15:00`,
        comment: 'Missing oscilloscope waveform timing capture for 12ms SLA verification.',
        statusAfter: 'Rejected',
      },
    ],
  },
];

export function getStoredTimesheets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error('Failed to read nexa_timesheets from localStorage', err);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TIMESHEETS));
  return INITIAL_TIMESHEETS;
}

export function saveStoredTimesheets(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event(TIMESHEETS_UPDATED_EVENT));
  } catch (err) {
    console.error('Failed to save nexa_timesheets to localStorage', err);
  }
}

export function upsertTimesheetEntry(payload, actionType = 'draft', currentUser = {}) {
  const list = getStoredTimesheets();
  const nowIso = new Date().toISOString();
  const todayIso = nowIso.split('T')[0];

  const calc = calculateWorkingHours(payload.startTime, payload.endTime, payload.breakDuration);
  const totalHours = calc.valid ? calc.hoursDecimal : Number(payload.totalHours) || 0;

  const existing = payload.id ? list.find(item => item.id === payload.id) : null;
  const wasRejected = existing?.status === 'Rejected';

  let nextStatus = 'Draft';
  let historyAction = 'Saved as Draft';
  if (actionType === 'submit') {
    if (wasRejected) {
      nextStatus = 'Resubmitted';
      historyAction = 'Resubmitted for Approval';
    } else {
      nextStatus = 'Submitted';
      historyAction = 'Submitted for Approval';
    }
  } else if (existing) {
    historyAction = existing.status === 'Rejected' ? 'Updated Rejected Draft' : 'Updated Draft';
  }

  const actorName = currentUser?.name || payload.employeeName || 'Employee';
  const historyEvent = {
    id: `AH-${Date.now().toString().slice(-6)}`,
    action: historyAction,
    actorName,
    actorRole: currentUser?.role === 'supervisor' ? 'Supervisor' : 'Employee',
    timestamp: nowIso,
    comment:
      actionType === 'submit'
        ? wasRejected
          ? `Resubmitted after revision (${totalHours.toFixed(2)} hrs).`
          : `Submitted ${totalHours.toFixed(2)} hrs for manager review.`
        : 'Saved timesheet entry as draft.',
    statusAfter: nextStatus,
  };

  let savedRecord;
  let updatedList;

  if (existing) {
    savedRecord = {
      ...existing,
      ...payload,
      totalHours,
      status: nextStatus,
      submittedDate: actionType === 'submit' ? todayIso : existing.submittedDate,
      rejectionReason: nextStatus === 'Resubmitted' ? '' : existing.rejectionReason,
      correctionRequested: nextStatus === 'Resubmitted' ? false : existing.correctionRequested,
      approvalHistory: [...(existing.approvalHistory || []), historyEvent],
    };
    updatedList = list.map(item => (item.id === existing.id ? savedRecord : item));
  } else {
    const maxNum = list.reduce((max, item) => {
      const n = parseInt(String(item.id || '').split('-').pop(), 10);
      return !Number.isNaN(n) && n > max ? n : max;
    }, 100);
    savedRecord = {
      id: `TS-2026-${maxNum + 1}`,
      employeeId: payload.employeeId || currentUser?.empId || 'EMP-2041',
      employeeName: payload.employeeName || currentUser?.name || 'Priya Sundaram',
      department: payload.department || currentUser?.dept || 'Design & UX',
      designation: payload.designation || currentUser?.designation || 'Employee',
      projectId: payload.projectId,
      projectCode: payload.projectCode || '',
      projectName: payload.projectName,
      taskId: payload.taskId,
      taskName: payload.taskName,
      workDate: payload.workDate,
      startTime: payload.startTime,
      endTime: payload.endTime,
      breakDuration: parseInt(payload.breakDuration, 10) || 0,
      totalHours,
      workDescription: payload.workDescription.trim(),
      attachment: payload.attachment || null,
      status: nextStatus,
      submittedDate: actionType === 'submit' ? todayIso : null,
      reviewerName: 'Vikram Malhotra',
      managerComments: '',
      rejectionReason: '',
      correctionRequested: false,
      approvalHistory: [historyEvent],
    };
    updatedList = [savedRecord, ...list];
  }

  saveStoredTimesheets(updatedList);
  return { savedRecord, updatedList };
}

export function reviewTimesheetEntry(id, { action, comment = '', reviewer = {} }) {
  const list = getStoredTimesheets();
  const nowIso = new Date().toISOString();
  const reviewerName = reviewer?.name || 'Vikram Malhotra';

  let nextStatus = 'Under Review';
  let historyAction = 'Marked Under Review';

  if (action === 'approve') {
    nextStatus = 'Approved';
    historyAction = 'Approved';
  } else if (action === 'reject') {
    nextStatus = 'Rejected';
    historyAction = 'Rejected';
  } else if (action === 'correction') {
    nextStatus = 'Rejected';
    historyAction = 'Correction Requested';
  }

  const updatedList = list.map(item => {
    if (item.id !== id) return item;
    const trimmedComment = comment.trim();
    const defaultNote =
      action === 'approve'
        ? 'Approved by supervisor.'
        : action === 'reject'
        ? 'Rejected by supervisor.'
        : action === 'correction'
        ? 'Returned to employee for correction.'
        : 'Moved to Under Review queue.';
    const finalComment = trimmedComment || defaultNote;

    const historyEvent = {
      id: `AH-${Date.now().toString().slice(-6)}`,
      action: historyAction,
      actorName: reviewerName,
      actorRole: reviewer?.role === 'admin' ? 'Admin' : 'Supervisor',
      timestamp: nowIso,
      comment: finalComment,
      statusAfter: nextStatus,
    };

    return {
      ...item,
      status: nextStatus,
      reviewerName,
      reviewedDate: nowIso.split('T')[0],
      managerComments: finalComment,
      rejectionReason: action === 'reject' || action === 'correction' ? finalComment : '',
      correctionRequested: action === 'correction',
      approvalHistory: [...(item.approvalHistory || []), historyEvent],
    };
  });

  saveStoredTimesheets(updatedList);
  return updatedList;
}

export function deleteDraftTimesheet(id) {
  const list = getStoredTimesheets();
  const updatedList = list.filter(item => !(item.id === id && item.status === 'Draft'));
  saveStoredTimesheets(updatedList);
  return updatedList;
}
