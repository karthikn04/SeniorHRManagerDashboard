import React, { useState, useMemo, useEffect } from 'react';
import { Briefcase, Building2 } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  LabelList
} from 'recharts';

interface JobOpening {
  id: string;
  department: string;
  position: string;
  count: number;
}

export default function LabourHireTrackerCard() {
  // Labour Hire Tracker State & Data
  const [labourCategoryFilter, setLabourCategoryFilter] = useState<'All' | 'National' | 'Expatriate'>('All');
  const [labourAgencyFilter, setLabourAgencyFilter] = useState<string>('All');
  const [labourPerformanceMetric, setLabourPerformanceMetric] = useState<'total' | 'onboarded' | 'active'>('total');
  const [selectedLabourPartner, setSelectedLabourPartner] = useState<string>('overview');

  useEffect(() => {
    if (labourCategoryFilter === 'National' && ['TIA', 'ICON', 'Sparton'].includes(labourAgencyFilter)) {
      setLabourAgencyFilter('All');
      setSelectedLabourPartner('overview');
    } else if (labourCategoryFilter === 'Expatriate' && ['Paynet', 'MD Services'].includes(labourAgencyFilter)) {
      setLabourAgencyFilter('All');
      setSelectedLabourPartner('overview');
    }
  }, [labourCategoryFilter, labourAgencyFilter]);

  const labourHireJobs = useMemo(() => [
    { id: 1, title: 'Heavy Equipment Operator', category: 'National', agency: 'Paynet', total: 12, onboarded: 4, stages: { screening: 2, interview: 3, offer: 2, onboarding: 1 } },
    { id: 2, title: 'Maintenance Specialist', category: 'National', agency: 'Paynet', total: 9, onboarded: 3, stages: { screening: 1, interview: 2, offer: 2, onboarding: 1 } },
    { id: 3, title: 'Electrical Assistant', category: 'National', agency: 'Paynet', total: 8, onboarded: 2, stages: { screening: 2, interview: 2, offer: 1, onboarding: 1 } },
    { id: 4, title: 'Pit Generalist', category: 'National', agency: 'MD Services', total: 15, onboarded: 5, stages: { screening: 3, interview: 4, offer: 2, onboarding: 1 } },
    { id: 5, title: 'Mechanical Technician', category: 'National', agency: 'MD Services', total: 10, onboarded: 3, stages: { screening: 2, interview: 2, offer: 2, onboarding: 1 } },
    { id: 6, title: 'Senior Mining Engineer', category: 'Expatriate', agency: 'TIA', total: 4, onboarded: 2, stages: { screening: 1, interview: 1, offer: 0, onboarding: 0 } },
    { id: 7, title: 'Electrical Superintendent', category: 'Expatriate', agency: 'ICON', total: 5, onboarded: 1, stages: { screening: 1, interview: 1, offer: 1, onboarding: 1 } },
    { id: 8, title: 'Maintenance Planner', category: 'Expatriate', agency: 'Sparton', total: 3, onboarded: 1, stages: { screening: 1, interview: 1, offer: 0, onboarding: 0 } },
    { id: 9, title: 'Metallurgical Consultant', category: 'Expatriate', agency: 'TIA', total: 4, onboarded: 1, stages: { screening: 1, interview: 1, offer: 1, onboarding: 0 } },
    { id: 10, title: 'Geotechnical Specialist', category: 'Expatriate', agency: 'ICON', total: 6, onboarded: 2, stages: { screening: 1, interview: 2, offer: 1, onboarding: 0 } },
    { id: 11, title: 'HSE Coordinator', category: 'Expatriate', agency: 'Sparton', total: 5, onboarded: 1, stages: { screening: 1, interview: 1, offer: 1, onboarding: 1 } },
    { id: 12, title: 'Logistics Supervisor', category: 'Expatriate', agency: 'TIA', total: 3, onboarded: 1, stages: { screening: 0, interview: 1, offer: 1, onboarding: 0 } }
  ], []);

  const agencyPerformanceData = useMemo(() => {
    const map: Record<string, { agency: string; total: number; onboarded: number; active: number }> = {};
    labourHireJobs.forEach(job => {
      if (!map[job.agency]) {
        map[job.agency] = { agency: job.agency, total: 0, onboarded: 0, active: 0 };
      }
      map[job.agency].total += job.total;
      map[job.agency].onboarded += job.onboarded;
      map[job.agency].active += (job.total - job.onboarded);
    });
    
    const colors: Record<string, string> = {
      'Paynet': '#8B5CF6',       // Violet/Purple
      'MD Services': '#3B82F6',  // Blue
      'TIA': '#F59E0B',          // Amber
      'ICON': '#10B981',         // Emerald
      'Sparton': '#EC4899'       // Pink
    };

    return Object.keys(map).map(agency => ({
      ...map[agency],
      color: colors[agency] || '#8B5CF6'
    }));
  }, [labourHireJobs]);

  const labourOverdueData = useMemo(() => {
    let offerDelay = 12;
    let contractDelay = 22;
    let permitDelay = 35;
    let visaDelay = 19;

    if (labourCategoryFilter === 'National') {
      permitDelay = 0;
      visaDelay = 0;
      offerDelay = 18;
      contractDelay = 28;
    } else if (labourCategoryFilter === 'Expatriate') {
      offerDelay = 8;
      contractDelay = 14;
    }

    if (labourAgencyFilter === 'Paynet') {
      offerDelay += 5;
      contractDelay += 8;
    } else if (labourAgencyFilter === 'MD Services') {
      offerDelay += 3;
      contractDelay += 4;
    } else if (labourAgencyFilter === 'TIA') {
      permitDelay += 12;
      visaDelay += 6;
    } else if (labourAgencyFilter === 'ICON') {
      permitDelay += 4;
      visaDelay += 9;
    } else if (labourAgencyFilter === 'Sparton') {
      permitDelay += 8;
      visaDelay += 3;
    }

    return [
      { name: 'Offer Delay', value: offerDelay, color: '#F59E0B', label: 'Offer' },
      { name: 'Employment Contract Delay', value: contractDelay, color: '#10B981', label: 'Employment Contract' },
      { name: 'Work Permit Delay', value: permitDelay, color: '#3B82F6', label: 'Work Permit' },
      { name: 'Visa Management Delay', value: visaDelay, color: '#6366F1', label: 'Visa Management' },
    ].filter(item => item.value > 0);
  }, [labourCategoryFilter, labourAgencyFilter]);

  const totalLabourDelayDays = useMemo(() => {
    return labourOverdueData.reduce((sum, item) => sum + item.value, 0);
  }, [labourOverdueData]);

  const agencyPieChartData = useMemo(() => {
    return agencyPerformanceData.map(item => ({
      name: item.agency,
      value: item[labourPerformanceMetric] || 0,
      color: item.color
    })).filter(item => item.value > 0);
  }, [agencyPerformanceData, labourPerformanceMetric]);

  const positionsRatioData = useMemo(() => {
    if (labourCategoryFilter === 'Expatriate') {
      return [
        { name: 'TIA', value: 12, color: '#F59E0B', percentage: 40 },
        { name: 'ICON', value: 10, color: '#8B5CF6', percentage: 33 },
        { name: 'Sparton', value: 8, color: '#EC4899', percentage: 27 }
      ];
    } else {
      return [
        { name: 'Paynet', value: 29, color: '#3B82F6', percentage: 54 },
        { name: 'MD Services', value: 25, color: '#10B981', percentage: 46 }
      ];
    }
  }, [labourCategoryFilter]);

  const candidatesRatioData = useMemo(() => {
    if (labourCategoryFilter === 'Expatriate') {
      return [
        { name: 'TIA', value: 18, color: '#F59E0B', percentage: 40 },
        { name: 'ICON', value: 15, color: '#8B5CF6', percentage: 33 },
        { name: 'Sparton', value: 12, color: '#EC4899', percentage: 27 }
      ];
    } else {
      return [
        { name: 'Paynet', value: 39, color: '#8B5CF6', percentage: 54 },
        { name: 'MD Services', value: 33, color: '#3B82F6', percentage: 46 }
      ];
    }
  }, [labourCategoryFilter]);

  const labourHireStackedData = useMemo(() => {
    if (labourCategoryFilter === 'Expatriate') {
      return [
        { stage: 'Offer Release', TIA: 3, ICON: 2, Sparton: 2, total: 7 },
        { stage: 'Workpermit Process', TIA: 4, ICON: 3, Sparton: 2, total: 9 },
        { stage: 'Visa Process', TIA: 2, ICON: 3, Sparton: 2, total: 7 },
        { stage: 'Employment Contract', TIA: 3, ICON: 2, Sparton: 2, total: 7 },
        { stage: 'Onboarding Inprogress', TIA: 2, ICON: 2, Sparton: 2, total: 6 },
        { stage: 'Onboarded', TIA: 4, ICON: 3, Sparton: 2, total: 9 }
      ];
    } else {
      return [
        { stage: 'Offer Release', Paynet: 8, MD_Services: 6, total: 14 },
        { stage: 'Workpermit Process', Paynet: 5, MD_Services: 4, total: 9 },
        { stage: 'Visa Process', Paynet: 4, MD_Services: 3, total: 7 },
        { stage: 'Employment Contract', Paynet: 6, MD_Services: 5, total: 11 },
        { stage: 'Onboarding Inprogress', Paynet: 7, MD_Services: 6, total: 13 },
        { stage: 'Onboarded', Paynet: 9, MD_Services: 9, total: 18 }
      ];
    }
  }, [labourCategoryFilter]);

  const labourHireAgenciesData = useMemo(() => {
    return {
      paynet: {
        name: 'Paynet',
        color: '#3B82F6',
        bgColor: 'bg-blue-50 border-blue-200 text-blue-700',
        activeStatus: 'Active Partner',
        positions: 29,
        onboarded: 9,
        candidates: 39,
        efficiency: '92%',
        pipeline: [
          { stage: 'Offer Release', candidates: 8, color: '#3B82F6' },
          { stage: 'Work Permit', candidates: 5, color: '#3B82F6' },
          { stage: 'Visa Process', candidates: 4, color: '#3B82F6' },
          { stage: 'Contract Sign', candidates: 6, color: '#3B82F6' },
          { stage: 'Mobilization', candidates: 7, color: '#3B82F6' },
          { stage: 'Onboarded', candidates: 9, color: '#3B82F6' }
        ],
        jobs: [
          { title: 'Heavy Equipment Operator', count: 12, releasedOffers: 8, onboarded: 4 },
          { title: 'Maintenance Specialist', count: 9, releasedOffers: 6, onboarded: 3 },
          { title: 'Electrical Assistant', count: 8, releasedOffers: 5, onboarded: 2 }
        ]
      },
      mdservices: {
        name: 'MD Services',
        color: '#10B981',
        bgColor: 'bg-emerald-50 border-emerald-200 text-emerald-700',
        activeStatus: 'Active Partner',
        positions: 25,
        onboarded: 7,
        candidates: 33,
        efficiency: '88%',
        pipeline: [
          { stage: 'Offer Release', candidates: 6, color: '#10B981' },
          { stage: 'Work Permit', candidates: 4, color: '#10B981' },
          { stage: 'Visa Process', candidates: 3, color: '#10B981' },
          { stage: 'Contract Sign', candidates: 5, color: '#10B981' },
          { stage: 'Mobilization', candidates: 6, color: '#10B981' },
          { stage: 'Onboarded', candidates: 9, color: '#10B981' }
        ],
        jobs: [
          { title: 'Pit Generalist', count: 15, releasedOffers: 10, onboarded: 5 },
          { title: 'Mechanical Technician', count: 10, releasedOffers: 7, onboarded: 3 }
        ]
      },
      tia: {
        name: 'TIA',
        color: '#F59E0B',
        bgColor: 'bg-amber-50 border-amber-200 text-amber-700',
        activeStatus: 'Active Partner',
        positions: 12,
        onboarded: 4,
        candidates: 18,
        efficiency: '94%',
        pipeline: [
          { stage: 'Offer Release', candidates: 3, color: '#F59E0B' },
          { stage: 'Work Permit', candidates: 4, color: '#F59E0B' },
          { stage: 'Visa Process', candidates: 2, color: '#F59E0B' },
          { stage: 'Contract Sign', candidates: 3, color: '#F59E0B' },
          { stage: 'Mobilization', candidates: 2, color: '#F59E0B' },
          { stage: 'Onboarded', candidates: 4, color: '#F59E0B' }
        ],
        jobs: [
          { title: 'Senior Mining Engineer', count: 4, releasedOffers: 3, onboarded: 2 },
          { title: 'Metallurgical Consultant', count: 4, releasedOffers: 2, onboarded: 1 },
          { title: 'Logistics Supervisor', count: 3, releasedOffers: 2, onboarded: 1 }
        ]
      },
      icon: {
        name: 'ICON',
        color: '#8B5CF6',
        bgColor: 'bg-purple-50 border-purple-200 text-purple-700',
        activeStatus: 'Active Partner',
        positions: 10,
        onboarded: 3,
        candidates: 15,
        efficiency: '91%',
        pipeline: [
          { stage: 'Offer Release', candidates: 2, color: '#8B5CF6' },
          { stage: 'Work Permit', candidates: 3, color: '#8B5CF6' },
          { stage: 'Visa Process', candidates: 3, color: '#8B5CF6' },
          { stage: 'Contract Sign', candidates: 2, color: '#8B5CF6' },
          { stage: 'Mobilization', candidates: 2, color: '#8B5CF6' },
          { stage: 'Onboarded', candidates: 3, color: '#8B5CF6' }
        ],
        jobs: [
          { title: 'Electrical Superintendent', count: 5, releasedOffers: 3, onboarded: 1 },
          { title: 'Geotechnical Specialist', count: 6, releasedOffers: 4, onboarded: 2 }
        ]
      },
      sparton: {
        name: 'Sparton',
        color: '#EC4899',
        bgColor: 'bg-pink-50 border-pink-200 text-pink-700',
        activeStatus: 'Active Partner',
        positions: 8,
        onboarded: 2,
        candidates: 12,
        efficiency: '85%',
        pipeline: [
          { stage: 'Offer Release', candidates: 2, color: '#EC4899' },
          { stage: 'Work Permit', candidates: 2, color: '#EC4899' },
          { stage: 'Visa Process', candidates: 2, color: '#EC4899' },
          { stage: 'Contract Sign', candidates: 2, color: '#EC4899' },
          { stage: 'Mobilization', candidates: 2, color: '#EC4899' },
          { stage: 'Onboarded', candidates: 2, color: '#EC4899' }
        ],
        jobs: [
          { title: 'Maintenance Planner', count: 3, releasedOffers: 2, onboarded: 1 },
          { title: 'HSE Coordinator', count: 5, releasedOffers: 3, onboarded: 1 }
        ]
      }
    };
  }, []);

  return (
    <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col gap-4 mb-6" id="labour-hire-tracker-senior-card">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-indigo-600" />
            <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
              LABOUR HIRE TRACKER
            </h4>
          </div>
          <p className="text-[11px] text-slate-400 font-semibold mt-1">
            Displays labour hire contract details, including positions, onboarded headcount, and overdue requests.
          </p>
        </div>

        {/* Interactive Filters */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 p-1 rounded-xl">
            <button
              onClick={() => setLabourCategoryFilter('All')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${labourCategoryFilter === 'All' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              All Categories
            </button>
            <button
              onClick={() => setLabourCategoryFilter('National')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${labourCategoryFilter === 'National' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              National
            </button>
            <button
              onClick={() => setLabourCategoryFilter('Expatriate')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${labourCategoryFilter === 'Expatriate' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Expatriate
            </button>
          </div>

          <select
            value={labourAgencyFilter}
            onChange={(e) => {
              const val = e.target.value;
              setLabourAgencyFilter(val);
              if (val === 'All') {
                setSelectedLabourPartner('overview');
              } else {
                setSelectedLabourPartner(val.toLowerCase().replace(/\s+/g, ''));
              }
            }}
            className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[10px] font-bold text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-xs"
          >
            <option value="All">All Labour Hire</option>
            {(labourCategoryFilter === 'All' || labourCategoryFilter === 'National') && (
              <>
                <option value="Paynet">Paynet (National)</option>
                <option value="MD Services">MD Services (National)</option>
              </>
            )}
            {(labourCategoryFilter === 'All' || labourCategoryFilter === 'Expatriate') && (
              <>
                <option value="TIA">TIA (Expatriate)</option>
                <option value="ICON">ICON (Expatriate)</option>
                <option value="Sparton">Sparton (Expatriate)</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Quick Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
        <div>
          <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Active Job Titles</span>
          <strong className="text-sm font-black text-slate-700 font-mono">
            {labourHireJobs.length}
          </strong>
        </div>
        <div>
          <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">National</span>
          <strong className="text-sm font-black text-slate-700 font-mono">
            5
          </strong>
        </div>
        <div>
          <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Expatriate</span>
          <strong className="text-sm font-black text-slate-700 font-mono">
            7
          </strong>
        </div>
        <div>
          <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Onboarded Headcount</span>
          <strong className="text-sm font-black text-slate-700 font-mono">
            26 <span className="text-slate-300 font-normal">/</span> 82 <span className="text-xs font-semibold text-indigo-600 ml-1.5">(32%)</span>
          </strong>
        </div>
        <div>
          <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Active Partners</span>
          <strong className="text-sm font-black text-slate-700 font-mono">
            5 <span className="text-[10px] text-slate-400 font-medium font-sans ml-1">(2 Nat / 3 Exp)</span>
          </strong>
        </div>
      </div>

      {/* OVERVIEW MODE */}
      {selectedLabourPartner === 'overview' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Column 1: Labour Hire Overdue Stages (span 8) */}
            <div className="lg:col-span-8 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h5 className="text-[10px] font-black text-[#2C2C2C] uppercase tracking-wider font-mono">
                  1. Labour Hire Overdue Stages (Delay Tracker)
                </h5>
                <span className="text-[8px] font-bold text-rose-600 uppercase font-mono">Critical Delay Distribution</span>
              </div>

              <div className="bg-slate-50/30 p-4 border border-rose-100 rounded-3xl flex flex-col lg:flex-row gap-6 min-h-[360px]">
                {/* Donut Chart section */}
                <div className="flex-1 relative min-h-[260px] flex items-center justify-center">
                  <div className="relative w-full h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={labourOverdueData}
                          dataKey="value"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={4}
                        >
                          {labourOverdueData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ background: '#1E293B', color: '#fff', borderRadius: '12px', border: 'none', fontSize: '10px', fontWeight: 'bold' }}
                          formatter={(value: any, name: any) => [`${value} Days Delay`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    {/* Centered Total Days of Delay Badge */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-3xl font-black text-rose-600 font-mono tracking-tight">{totalLabourDelayDays}d</span>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider mt-0.5">Total Overdue Delay</span>
                    </div>
                  </div>
                </div>

                {/* Overdue Breakdown Details */}
                <div className="w-full lg:w-[220px] shrink-0 flex flex-col justify-center gap-3">
                  <div className="border-b border-slate-100 pb-2 mb-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider font-mono block">STAGE OVERDUE ANALYSIS</span>
                    <span className="text-[7.5px] text-slate-400 leading-normal block">Identifies process bottleneck delays impacting headcount mobilization.</span>
                  </div>

                  <div className="space-y-3">
                    {labourOverdueData.map((item, idx) => (
                      <div key={idx} className="p-2.5 bg-white border border-[#ECECEC] rounded-2xl shadow-xs flex items-center justify-between transition-all hover:border-slate-300">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-700 leading-tight">{item.label}</span>
                            <span className="text-[7.5px] font-bold text-slate-400 uppercase font-mono">Stage Delay</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-rose-600 font-mono block">{item.value} Days</span>
                          <span className="text-[7px] text-slate-400 font-semibold block uppercase">Overdue</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Labour Hire Performance (span 4) */}
            <div className="lg:col-span-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h5 className="text-[10px] font-black text-[#2C2C2C] uppercase tracking-wider font-mono">
                  2. Labour Hire Performance
                </h5>
                <span className="text-[8px] font-bold text-indigo-600 uppercase font-mono">Agency Distribution</span>
              </div>

              <div className="bg-slate-50/30 p-4 border border-slate-100 rounded-3xl flex flex-col justify-between min-h-[360px] flex-grow">
                <div className="text-center">
                  <span className="text-[9px] font-black text-indigo-600 uppercase tracking-wider font-mono block mb-2">Agency Performance Metric</span>
                  
                  {/* Selector for Metrics */}
                  <div className="inline-flex bg-slate-100/80 p-0.5 rounded-xl border border-slate-200/50 mb-3">
                    <button
                      type="button"
                      onClick={() => setLabourPerformanceMetric('total')}
                      className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider transition-all ${labourPerformanceMetric === 'total' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Total
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabourPerformanceMetric('onboarded')}
                      className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider transition-all ${labourPerformanceMetric === 'onboarded' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Onboarded
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabourPerformanceMetric('active')}
                      className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider transition-all ${labourPerformanceMetric === 'active' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Active Hold
                    </button>
                  </div>
                </div>

                <div className="relative w-full h-[200px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart margin={{ top: 15, bottom: 15, left: 10, right: 10 }}>
                      <Pie
                        data={agencyPieChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={52}
                        label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                        labelLine={true}
                      >
                        {agencyPieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: '#fff', borderRadius: '12px', border: '1px solid #ECECEC', fontSize: '9px', fontWeight: 'bold' }}
                        formatter={(value: any, name: any) => [`${value} Requisitions`, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend or Stats Table */}
                <div className="mt-2 space-y-1 bg-white border border-slate-100 rounded-2xl p-2.5">
                  <div className="grid grid-cols-5 text-[7px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-50 text-center">
                    <span className="col-span-2 text-left">Agency</span>
                    <span>Value</span>
                    <span className="col-span-2 text-right">% Contrib.</span>
                  </div>
                  <div className="space-y-1 pt-1 max-h-[70px] overflow-y-auto">
                    {agencyPieChartData.map((item, idx) => {
                      const totalValue = agencyPieChartData.reduce((sum, i) => sum + i.value, 0);
                      const percent = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(0) : '0';
                      return (
                        <div key={idx} className="grid grid-cols-5 text-[9px] text-slate-600 items-center text-center">
                          <div className="col-span-2 flex items-center gap-1.5 text-left">
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="font-bold truncate">{item.name}</span>
                          </div>
                          <span className="font-mono font-bold text-slate-800">{item.value}</span>
                          <span className="col-span-2 text-right font-mono text-slate-500 font-bold">{percent}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>


        </div>
      ) : (
        (() => {
          const agencyKey = selectedLabourPartner;
          const agency = labourHireAgenciesData[agencyKey as keyof typeof labourHireAgenciesData];
          if (!agency) return null;
          return (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-100/80">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${
                    agencyKey === 'paynet' ? 'bg-blue-100/60 text-blue-700' :
                    agencyKey === 'mdservices' ? 'bg-emerald-100/60 text-emerald-700' :
                    agencyKey === 'tia' ? 'bg-amber-100/60 text-amber-700' :
                    agencyKey === 'icon' ? 'bg-purple-100/60 text-purple-700' :
                    'bg-pink-100/60 text-pink-700'
                  }`}>
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h5 className="text-xs font-black text-slate-800 uppercase tracking-wide">{agency.name} Agency Partner</h5>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        agencyKey === 'paynet' ? 'bg-blue-100/80 text-blue-800' :
                        agencyKey === 'mdservices' ? 'bg-emerald-100/80 text-emerald-800' :
                        agencyKey === 'tia' ? 'bg-amber-100/80 text-amber-800' :
                        agencyKey === 'icon' ? 'bg-purple-100/80 text-purple-800' :
                        'bg-pink-100/80 text-pink-800'
                      }`}>
                        {agency.activeStatus}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-400 mt-0.5 leading-relaxed">
                      Core manpower contractor responsible for sourcing specialized roles and coordinating remote site mobilization.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wider block font-mono">STAFFING EFFICIENCY</span>
                    <strong className={`text-sm font-black ${
                      agencyKey === 'paynet' ? 'text-blue-600' :
                      agencyKey === 'mdservices' ? 'text-emerald-600' :
                      agencyKey === 'tia' ? 'text-amber-600' :
                      agencyKey === 'icon' ? 'text-purple-600' :
                      'text-pink-600'
                    }`}>{agency.efficiency}</strong>
                  </div>
                  <div className="text-right border-l border-slate-200 pl-4">
                    <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wider block font-mono">ONBOARDING SUCCESS</span>
                    <strong className="text-sm font-black text-slate-700 font-mono">{agency.onboarded} <span className="text-[10px] text-slate-400 font-semibold">of {agency.positions}</span></strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-slate-50/30 border border-slate-100 rounded-2xl p-4">
                  <span className="text-[9px] font-black text-slate-400 font-mono uppercase tracking-wider mb-3 block">
                    {agency.name} CANDIDATE MOBILIZATION PIPELINE
                  </span>
                  <div className="w-full h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={agency.pipeline} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="stage" stroke="#94A3B8" fontSize={7.5} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={8} tickLine={false} allowDecimals={false} />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="bg-slate-900 text-white p-2 rounded-xl text-[10px] font-sans font-extrabold">
                                  {d.stage}: <strong className="text-indigo-400 font-mono">{d.candidates} Candidates</strong>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="candidates" barSize={16} radius={[4, 4, 0, 0]}>
                          {agency.pipeline.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={
                              agencyKey === 'paynet' ? '#3B82F6' :
                              agencyKey === 'mdservices' ? '#10B981' :
                              agencyKey === 'tia' ? '#F59E0B' :
                              agencyKey === 'icon' ? '#8B5CF6' :
                              '#EC4899'
                            } />
                          ))}
                          <LabelList dataKey="candidates" position="top" style={{ fontSize: 8, fontWeight: 'bold', fill: '#475569' }} />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                      {agency.name} MANAGED JOB TITLES
                    </span>
                    <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-mono">
                      {agency.jobs.length} Active Positions
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                    {agency.jobs.map((job, idx) => {
                      const totalOffers = job.releasedOffers;
                      return (
                        <div key={idx} className="bg-slate-50/70 p-3 rounded-xl border border-slate-100/50 flex flex-col gap-1.5 hover:bg-slate-50 transition-all">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-slate-700 truncate">{job.title}</span>
                            <span className={`text-[9px] font-mono font-black ${
                              agencyKey === 'paynet' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                              agencyKey === 'mdservices' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
                              agencyKey === 'tia' ? 'text-amber-600 bg-amber-50 border-amber-100' :
                              agencyKey === 'icon' ? 'text-purple-600 bg-purple-50 border-purple-100' :
                              'text-pink-600 bg-pink-50 border-pink-100'
                            } px-1.5 py-0.5 rounded border shrink-0`}>
                              {job.count} Positions
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                            <span>Released Offers: <strong className="text-slate-600 font-mono">{totalOffers} Candidates</strong></span>
                            <span className={`font-mono ${
                              agencyKey === 'paynet' ? 'text-blue-600' :
                              agencyKey === 'mdservices' ? 'text-emerald-600' :
                              agencyKey === 'tia' ? 'text-amber-600' :
                              agencyKey === 'icon' ? 'text-purple-600' :
                              'text-pink-600'
                            } font-black`}>{job.onboarded} Onboarded</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-0.5">
                            <div 
                              className={`h-full rounded-full ${
                                agencyKey === 'paynet' ? 'bg-blue-500' :
                                agencyKey === 'mdservices' ? 'bg-emerald-500' :
                                agencyKey === 'tia' ? 'bg-amber-500' :
                                agencyKey === 'icon' ? 'bg-purple-500' :
                                'bg-pink-500'
                              }`} 
                              style={{ width: `${(totalOffers / job.count) * 100}%` }} 
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
}
