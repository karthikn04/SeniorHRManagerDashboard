/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  MOCK_JOB_OPENINGS, 
  MOCK_CANDIDATES, 
  MOCK_APPROVALS, 
  MOCK_AUDIT_LOGS, 
  USER_PROFILES 
} from './data/mockData';
import { UserRole, JobOpening, Candidate, ApprovalRequest, AuditLog } from './types';

// Core visual components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import FilterPanel, { FilterState } from './components/FilterPanel';
import QuickActions from './components/QuickActions';

// Modals
import ApprovalModal from './components/Modals/ApprovalModal';
import RequestModal from './components/Modals/RequestModal';
import TrackerModal from './components/Modals/TrackerModal';

// Dashboard views
import ExcoDashboard from './components/DashboardViews/ExcoDashboard';
import DeptExecDashboard from './components/DashboardViews/DeptExecDashboard';
import HodDashboard from './components/DashboardViews/HodDashboard';
import LineMgrDashboard from './components/DashboardViews/LineMgrDashboard';
import BudgetHolderDashboard from './components/DashboardViews/BudgetHolderDashboard';
import HrLeadDashboard from './components/DashboardViews/HrLeadDashboard';
import HrRecruiterDashboard from './components/DashboardViews/HrRecruiterDashboard';
import SeniorHrDashboard from './components/DashboardViews/SeniorHrDashboard';
import SeniorRecruitmentHrLeadDashboard from './components/DashboardViews/SeniorRecruitmentHrLeadDashboard';
import HrisDashboard from './components/DashboardViews/HrisDashboard';
import WishlistCreationView from './components/WishlistCreationView';

// Extra interactive assets
import { 
  ShieldCheck, 
  CheckCircle, 
  AlertTriangle, 
  Workflow, 
  Clock, 
  HelpCircle, 
  FileSpreadsheet, 
  CalendarCheck, 
  UserPlus, 
  Plane, 
  Sparkles,
  Settings as SettingsIcon,
  Download,
  Sliders,
  RotateCcw,
  Search,
  Moon,
  UserCheck
} from 'lucide-react';

export default function App() {
  // Global React States
  const [currentRole, setCurrentRole] = useState<UserRole>('HOD');
  const [currentModule, setCurrentModule] = useState<string>('Dashboard');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('July');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState<boolean>(false);
  const [showHorizontalFilters, setShowHorizontalFilters] = useState<boolean>(true);
  const [activeQuickLink, setActiveQuickLink] = useState<string | null>(null);

  // Dynamic Data States (Supports live user interactions)
  const [jobs, setJobs] = useState<JobOpening[]>(MOCK_JOB_OPENINGS);
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_CANDIDATES);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(MOCK_APPROVALS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(MOCK_AUDIT_LOGS);

  // Modals States
  const [activeModal, setActiveModal] = useState<'approve' | 'request' | 'track' | null>(null);

  // Filter States
  const [filters, setFilters] = useState<FilterState>({
    dateRange: '',
    department: '',
    buCode: '',
    jobTitle: '',
    jobGrade: '',
    nationality: '',
    recruitmentStage: '',
    recruitmentStatus: '',
    lineManager: '',
    budgetHolder: '',
    recruitmentHr: '',
    recruitmentLead: '',
    positionType: '',
    location: ''
  });

  // Filter Reset trigger
  const handleResetFilters = () => {
    setFilters({
      dateRange: '',
      department: '',
      buCode: '',
      jobTitle: '',
      jobGrade: '',
      nationality: '',
      recruitmentStage: '',
      recruitmentStatus: '',
      lineManager: '',
      budgetHolder: '',
      recruitmentHr: '',
      recruitmentLead: '',
      positionType: '',
      location: ''
    });
  };

  // 1. Role-Based Access Control (RBAC) Data Isolation Engine
  const getIsolatedJobs = (): JobOpening[] => {
    switch (currentRole) {
      case 'EXCO':
      case 'SENIOR_HR_MGR':
      case 'SENIOR_REC_HR_LEAD':
      case 'HRIS':
        // Unrestricted global administrative and executive access
        return jobs;
      
      case 'DEPT_EXEC':
      case 'HOD':
        // Technology Department only (Matches Technology in data)
        return jobs.filter(j => j.department.toLowerCase() === 'technology');
      
      case 'LINE_MGR':
        // Line Manager (Louis Van Wyk)
        // Access is strictly isolated to assigned BU Codes (A104000023, A104000025) and line managers (Thomas O'Connor, Louis Van Wyk)
        return jobs.filter(j => 
          (j.buCode === 'A104000023' || j.buCode === 'A104000025') &&
          (j.lineManager === "Thomas O'Connor" || j.lineManager === "Louis Van Wyk")
        );
      
      case 'BUDGET_HOLDER':
        // Budget Holder (Ruffin)
        // Access is strictly isolated to managed budget BUs (A104000023, A104000024, A104000025) and managers
        return jobs.filter(j => 
          (j.buCode === 'A104000023' || j.buCode === 'A104000024' || j.buCode === 'A104000025') &&
          (j.budgetHolder === "Elena Rostova" || j.budgetHolder === "Ruffin" || j.lineManager === "Thomas O'Connor")
        );
      
      case 'HR_LEAD':
        // Recruitment HR Lead (Evodie Mushiya Kadima) - Oversight of active recruitment workloads
        return jobs;
      
      case 'HR_RECRUITER':
        // Recruitment HR (Jiresse Kakulu) - Only see jobs assigned to direct recruiting squad (Clara Oswald, Jiresse Kakulu)
        return jobs.filter(j => 
          j.recruitmentHr === 'Clara Oswald' || j.recruitmentHr === 'Jiresse Kakulu'
        );
      
      default:
        return jobs;
    }
  };

  const getIsolatedCandidates = (isolatedJobsList: JobOpening[]): Candidate[] => {
    // Relational Integrity: Only show candidates associated with authorized job openings
    const authorizedJobIds = new Set(isolatedJobsList.map(j => j.id));
    return candidates.filter(c => authorizedJobIds.has(c.jobId));
  };

  const getIsolatedApprovals = (isolatedJobsList: JobOpening[]): ApprovalRequest[] => {
    switch (currentRole) {
      case 'EXCO':
      case 'SENIOR_HR_MGR':
      case 'SENIOR_REC_HR_LEAD':
      case 'HRIS':
      case 'HR_LEAD':
        return approvals;
      
      case 'DEPT_EXEC':
      case 'HOD':
        return approvals.filter(a => a.department.toLowerCase() === 'technology');
      
      case 'LINE_MGR':
        return approvals.filter(a => a.buCode === 'A104000023' || a.buCode === 'A104000025');
      
      case 'BUDGET_HOLDER':
        return approvals.filter(a => a.buCode === 'A104000023' || a.buCode === 'A104000024' || a.buCode === 'A104000025');
      
      case 'HR_RECRUITER':
        const authorizedBuCodes = new Set(isolatedJobsList.map(j => j.buCode));
        return approvals.filter(a => authorizedBuCodes.has(a.buCode));
      
      default:
        return approvals;
    }
  };

  // Helper: Filter jobs based on global search & multi-select filters (applied on top of isolated jobs)
  const getFilteredJobs = () => {
    const isolated = getIsolatedJobs();
    return isolated.filter((j) => {
      // 1. Search term (Search by Position ID, Job Title or BU code)
      const matchesSearch = 
        j.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.buCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!matchesSearch) return false;

      // 2. Multiselect filters
      if (filters.department && j.department !== filters.department) return false;
      if (filters.buCode && j.buCode !== filters.buCode) return false;
      if (filters.lineManager && j.lineManager !== filters.lineManager) return false;
      if (filters.budgetHolder && j.budgetHolder !== filters.budgetHolder) return false;
      if (filters.recruitmentStage && j.stage !== filters.recruitmentStage) return false;
      if (filters.recruitmentStatus && j.status !== filters.recruitmentStatus) return false;
      if (filters.recruitmentHr && j.recruitmentHr !== filters.recruitmentHr) return false;
      if (filters.recruitmentLead && j.recruitmentLead !== filters.recruitmentLead) return false;
      
      if (filters.nationality) {
        if (filters.nationality === 'National' && j.nationalBudget === 0) return false;
        if (filters.nationality === 'Expatriate' && j.expatBudget === 0) return false;
      }

      return true;
    });
  };

  const getFilteredCandidates = () => {
    const isolatedJobsList = getIsolatedJobs();
    const isolatedCandidatesList = getIsolatedCandidates(isolatedJobsList);
    return isolatedCandidatesList.filter((c) => {
      const matchesSearch = 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      if (filters.nationality && c.nationality !== filters.nationality) return false;
      if (filters.recruitmentStage && c.stage !== filters.recruitmentStage) return false;

      return true;
    });
  };

  const getFilteredApprovals = () => {
    const isolatedJobsList = getIsolatedJobs();
    const isolatedApprovalsList = getIsolatedApprovals(isolatedJobsList);
    return isolatedApprovalsList.filter((a) => {
      const matchesSearch = 
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.requestedBy.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      if (filters.department && a.department !== filters.department) return false;
      if (filters.buCode && a.buCode !== filters.buCode) return false;

      return true;
    });
  };

  // Actions trigger callback (Approve, Request, Submit, Revert, Track)
  const handleActionTrigger = (actionId: 'approve' | 'request' | 'submit' | 'revert' | 'track') => {
    if (actionId === 'approve') {
      setActiveModal('approve');
    } else if (actionId === 'request') {
      setActiveModal('request');
    } else if (actionId === 'track') {
      setActiveModal('track');
    } else if (actionId === 'submit') {
      alert('Sourcing Campaign Submitted! 4 new requisitions pushed to active global recruitment channels.');
      // Push event log
      const newLog: AuditLog = {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        actor: USER_PROFILES[currentRole].name,
        role: currentRole,
        action: 'Campaign Sourcing Submitted',
        module: 'Job Advertisement',
        details: 'Published 4 drafted requisitions into active market channels.',
        status: 'Success'
      };
      setAuditLogs([newLog, ...auditLogs]);
    } else if (actionId === 'revert') {
      alert('Adjustments Reverted: Refinement request sent back to the respective Line Manager.');
    }
  };

  // Approval actions
  const handleApprove = (id: string) => {
    // 1. Update approval state
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'Approved' } : a));
    
    // 2. Extract approved request details
    const approvedReq = approvals.find(a => a.id === id);
    if (approvedReq) {
      // 3. Update matching jobs status if applicable
      setJobs(prev => prev.map(j => {
        if (approvedReq.title.includes(j.id)) {
          return { ...j, status: 'Active', progress: 35, stage: 'Advertisement' };
        }
        return j;
      }));

      // 4. Record security audit log
      const newLog: AuditLog = {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        actor: USER_PROFILES[currentRole].name,
        role: currentRole,
        action: 'Cleared Headcount Requisition',
        module: 'Approval Center',
        details: `Approved clearance request: ${approvedReq.title}`,
        status: 'Success'
      };
      setAuditLogs([newLog, ...auditLogs]);
    }
  };

  const handleRevert = (id: string) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'Reverted' } : a));
    
    const revertedReq = approvals.find(a => a.id === id);
    if (revertedReq) {
      const newLog: AuditLog = {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        actor: USER_PROFILES[currentRole].name,
        role: currentRole,
        action: 'Reverted Requisition',
        module: 'Approval Center',
        details: `Reverted headcount request: ${revertedReq.title} for refinement`,
        status: 'Warning'
      };
      setAuditLogs([newLog, ...auditLogs]);
    }
  };

  // Submit new headcount request from wizard
  const handleCreateRequest = (newJob: Partial<JobOpening>) => {
    const fullJob: JobOpening = {
      id: `JOB-0${jobs.length + 1}`,
      jobTitle: newJob.jobTitle || 'Specialist Headcount',
      buCode: newJob.buCode || 'A104000023',
      lineManager: newJob.lineManager || 'Thomas O\'Connor',
      budgetHolder: newJob.budgetHolder || 'Elena Rostova',
      recruitmentHr: 'Clara Oswald',
      recruitmentLead: 'Nozimilo Penelope Sekete',
      department: newJob.department || 'Technology',
      nationalBudget: newJob.nationalBudget || 1,
      nationalFilled: 0,
      nationalVacancy: newJob.nationalBudget || 1,
      expatBudget: newJob.expatBudget || 0,
      expatFilled: 0,
      expatVacancy: newJob.expatBudget || 0,
      stage: 'Approval',
      status: 'Pending Approval',
      progress: 15,
      agingDays: 1,
      expectedJoiningDate: newJob.expectedJoiningDate || '2026-09-01',
      candidateCount: 0
    };

    // 1. Add to jobs list
    setJobs([fullJob, ...jobs]);

    // 2. Generate a matching Approval Request
    const newApproval: ApprovalRequest = {
      id: `APR-20${approvals.length + 1}`,
      type: 'Recruitment Request',
      title: `${fullJob.jobTitle} (${fullJob.id})`,
      department: fullJob.department,
      buCode: fullJob.buCode,
      requestedBy: fullJob.lineManager,
      date: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      details: `Headcount requested to expand technical capability. Allocated baseline budget: National FTE x${fullJob.nationalBudget}, Expat FTE x${fullJob.expatBudget}.`
    };
    setApprovals([newApproval, ...approvals]);

    // 3. Record Audit Log
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      actor: fullJob.lineManager,
      role: 'LINE_MGR',
      action: 'Submitted Request',
      module: 'Recruitment Request',
      details: `Generated new recruitment headcount requisition: ${fullJob.jobTitle}`,
      status: 'Success'
    };
    setAuditLogs([newLog, ...auditLogs]);

    alert(`Successfully generated position requisition ${fullJob.id}. Sent to approval queue.`);
  };

  // Export handlers
  const handleExport = (format: 'pdf' | 'excel') => {
    alert(`Exporting high-resolution ${format.toUpperCase()} executive summary. All selected filter indices compiled successfully.`);
  };

  // Helper to retrieve descriptive RBAC scope details
  const getRbacSummary = () => {
    switch (currentRole) {
      case 'EXCO':
        return {
          title: "Organization-Wide Governance Scope (Senior EXCO)",
          scope: "All Departments & BU Codes",
          iconColor: "text-blue-600",
          bgColor: "bg-blue-50/70 border-blue-200/80",
          desc: "Full, unrestricted access to global headcounts, company-wide hiring statistics, and multi-department approval matrices."
        };
      case 'DEPT_EXEC':
        return {
          title: "Department Executive Isolation Mode",
          scope: "Department: 08 - Technology",
          iconColor: "text-indigo-600",
          bgColor: "bg-indigo-50/70 border-indigo-200/80",
          desc: "Data strictly isolated to the Technology department. Authorized to view active technology pipelines and monitor executive clearance states."
        };
      case 'HOD':
        return {
          title: "Head of Department (HOD) Access Scope",
          scope: "Department: 08 - Technology",
          iconColor: "text-violet-600",
          bgColor: "bg-violet-50/70 border-violet-200/80",
          desc: "Technology division scope active. Authorized to manage multi-BU recruitment pipelines and approve/revert active headcount requisitions."
        };
      case 'LINE_MGR':
        return {
          title: "Line Manager Data Isolation Active",
          scope: "BUs: A104000023, A104000025 | Line Mgr: T. O'Connor, L. Van Wyk",
          iconColor: "text-amber-600",
          bgColor: "bg-amber-50/70 border-amber-200/80",
          desc: "Manpower scope restricted to your assigned BU accounts. Authorized to request budgeted positions and submit promotions or staff changes."
        };
      case 'BUDGET_HOLDER':
        return {
          title: "Budget Holder Manpower Scope Active",
          scope: "BUs: A104000023, A104000024, A104000025 | Budget Holders: E. Rostova, Ruffin",
          iconColor: "text-emerald-600",
          bgColor: "bg-emerald-50/70 border-emerald-200/80",
          desc: "Financial clearance scope. Restricts view to positions with assigned financial clearance and budget-managed BU accounts."
        };
      case 'HR_LEAD':
        return {
          title: "Recruitment HR Lead Dashboard Portfolio",
          scope: "Global Recruitment Sourcing Oversight",
          iconColor: "text-rose-600",
          bgColor: "bg-rose-50/70 border-rose-200/80",
          desc: "Talent acquisition leadership view. Unrestricted department access focused on recruiter workloads, average hiring times, and SLA trends."
        };
      case 'HR_RECRUITER':
        return {
          title: "Recruitment HR Specialist Isolation Mode",
          scope: "Assigned Recruitment: C. Oswald, J. Kakulu",
          iconColor: "text-teal-600",
          bgColor: "bg-teal-50/70 border-teal-200/80",
          desc: "Active sourcing pipeline isolated to candidate portfolios and job requisitions under your direct recruitment assignment."
        };
      case 'SENIOR_HR_MGR':
        return {
          title: "Senior HR Manager Audit & Governance Scope",
          scope: "Full Operational Visibility & Tracking",
          iconColor: "text-pink-600",
          bgColor: "bg-pink-50/70 border-pink-200/80",
          desc: "Oversight of operational candidate pipelines, hiring times, labor budgets, and active corporate HR operations with integrated event logs."
        };
      case 'SENIOR_REC_HR_LEAD':
        return {
          title: "Senior Recruitment HR Lead Audit & Governance Scope",
          scope: "Full Sourcing Operational Visibility & Tracking",
          iconColor: "text-purple-600",
          bgColor: "bg-purple-50/70 border-purple-200/80",
          desc: "Unrestricted operational candidate pipelines, recruitment lead workload trends, and candidate compliance registries."
        };
      case 'HRIS':
        return {
          title: "HRIS Enterprise Administration Scope",
          scope: "Full Tech Stack Audit & Sync Scope",
          iconColor: "text-cyan-600",
          bgColor: "bg-cyan-50/70 border-cyan-200/80",
          desc: "Master administrative scope with SAP SuccessFactors synchronization controls, system health checks, and secure role-based access logs."
        };
      default:
        return {
          title: "Role-Based Access Policy Active",
          scope: "Secure Tenant Space",
          iconColor: "text-slate-600",
          bgColor: "bg-slate-50/70 border-slate-200/80",
          desc: "Access controlled according to corporate security policy."
        };
    }
  };

  // Conditional Rendering of Dashboards based on UserRole
  const renderActiveDashboard = () => {
    const currentJobs = getFilteredJobs();
    const currentCandidates = getFilteredCandidates();
    const currentApprovals = getFilteredApprovals();

    switch (currentRole) {
      case 'EXCO':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <ExcoDashboard jobs={currentJobs} searchTerm={searchTerm} />
          </div>
        );
      case 'DEPT_EXEC':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <DeptExecDashboard 
              jobs={currentJobs} 
              candidates={currentCandidates} 
              approvals={currentApprovals} 
              searchTerm={searchTerm} 
              onApproveRequest={handleApprove}
              onRevertRequest={handleRevert}
            />
          </div>
        );
      case 'HOD':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <HodDashboard 
              jobs={currentJobs} 
              candidates={currentCandidates} 
              approvals={currentApprovals} 
              searchTerm={searchTerm} 
              onApproveRequest={handleApprove}
              onTriggerAction={handleActionTrigger}
            />
          </div>
        );
      case 'LINE_MGR':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <LineMgrDashboard 
              jobs={currentJobs} 
              candidates={currentCandidates} 
              searchTerm={searchTerm} 
              showFilters={showHorizontalFilters}
              onToggleFilters={() => setShowHorizontalFilters(!showHorizontalFilters)}
            />
          </div>
        );
      case 'BUDGET_HOLDER':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <BudgetHolderDashboard 
              jobs={currentJobs} 
              candidates={currentCandidates} 
              searchTerm={searchTerm} 
              showFilters={showHorizontalFilters}
              onToggleFilters={() => setShowHorizontalFilters(!showHorizontalFilters)}
            />
          </div>
        );
      case 'HR_LEAD':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <HrLeadDashboard jobs={currentJobs} candidates={currentCandidates} searchTerm={searchTerm} />
          </div>
        );
      case 'HR_RECRUITER':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <HrRecruiterDashboard candidates={currentCandidates} jobs={currentJobs} searchTerm={searchTerm} />
          </div>
        );
      case 'SENIOR_HR_MGR':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <SeniorHrDashboard 
              jobs={currentJobs} 
              candidates={currentCandidates} 
              auditLogs={auditLogs} 
              searchTerm={searchTerm} 
            />
          </div>
        );
      case 'SENIOR_REC_HR_LEAD':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <SeniorRecruitmentHrLeadDashboard 
              jobs={currentJobs} 
              candidates={currentCandidates} 
              auditLogs={auditLogs} 
              searchTerm={searchTerm} 
            />
          </div>
        );
      case 'HRIS':
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <HrisDashboard auditLogs={auditLogs} searchTerm={searchTerm} />
          </div>
        );
      default:
        return (
          <div key={currentRole} className="w-full animate-slide-up">
            <ExcoDashboard jobs={currentJobs} searchTerm={searchTerm} />
          </div>
        );
    }
  };

  // Count metrics for quick actions cards
  const quickActionCounts = {
    approve: approvals.filter(a => a.status === 'Pending').length,
    request: jobs.filter(j => j.status === 'Draft').length,
    submit: jobs.filter(j => j.status === 'Draft').length + 2,
    revert: approvals.filter(a => a.status === 'Reverted').length,
    track: jobs.filter(j => j.status === 'Active').length
  };

  return (
    <div className="flex h-screen bg-[#F9F8F6] overflow-hidden text-slate-800">
      {/* 1. Sidebar Navigation */}
      <Sidebar 
        currentModule={currentModule} 
        onSelectModule={setCurrentModule} 
        collapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed} 
        currentRole={currentRole}
      />

      {/* 2. Main content area wrapper */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header bar */}
        <Header 
          currentRole={currentRole} 
          onChangeRole={setCurrentRole} 
          searchTerm={searchTerm} 
          onSearchChange={setSearchTerm}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          onExport={handleExport}
          onToggleFilterPanel={() => setFilterPanelOpen(!filterPanelOpen)}
          currentModule={currentModule}
        />

        {/* Global Collapsible Filters Panel (Can be opened from header toggle) */}
        <FilterPanel 
          isOpen={filterPanelOpen}
          onClose={() => setFilterPanelOpen(false)}
          filters={filters}
          onChangeFilters={setFilters}
          onReset={handleResetFilters}
        />

        {/* 3. Primary viewport container */}
        <main className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar bg-slate-50">
          
          {/* Active Role-Based Access Control Scope Banner */}
          {currentModule === 'Dashboard' && currentRole !== 'HOD' && currentRole !== 'HR_LEAD' && currentRole !== 'HR_RECRUITER' && currentRole !== 'SENIOR_HR_MGR' && currentRole !== 'SENIOR_REC_HR_LEAD' && (
            <div className={`p-5 rounded-3xl border ${getRbacSummary().bgColor} flex flex-col md:flex-row md:items-center justify-between gap-4 animate-slide-up shadow-2xs`}>
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-white rounded-2xl shadow-xs shrink-0 flex items-center justify-center">
                  <ShieldCheck className={`h-6 w-6 ${getRbacSummary().iconColor}`} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="text-[9px] font-mono font-black tracking-widest uppercase text-slate-400">
                      SECURE CORPORATE PORTAL
                    </span>
                    <span className="hidden sm:inline text-slate-300">•</span>
                    <span className="text-[10px] font-bold text-slate-700 bg-white border border-slate-200/60 px-2 py-0.5 rounded-lg shadow-3xs">
                      {getRbacSummary().scope}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-[#2C2C2C] mt-1 flex items-center gap-1.5">
                    {getRbacSummary().title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5 max-w-3xl leading-relaxed">
                    {getRbacSummary().desc}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0 border-t md:border-t-0 md:border-l border-slate-200/80 pt-3 md:pt-0 pl-0 md:pl-5">
                <div className="text-left md:text-right">
                  <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block">Active Profile</span>
                  <span className="text-xs font-extrabold text-[#2C2C2C]">{USER_PROFILES[currentRole].name}</span>
                </div>
                <div className="text-left md:text-right">
                  <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block">Authorized Data Scope</span>
                  <span className="text-xs font-black text-blue-600 bg-white px-2.5 py-0.5 rounded-md border border-blue-100 shadow-3xs block mt-0.5">{getFilteredJobs().length} Requisitions</span>
                </div>
              </div>
            </div>
          )}
          
          {/* Enterprise Quick Links & Actions Console (Replaces Welcome Card) */}
          {currentModule === 'Dashboard' && (
            <div className="bg-white border border-[#ECECEC] rounded-3xl p-6 shadow-sm">
              <div className="border-b border-[#ECECEC] pb-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#2c2c2c] flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600 animate-pulse" />
                    Enterprise Quick Links & Actions Console
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Instantly navigate through standard HRMS workflows, Labour Plan, approvals, and transaction modules.
                  </p>
                </div>
                {/* Filter toggle button built-in */}
                <button
                  onClick={() => setShowHorizontalFilters(!showHorizontalFilters)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 text-xs font-bold transition-all shadow-xs cursor-pointer select-none"
                  title="Toggle filter options"
                >
                  <Sliders className="h-4 w-4 text-blue-600" />
                  <span>{showHorizontalFilters ? 'Hide Filters' : 'Show Filters'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {(currentRole === 'HR_LEAD' || currentRole === 'HR_RECRUITER'
                  ? [
                      { id: 'Recruitment', label: 'Recruitment', icon: Search, color: 'text-indigo-600 bg-indigo-50 border-indigo-200', desc: 'Track job advertisements and active candidate pipelines.', targetModule: 'Candidate Pipeline' },
                      { id: 'Resi', label: 'Resi', icon: Workflow, color: 'text-blue-600 bg-blue-50 border-blue-200', desc: 'Manage expatriate residence and mobilization status.', targetModule: 'Candidate Pipeline' },
                      { id: 'Onboarding', label: 'Onboarding', icon: UserCheck, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', desc: 'Manage employee onboarding.', targetModule: 'Onboarding' }
                    ]
                  : [
                      { id: 'Labor Plan', label: 'Labour Plan', icon: FileSpreadsheet, color: 'text-blue-600 bg-blue-50 border-blue-200', desc: 'Manage labor budgets, FTEs, and headcount plans.', targetModule: 'Labor Budget Plan' },
                      { id: 'New Position Request', label: 'New Position Request', icon: UserPlus, color: 'text-orange-600 bg-orange-50 border-orange-200', desc: 'Submit requests for new budgeted positions.', targetModal: 'request' },
                      { id: 'Additional Memo', label: 'Additional Memo', icon: FileSpreadsheet, color: 'text-teal-600 bg-teal-50 border-teal-200', desc: 'Request unbudgeted headcounts via memos.' },
                      { id: 'Recruitment', label: 'Recruitment', icon: Search, color: 'text-indigo-600 bg-indigo-50 border-indigo-200', desc: 'Track job advertisements and active candidate pipelines.', targetModule: 'Candidate Pipeline' },
                      { id: 'Promotion', label: 'Promotion', icon: Sparkles, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', desc: 'Promote national or expatriate staff members.' },
                      { id: 'Staff Change', label: 'Staff Change', icon: RotateCcw, color: 'text-amber-600 bg-amber-50 border-amber-200', desc: 'Re-assign staff and update reporting structures.' },
                      { id: 'Resignation', label: 'Voluntary Termination', icon: Moon, color: 'text-rose-600 bg-rose-50 border-rose-200', desc: 'Process exits, notices, and handover workflows.' }
                    ]
                ).map((link) => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.id}
                      onClick={() => {
                        setActiveQuickLink(link.id);
                        if (link.id === 'Labor Plan') {
                          setCurrentModule('Labor Budget Plan');
                        } else if (link.id === 'New Position Request') {
                          setActiveModal('request');
                        } else if (link.id === 'Recruitment' || link.id === 'Resi') {
                          setCurrentModule('Candidate Pipeline');
                        } else if (link.id === 'Onboarding') {
                          setCurrentModule('Onboarding');
                        }
                      }}
                      className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200/60 bg-slate-50/50 hover:bg-slate-50 hover:border-blue-300 hover:shadow-xs transition-all text-center group cursor-pointer"
                    >
                      <div className={`p-2 rounded-xl mb-2 border ${link.color} group-hover:scale-110 transition-transform`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-[10px] font-extrabold text-slate-700 group-hover:text-blue-600 line-clamp-1 select-none">
                        {link.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main conditional rendering engine */}
          {currentModule === 'Dashboard' ? (
            <div className="w-full space-y-6">
              {showHorizontalFilters && currentRole !== 'HR_LEAD' && currentRole !== 'HR_RECRUITER' && currentRole !== 'SENIOR_REC_HR_LEAD' && currentRole !== 'SENIOR_HR_MGR' && (
                <div className="bg-white border border-[#ECECEC] rounded-3xl p-5 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECECEC] pb-3">
                    <div className="flex items-center gap-2">
                      <Sliders className="h-4 w-4 text-blue-600" />
                      <span className="font-extrabold text-xs tracking-wider text-[#2C2C2C] uppercase font-sans">
                        Dashboard Filter Controls
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {currentRole === 'LINE_MGR' && (
                        <button 
                          onClick={() => setShowHorizontalFilters(false)}
                          className="text-slate-500 hover:text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer mr-2"
                        >
                          <Sliders className="h-3.5 w-3.5 text-slate-400" /> Hide Filters
                        </button>
                      )}
                      <button 
                        onClick={handleResetFilters} 
                        className="text-blue-600 hover:text-blue-700 text-xs font-bold flex items-center gap-1 transition-colors self-start sm:self-center cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset All Filters
                      </button>
                    </div>
                  </div>

                  <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 ${currentRole === 'LINE_MGR' ? 'lg:grid-cols-6' : 'lg:grid-cols-7'} gap-4 items-end`}>
                    {/* Search Input */}
                    <div className="space-y-1 col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Search Requisitions</span>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                          <Search className="h-3.5 w-3.5" />
                        </span>
                        <input
                          type="text"
                          placeholder="Title, REQ ID, BU..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-blue-500 font-medium"
                        />
                      </div>
                    </div>

                    {/* Department */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Department</span>
                      <select
                        value={filters.department}
                        onChange={(e) => setFilters({...filters, department: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-medium cursor-pointer"
                      >
                        <option value="">All Depts</option>
                        <option value="Technology">Technology</option>
                        <option value="Geology">Geology & Exploration</option>
                        <option value="Environment">Environment & HSE</option>
                        <option value="Operations">Operations</option>
                        <option value="Finance">Finance & Community</option>
                      </select>
                    </div>

                    {/* BU Code */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">BU</span>
                      <select
                        value={filters.buCode}
                        onChange={(e) => setFilters({...filters, buCode: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-medium cursor-pointer"
                      >
                        <option value="">All BUs</option>
                        <option value="A104000023">A104000023</option>
                        <option value="A104000024">A104000024</option>
                        <option value="A104000025">A104000025</option>
                        <option value="A104000026">A104000026</option>
                        <option value="A104000027">A104000027</option>
                      </select>
                    </div>

                    {/* Line Manager (Hidden if the active user is Line Manager) */}
                    {currentRole !== 'LINE_MGR' && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Line Manager</span>
                        <select
                          value={filters.lineManager}
                          onChange={(e) => setFilters({...filters, lineManager: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-medium cursor-pointer"
                        >
                          <option value="">All Managers</option>
                          <option value="Thomas O'Connor">Thomas O'Connor</option>
                          <option value="Sarah Jenkins">Sarah Jenkins</option>
                          <option value="Linda Zhao">Linda Zhao</option>
                          <option value="Marcus Venter">Marcus Venter</option>
                        </select>
                      </div>
                    )}

                    {/* Nationality Focus */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Nationality</span>
                      <select
                        value={filters.nationality}
                        onChange={(e) => setFilters({...filters, nationality: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-medium cursor-pointer"
                      >
                        <option value="">All</option>
                        <option value="National">National</option>
                        <option value="Expatriate">Expatriate</option>
                      </select>
                    </div>

                    {/* Stage */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Stage</span>
                      <select
                        value={filters.recruitmentStage}
                        onChange={(e) => setFilters({...filters, recruitmentStage: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-medium cursor-pointer"
                      >
                        <option value="">All Stages</option>
                        <option value="Advertisement">Advertisement</option>
                        <option value="Screening">Screening</option>
                        <option value="Interview">Interview Schedule</option>
                        <option value="Offer">Offer release</option>
                        <option value="Onboarding">Onboarding</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Selected role-specific dashboard */}
              {renderActiveDashboard()}
            </div>
          ) : (
            /* Render modular pages for secondary sidebar modules */
            <div className="bg-white rounded-3xl border border-[#ECECEC] p-8 shadow-sm space-y-6 min-h-[500px]">
              <div>
                <span className="text-xs font-bold text-[#B38B59] font-mono uppercase tracking-wider block">Apex Mining System Module</span>
                <h3 className="text-xl font-extrabold text-[#2C2C2C] mt-1">{currentModule} Workspace</h3>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Real-time synchronization active with SAP SuccessFactors and site database servers.
                </p>
              </div>

              {/* Module-specific view logic */}
              {currentModule === 'Wishlist Creation' && (
                <WishlistCreationView />
              )}

              {currentModule === 'Labor Budget Plan' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl">
                      <span className="text-[10px] font-bold text-[#6B7280] font-mono uppercase">Assigned Baseline</span>
                      <p className="text-xl font-black text-[#2C2C2C] mt-1">$1,450,000 USD</p>
                    </div>
                    <div className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl">
                      <span className="text-[10px] font-bold text-[#6B7280] font-mono uppercase">Committed To Date</span>
                      <p className="text-xl font-black text-[#2C2C2C] mt-1">$1,120,000 USD</p>
                    </div>
                    <div className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl">
                      <span className="text-[10px] font-bold text-[#6B7280] font-mono uppercase">Variance Reserve</span>
                      <p className="text-xl font-black text-emerald-600 mt-1">$330,000 USD</p>
                    </div>
                  </div>

                  <div className="p-4 bg-[#B38B59]/5 border border-[#B38B59]/20 rounded-2xl flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-[#B38B59] shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-800 leading-normal">
                      <strong>FTE Allocation Covenant:</strong> Total technology division baseline has been fully locked for Q3. Any unbudgeted hires will require authorized reserve contingency pool triggers.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#ECECEC] text-[#6B7280] uppercase font-mono pb-2">
                          <th className="py-2.5 px-4">BU Account</th>
                          <th className="py-2.5 px-4">Allocated Base</th>
                          <th className="py-2.5 px-4">Actual Cost</th>
                          <th className="py-2.5 px-4">Variance State</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECECEC]">
                        {['A104000023', 'A104000024', 'A104000025', 'A104000026', 'A104000027'].map((bu, i) => (
                          <tr key={bu} className="hover:bg-[#FAFAF8]">
                            <td className="py-3 px-4 font-mono font-bold text-slate-700">{bu}</td>
                            <td className="py-3 px-4 font-mono">${(200000 + i * 50000).toLocaleString()}</td>
                            <td className="py-3 px-4 font-mono">${(180000 + i * 45000).toLocaleString()}</td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold font-mono">
                                +${(20000 + i * 5000).toLocaleString()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {currentModule === 'Recruitment Request' && (
                <div className="space-y-6">
                  <div className="p-8 text-center bg-[#FAFAF8] border border-dashed border-[#ECECEC] rounded-3xl">
                    <UserPlus className="h-10 w-10 text-[#B38B59] mx-auto mb-3" />
                    <h4 className="font-extrabold text-[#2C2C2C] text-sm">Recruitment Headquarters Wizard</h4>
                    <p className="text-xs text-[#6B7280] max-w-sm mx-auto mt-1 leading-relaxed">
                      Sourcing and personnel allocation requirements are tracked via multi-level compliance routing.
                    </p>
                    <button
                      onClick={() => handleActionTrigger('request')}
                      className="mt-4 px-4 py-2 bg-[#B38B59] hover:bg-[#9E7443] text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      Launch Requisition Creator
                    </button>
                  </div>
                </div>
              )}

              {currentModule === 'Approval Center' && (
                <div className="space-y-4">
                  {approvals.map((req) => (
                    <div key={req.id} className="p-4 bg-[#FAFAF8] hover:bg-slate-50 border border-[#ECECEC] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#B38B59]/10 text-[#B38B59] text-[10px] font-bold font-mono">{req.type}</span>
                          <span className="text-xs text-[#6B7280] font-mono">{req.id}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase font-mono ${
                            req.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>{req.status}</span>
                        </div>
                        <h5 className="font-bold text-[#2C2C2C] text-xs">{req.title}</h5>
                        <p className="text-xs text-[#6B7280] leading-relaxed max-w-4xl">{req.details}</p>
                      </div>

                      {req.status === 'Pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleRevert(req.id)}
                            className="px-3 py-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold"
                          >
                            Revert
                          </button>
                          <button
                            onClick={() => handleApprove(req.id)}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm"
                          >
                            Approve
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {currentModule === 'Recruitment Process' && (
                <div className="space-y-6">
                  <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#ECECEC] space-y-4">
                    <h4 className="font-bold text-[#2C2C2C] text-xs flex items-center gap-2">
                      <Workflow className="h-4 w-4 text-[#B38B59] animate-spin" /> Sourcing workflow timeline statuses
                    </h4>
                    <p className="text-xs text-[#6B7280] max-w-xl">
                      Requisitions routing from drafting steps up through site arrival compliance. Click to track complete process stats.
                    </p>
                    <button
                      onClick={() => handleActionTrigger('track')}
                      className="px-4 py-2 bg-[#B38B59] hover:bg-[#9E7443] text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      Review Workflow Stages
                    </button>
                  </div>
                </div>
              )}

              {currentModule === 'Interview Management' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left List */}
                    <div className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl space-y-3">
                      <h4 className="font-bold text-[#2C2C2C] text-xs flex items-center gap-1.5">
                        <CalendarCheck className="h-4 w-4 text-[#B38B59]" /> Upcoming Interview Schedules (This Week)
                      </h4>
                      {candidates.filter(c => c.stage === 'Interview').map(cand => (
                        <div key={cand.id} className="p-3 bg-white rounded-xl border border-[#ECECEC] shadow-sm">
                          <h5 className="font-bold text-[#2C2C2C] text-xs">{cand.name}</h5>
                          <p className="text-[10px] text-[#6B7280] mt-0.5">{cand.jobTitle}</p>
                          <div className="flex items-center justify-between text-[10px] text-[#6B7280] mt-2 border-t pt-1.5 border-slate-100">
                            <span>Classification: <strong className="text-slate-600">{cand.nationality}</strong></span>
                            <span className="font-bold text-[#B38B59] font-mono">14:00 GMT</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Right Guidelines */}
                    <div className="bg-[#B38B59]/5 border border-[#B38B59]/20 rounded-3xl p-6 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wide font-mono">Panel Assessment Guidelines</h4>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          All technical team interviews must follow standard site safety covenants and global talent acquisition protocols. Record assessment scores within 2 hours of panel adjournment.
                        </p>
                      </div>
                      <div className="text-[10px] text-[#B38B59] font-mono mt-4 font-bold">
                        SLA compliance monitored under HQ Talent Office.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentModule === 'Candidate Pipeline' && (
                <div className="space-y-4">
                  {candidates.map((cand) => (
                    <div key={cand.id} className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl flex items-center justify-between transition-all hover:bg-slate-50">
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-[#2C2C2C] text-xs">{cand.name}</h5>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                            cand.nationality === 'Expatriate' ? 'bg-orange-50 text-orange-700' : 'bg-green-50 text-green-700'
                          }`}>{cand.nationality}</span>
                        </div>
                        <p className="text-[11px] text-[#6B7280] mt-0.5 font-medium">{cand.jobTitle}</p>
                      </div>

                      <div className="text-right space-y-1">
                        <span className="px-2 py-0.5 rounded-full bg-[#B38B59]/10 text-[#B38B59] text-[10px] font-bold uppercase font-mono block">
                          {cand.stage}
                        </span>
                        <span className="text-[10px] text-[#6B7280] font-mono block">{cand.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {currentModule === 'Offer Management' && (
                <div className="space-y-6">
                  {candidates.filter(c => c.stage === 'Offer' || c.stage === 'Selection').map((cand) => (
                    <div key={cand.id} className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all">
                      <div className="space-y-1">
                        <h5 className="font-bold text-[#2C2C2C] text-xs">{cand.name}</h5>
                        <p className="text-[11px] text-[#6B7280] mt-0.5 font-medium">{cand.jobTitle}</p>
                        <div className="flex items-center gap-4 text-[10px] text-[#6B7280]">
                          <span>Status: <strong className="text-[#B38B59]">{cand.status}</strong></span>
                          <span>Classification: <strong className="text-slate-600">{cand.nationality}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => alert(`Offer contract pack download triggered for ${cand.name}`)}
                          className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-[#ECECEC] rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                        >
                          <Download className="h-3.5 w-3.5 text-[#6B7280]" />
                          <span>Download Pack</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {currentModule === 'Onboarding' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl space-y-3">
                      <h4 className="font-bold text-[#2C2C2C] text-xs flex items-center gap-1.5">
                        <Plane className="h-4 w-4 text-[#B38B59]" /> Site Mobilizations In Transit
                      </h4>
                      {candidates.filter(c => c.stage === 'Onboarding' || c.stage === 'Visa' || c.stage === 'Travel').map(cand => (
                        <div key={cand.id} className="p-3 bg-white rounded-xl border border-[#ECECEC] shadow-sm flex items-center justify-between">
                          <div>
                            <h5 className="font-bold text-[#2C2C2C] text-xs">{cand.name}</h5>
                            <p className="text-[10px] text-[#6B7280] mt-0.5">{cand.jobTitle}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-[#B38B59]/10 text-[#B38B59] text-[10px] font-bold font-mono uppercase">{cand.stage}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wide font-mono">Site Readiness Checklist</h4>
                        <p className="text-xs text-emerald-800 leading-relaxed">
                          Verify site security clearances, biometric access tokens, medical inductions, and local logistics schedules at least 72 hours prior to flight departure.
                        </p>
                      </div>
                      <div className="text-[10px] text-emerald-600 font-mono mt-4 font-bold flex items-center gap-1.5">
                        <ShieldCheck className="h-4.5 w-4.5" /> All systems secured & certified.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentModule === 'Reports' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="p-5 bg-[#FAFAF8] hover:bg-white cursor-pointer border border-[#ECECEC] rounded-2xl transition-all" onClick={() => handleExport('excel')}>
                      <h4 className="font-bold text-[#2C2C2C] text-xs">FY26 Recruitment SLA Report (Excel)</h4>
                      <p className="text-[11px] text-[#6B7280] mt-1 leading-relaxed">Consolidate all aging days, department progress indices, and budgets.</p>
                    </div>
                    <div className="p-5 bg-[#FAFAF8] hover:bg-white cursor-pointer border border-[#ECECEC] rounded-2xl transition-all" onClick={() => handleExport('pdf')}>
                      <h4 className="font-bold text-[#2C2C2C] text-xs">Executive Expat Sourcing Compliance PDF</h4>
                      <p className="text-[11px] text-[#6B7280] mt-1 leading-relaxed">Official nationalization ratios audit compiled for EXCO sponsors.</p>
                    </div>
                  </div>
                </div>
              )}

              {currentModule === 'Track Status' && (
                <div className="space-y-6">
                  <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#ECECEC] space-y-4">
                    <h4 className="font-bold text-[#2C2C2C] text-xs flex items-center gap-1.5">
                      <Workflow className="h-4 w-4 text-[#B38B59]" /> Sourcing stage trackers
                    </h4>
                    <p className="text-xs text-[#6B7280] max-w-xl">
                      Examine progress metrics across all recruitment campaigns. Click below to inspect active stages.
                    </p>
                    <button
                      onClick={() => handleActionTrigger('track')}
                      className="px-4 py-2 bg-[#B38B59] hover:bg-[#9E7443] text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      Launch Sourcing Tracker
                    </button>
                  </div>
                </div>
              )}

              {currentModule === 'Settings' && (
                <div className="space-y-6">
                  <div className="space-y-4 max-w-lg">
                    <div>
                      <h4 className="font-bold text-[#2C2C2C] text-xs">Profile Workspace Settings</h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">Configure your active corporate credentials</p>
                    </div>

                    <div className="p-4 bg-[#FAFAF8] border border-[#ECECEC] rounded-2xl space-y-3">
                      <div className="flex items-center gap-3">
                        <img src={USER_PROFILES[currentRole].avatar} className="w-12 h-12 rounded-xl object-cover" />
                        <div>
                          <h5 className="font-bold text-[#2C2C2C] text-xs">{USER_PROFILES[currentRole].name}</h5>
                          <p className="text-[10px] text-[#6B7280] font-mono">{USER_PROFILES[currentRole].email}</p>
                        </div>
                      </div>
                      <div className="border-t border-[#ECECEC] pt-2.5 text-[11px] text-[#6B7280]">
                        Active security group context: <strong className="text-[#B38B59]">{currentRole}</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                      <SettingsIcon className="h-4.5 w-4.5 text-amber-600" />
                      <span className="text-xs text-amber-800">
                        To sync notification rules with SAP ERP, contact Hris Support.
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* 4. Global Modals (Render dynamically) */}
      <ApprovalModal 
        isOpen={activeModal === 'approve'}
        onClose={() => setActiveModal(null)}
        approvals={approvals}
        onApprove={handleApprove}
        onRevert={handleRevert}
      />

      <RequestModal 
        isOpen={activeModal === 'request'}
        onClose={() => setActiveModal(null)}
        onSubmit={handleCreateRequest}
      />

      <TrackerModal 
        isOpen={activeModal === 'track'}
        onClose={() => setActiveModal(null)}
        jobs={jobs}
      />

      {activeQuickLink && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-100">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#ECECEC] shadow-2xl relative animate-in zoom-in-95 duration-150">
            <button 
              onClick={() => setActiveQuickLink(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <span className="text-xl font-bold font-sans">×</span>
            </button>
            
            <div className="flex items-center gap-3 border-b border-[#ECECEC] pb-4 mb-4">
              <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 text-base">{activeQuickLink} Workspace</h4>
                <p className="text-xs text-slate-400">Connected to active live terminal gateways.</p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                You have accessed the active live terminal for <strong>{activeQuickLink}</strong>. Here you can perform sandbox actions, verify compliance boundaries, and submit direct transactions.
              </p>

              <div className="p-4 bg-blue-50/50 border border-blue-200/50 rounded-2xl flex items-start gap-2.5">
                <span className="text-blue-600 font-bold">✓</span>
                <p className="text-[11px] text-blue-800 leading-normal">
                  This module is connected to the live corporate gateway. Active authorizations, logs, or updates performed here will reflect instantly on the central HRMS audit trail.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setActiveQuickLink(null)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
                >
                  Close Console
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
