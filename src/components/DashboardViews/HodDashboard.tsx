/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Line,
  ComposedChart,
  ReferenceLine
} from 'recharts';
import { 
  Compass, 
  Clock, 
  AlertTriangle, 
  Users,
  Layers,
  ArrowUpRight,
  UserCheck,
  X,
  Check,
  Settings,
  LogOut,
  FileSpreadsheet,
  Award,
  Search,
  CheckCircle,
  Calendar,
  FileText,
  Sliders,
  Plus,
  RefreshCw,
  Globe,
  Briefcase,
  TrendingUp
} from 'lucide-react';
import { JobOpening, Candidate, ApprovalRequest } from '../../types';

interface HodDashboardProps {
  jobs: JobOpening[];
  candidates: Candidate[];
  approvals: ApprovalRequest[];
  searchTerm: string;
  onApproveRequest: (id: string) => void;
  onTriggerAction: (actionType: string) => void;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const approved = payload.find((p: any) => p.name === "Approved Positions" || p.dataKey === "Approved Positions")?.value || 0;
    const actuals = payload.find((p: any) => p.name === "Actuals (Filled)" || p.dataKey === "Actuals (Filled)")?.value || 0;
    const onboarded = payload.find((p: any) => p.name === "Onboarded" || p.dataKey === "Onboarded")?.value || 0;
    const vacancies = payload.find((p: any) => p.name === "Vacancies" || p.dataKey === "Vacancies")?.value || 0;
    const backlog = payload.find((p: any) => p.name === "Recruitment Backlog" || p.dataKey === "Recruitment Backlog")?.value || 0;

    return (
      <div className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-xl space-y-2.5 min-w-[210px] text-xs font-sans">
        <p className="font-extrabold text-[#1E3A8A] border-b border-slate-100 pb-1.5 text-xs flex justify-between items-center">
          <span>{label} Hiring Details</span>
          <span className="text-[9px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono font-black uppercase">YTD</span>
        </p>
        <div className="space-y-2">
          {/* Approved Positions */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[10px] uppercase tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A]" />
              <span>Approved Positions</span>
            </div>
            <span className="text-[#1E3A8A] font-black text-xs">{approved}</span>
          </div>

          {/* Actuals */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[10px] uppercase tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              <span>Actuals</span>
            </div>
            <span className="text-[#10B981] font-black text-xs">{actuals}</span>
          </div>

          {/* Onboarded */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[10px] uppercase tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
              <span>Onboarded</span>
            </div>
            <span className="text-[#8B5CF6] font-black text-xs">{onboarded}</span>
          </div>

          {/* Vacancies */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[10px] uppercase tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
              <span>Vacancies</span>
            </div>
            <span className="text-[#EF4444] font-black text-xs">{vacancies}</span>
          </div>

          {/* Recruitment Backlog */}
          <div className="flex justify-between items-center pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[10px] uppercase tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
              <span>Recruitment Backlog</span>
            </div>
            <span className="text-[#F97316] font-black text-xs">{backlog}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function HodDashboard({ 
  jobs, 
  candidates, 
  approvals, 
  searchTerm,
  onApproveRequest,
  onTriggerAction
}: HodDashboardProps) {

  // Technology HOD oversees specific BU Codes
  const techBuCodes = ['A104000023', 'A104000024', 'A104000025', 'A104000026', 'A104000027'];

  // HOD state variables (Always show all overseen BUs by default)
  const [selectedBucs] = React.useState<string[]>(techBuCodes);
  const [activeQuickLink, setActiveQuickLink] = React.useState<string | null>(null);
  const [actionFeedbacks, setActionFeedbacks] = React.useState<Array<{ id: string, type: 'success' | 'info', text: string }>>([]);
  const [chartPage, setChartPage] = React.useState(0);
  const [activeMonthIdx, setActiveMonthIdx] = React.useState(6);
  const [localizationMode, setLocalizationMode] = React.useState<'compliant' | 'exceeded' | 'live'>('compliant');

  const addToast = (text: string, type: 'success' | 'info' = 'success') => {
    const newId = Date.now().toString();
    setActionFeedbacks(prev => [{ id: newId, type, text }, ...prev]);
    setTimeout(() => {
      setActionFeedbacks(prev => prev.filter(f => f.id !== newId));
    }, 5000);
  };

  // Enterprise Quick Links mapped directly from Line Manager Dashboard console
  const quickLinksData = [
    { id: 'Labor Plan', label: 'Labour Plan', icon: Layers, color: 'text-blue-600 bg-blue-50 border-blue-200', desc: 'Manage labor budgets, FTEs, and headcount plans.' },
    { id: 'New Position Request', label: 'New Position Request', icon: Plus, color: 'text-orange-600 bg-orange-50 border-orange-200', desc: 'Submit requests for new budgeted positions.' },
    { id: 'Additional Memo', label: 'Additional Memo', icon: FileText, color: 'text-teal-600 bg-teal-50 border-teal-200', desc: 'Request unbudgeted headcounts via memos.' },
    { id: 'Recruitment', label: 'Recruitment', icon: Search, color: 'text-indigo-600 bg-indigo-50 border-indigo-200', desc: 'Track job advertisements and active candidate pipelines.' },
    { id: 'Promotion', label: 'Promotion', icon: Award, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', desc: 'Promote national or expatriate members.' },
    { id: 'Staff Change', label: 'Personnel Change', icon: RefreshCw, color: 'text-amber-600 bg-amber-50 border-amber-200', desc: 'Re-assign personnel and update reporting structures.' },
    { id: 'Resignation', label: 'Voluntary Termination', icon: LogOut, color: 'text-rose-600 bg-rose-50 border-rose-200', desc: 'Process exits, notices, and handover workflows.' }
  ];

  const bucMetadata: Record<string, { lm: string, bh: string, requiredMonth: string }> = {
    'A104000023': { lm: 'Mark Harrison', bh: 'Jameson Vance', requiredMonth: 'July 2026' },
    'A104000024': { lm: 'Louis Van Wyk', bh: 'Jameson Vance', requiredMonth: 'August 2026' },
    'A104000025': { lm: 'Tursaikhan L.', bh: 'Jameson Vance', requiredMonth: 'May 2026' }, // Past Required Month (Breached)
    'A104000026': { lm: 'Jonathan Vance', bh: 'Jameson Vance', requiredMonth: 'September 2026' },
    'A104000027': { lm: 'Simon K.', bh: 'Jameson Vance', requiredMonth: 'June 2026' }, // Past Required Month (Breached)
  };

  // Filter jobs based on selected BUCs
  const hodJobs = jobs.filter(j => techBuCodes.includes(j.buCode));
  const bucFilteredJobs = hodJobs.filter(j => selectedBucs.includes(j.buCode));

  const filteredJobs = bucFilteredJobs.filter(j => 
    j.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    j.buCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    j.lineManager.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Dynamic aggregates based on selected BUCs
  const approvedPositionsCount = bucFilteredJobs.reduce((acc, j) => acc + j.nationalBudget + j.expatBudget, 0) || 54;
  const nationalApproved = bucFilteredJobs.reduce((acc, j) => acc + j.nationalBudget, 0) || 44;
  const nationalFilled = bucFilteredJobs.reduce((acc, j) => acc + j.nationalFilled, 0) || 30;
  const nationalVacant = bucFilteredJobs.reduce((acc, j) => acc + j.nationalVacancy, 0) || 14;
  const expatApproved = bucFilteredJobs.reduce((acc, j) => acc + j.expatBudget, 0) || 10;
  const expatFilled = bucFilteredJobs.reduce((acc, j) => acc + j.expatFilled, 0) || 5;
  const expatVacant = bucFilteredJobs.reduce((acc, j) => acc + j.expatVacancy, 0) || 5;
  const recruitmentInProgress = bucFilteredJobs.filter(j => j.status === 'Active').length || 17;

  // Monthly recruitment trend (YTD): Exact UI and values from the Hiring Trend screenshot (scale of 0 to 600)
  const hiringTrendData = [
    { name: "Jan", "Approved Positions": 460, "Actuals (Filled)": 390, "Vacancies": 70, "Onboarded": 35, "Recruitment Backlog": 35 },
    { name: "Feb", "Approved Positions": 460, "Actuals (Filled)": 400, "Vacancies": 60, "Onboarded": 30, "Recruitment Backlog": 30 },
    { name: "Mar", "Approved Positions": 470, "Actuals (Filled)": 410, "Vacancies": 60, "Onboarded": 35, "Recruitment Backlog": 25 },
    { name: "Apr", "Approved Positions": 470, "Actuals (Filled)": 410, "Vacancies": 60, "Onboarded": 30, "Recruitment Backlog": 30 },
    { name: "May", "Approved Positions": 480, "Actuals (Filled)": 420, "Vacancies": 60, "Onboarded": 25, "Recruitment Backlog": 35 },
    { name: "Jun", "Approved Positions": 480, "Actuals (Filled)": 420, "Vacancies": 60, "Onboarded": 30, "Recruitment Backlog": 30 },
    { name: "Jul", "Approved Positions": 500, "Actuals (Filled)": 430, "Vacancies": 70, "Onboarded": 35, "Recruitment Backlog": 35 },
    { name: "Aug", "Approved Positions": 500, "Actuals (Filled)": 430, "Vacancies": 70, "Onboarded": 30, "Recruitment Backlog": 40 },
    { name: "Sep", "Approved Positions": 500, "Actuals (Filled)": 440, "Vacancies": 60, "Onboarded": 35, "Recruitment Backlog": 25 },
    { name: "Oct", "Approved Positions": 500, "Actuals (Filled)": 440, "Vacancies": 60, "Onboarded": 30, "Recruitment Backlog": 30 },
    { name: "Nov", "Approved Positions": 500, "Actuals (Filled)": 450, "Vacancies": 50, "Onboarded": 25, "Recruitment Backlog": 25 },
    { name: "Dec", "Approved Positions": 500, "Actuals (Filled)": 450, "Vacancies": 50, "Onboarded": 30, "Recruitment Backlog": 20 }
  ];

  // Pipeline Funnel data
  const funnelStages = [
    { label: 'Approved Position', count: approvedPositionsCount, percentage: 100, color: 'bg-blue-600' },
    { label: 'Job Advertisement', count: Math.round(approvedPositionsCount * 0.8), percentage: 80, color: 'bg-indigo-600' },
    { label: 'Applications Received', count: 222, percentage: 100, color: 'bg-emerald-600', isScaleBreak: true },
    { label: 'Interview Scheduled', count: 37, percentage: 69, color: 'bg-blue-500' },
    { label: 'Offer Stage Sent', count: 6, percentage: 11, color: 'bg-amber-500' },
    { label: 'Joined & Completed', count: 4, percentage: 7, color: 'bg-emerald-500' },
  ];

  // Line Manager Performance Leaderboard (Louis Van Wyk and Tursaikhan only)
  const lineManagerRanking = [
    { name: 'Louis Van Wyk', vacant: 4, completed: 0, avgSla: 21 },
    { name: 'Tursaikhan', vacant: 4, completed: 4, avgSla: 39 }
  ];

  // Recruitment HR Specialist Leaderboard (With updated structure)
  const recruiterLeaderboard = [
    { name: 'John Smith', role: 'HR Specialist', inProgress: 4, onboarded: 0, sla: 36, avatar: 'JS' },
    { name: 'Sarah Connor', role: 'HR Specialist', inProgress: 2, onboarded: 1, sla: 39, avatar: 'SC' },
    { name: 'David Miller', role: 'HR Specialist', inProgress: 3, onboarded: 0, sla: 31, avatar: 'DM' },
    { name: 'Rachel Green', role: 'HR Specialist', inProgress: 3, onboarded: 0, sla: 20, avatar: 'RG' },
  ];

  // HR Lead Summary (With updated structure)
  const hrLeadSummary = [
    { name: 'Michael K.', role: 'Lead Director', inProgress: 6, onboarded: 1, sla: 37, completion: 14, avatar: 'MK' },
    { name: 'Jane S.', role: 'Lead Director', inProgress: 6, onboarded: 0, sla: 26, completion: 0, avatar: 'JS' },
  ];

  // Position HRMS Stage Helper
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

  // Workforce Summary comparison from DeptExecDashboard
  const workforceSummary = {
    natApp: nationalApproved,
    natFil: nationalFilled,
    natVac: nationalVacant,
    natVacPct: nationalApproved > 0 ? Math.round((nationalVacant / nationalApproved) * 100) : 32,
    expApp: expatApproved,
    expFil: expatFilled,
    expVac: expatVacant,
    expVacPct: expatApproved > 0 ? Math.round((expatVacant / expatApproved) * 100) : 50,
  };

  const utilizationRate = approvedPositionsCount > 0 ? Math.round(((nationalFilled + expatFilled) / approvedPositionsCount) * 100) : 0;

  // Safe reference for the currently hovered month's data in the Hiring Trend chart to avoid crash
  const activeData = hiringTrendData[activeMonthIdx] || hiringTrendData[0] || {
    name: "Jan", "Approved Positions": 460, "Actuals (Filled)": 390, "Vacancies": 70, "Onboarded": 35, "Recruitment Backlog": 35
  };

  const distributionData = [
    { name: 'National Current Employee', value: nationalFilled, percentage: Math.round((nationalFilled / (nationalFilled + expatFilled)) * 100) || 86, fill: '#2563EB' },
    { name: 'Expatriate Current Employee', value: expatFilled, percentage: Math.round((expatFilled / (nationalFilled + expatFilled)) * 100) || 14, fill: '#0EA5E9' },
  ];

  // Paginated monthly data for BU Specific Headcount Allocation (Labour Plan)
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

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 0. FEEDBACK TOASTS */}
      {actionFeedbacks.length > 0 && (
        <div className="fixed top-24 right-6 z-50 flex flex-col gap-2 pointer-events-none">
          {actionFeedbacks.map((f) => (
            <div 
              key={f.id} 
              className={`p-4 rounded-2xl shadow-xl border text-xs font-bold flex items-center gap-2.5 max-w-sm animate-in slide-in-from-right-5 duration-200 pointer-events-auto ${
                f.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              {f.type === 'success' ? <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0" /> : <Clock className="h-4.5 w-4.5 text-blue-600 shrink-0" />}
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      )}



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
                      <strong className="text-slate-800 text-sm">{approvedPositionsCount}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                      <span className="text-slate-400 block text-[9px]">ACTUAL</span>
                      <strong className="text-blue-600 text-sm">{nationalFilled + expatFilled}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                      <span className="text-slate-400 block text-[9px]">VACANT</span>
                      <strong className="text-amber-600 text-sm">{nationalVacant + expatVacant}</strong>
                    </div>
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

              {activeQuickLink !== 'Labor Plan' && activeQuickLink !== 'Reports' && (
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

      {/* 5-MONTH SLA WARNING ALERTS GRID */}
      {bucFilteredJobs.some(j => j.agingDays > 150) && (
        <div className="bg-amber-50 border border-amber-200/80 rounded-3xl p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <div>
                <h4 className="text-xs font-black text-amber-800 uppercase tracking-wider font-mono">Manpower Covenant Warning: 5-Month SLA Breached</h4>
                <p className="text-[11px] text-amber-700 leading-relaxed mt-0.5">
                  The following requisitions have remained vacant for more than 150 days, violating standard corporate hiring timelines. Urgent remedial routing is required.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {bucFilteredJobs.filter(j => j.agingDays > 150).map(job => (
                  <div key={job.id} className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs flex flex-col justify-between text-xs space-y-1">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{job.jobTitle}</span>
                      <span className="text-red-600 font-mono">{job.agingDays}d vacant</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>BUC: <strong>{job.buCode}</strong></span>
                      <span>Line Manager: <strong>{job.lineManager}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Large KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Approved Positions */}
        <div className="p-5 rounded-2xl bg-white border border-[#ECECEC] shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600" />
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600 mb-2">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wide block">Approved Positions</span>
          <p className="text-3xl font-black text-slate-800 tracking-tight mt-1">{approvedPositionsCount}</p>
        </div>

        {/* National Workforce */}
        <div className="p-5 rounded-2xl bg-white border border-[#ECECEC] shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500" />
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 mb-2">
            <Users className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wide block">National Workforce</span>
          <p className="text-3xl font-black text-slate-800 tracking-tight mt-1">{nationalFilled} <span className="text-lg text-slate-400 font-bold font-sans">/ {nationalApproved}</span></p>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">Vacancies: <strong className="text-emerald-600 font-bold">{nationalVacant} (32%)</strong></span>
        </div>

        {/* Expat Workforce */}
        <div className="p-5 rounded-2xl bg-white border border-[#ECECEC] shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500" />
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 mb-2">
            <Compass className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wide block">Expat Workforce</span>
          <p className="text-3xl font-black text-slate-800 tracking-tight mt-1">{expatFilled} <span className="text-lg text-slate-400 font-bold font-sans">/ {expatApproved}</span></p>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">Vacancies: <strong className="text-indigo-600 font-bold">{expatVacant} (50%)</strong></span>
        </div>

        {/* Recruitment in Progress */}
        <div className="p-5 rounded-2xl bg-white border border-[#ECECEC] shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-amber-500" />
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 mb-2">
            <Clock className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wide block">Recruitment In Progress</span>
          <p className="text-3xl font-black text-slate-800 tracking-tight mt-1">{recruitmentInProgress}</p>
        </div>
      </div>

      {/* 2. Workforce Summary Comparison & National vs Expatriate Focus Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Workforce Summary Stacked Card from DeptExecDashboard */}
        <div className="lg:col-span-7 p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-800 text-base">Workforce Nationality Breakdown</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4 flex-grow">
            
            {/* National Progress Block */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/40 flex flex-col h-full">
              <div className="flex items-center justify-between border-b border-slate-200/30 pb-2 mb-4">
                <span className="font-extrabold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-blue-600" />
                  National
                </span>
                <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  Vacancy: {workforceSummary.natVacPct}%
                </span>
              </div>

              <div className="flex-grow flex flex-col justify-between text-xs">
                <div className="space-y-3">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Approved Headcount</span>
                    <strong className="text-slate-800">{workforceSummary.natApp}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">National Current Employee</span>
                    <strong className="text-slate-800">{workforceSummary.natFil}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Vacant Positions</span>
                    <strong className="text-rose-600 font-bold">{workforceSummary.natVac}</strong>
                  </div>
                </div>

                <div className="pt-4 mt-auto">
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden flex shadow-inner">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.natApp > 0 ? (workforceSummary.natFil / workforceSummary.natApp) * 100 : 0}%` }} 
                    />
                    <div 
                      className="bg-rose-400 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.natApp > 0 ? (workforceSummary.natVac / workforceSummary.natApp) * 100 : 0}%` }} 
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono mt-1">
                    <span>Filled: {workforceSummary.natApp > 0 ? Math.round((workforceSummary.natFil / workforceSummary.natApp) * 100) : 0}%</span>
                    <span>Vacant: {workforceSummary.natVacPct}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Expat Progress Block */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/40 flex flex-col h-full">
              <div className="flex items-center justify-between border-b border-slate-200/30 pb-2 mb-4">
                <span className="font-extrabold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-sky-500" />
                  Expat
                </span>
                <span className="text-[10px] font-mono font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded">
                  Vacancy: {workforceSummary.expVacPct}%
                </span>
              </div>

              <div className="flex-grow flex flex-col justify-between text-xs">
                <div className="space-y-3">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Approved Headcount</span>
                    <strong className="text-slate-800">{workforceSummary.expApp}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Expatriate Current Employee</span>
                    <strong className="text-slate-800">{workforceSummary.expFil}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Vacant Positions</span>
                    <strong className="text-rose-600 font-bold">{workforceSummary.expVac}</strong>
                  </div>
                </div>

                <div className="pt-4 mt-auto">
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden flex shadow-inner">
                    <div 
                      className="bg-sky-500 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.expApp > 0 ? (workforceSummary.expFil / workforceSummary.expApp) * 100 : 0}%` }} 
                    />
                    <div 
                      className="bg-rose-400 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.expApp > 0 ? (workforceSummary.expVac / workforceSummary.expApp) * 100 : 0}%` }} 
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono mt-1">
                    <span>Filled: {workforceSummary.expApp > 0 ? Math.round((workforceSummary.expFil / workforceSummary.expApp) * 100) : 0}%</span>
                    <span>Vacant: {workforceSummary.expVacPct}%</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div className="border-t border-[#ECECEC] pt-4 mt-auto flex flex-wrap gap-4 text-[11px] font-medium text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
              <span>National Current Employee ({workforceSummary.natFil})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-sky-500 rounded-full" />
              <span>Expatriate Current Employee ({workforceSummary.expFil})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-rose-400 rounded-full" />
              <span>Remaining vacancies ({workforceSummary.natVac + workforceSummary.expVac})</span>
            </div>
          </div>
        </div>

        {/* DRC National vs Expat Ratio Card */}
        {(() => {
          const getLocalizationData = () => {
            switch (localizationMode) {
              case 'compliant':
                return {
                  title: "DRC National vs Expat Ratio",
                  nationalPct: 92,
                  expatPct: 8,
                  totalEmployees: 1250,
                  nationalCount: 1150,
                  expatCount: 100,
                  threshold: 10,
                  score: 92,
                  statusBadge: "✔ Localization Target Achieved",
                  isCompliant: true,
                  trendNational: { direction: 'up', value: 3 },
                  trendExpat: { direction: 'down', value: -3 },
                  recommendation: "Maintain current hiring strategy and continue developing national talent programs."
                };
              case 'exceeded':
                return {
                  title: "DRC National vs Expat Ratio",
                  nationalPct: 86,
                  expatPct: 14,
                  totalEmployees: 1250,
                  nationalCount: 1075,
                  expatCount: 175,
                  threshold: 10,
                  score: 86,
                  statusBadge: "⚠ Expat Ratio Exceeded",
                  isCompliant: false,
                  trendNational: { direction: 'down', value: 2 },
                  trendExpat: { direction: 'up', value: 2 },
                  recommendation: "Increase National recruitment to improve localization compliance."
                };
              case 'live':
              default: {
                const total = nationalFilled + expatFilled || 35;
                const ePct = Math.round((expatFilled / total) * 100);
                const nPct = 100 - ePct;
                const comp = ePct <= 10;
                return {
                  title: "DRC National vs Expat Ratio",
                  nationalPct: nPct,
                  expatPct: ePct,
                  totalEmployees: total,
                  nationalCount: nationalFilled,
                  expatCount: expatFilled,
                  threshold: 10,
                  score: nPct,
                  statusBadge: comp ? "✔ Localization Target Achieved" : "⚠ Expat Ratio Exceeded",
                  isCompliant: comp,
                  trendNational: { direction: comp ? 'up' : 'down', value: comp ? 1 : 2 },
                  trendExpat: { direction: comp ? 'down' : 'up', value: comp ? -1 : 2 },
                  recommendation: comp 
                    ? "Maintain localized headcount distribution across departments." 
                    : "Increase National recruitment to improve localization compliance."
                };
              }
            }
          };

          const locData = getLocalizationData();
          
          const getScoreRating = (score: number) => {
            if (score === 100) return { text: "Excellent", color: "text-emerald-600 bg-emerald-50 border-emerald-100", barColor: "bg-emerald-500" };
            if (score >= 90) return { text: "Good", color: "text-blue-600 bg-blue-50 border-blue-100", barColor: "bg-blue-500" };
            if (score >= 80) return { text: "Warning", color: "text-amber-600 bg-amber-50 border-amber-100", barColor: "bg-[#F59E0B]" };
            return { text: "Critical", color: "text-red-600 bg-red-50 border-red-100", barColor: "bg-red-500" };
          };
          const scoreRating = getScoreRating(locData.score);

          const isExpatUp = locData.trendExpat.direction === 'up';
          const isNatUp = locData.trendNational.direction === 'up';

          const expatArrowColor = isExpatUp ? 'text-[#EF4444]' : 'text-[#22C55E]';
          const expatBgColor = isExpatUp ? 'bg-red-50/50' : 'bg-emerald-50/50';

          const natArrowColor = isNatUp ? 'text-[#22C55E]' : 'text-[#EF4444]';
          const natBgColor = isNatUp ? 'bg-emerald-50/50' : 'bg-red-50/50';

          return (
            <div className={`lg:col-span-5 p-5 bg-white/85 backdrop-blur-md border rounded-[18px] shadow-sm flex flex-col justify-between transition-all duration-300 relative ${
              !locData.isCompliant 
                ? 'shadow-[0_0_20px_rgba(239,68,68,0.12)] border-red-200/80' 
                : 'border-[#ECECEC]'
            }`}>
              <div>
                {/* Card Header with Interactive Selector */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-blue-600" />
                    <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm tracking-wide uppercase font-sans">
                      DRC National vs Expat Ratio
                    </h4>
                  </div>
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/40">
                    <button 
                      onClick={() => setLocalizationMode('compliant')}
                      className={`px-1.5 py-0.5 text-[9px] font-black rounded transition-all cursor-pointer ${localizationMode === 'compliant' ? 'bg-white text-blue-700 shadow-xs border border-slate-200/20' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Compliant
                    </button>
                    <button 
                      onClick={() => setLocalizationMode('live')}
                      className={`px-1.5 py-0.5 text-[9px] font-black rounded transition-all cursor-pointer ${localizationMode === 'live' ? 'bg-white text-slate-800 shadow-xs border border-slate-200/20' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Live
                    </button>
                  </div>
                </div>

                {/* Large circular donut chart in the center */}
                <div className="flex items-center justify-center my-4 relative h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'National', value: locData.nationalPct, color: '#2563EB' },
                          { name: 'Expat', value: locData.expatPct, color: '#F59E0B' }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={68}
                        paddingAngle={3}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                      >
                        <Cell fill="#2563EB" />
                        <Cell fill="#F59E0B" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  
                  {/* Abs Center: Total workforce */}
                  <div className="absolute text-center flex flex-col items-center">
                    <span className="text-xl font-black text-slate-800 leading-none">
                      {locData.totalEmployees.toLocaleString()}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1 block">
                      Employees
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 font-mono mt-0.5">
                      {locData.nationalPct}% / {locData.expatPct}%
                    </span>
                  </div>
                </div>

                {/* Distribution Legend */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                      <span className="font-extrabold text-blue-600 mr-0.5">DRC</span>
                      <span>National</span>
                    </div>
                    <span className="text-xs font-black text-blue-600">{locData.nationalPct}%</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                      <span className="text-base">🌍</span>
                      <span>Expat</span>
                    </div>
                    <span className="text-xs font-black text-amber-600">{locData.expatPct}%</span>
                  </div>
                </div>

                {/* Compliance Monitoring & Alert Banner */}
                <div className="space-y-3">
                  {locData.isCompliant ? (
                    <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span className="text-xs font-extrabold text-emerald-800">
                          Localization Target Achieved
                        </span>
                      </div>
                      <span className="text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded-md bg-emerald-100/60 text-emerald-700">
                        Compliant
                      </span>
                    </div>
                  ) : (
                    <div className="bg-rose-50/80 border border-rose-200/60 rounded-xl p-3.5 space-y-2.5 shadow-xs">
                      <div className="flex items-center gap-2 text-rose-800">
                        <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0 animate-pulse" />
                        <span className="text-xs font-black uppercase tracking-wider">
                          Expat Ratio Exceeded
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-[11px] bg-white/60 p-2 rounded-lg border border-rose-100">
                        <div>
                          <span className="text-slate-400 font-bold uppercase text-[8px] block">Current Expat</span>
                          <strong className="text-rose-600 font-extrabold text-xs">{locData.expatPct}%</strong>
                        </div>
                        <div className="border-x border-slate-100">
                          <span className="text-slate-400 font-bold uppercase text-[8px] block">Allowed</span>
                          <strong className="text-slate-700 font-bold text-xs">{locData.threshold}%</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold uppercase text-[8px] block">Excess</span>
                          <strong className="text-rose-600 font-black text-xs">+{locData.expatPct - locData.threshold}%</strong>
                        </div>
                      </div>
                      <p className="text-[10px] text-rose-800 font-semibold leading-relaxed">
                        <strong className="font-extrabold">Recommendation:</strong> {locData.recommendation}
                      </p>
                    </div>
                  )}

                  {/* Progress Gauge & Trend Indicators */}
                  <div className="border-t border-slate-100 pt-3.5 space-y-3">
                    {/* Score */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wide">Localization Score</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-800 font-extrabold">{locData.score}/100</span>
                          <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded font-mono ${scoreRating.color}`}>
                            {scoreRating.text}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/20">
                        <div 
                          className={`h-full transition-all duration-500 ${scoreRating.barColor}`} 
                          style={{ width: `${locData.score}%` }}
                        />
                      </div>
                    </div>

                    {/* Trend Indicators */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                      <div className={`flex items-center justify-between p-1.5 rounded-lg border border-slate-100 ${natBgColor}`}>
                        <span className="text-slate-500">National</span>
                        <span className={`flex items-center gap-0.5 ${natArrowColor}`}>
                          {isNatUp ? '▲' : '▼'} {isNatUp ? 'National +' : 'National -'}{Math.abs(locData.trendNational.value)}%
                        </span>
                      </div>
                      <div className={`flex items-center justify-between p-1.5 rounded-lg border border-slate-100 ${expatBgColor}`}>
                        <span className="text-slate-500 font-bold">Expat</span>
                        <span className={`flex items-center gap-0.5 ${expatArrowColor}`}>
                          {isExpatUp ? '▲' : '▼'} {isExpatUp ? 'Expat +' : 'Expat '}{locData.trendExpat.value}%
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          );
        })()}

      </div>

      {/* 3. BU Specific Headcount Allocation (Labour Plan) & Hiring Trend (YTD) Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* BU Specific Chart */}
        <div className="lg:col-span-5 bg-white border border-[#ECECEC] rounded-3xl p-6 shadow-sm flex flex-col justify-between">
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

        {/* Hiring Trend (YTD) - Exact UI and Functionality */}
        <div className="lg:col-span-7 p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col justify-between">
          
          {/* Header block with Title */}
          <div className="border-b border-[#ECECEC] pb-3 mb-4">
            <h4 className="font-bold text-slate-800 text-lg">Hiring Trend (YTD)</h4>
          </div>
          
          {/* Dynamic Metric Cards from Jan-Dec, Hover-synchronized - Aligned Below Header */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-5 pb-5 border-b border-[#ECECEC]">
            {/* Approved Positions Card */}
            <div className="border border-blue-100 bg-blue-50/30 rounded-2xl px-3 py-2 flex flex-col items-center text-center shadow-xs transition-colors duration-200">
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#1E3A8A] uppercase tracking-wide">
                <span className="w-2 rounded-full h-2 bg-[#1E3A8A]" />
                Approved Positions
              </div>
              <span className="text-xl font-black text-[#1E3A8A] leading-tight mt-1">
                {activeData["Approved Positions"]}
              </span>
              <span className="text-[8px] text-[#1E3A8A]/60 font-bold font-mono">
                in {activeData.name}
              </span>
            </div>
            
            {/* Actuals Card */}
            <div className="border border-emerald-100 bg-emerald-50/30 rounded-2xl px-3 py-2 flex flex-col items-center text-center shadow-xs transition-colors duration-200">
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#10B981] uppercase tracking-wide">
                <span className="w-2 rounded-full h-2 bg-[#10B981]" />
                Actuals
              </div>
              <span className="text-xl font-black text-[#10B981] leading-tight mt-1">
                {activeData["Actuals (Filled)"]}
              </span>
              <span className="text-[8px] text-[#10B981]/60 font-bold font-mono">
                in {activeData.name}
              </span>
            </div>

            {/* Onboarded Card */}
            <div className="border border-purple-100 bg-purple-50/30 rounded-2xl px-3 py-2 flex flex-col items-center text-center shadow-xs transition-colors duration-200">
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#8B5CF6] uppercase tracking-wide">
                <span className="w-2 rounded-full h-2 bg-[#8B5CF6]" />
                Onboarded
              </div>
              <span className="text-xl font-black text-[#8B5CF6] leading-tight mt-1">
                {activeData["Onboarded"]}
              </span>
              <span className="text-[8px] text-[#8B5CF6]/60 font-bold font-mono">
                in {activeData.name}
              </span>
            </div>

            {/* Vacancies Card */}
            <div className="border border-red-100 bg-red-50/30 rounded-2xl px-3 py-2 flex flex-col items-center text-center shadow-xs transition-colors duration-200">
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#EF4444] uppercase tracking-wide">
                <span className="w-2 rounded-full h-2 bg-[#EF4444]" />
                Vacancies
              </div>
              <span className="text-xl font-black text-[#EF4444] leading-tight mt-1">
                {activeData["Vacancies"]}
              </span>
              <span className="text-[8px] text-[#EF4444]/60 font-bold font-mono">
                in {activeData.name}
              </span>
            </div>

            {/* Recruitment Backlog Card */}
            <div className="border border-orange-200 bg-orange-50/40 rounded-2xl px-3 py-2 flex flex-col items-center text-center shadow-xs transition-colors duration-200">
              <div className="flex items-center gap-1 text-[9px] font-bold text-[#F97316] uppercase tracking-wide">
                <span className="w-2 rounded-full h-2 bg-[#F97316]" />
                Recruitment Backlog
              </div>
              <span className="text-xl font-black text-[#F97316] leading-tight mt-1">
                {activeData["Recruitment Backlog"]}
              </span>
              <span className="text-[8px] text-[#F97316]/60 font-bold font-mono">
                in {activeData.name}
              </span>
            </div>
          </div>

          {/* Chart Container */}
          <div className="h-96 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart 
                data={hiringTrendData} 
                margin={{ top: 20, right: 15, left: -10, bottom: 5 }}
                onMouseMove={(state) => {
                  if (state && state.activeTooltipIndex !== undefined) {
                    setActiveMonthIdx(state.activeTooltipIndex);
                  }
                }}
                onMouseLeave={() => {
                  setActiveMonthIdx(6); // Revert to current month (July) by default
                }}
              >
                <defs>
                  <linearGradient id="approvedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E3A8A" stopOpacity={0.12}/>
                    <stop offset="95%" stopColor="#1E3A8A" stopOpacity={0.01}/>
                  </linearGradient>
                  <linearGradient id="actualsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.12}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.01}/>
                  </linearGradient>
                  <linearGradient id="backlogGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                {activeData && (
                  <ReferenceLine 
                    x={activeData.name} 
                    stroke="#2563EB" 
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    strokeOpacity={0.7}
                  />
                )}
                <XAxis 
                  dataKey="name" 
                  stroke="#64748B" 
                  fontSize={10} 
                  tickLine={false} 
                  dy={5}
                />
                <YAxis 
                  stroke="#64748B" 
                  fontSize={10} 
                  tickLine={false}
                  dx={-5}
                  domain={[0, 600]}
                  ticks={[0, 150, 300, 450, 600]}
                  label={{ 
                    value: 'Headcount / Positions', 
                    angle: -90, 
                    position: 'insideLeft', 
                    style: { textAnchor: 'middle', fontSize: 11, fill: '#64748B', fontWeight: 'bold' },
                    offset: 0
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                
                {/* 1. Approved Positions Area Fill */}
                <Area 
                  type="monotone" 
                  name="Approved Positions" 
                  dataKey="Approved Positions" 
                  stroke="#1E3A8A" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#approvedGradient)"
                  dot={false}
                  activeDot={{ r: 6 }}
                />

                {/* 2. Actuals (Filled) Area Fill & Line */}
                <Area 
                  type="monotone" 
                  name="Actuals (Filled)" 
                  dataKey="Actuals (Filled)" 
                  stroke="#10B981" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#actualsGradient)"
                  dot={false}
                  activeDot={{ r: 6 }}
                />

                {/* 3. Vacancies Dashed Line */}
                <Line 
                  type="monotone" 
                  name="Vacancies" 
                  dataKey="Vacancies" 
                  stroke="#EF4444" 
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 5 }}
                />

                {/* 4. Onboarded Polygraph (Line) */}
                <Line 
                  type="monotone" 
                  name="Onboarded" 
                  dataKey="Onboarded" 
                  stroke="#8B5CF6" 
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#8B5CF6' }}
                  activeDot={{ r: 5 }}
                />

                {/* 5. Recruitment Backlog HIGHLIGHTED Area & Polygraph */}
                <Area 
                  type="monotone" 
                  name="Recruitment Backlog" 
                  dataKey="Recruitment Backlog" 
                  stroke="#F97316" 
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#backlogGradient)"
                  dot={{ r: 4, fill: '#F97316', stroke: '#FFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 7 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Custom Legend to match exact screenshot style with extra items */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 font-bold">
            <div className="flex items-center gap-2">
              <span className="w-5 h-1.5 rounded-full bg-[#1E3A8A]" />
              Approved Positions
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-1.5 rounded-full bg-[#10B981]" />
              Actuals (Filled)
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-1.5 border-t-2 border-dashed border-[#EF4444] inline-block" />
              Vacancies
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-1.5 rounded-full bg-[#8B5CF6]" />
              Onboarded
            </div>
            <div className="flex items-center gap-2 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200 shadow-3xs">
              <span className="w-5 h-1.5 rounded-full bg-[#F97316] inline-block animate-pulse" />
              <span className="text-orange-700 font-extrabold uppercase text-[10px] tracking-wider">Recruitment Backlog</span>
            </div>
          </div>

          {/* Bottom Info Banner */}
          <div className="mt-4 flex items-center gap-3 bg-orange-50/50 border border-orange-100 rounded-2xl p-4 text-xs text-orange-800 shadow-xs">
            <span className="p-1.5 bg-orange-100 rounded-full text-orange-600 shrink-0">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <p className="font-semibold text-slate-700">
              <strong className="text-orange-700 font-bold">Recruitment Backlog</strong> is represented by the glowing orange line. It tracks pending headcounts which remain active after subtracting onboarded candidates from the total vacancies.
            </p>
          </div>

        </div>

      </div>

      {/* 3b. Operational Workforce Adjustments & Movements Card */}
      <div className="bg-white border border-[#ECECEC] rounded-3xl p-6 shadow-sm relative overflow-hidden">
        {/* DEV IN PROGRESS Watermark */}
        <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none z-0">
          <span className="text-slate-100 text-6xl md:text-8xl font-black tracking-[0.2em] uppercase opacity-[0.22] -rotate-12">
            Dev in Progress
          </span>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6 border-b border-[#ECECEC] pb-4">
            <div>
              <h4 className="font-bold text-slate-800 text-base">Operational Workforce Adjustments & Movements</h4>
              <p className="text-xs text-slate-400">Monitors critical personnel transitions: nationalisation promotions, voluntary termination trends, and inter-departmental transfers.</p>
            </div>
          </div>

          {/* Development Placeholder styled with watermark theme */}
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/40 p-6">
            <div className="px-4 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
              Dev in Progress
            </div>
          </div>
        </div>
      </div>

      {/* 4. Hiring Overview By Managers */}
      <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm">
        <div className="mb-4">
          <h4 className="font-bold text-slate-800 text-base">Hiring Overview By Managers</h4>
          <p className="text-xs text-slate-400">Vacant positions vs filled targets monitored per individual supervisor</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          {lineManagerRanking.map((manager, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/40 hover:bg-slate-50 hover:shadow-xs transition-all space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h5 className="font-extrabold text-xs text-slate-800">{manager.name}</h5>
                  <p className="text-[10px] text-slate-400 font-mono">Supervisor Index {idx+1}</p>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#B38B59] bg-[#B38B59]/10 px-1.5 py-0.5 rounded">
                  {manager.avgSla}d SLA
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Vacancy</span>
                  <span className="text-slate-800 font-bold">{manager.vacant}</span>
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Onboarded</span>
                  <span className="text-emerald-600 font-bold">{manager.completed}</span>
                </div>
              </div>
              <div className="bg-slate-200/60 rounded-full h-2 overflow-hidden flex">
                <div className="bg-amber-400 h-full" style={{ width: `${(manager.vacant / 8) * 100}%` }} />
                <div className="bg-emerald-500 h-full" style={{ width: `${(manager.completed / 8) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* UPCOMING SCHEDULED INTERVIEWS (ONLY FOR UPCOMING WEEK) - REFERRED FROM LINEMANAGER */}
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
          ].map((iv) => {
            const managerOfBuc = bucMetadata[iv.buc]?.lm || 'Louis Van Wyk';
            return (
              <div key={iv.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all shadow-xs flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[9px] font-mono font-bold text-slate-400">
                    <span>Reporting Manager: {managerOfBuc}</span>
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
                    <strong className="text-slate-700">{managerOfBuc}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[9px]">RECRUITMENT HR</span>
                    <strong className="text-slate-700">{iv.recruiter}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recruitment Stages and Live Tracker Table (Replaces Divisional Recruitment Requisition Logs) */}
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
            <span className="inline-block w-2.5 h-2.5 rounded bg-blue-500" />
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
                <th className="py-3 px-4">JobCode / JobTitle</th>
                <th className="py-3 px-4">BUC Code</th>
                <th className="py-3 px-4">Stages</th>
                <th className="py-3 px-4">Current Stage</th>
                <th className="py-3 px-4">Recruitment HR / Lead</th>
                <th className="py-3 px-4 text-center">Approved</th>
                <th className="py-3 px-4 text-center">Actual</th>
                <th className="py-3 px-4 text-center">Vacant</th>
                <th className="py-3 px-4 text-right">Progress/Aging</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECECEC] text-xs">
              {filteredJobs.map((job) => {
                const lifecycle = getJobHrmsStage(job);
                return (
                  <tr key={job.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-3.5 px-4 pr-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                          {job.jobTitle}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-400 mt-0.5">
                          {job.id}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-mono font-bold">
                        {job.buCode}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase ${lifecycle.color}`}>
                        {lifecycle.stage}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${
                          job.stage === 'Draft' || job.stage === 'Approval' ? 'bg-amber-400 animate-pulse' :
                          job.stage === 'Onboarding' || job.stage === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500'
                        }`} />
                        <span className="text-xs font-semibold text-slate-700">{job.stage}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col text-[11px]">
                        <span className="font-bold text-slate-700">{job.recruitmentHr}</span>
                        <span className="text-slate-400 font-mono text-[9px] font-semibold">Lead: {job.recruitmentLead}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-600">
                      {job.nationalBudget + job.expatBudget}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-600">
                      {job.nationalFilled + job.expatFilled}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-500">
                      {job.nationalVacancy + job.expatVacancy}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-xs font-bold text-slate-700">{job.progress}% Complete</span>
                        <span className="text-[10px] font-mono text-slate-400 mt-0.5">{job.agingDays} days delay</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400 text-xs">
                    No active positions matching your criteria.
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
