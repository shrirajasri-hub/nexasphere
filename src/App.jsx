import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import LeaveManagement from './pages/LeaveManagement';
import EmployeeMaster from './pages/masters/EmployeeMaster';
import CustomerMaster from './pages/masters/CustomerMaster';
import HolidayMaster from './pages/masters/HolidayMaster';
import DepartmentMaster from './pages/masters/DepartmentMaster';
import TeamMaster from './pages/masters/TeamMaster';
import Projects from './pages/Projects';
import Timesheets from './pages/Timesheets';
import TimesheetApproval from './pages/TimesheetApproval';
import UnderDevelopment from './pages/UnderDevelopment';

import Layout from './components/Layout';
import './index.css';

function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        {/* Protected (app shell) routes — Only 3 active pages enabled */}
        <Route element={<Layout />}>
          {/* Active Enabled Pages */}
          <Route path="/employees" element={<EmployeeMaster />} />
          <Route path="/masters/employees" element={<EmployeeMaster />} />
          <Route path="/masters/customers" element={<CustomerMaster />} />
          <Route path="/masters/holidays" element={<HolidayMaster />} />
          <Route path="/masters/departments" element={<DepartmentMaster />} />
          <Route path="/masters/teams" element={<TeamMaster />} />
          <Route path="/leave" element={<LeaveManagement key="leave-main" />} />
          <Route path="/my-leave" element={<LeaveManagement key="leave-personal" personalMode />} />
          <Route path="/on-behalf-leave" element={<LeaveManagement key="leave-on-behalf" onBehalfMode />} />
          <Route path="/projects" element={<Projects key="projects-main" initialTab="projects" />} />
          <Route path="/milestones" element={<Navigate to="/projects" replace />} />
          <Route path="/tasks" element={<Navigate to="/projects" replace />} />
          <Route path="/timesheets" element={<Timesheets key="ts-dashboard" initialView="dashboard" />} />
          <Route path="/timesheets/entry" element={<Timesheets key="ts-entry" initialView="entry" />} />
          <Route path="/timesheets/history" element={<Timesheets key="ts-history" initialView="history" />} />
          <Route path="/timesheet-approval" element={<TimesheetApproval key="tsa-dashboard" initialView="dashboard" />} />
          <Route path="/timesheet-approval/pending" element={<TimesheetApproval key="tsa-pending" initialView="pending" />} />
          <Route path="/timesheet-approval/history" element={<TimesheetApproval key="tsa-history" initialView="history" />} />

          {/* Under Development Pages (Hidden until later phases) */}
          <Route path="/dashboard" element={<UnderDevelopment pageName="Dashboard" />} />
          <Route path="/attendance" element={<UnderDevelopment pageName="Attendance" />} />
          <Route path="/reports" element={<UnderDevelopment pageName="Reports & MIS" />} />
          <Route path="/notifications" element={<UnderDevelopment pageName="Notifications" />} />
          <Route path="/profile" element={<UnderDevelopment pageName="Employee Profile" />} />
          <Route path="/settings" element={<UnderDevelopment pageName="Settings" />} />

          {/* Masters Routes — Under Development */}
          <Route path="/masters/tenants" element={<UnderDevelopment pageName="Tenant Master" />} />
          <Route path="/masters/designations" element={<UnderDevelopment pageName="Designation Master" />} />
          <Route path="/masters/branches" element={<UnderDevelopment pageName="Branch / Location Master" />} />
          <Route path="/masters/leave-policy" element={<UnderDevelopment pageName="Leave Policy Master" />} />
          <Route path="/masters/documents" element={<UnderDevelopment pageName="Document Types Master" />} />
          <Route path="/masters/roles" element={<UnderDevelopment pageName="Roles & Permissions" />} />
          <Route path="/masters/reports-config" element={<UnderDevelopment pageName="MIS Reports Config" />} />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/leave" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
