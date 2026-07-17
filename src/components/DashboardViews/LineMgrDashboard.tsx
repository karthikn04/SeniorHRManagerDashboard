/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * High Fidelity Line Manager Dashboard for Kamoa Copper S.A.
 */

import React, { useState } from 'react';
import { 
  Users, 
  Calendar, 
  Award, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  Star, 
  MessageSquare,
  AlertTriangle,
  Sliders,
  RotateCcw,
  Plus,
  RefreshCw,
  Search,
  ArrowRight,
  ShieldAlert,
  Briefcase,
  GitPullRequest,
  Check,
  X,
  FileText,
  UserCheck,
  ChevronRight,
  ArrowUpRight,
  Settings,
  LogOut,
  FileSpreadsheet,
  Layers
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { JobOpening, Candidate } from '../../types';

interface LineMgrDashboardProps {
  jobs: JobOpening[];
  candidates: Candidate[];
  searchTerm: string;
  showFilters?: boolean;
  onToggleFilters?: () => void;
}

interface StaffChangeTransaction {
  id: string;
  type: 'Promotion' | 'Voluntary Termination' | 'Acting Appointment';
  employeeName: string;
  details: string;
  date: string;
  status: 'Pending HOD Approval' | 'Approved' | 'Reverted';
}

export default function LineMgrDashboard({ 
  jobs, 
  candidates, 
  searchTerm,
  showFilters = false,
  onToggleFilters
}: LineMgrDashboardProps) {
  // Line Manager Name context
  const managerName = "Thomas O'Connor";

  // 1. Mapped Business Unit Codes state (Allows multi-mapping selection!)
  const availableBucs = ['A104000023', 'A104000024', 'A104000025', 'A104000026', 'A104000027'];
  const [selectedBucs, setSelectedBucs] = useState<string[]>(['A104000023', 'A104000025']);
  const [chartPage, setChartPage] = useState(0);
  const [selectedFunnelStage, setSelectedFunnelStage] = useState<string>('Job Advertisement');

  // Local state for interactive jobs & actions
  const [localJobs, setLocalJobs] = useState<JobOpening[]>(jobs);
  const [localCandidates, setLocalCandidates] = useState<Candidate[]>(candidates);

  // Active toast/feedback messages
  const [actionFeedbacks, setActionFeedbacks] = useState<{ id: string; type: 'success' | 'info'; text: string }[]>([]);

  // 2. Staff Changes Transactions State
  const [staffChanges, setStaffChanges] = useState<StaffChangeTransaction[]>([
    {
      id: 'SC-101',
      type: 'Promotion',
      employeeName: 'Jean-Luc Mpoyo',
      details: 'Technical Lead AHS Specialist promoted to Superintendent Automation',
      date: '2026-07-08',
      status: 'Pending HOD Approval'
    },
    {
      id: 'SC-102',
      type: 'Acting Appointment',
      employeeName: 'Svetlana Petrova',
      details: 'AHS Diagnostic Engineer appointed as Acting fleet manager (6-month term)',
      date: '2026-07-09',
      status: 'Approved'
    },
    {
      id: 'SC-103',
      type: 'Voluntary Termination',
      employeeName: 'Kalonji Mukendi',
      details: 'Automation Operator - Voluntary Exit (Relocation, 30-day notice)',
      date: '2026-07-02',
      status: 'Approved'
    }
  ]);

  // Staff Change Form Inputs
  const [changeType, setChangeType] = useState<'Promotion' | 'Voluntary Termination' | 'Acting Appointment'>('Promotion');
  const [changeEmployeeName, setChangeEmployeeName] = useState('');
  const [changeDetails, setChangeDetails] = useState('');

  // Tab for Staff changes
  const [activeStaffTab, setActiveStaffTab] = useState<'all' | 'Promotion' | 'Voluntary Termination' | 'Acting Appointment'>('all');

  const [activeQuickLink, setActiveQuickLink] = useState<string | null>(null);

  const quickLinksData = [
    { id: 'Labor Plan', label: 'Labour Plan', icon: Layers, color: 'text-blue-600 bg-blue-50 border-blue-200', desc: 'Manage labor budgets, FTEs, and headcount plans.' },
    { id: 'New Position Request', label: 'New Position Request', icon: Plus, color: 'text-orange-600 bg-orange-50 border-orange-200', desc: 'Submit requests for new budgeted positions.' },
    { id: 'Additional Memo', label: 'Additional Memo', icon: FileText, color: 'text-teal-600 bg-teal-50 border-teal-200', desc: 'Request unbudgeted headcounts via memos.' },
    { id: 'Recruitment', label: 'Recruitment', icon: Search, color: 'text-indigo-600 bg-indigo-50 border-indigo-200', desc: 'Track job advertisements and active candidate pipelines.' },
    { id: 'Promotion', label: 'Promotion', icon: Award, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', desc: 'Promote national or expatriate staff members.' },
    { id: 'Staff Change', label: 'Staff Change', icon: RefreshCw, color: 'text-amber-600 bg-amber-50 border-amber-200', desc: 'Re-assign staff and update reporting structures.' },
    { id: 'Resignation', label: 'Voluntary Termination', icon: LogOut, color: 'text-rose-600 bg-rose-50 border-rose-200', desc: 'Process exits, notices, and handover workflows.' }
  ];

  const addToast = (text: string, type: 'success' | 'info' = 'success') => {
    const newId = Date.now().toString();
    setActionFeedbacks(prev => [{ id: newId, type, text }, ...prev]);
    setTimeout(() => {
      setActionFeedbacks(prev => prev.filter(f => f.id !== newId));
    }, 5000);
  };

  const handleToggleBuc = (buc: string) => {
    if (selectedBucs.includes(buc)) {
      if (selectedBucs.length > 1) {
        setSelectedBucs(selectedBucs.filter(b => b !== buc));
        addToast(`Removed Business Unit ${buc} from active mapping filters`, 'info');
      } else {
        addToast("At least one Business Unit (BUC) must be mapped to render dashboard stats.", 'info');
      }
    } else {
      setSelectedBucs([...selectedBucs, buc]);
      addToast(`Added Business Unit ${buc} to active mapping filters`, 'success');
    }
  };

  // Filter jobs based on mapped selected BUCs and line manager
  const myBucJobs = localJobs.filter(j => 
    selectedBucs.includes(j.buCode) && 
    (j.lineManager === managerName || j.lineManager === "Thomas O'Connor" || j.department === 'Technology')
  );

  const filteredBucJobs = myBucJobs.filter(j => 
    j.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    j.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter candidates whose jobs belong to the filtered set
  const myBucCandidates = localCandidates.filter(c => 
    myBucJobs.some(j => j.id === c.jobId)
  );

  // 3. Labour Plan Calculations: Approved vs Actual vs Vacant
  const totalApproved = myBucJobs.reduce((acc, j) => acc + j.nationalBudget + j.expatBudget, 0);
  const totalActual = myBucJobs.reduce((acc, j) => acc + j.nationalFilled + j.expatFilled, 0);
  const totalVacant = myBucJobs.reduce((acc, j) => acc + j.nationalVacancy + j.expatVacancy, 0);
  const fillRate = totalApproved > 0 ? Math.round((totalActual / totalApproved) * 100) : 0;

  // 4. Position stage lists helper (End-to-End HRMS pipeline)
  const getJobHrmsStage = (job: JobOpening) => {
    if (job.stage === 'Draft' || job.stage === 'Approval') {
      return { stage: 'Labour Plan', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    } else if (job.stage === 'Advertisement' || job.stage === 'Interview') {
      return { stage: 'Recruitment', color: 'bg-blue-100 text-blue-800 border-blue-200' };
    } else if (job.stage === 'Selection' || job.stage === 'Offer') {
      return { stage: 'Resi', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    } else {
      return { stage: 'Onboarding', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    }
  };

  // 5. Submit New Staff Change Request
  const handleAddStaffChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeEmployeeName.trim() || !changeDetails.trim()) {
      addToast("Please fill in all staff change details.", 'info');
      return;
    }
    const newTx: StaffChangeTransaction = {
      id: `SC-${Math.floor(100 + Math.random() * 900)}`,
      type: changeType,
      employeeName: changeEmployeeName,
      details: changeDetails,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending HOD Approval'
    };
    setStaffChanges([newTx, ...staffChanges]);
    setChangeEmployeeName('');
    setChangeDetails('');
    addToast(`Submitted new ${changeType} request for ${changeEmployeeName}!`, 'success');
  };

  // 6. Quick Action: Modules Specific Approvals / Revert Operations
  const handleApproveRequisition = (jobId: string) => {
    setLocalJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          stage: 'Advertisement',
          status: 'Active',
          progress: 35
        };
      }
      return j;
    }));
    addToast(`Position request for Requisition ${jobId} approved and advanced to Active Recruitment!`, 'success');
  };

  const handleRevertRequisition = (jobId: string) => {
    setLocalJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          stage: 'Approval',
          status: 'Reverted',
          progress: 10
        };
      }
      return j;
    }));
    addToast(`Requisition ${jobId} reverted to HOD Pending Review state successfully.`, 'info');
  };

  const handleAdvanceCandidate = (candId: string) => {
    setLocalCandidates(prev => prev.map(c => {
      if (c.id === candId) {
        let nextStage: any = c.stage;
        let nextStatus: any = c.status;
        if (c.stage === 'Screening') { nextStage = 'Interview'; nextStatus = 'Scheduled'; }
        else if (c.stage === 'Interview') { nextStage = 'Selection'; nextStatus = 'Pending'; }
        else if (c.stage === 'Selection') { nextStage = 'Offer'; nextStatus = 'Offer Released'; }
        else if (c.stage === 'Offer') { nextStage = 'Medical'; nextStatus = 'Pending'; }
        else if (c.stage === 'Medical') { nextStage = 'Onboarding'; nextStatus = 'Pending'; }
        else if (c.stage === 'Onboarding') { nextStage = 'Joined'; nextStatus = 'Offer Accepted'; }

        return { ...c, stage: nextStage, status: nextStatus };
      }
      return c;
    }));
    addToast(`Candidate ${candId} advanced to next recruitment phase.`, 'success');
  };

  // 1. Monthly Headcount Allocation Chart (Month wise instead of Department specific)
  const monthlyChartData = [
    { name: 'Jan 2026', Approved: 12, Actual: 8, Vacant: 4 },
    { name: 'Feb 2026', Approved: 14, Actual: 9, Vacant: 5 },
    { name: 'Mar 2026', Approved: 15, Actual: 10, Vacant: 5 },
    { name: 'Apr 2026', Approved: 18, Actual: 11, Vacant: 7 },
    { name: 'May 2026', Approved: 20, Actual: 12, Vacant: 8 },
    { name: 'Jun 2026', Approved: 22, Actual: 14, Vacant: 8 },
    { name: 'Jul 2026', Approved: 25, Actual: 16, Vacant: 9 },
    { name: 'Aug 2026', Approved: 25, Actual: 17, Vacant: 8 },
    { name: 'Sep 2026', Approved: 28, Actual: 19, Vacant: 9 },
    { name: 'Oct 2026', Approved: 30, Actual: 21, Vacant: 9 },
    { name: 'Nov 2026', Approved: 32, Actual: 22, Vacant: 10 },
    { name: 'Dec 2026', Approved: 35, Actual: 25, Vacant: 10 },
  ];

  const paginatedChartData = monthlyChartData.slice(chartPage * 4, (chartPage + 1) * 4);

  const periodApprovedSum = paginatedChartData.reduce((acc, curr) => acc + curr.Approved, 0);
  const periodActualSum = paginatedChartData.reduce((acc, curr) => acc + curr.Actual, 0);
  const periodVacantSum = paginatedChartData.reduce((acc, curr) => acc + curr.Vacant, 0);
  const periodCompletionRate = periodApprovedSum > 0 ? Math.round((periodActualSum / periodApprovedSum) * 100) : 0;

  // 7. Recruitment Funnel Data Calculations
  const funnelStages = [
    { name: 'Sourced/Screening', count: myBucCandidates.filter(c => c.stage === 'Screening').length + 5, color: '#547C9C' },
    { name: 'Panel Interview', count: myBucCandidates.filter(c => c.stage === 'Interview').length, color: '#4D718F' },
    { name: 'Selection/Offer', count: myBucCandidates.filter(c => c.stage === 'Selection' || c.stage === 'Offer').length, color: '#B38B59' },
    { name: 'Medical/Onboarding', count: myBucCandidates.filter(c => c.stage === 'Medical' || c.stage === 'Visa' || c.stage === 'Onboarding').length, color: '#10B981' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Toast notifications */}
      {actionFeedbacks.length > 0 && (
        <div className="fixed top-20 right-8 z-50 space-y-2 max-w-sm">
          {actionFeedbacks.map(f => (
            <div 
              key={f.id} 
              className={`p-3.5 rounded-xl shadow-lg border flex items-start gap-2.5 transition-all animate-bounce ${
                f.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              {f.type === 'success' ? <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" /> : <Clock className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />}
              <span className="text-xs font-bold font-sans">{f.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Show Filters Toggle when Hidden */}
      {!showFilters && onToggleFilters && (
        <div className="flex justify-end">
          <button 
            onClick={onToggleFilters}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 border border-[#ECECEC] rounded-2xl text-slate-700 text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <Sliders className="h-4 w-4 text-blue-600 animate-pulse" />
            <span>Show Dashboard Filters</span>
          </button>
        </div>
      )}

      {/* Enterprise Quick Links are now rendered globally at the top in App.tsx */}

      {activeQuickLink && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-100">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#ECECEC] shadow-2xl relative animate-in zoom-in-95 duration-150">
            <button 
              onClick={() => setActiveQuickLink(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            
            <div className="flex items-center gap-3 border-b border-[#ECECEC] pb-4 mb-4">
              <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
                {React.createElement(quickLinksData.find(q => q.id === activeQuickLink)?.icon || Layers, { className: "h-6 w-6" })}
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 text-base">{activeQuickLink} Workspace</h4>
                <p className="text-xs text-slate-400">{quickLinksData.find(q => q.id === activeQuickLink)?.desc}</p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed">
                You have accessed the active live terminal for <strong>{activeQuickLink}</strong>. Here you can perform sandbox actions, verify compliance boundaries, and submit direct transactions.
              </p>

              {activeQuickLink === 'Labor Plan' && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2 text-xs">
                  <p className="font-bold text-slate-700">Quick Resource Statistics</p>
                  <div className="grid grid-cols-3 gap-2 font-mono">
                    <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                      <span className="text-slate-400 block text-[9px]">APPROVED</span>
                      <strong className="text-slate-800 text-sm">{totalApproved}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                      <span className="text-slate-400 block text-[9px]">ACTUAL</span>
                      <strong className="text-blue-600 text-sm">{totalActual}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                      <span className="text-slate-400 block text-[9px]">VACANT</span>
                      <strong className="text-amber-600 text-sm">{totalVacant}</strong>
                    </div>
                  </div>
                </div>
              )}

              {activeQuickLink === 'Interview Calendar' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">Scheduled Interviews (Upcoming Week)</p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {[
                      { candidate: 'Kabongo Ilunga', date: 'July 11', time: '10:00 AM', job: 'Electrical Foreman', room: 'Conference A' },
                      { candidate: 'Mulamba Mwamba', date: 'July 14', time: '02:30 PM', job: 'Instrumentation Superintendent', room: 'Virtual Team Meeting' }
                    ].map((iv, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200/50 rounded-xl flex items-center justify-between text-[11px]">
                        <div>
                          <strong className="text-slate-800 block">{iv.candidate}</strong>
                          <span className="text-slate-400 text-[10px]">{iv.job}</span>
                        </div>
                        <div className="text-right text-[10px] font-mono">
                          <span className="text-blue-600 block font-bold">{iv.date} @ {iv.time}</span>
                          <span className="text-slate-400">{iv.room}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeQuickLink === 'Reports' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Export Formats</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => { addToast('Downloading PDF Report...', 'success'); setActiveQuickLink(null); }} className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
                      <FileText className="h-4 w-4 text-rose-500" /> Export PDF Format
                    </button>
                    <button onClick={() => { addToast('Downloading Excel Sheet...', 'success'); setActiveQuickLink(null); }} className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
                      <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> Export XLS Spreadsheet
                    </button>
                  </div>
                </div>
              )}

              {activeQuickLink !== 'Labor Plan' && activeQuickLink !== 'Interview Calendar' && activeQuickLink !== 'Reports' && (
                <div className="p-4 bg-blue-50/50 border border-blue-200/50 rounded-2xl flex items-start gap-2.5">
                  <CheckCircle className="h-4.5 w-4.5 text-blue-600 mt-0.5 shrink-0" />
                  <p className="text-[11px] text-blue-800 leading-normal">
                    This module is connected to the live corporate gateway. Active authorizations, logs, or updates performed here will reflect instantly on the central HRMS audit trail.
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#ECECEC] pt-4 mt-5">
              <button 
                onClick={() => setActiveQuickLink(null)}
                className="px-4 py-2 hover:bg-slate-100 text-slate-500 hover:text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Close Terminal
              </button>
              <button 
                onClick={() => {
                  addToast(`Transaction for ${activeQuickLink} authorized successfully.`, 'success');
                  setActiveQuickLink(null);
                }}
                className="px-4.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Authorize Action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. APPROVED VS ACTUAL VS VACANT - LABOUR PLAN INSIGHT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm relative overflow-hidden flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-slate-900">
            <Briefcase className="h-16 w-16" />
          </div>
          <span className="text-[11px] font-bold text-slate-400 font-sans uppercase tracking-widest block">Total Headcount</span>
          <p className="text-3xl font-black text-slate-800 mt-2">{totalApproved}</p>
          <span className="text-[11px] font-bold text-slate-400 font-sans block mt-2 uppercase tracking-wider">Approved in Labour Plan</span>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm relative overflow-hidden flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-slate-900">
            <TrendingUp className="h-16 w-16" />
          </div>
          <span className="text-[11px] font-bold text-slate-400 font-sans uppercase tracking-widest block">Active on Payroll</span>
          <p className="text-3xl font-black text-emerald-600 mt-2">{totalActual}</p>
          <div className="flex items-center justify-center gap-1 mt-2 text-xs text-slate-400">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
            <span>Active on sage</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm relative overflow-hidden flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-slate-900">
            <AlertTriangle className="h-16 w-16" />
          </div>
          <span className="text-[11px] font-bold text-slate-400 font-sans uppercase tracking-widest block">Vacancy</span>
          <p className="text-3xl font-black text-amber-500 mt-2">{totalVacant}</p>
          <div className="flex items-center justify-center gap-1 mt-2 text-xs text-slate-400">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            <span>Targeting recruitment</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm relative overflow-hidden flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-slate-900">
            <TrendingUp className="h-16 w-16" />
          </div>
          <span className="text-[11px] font-bold text-slate-400 font-sans uppercase tracking-widest block">Workforce fill</span>
          <p className="text-3xl font-black text-blue-600 mt-2">{fillRate}%</p>
          <div className="w-full max-w-[150px] bg-slate-100 rounded-full h-1.5 mt-3">
            <div 
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(fillRate, 100)}%` }} 
            />
          </div>
        </div>
      </div>

      {/* CHARTS ROW (1. Department Specific & 7. Recruitment Funnel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 1. BU Specific Chart */}
        <div className="lg:col-span-7 bg-white border border-[#ECECEC] rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#ECECEC] pb-3 mb-4">
              <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm tracking-wide uppercase font-sans">
                Headcount Allocation (Labour Plan)
              </h4>
              <div className="flex items-center gap-2">
                <button
                  disabled={chartPage === 0}
                  onClick={() => setChartPage(0)}
                  className={`p-1 px-2 text-[10px] font-extrabold rounded-lg border transition-all cursor-pointer ${
                    chartPage === 0 
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Jan-Apr
                </button>
                <button
                  disabled={chartPage === 1}
                  onClick={() => setChartPage(1)}
                  className={`p-1 px-2 text-[10px] font-extrabold rounded-lg border transition-all cursor-pointer ${
                    chartPage === 1 
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  May-Aug
                </button>
                <button
                  disabled={chartPage === 2}
                  onClick={() => setChartPage(2)}
                  className={`p-1 px-2 text-[10px] font-extrabold rounded-lg border transition-all cursor-pointer ${
                    chartPage === 2 
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Sep-Dec
                </button>
              </div>
            </div>
            
            <div className="h-64 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paginatedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderRadius: '12px', border: 'none', color: '#fff' }}
                    labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#3B82F6' }}
                    itemStyle={{ fontSize: '11px' }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                  <Bar dataKey="Approved" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Actual" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Vacant" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Period Statistics Summary to utilize space beautifully & prevent blank space */}
            <div className="mt-6 pt-4 border-t border-slate-100">
              <span className="text-[10px] font-black text-slate-400 font-mono uppercase tracking-wider block mb-3">
                Period Performance Summary ({chartPage === 0 ? "Jan - Apr" : chartPage === 1 ? "May - Aug" : "Sep - Dec"})
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-2.5 flex flex-col justify-between">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Period Approved</span>
                  <span className="text-sm font-black text-slate-800 mt-1">{periodApprovedSum}</span>
                </div>
                <div className="bg-emerald-50/30 border border-emerald-100/50 rounded-2xl p-2.5 flex flex-col justify-between">
                  <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-wide">Period Actuals</span>
                  <span className="text-sm font-black text-slate-800 mt-1">{periodActualSum}</span>
                </div>
                <div className="bg-rose-50/30 border border-rose-100/50 rounded-2xl p-2.5 flex flex-col justify-between">
                  <span className="text-[9px] font-bold text-rose-600 uppercase tracking-wide">Period Vacancies</span>
                  <span className="text-sm font-black text-slate-800 mt-1">{periodVacantSum}</span>
                </div>
                <div className="bg-blue-50/30 border border-blue-100/50 rounded-2xl p-2.5 flex flex-col justify-between">
                  <span className="text-[9px] font-bold text-blue-600 uppercase tracking-wide">Fulfillment Rate</span>
                  <span className="text-sm font-black text-blue-700 mt-1">{periodCompletionRate}%</span>
                </div>
              </div>

              {/* Period Monthly breakdown list */}
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Monthly Allocations</span>
                <div className="space-y-1.5">
                  {paginatedChartData.map((m) => {
                    const monthlyRate = Math.round((m.Actual / (m.Approved || 1)) * 100);
                    return (
                      <div key={m.name} className="flex flex-col text-[11px] py-2.5 px-3.5 rounded-xl bg-slate-50 border border-slate-100/60 font-medium hover:bg-slate-100/40 transition-colors gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-700 font-extrabold">{m.name}</span>
                          <span className="text-[10px] font-bold font-mono text-blue-600 bg-blue-50/80 px-2 py-0.5 rounded-md border border-blue-100">
                            Fulfillment: {monthlyRate}%
                          </span>
                        </div>
                        <div className="flex items-center gap-4 font-bold text-[10.5px] border-t border-slate-100/40 pt-1.5 mt-0.5">
                          <span className="text-slate-500 font-semibold">
                            Approved: <span className="text-[#1E3A8A] font-black font-mono">{m.Approved}</span>
                          </span>
                          <span className="text-slate-500 font-semibold">
                            Actuals: <span className="text-[#10B981] font-black font-mono">{m.Actual}</span>
                          </span>
                          <span className="text-slate-500 font-semibold">
                            Vacant: <span className="text-[#EF4444] font-black font-mono">{m.Vacant}</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 7. Recruitment Funnel + Stage */}
        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-[18px] p-6 shadow-sm transition-all duration-[250ms] ease-in-out hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(29,140,248,0.15)] flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#ECECEC] pb-3 mb-4">
            <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm tracking-wide uppercase font-sans">
              RECRUITMENT PIPELINE FUNNEL
            </h4>
          </div>

          <div className="flex-1 flex items-center justify-center py-4 bg-slate-50/20 rounded-2xl border border-slate-100/50">
            {/* Symmetrical, high-fidelity 6-level responsive vector funnel */}
            <svg viewBox="0 0 500 300" className="w-full h-auto max-w-[440px]">
              <defs>
                <filter id="funnel-shadow" x="-5%" y="-5%" width="110%" height="110%">
                  <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity="0.08" />
                </filter>
              </defs>

              {/* LEVEL 1: Job Advertisement */}
              <g filter="url(#funnel-shadow)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Job Advertisement')}>
                <polygon 
                  points="150,10 490,10 465,50 175,50" 
                  fill="#1E3A8A" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Job Advertisement' ? 'stroke-blue-400 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="34" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Job Advertisement
                </text>
                <text 
                  x="320" 
                  y="34" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(43, myBucCandidates.length * 10 || 43)}
                </text>
              </g>

              {/* LEVEL 2: Screening */}
              <g filter="url(#funnel-shadow)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Screening')}>
                <polygon 
                  points="178,56 462,56 437,96 203,96" 
                  fill="#3B82F6" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Screening' ? 'stroke-blue-200 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="80" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Screening
                </text>
                <text 
                  x="320" 
                  y="80" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(34, Math.round(myBucCandidates.length * 7) || 34)}
                </text>
              </g>

              {/* LEVEL 3: Interview */}
              <g filter="url(#funnel-shadow)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Interview')}>
                <polygon 
                  points="206,102 434,102 409,142 231,142" 
                  fill="#8B5CF6" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Interview' ? 'stroke-purple-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="126" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Interview
                </text>
                <text 
                  x="320" 
                  y="126" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(22, myBucCandidates.filter(c => c.stage === 'Interview').length || 22)}
                </text>
              </g>

              {/* LEVEL 4: Resi */}
              <g filter="url(#funnel-shadow)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Resi')}>
                <polygon 
                  points="234,148 406,148 381,188 259,188" 
                  fill="#EC4899" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Resi' ? 'stroke-pink-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="172" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Resi
                </text>
                <text 
                  x="320" 
                  y="172" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(12, myBucCandidates.filter(c => ['Selection', 'Medical'].includes(c.stage)).length || 12)}
                </text>
              </g>

              {/* LEVEL 5: Offer and Contract */}
              <g filter="url(#funnel-shadow)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Offer and Contract')}>
                <polygon 
                  points="262,194 378,194 353,234 287,234" 
                  fill="#F59E0B" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Offer and Contract' ? 'stroke-amber-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="218" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Offer and Contract
                </text>
                <text 
                  x="320" 
                  y="218" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(6, myBucCandidates.filter(c => c.stage === 'Offer').length || 6)}
                </text>
              </g>

              {/* LEVEL 6: Onboarded */}
              <g filter="url(#funnel-shadow)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Onboarded')}>
                <polygon 
                  points="290,240 350,240 320,290" 
                  fill="#10B981" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Onboarded' ? 'stroke-emerald-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="266" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Onboarded
                </text>
                <text 
                  x="320" 
                  y="262" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(4, myBucCandidates.filter(c => ['Onboarding', 'Joined'].includes(c.stage)).length || 4)}
                </text>
              </g>
            </svg>
          </div>

          {/* Funnel Stage Explainer (High-Fidelity Interactive List Radio) */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <span className="text-[10px] font-black text-slate-400 font-mono uppercase tracking-wider block mb-3">
              Funnel Stage Breakdown & SLA Benchmark
            </span>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'Job Advertisement',
                  label: 'Job Advertisement',
                  count: Math.max(43, myBucCandidates.length * 10 || 43),
                  sla: '14 Days SLA',
                  color: '#1E3A8A',
                  desc: 'Active market advertisements published across global boards and internal HR portals to source qualified talent pools.'
                },
                {
                  id: 'Screening',
                  label: 'Screening',
                  count: Math.max(34, Math.round(myBucCandidates.length * 7) || 34),
                  sla: '7 Days SLA',
                  color: '#3B82F6',
                  desc: 'Initial profile shortlisting, validation of technical prerequisites, qualifications review, and recruitment screening.'
                },
                {
                  id: 'Interview',
                  label: 'Interview',
                  count: Math.max(22, myBucCandidates.filter(c => c.stage === 'Interview').length || 22),
                  sla: '21 Days SLA',
                  color: '#8B5CF6',
                  desc: 'Comprehensive panel interviews, engineering assessments, and competency reviews orchestrated by line managers.'
                },
                {
                  id: 'Resi',
                  label: 'Resi',
                  count: Math.max(12, myBucCandidates.filter(c => ['Selection', 'Medical'].includes(c.stage)).length || 12),
                  sla: '10 Days SLA',
                  color: '#EC4899',
                  desc: 'Candidate reservation, specialized assessment, residency tests, background checks, and finalist selection approval.'
                },
                {
                  id: 'Offer and Contract',
                  label: 'Offer and Contract',
                  count: Math.max(6, myBucCandidates.filter(c => c.stage === 'Offer').length || 6),
                  sla: '5 Days SLA',
                  color: '#F59E0B',
                  desc: 'Offer letter drafting, executive endorsements, compensation negotiations, and contract sign-off execution.'
                },
                {
                  id: 'Onboarded',
                  label: 'Onboarded',
                  count: Math.max(4, myBucCandidates.filter(c => ['Onboarding', 'Joined'].includes(c.stage)).length || 4),
                  sla: '30 Days SLA',
                  color: '#10B981',
                  desc: 'Induction program execution, work equipment dispatch, payroll registration, and integration into active squads.'
                }
              ].map((stage) => {
                const isSelected = selectedFunnelStage === stage.id;
                return (
                  <div 
                    key={stage.id}
                    onClick={() => setSelectedFunnelStage(stage.id)}
                    className={`flex flex-col text-[11px] p-3 rounded-xl border transition-all duration-200 cursor-pointer select-none ${
                      isSelected 
                        ? 'bg-blue-50/50 border-blue-300 shadow-2xs' 
                        : 'bg-slate-50 border-slate-100/80 hover:bg-slate-100/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        {/* Radio circle */}
                        <div className={`h-4 w-4 rounded-full border flex items-center justify-center transition-all ${
                          isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                        }`}>
                          {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </div>
                        {/* Stage dot & Name */}
                        <span className="flex items-center gap-1.5 text-slate-700 font-extrabold text-xs">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color }} />
                          {stage.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold font-mono text-slate-500 bg-slate-100/80 px-2 py-0.5 rounded-md border border-slate-200/50">
                          {stage.sla}
                        </span>
                        <span className="text-[10px] font-bold font-mono text-blue-600 bg-blue-50/80 px-2 py-0.5 rounded-md border border-blue-100">
                          Count: {stage.count}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <p className="mt-2 text-slate-500 text-[11px] leading-relaxed border-t border-blue-100/50 pt-2 font-medium animate-in fade-in slide-in-from-top-1 duration-150">
                        {stage.desc}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* UPCOMING SCHEDULED INTERVIEWS (ONLY FOR UPCOMING WEEK) */}
      <div className="bg-white border border-[#ECECEC] rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#ECECEC] pb-3 mb-4">
          <div>
            <h4 className="font-extrabold text-slate-800 text-sm tracking-wide uppercase font-sans flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Upcoming Scheduled Interviews (This Week)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Review and manage upcoming interview panels, coordinate candidate schedules, and submit panel evaluation feedback.
            </p>
          </div>
          <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full font-bold flex items-center gap-1 shrink-0">
            <Calendar className="h-3.5 w-3.5 text-blue-500" /> Week-wise Calendar
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: 'INT-401', candidate: 'Jean-Luc Mpoyo', role: 'Superintendent Automation', date: 'Monday, July 13', time: '09:00 AM CAT', recruiter: 'Katelyn van Wyk', lead: 'Sarah Jenkins', buc: 'A104000023' },
            { id: 'INT-402', candidate: 'Svetlana Petrova', role: 'Senior Automation Engineer', date: 'Wednesday, July 15', time: '11:30 AM CAT', recruiter: 'Daniel M.', lead: 'Sarah Jenkins', buc: 'A104000025' },
            { id: 'INT-403', candidate: 'Kalonji Mukendi', role: 'Fleet Diagnostic Specialist', date: 'Thursday, July 16', time: '02:00 PM CAT', recruiter: 'Katelyn van Wyk', lead: 'Sarah Jenkins', buc: 'A104000023' }
          ].map((iv) => (
            <div key={iv.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all shadow-xs flex flex-col justify-between space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] font-mono font-bold text-slate-400">
                  <span>Reporting Manager: {managerName}</span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 uppercase">{iv.buc}</span>
                </div>
                <h5 className="font-extrabold text-xs text-slate-800">{iv.candidate}</h5>
                <p className="text-[11px] font-semibold text-slate-500">{iv.role}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-100 text-[10.5px]">
                <div className="flex justify-between font-bold">
                  <span className="text-blue-600">{iv.date}</span>
                  <span className="text-slate-700">{iv.time}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/50 flex justify-between items-center text-[10px]">
                <div>
                  <span className="text-slate-400 block text-[9px]">LM</span>
                  <strong className="text-slate-700">{managerName}</strong>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[9px]">RECRUITMENT HR</span>
                  <strong className="text-slate-700">{iv.recruiter}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. EACH POSITION IN EACH STAGE OF HRMS (Labour Plan + Resi + Onboarding) */}
      <div className="bg-white border border-[#ECECEC] rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-[#ECECEC] pb-4 mb-4">
          <div>
            <h4 className="font-extrabold text-slate-800 text-sm tracking-wide uppercase font-sans">
              Recruitment Stages and Live Tracker
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              End-to-end recruitment lifecycle from Labour Budget planning to Recruitment/ Resi and Onboarding.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded bg-amber-400" />
            <span className="text-[11px] font-bold text-slate-600 mr-2">Labour Plan</span>
            <span className="inline-block w-2.5 h-2.5 rounded bg-blue-400" />
            <span className="text-[11px] font-bold text-slate-600 mr-2">Recruitment</span>
            <span className="inline-block w-2.5 h-2.5 rounded bg-indigo-500" />
            <span className="text-[11px] font-bold text-slate-600 mr-2">Resi</span>
            <span className="inline-block w-2.5 h-2.5 rounded bg-emerald-500" />
            <span className="text-[11px] font-bold text-slate-600">Onboarding</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECECEC] text-[10px] font-bold font-mono uppercase text-slate-400">
                <th className="py-3">JobCode / JobTitle</th>
                <th className="py-3">BUC Code</th>
                <th className="py-3">Stages</th>
                <th className="py-3">Current Stage</th>
                <th className="py-3">Recruitment HR / Lead</th>
                <th className="py-3 text-center">Approved</th>
                <th className="py-3 text-center">Actual</th>
                <th className="py-3 text-center">Vacant</th>
                <th className="py-3 text-right">Progress/Aging</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECECEC]">
              {filteredBucJobs.map((job) => {
                const lifecycle = getJobHrmsStage(job);
                return (
                  <tr key={job.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                          {job.jobTitle}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-400 mt-0.5">
                          {job.id}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-mono font-bold">
                        {job.buCode}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase ${lifecycle.color}`}>
                        {lifecycle.stage}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${
                          job.stage === 'Draft' || job.stage === 'Approval' ? 'bg-amber-400 animate-pulse' :
                          job.stage === 'Onboarding' || job.stage === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500'
                        }`} />
                        <span className="text-xs font-semibold text-slate-700">{job.stage}</span>
                      </div>
                    </td>
                    <td className="py-3.5">
                      <div className="flex flex-col text-[11px]">
                        <span className="font-bold text-slate-700">{job.recruitmentHr}</span>
                        <span className="text-slate-400 font-mono text-[9px] font-semibold">Lead: {job.recruitmentLead}</span>
                      </div>
                    </td>
                    <td className="py-3.5 text-center text-xs font-mono font-bold text-slate-600">
                      {job.nationalBudget + job.expatBudget}
                    </td>
                    <td className="py-3.5 text-center text-xs font-mono font-bold text-emerald-600">
                      {job.nationalFilled + job.expatFilled}
                    </td>
                    <td className="py-3.5 text-center text-xs font-mono font-bold text-amber-500">
                      {job.nationalVacancy + job.expatVacancy}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-xs font-bold text-slate-700">{job.progress}% Complete</span>
                        <span className="text-[10px] font-mono text-slate-400 mt-0.5">{job.agingDays} days delay</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredBucJobs.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400 text-xs">
                    No active positions matching your criteria. Select more BUC codes above or try search term.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
