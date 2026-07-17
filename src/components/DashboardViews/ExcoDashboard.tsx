/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Building, 
  Target, 
  CheckCircle, 
  TrendingUp, 
  Users, 
  Globe, 
  Clock, 
  TrendingDown, 
  ArrowUpRight 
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
  Cell, 
  LineChart, 
  Line 
} from 'recharts';
import { JobOpening } from '../../types';
import { 
  MONTHLY_HIRING_TREND, 
  DEPT_RECRUITMENT_PROGRESS, 
  NATIONAL_VS_EXPAT_DIST, 
  APPROVAL_BOTTLENECK_DATA 
} from '../../data/mockData';

interface ExcoDashboardProps {
  jobs: JobOpening[];
  searchTerm: string;
}

export default function ExcoDashboard({ jobs, searchTerm }: ExcoDashboardProps) {
  // Aggregate Metrics
  const totalDepartments = 5;
  const totalBudgeted = jobs.reduce((acc, j) => acc + j.nationalBudget + j.expatBudget, 0);
  const totalFilled = jobs.reduce((acc, j) => acc + j.nationalFilled + j.expatFilled, 0);
  const totalVacancies = jobs.reduce((acc, j) => acc + j.nationalVacancy + j.expatVacancy, 0);
  
  const nationalPositions = jobs.reduce((acc, j) => acc + j.nationalBudget, 0);
  const expatPositions = jobs.reduce((acc, j) => acc + j.expatBudget, 0);
  
  const progressPercent = Math.round((totalFilled / totalBudgeted) * 100);
  const hiringSuccessRate = 92; // corporate KPI rating
  const openRequests = jobs.filter(j => j.status === 'Active').length;
  const pendingApprovals = jobs.filter(j => j.status === 'Pending Approval').length;

  // Filter jobs based on search term
  const filteredJobs = jobs.filter(j => 
    j.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    j.buCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const deptPerformance = [
    { department: 'Technology', executive: 'Elena Rostova', vacancies: 5, filled: 12, approvalRate: 94, avgHiringTime: 38 },
    { department: 'Operations', executive: 'Jameson Vance', vacancies: 12, filled: 45, approvalRate: 88, avgHiringTime: 42 },
    { department: 'Geology & Exploration', executive: 'Sarah Jenkins', vacancies: 2, filled: 8, approvalRate: 91, avgHiringTime: 35 },
    { department: 'Environment & HSE', executive: 'Linda Zhao', vacancies: 4, filled: 14, approvalRate: 95, avgHiringTime: 40 },
    { department: 'Community & Finance', executive: 'Devon Miller', vacancies: 1, filled: 6, approvalRate: 97, avgHiringTime: 32 },
  ];

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#F97316'];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. Large Executive KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
        {/* Total Depts */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">Total Depts</span>
            <p className="text-2xl font-black text-slate-800 mt-1">{totalDepartments}</p>
            <span className="text-[10px] text-slate-400 mt-0.5 block">HQ Mining Operations</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Building className="h-5 w-5" />
          </div>
        </div>

        {/* Budgeted Positions */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">Budgeted FY26</span>
            <p className="text-2xl font-black text-slate-800 mt-1">{totalBudgeted}</p>
            <span className="text-[10px] text-slate-400 mt-0.5 block">Approved headcounts</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Target className="h-5 w-5" />
          </div>
        </div>

        {/* Filled Positions */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">Total Filled</span>
            <p className="text-2xl font-black text-slate-800 mt-1">{totalFilled}</p>
            <span className="text-[10px] text-emerald-600 font-bold mt-0.5 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Active on Site
            </span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle className="h-5 w-5" />
          </div>
        </div>

        {/* Vacancies */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">Vacancies</span>
            <p className="text-2xl font-black text-slate-800 mt-1">{totalVacancies}</p>
            <span className="text-[10px] text-amber-600 mt-0.5 block">In sourcing pipeline</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Hiring Success Rate */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between col-span-2 md:col-span-1">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">Hiring Success</span>
            <p className="text-2xl font-black text-emerald-600 mt-1">{hiringSuccessRate}%</p>
            <span className="text-[10px] text-slate-400 mt-0.5 block">Retention &gt; 12m</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Auxiliary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div className="p-4 bg-slate-50 border border-slate-200/30 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white text-blue-600 shadow-sm">
            <Globe className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase font-bold">National vs Expat</p>
            <p className="text-sm font-extrabold text-slate-700 mt-0.5">{nationalPositions}L / {expatPositions}E</p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200/30 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white text-indigo-600 shadow-sm">
            <TrendingUp className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase font-bold">Recruitment Progress</p>
            <p className="text-sm font-extrabold text-slate-700 mt-0.5">{progressPercent}% Completed</p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200/30 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white text-emerald-600 shadow-sm">
            <CheckCircle className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase font-bold">Active Jobs</p>
            <p className="text-sm font-extrabold text-slate-700 mt-0.5">{openRequests} Active openings</p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200/30 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white text-amber-500 shadow-sm">
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase font-bold">Pending Approvals</p>
            <p className="text-sm font-extrabold text-slate-700 mt-0.5">{pendingApprovals} Clearances due</p>
          </div>
        </div>
      </div>

      {/* 2. Main Executive Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stacked Progress Chart */}
        <div className="lg:col-span-8 p-6 bg-white border border-slate-200/60 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="font-bold text-slate-800 text-base">Executive Recruitment Overview</h4>
              <p className="text-xs text-slate-400 mt-0.5">Department-wise active headcount filling status</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-600 rounded-sm" />Filled</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-amber-500 rounded-sm" />Vacancies</span>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEPT_RECRUITMENT_PROGRESS}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(226, 232, 240, 0.3)' }} />
                <Bar dataKey="filled" stackId="a" fill="#2563EB" radius={[0, 0, 0, 0]} barSize={40} />
                <Bar dataKey="vacancies" stackId="a" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart - National vs Expat */}
        <div className="lg:col-span-4 p-6 bg-white border border-slate-200/60 rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-base">National vs Expatriate</h4>
            <p className="text-xs text-slate-400 mt-0.5">Authorized corporate manpower composition</p>
          </div>
          <div className="h-52 relative flex items-center justify-center my-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={NATIONAL_VS_EXPAT_DIST}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {NATIONAL_VS_EXPAT_DIST.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <span className="text-xs text-slate-400 font-mono block">Ratio</span>
              <span className="text-2xl font-black text-slate-800">78:22</span>
            </div>
          </div>
          <div className="space-y-2 border-t border-slate-100 pt-4">
            {NATIONAL_VS_EXPAT_DIST.map((entry, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </span>
                <span className="font-bold text-slate-700">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Monthly Trend & Approval Bottleneck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hiring Trend */}
        <div className="lg:col-span-7 p-6 bg-white border border-slate-200/60 rounded-3xl shadow-sm">
          <div>
            <h4 className="font-bold text-slate-800 text-base">Monthly Hiring Trend</h4>
            <p className="text-xs text-slate-400 mt-0.5">National & expatriate monthly onboarding volume</p>
          </div>
          <div className="h-72 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_HIRING_TREND}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="national" stroke="#1565C0" strokeWidth={3} activeDot={{ r: 6 }} name="National Staff" />
                <Line type="monotone" dataKey="expat" stroke="#10B981" strokeWidth={3} name="Expatriates" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottleneck Bar */}
        <div className="lg:col-span-5 p-6 bg-white border border-slate-200/60 rounded-3xl shadow-sm">
          <div>
            <h4 className="font-bold text-slate-800 text-base">Approval Bottleneck Analysis</h4>
            <p className="text-xs text-slate-400 mt-0.5">Average delay in days for requisition sign-off</p>
          </div>
          <div className="space-y-5 mt-6">
            {APPROVAL_BOTTLENECK_DATA.map((item, idx) => {
              const maxDays = 10;
              const percent = (item.avgDays / maxDays) * 100;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      {item.name}
                    </span>
                    <span className="font-mono text-slate-500 font-bold">{item.avgDays} Days Avg</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/50 flex items-start gap-2.5 mt-2">
              <Clock className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-800 leading-normal">
                <strong>SLA Breach Alert:</strong> Requisitions routing through <strong>EXCO Final Authorization</strong> exceed standard 7-day budget covenants.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Department Performance Table */}
      <div className="p-6 bg-white border border-slate-200/60 rounded-3xl shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h4 className="font-bold text-slate-800 text-base">Department Executive Performance</h4>
            <p className="text-xs text-slate-400 mt-0.5">Consolidated executive SLA tracking for major active mining divisions</p>
          </div>
          <button className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1">
            Export Audit Record <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 font-mono uppercase tracking-wider pb-3">
                <th className="py-3 px-4">Division Department</th>
                <th className="py-3 px-4">Executive Sponsor</th>
                <th className="py-3 px-4 text-center">Vacancies</th>
                <th className="py-3 px-4 text-center">Filled FY26</th>
                <th className="py-3 px-4 text-center">Approval Rate %</th>
                <th className="py-3 px-4 text-center">Avg Hiring Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/60 text-sm">
              {deptPerformance.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-slate-800">{row.department}</td>
                  <td className="py-4 px-4 text-slate-600 font-medium">{row.executive}</td>
                  <td className="py-4 px-4 text-center">
                    <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold font-mono">
                      {row.vacancies} open
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center font-bold text-slate-700">{row.filled} staff</td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="font-bold text-slate-800 font-mono">{row.approvalRate}%</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-mono text-slate-500 font-bold">{row.avgHiringTime} Days</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
