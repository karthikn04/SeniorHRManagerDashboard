/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  X, 
  RotateCcw, 
  Sliders, 
  Building2, 
  Hash, 
  Briefcase, 
  Award, 
  Globe, 
  Layers, 
  Activity, 
  User, 
  DollarSign, 
  MapPin, 
  CheckSquare 
} from 'lucide-react';

export interface FilterState {
  dateRange: string;
  department: string;
  buCode: string;
  jobTitle: string;
  jobGrade: string;
  nationality: string;
  recruitmentStage: string;
  recruitmentStatus: string;
  lineManager: string;
  budgetHolder: string;
  recruitmentHr: string;
  recruitmentLead?: string;
  positionType: string;
  location: string;
}

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onChangeFilters: (filters: FilterState) => void;
  onReset: () => void;
}

export default function FilterPanel({ isOpen, onClose, filters, onChangeFilters, onReset }: FilterPanelProps) {
  if (!isOpen) return null;

  const handleSelectChange = (key: keyof FilterState, value: string) => {
    onChangeFilters({
      ...filters,
      [key]: value
    });
  };

  const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

  return (
    <div className="bg-slate-50 border-b border-slate-200/80 p-6 animate-in slide-in-from-top-4 duration-200">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Enterprise Filter Panel</h3>
              <p className="text-xs text-slate-400">Re-index and filter the multi-site mining recruitment logs</p>
            </div>
            {activeFiltersCount > 0 && (
              <span className="ml-2 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {activeFiltersCount} Active Filters
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              title="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Date Range */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <Briefcase className="h-3 w-3" /> Date Cycle
            </label>
            <select
              value={filters.dateRange}
              onChange={(e) => handleSelectChange('dateRange', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Time Cycles</option>
              <option value="q1">Q1 FY26</option>
              <option value="q2">Q2 FY26</option>
              <option value="q3">Q3 FY26 (Current)</option>
              <option value="h1">H1 FY26</option>
              <option value="h2">H2 FY26 (Forecast)</option>
            </select>
          </div>

          {/* Department */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <Building2 className="h-3 w-3" /> Division
            </label>
            <select
              value={filters.department}
              onChange={(e) => handleSelectChange('department', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Divisions</option>
              <option value="Technology">Technology</option>
              <option value="Geology">Geology & Exploration</option>
              <option value="Environment">Environment & HSE</option>
              <option value="Operations">Operations</option>
              <option value="Finance">Finance & Comm</option>
            </select>
          </div>

          {/* BU Code */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <Hash className="h-3 w-3" /> BU
            </label>
            <select
              value={filters.buCode}
              onChange={(e) => handleSelectChange('buCode', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All BUs</option>
              <option value="A104000023">A104000023 (Fleet)</option>
              <option value="A104000024">A104000024 (Model)</option>
              <option value="A104000025">A104000025 (Automation)</option>
              <option value="A104000026">A104000026 (Tailings)</option>
              <option value="A104000027">A104000027 (Diagnostics)</option>
            </select>
          </div>

          {/* Job Grade */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <Award className="h-3 w-3" /> Job Grade
            </label>
            <select
              value={filters.jobGrade}
              onChange={(e) => handleSelectChange('jobGrade', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Grades</option>
              <option value="EXCO-1">EXCO-1 (Exec)</option>
              <option value="G10">Grade 10 (HOD)</option>
              <option value="G09">Grade 09 (Principal)</option>
              <option value="G08">Grade 08 (Senior)</option>
              <option value="G07">Grade 07 (Engineer)</option>
            </select>
          </div>

          {/* Nationality */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <Globe className="h-3 w-3" /> Classification
            </label>
            <select
              value={filters.nationality}
              onChange={(e) => handleSelectChange('nationality', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Classifications</option>
              <option value="National">National Staff Only</option>
              <option value="Expatriate">Expatriates Only</option>
            </select>
          </div>

          {/* Recruitment Stage */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <Layers className="h-3 w-3" /> SLA Stage
            </label>
            <select
              value={filters.recruitmentStage}
              onChange={(e) => handleSelectChange('recruitmentStage', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Stages</option>
              <option value="Advertisement">Advertisement</option>
              <option value="Screening">Screening</option>
              <option value="Interview">Interview Schedule</option>
              <option value="Offer">Offer release</option>
              <option value="Onboarding">Onboarding</option>
            </select>
          </div>

          {/* Recruitment Status */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <Activity className="h-3 w-3" /> Job Status
            </label>
            <select
              value={filters.recruitmentStatus}
              onChange={(e) => handleSelectChange('recruitmentStatus', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active / Live</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Sated / Completed</option>
              <option value="Reverted">Reverted back</option>
            </select>
          </div>

          {/* Line Manager */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <User className="h-3 w-3" /> Line Manager
            </label>
            <select
              value={filters.lineManager}
              onChange={(e) => handleSelectChange('lineManager', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Managers</option>
              <option value="Thomas O'Connor">Thomas O'Connor</option>
              <option value="Sarah Jenkins">Sarah Jenkins</option>
              <option value="Linda Zhao">Linda Zhao</option>
              <option value="Marcus Venter">Marcus Venter</option>
            </select>
          </div>

          {/* Budget Holder */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <DollarSign className="h-3 w-3" /> Budget Holder
            </label>
            <select
              value={filters.budgetHolder}
              onChange={(e) => handleSelectChange('budgetHolder', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Holders</option>
              <option value="Elena Rostova">Elena Rostova</option>
              <option value="Devon Miller">Devon Miller</option>
            </select>
          </div>

          {/* Position Type */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <CheckSquare className="h-3 w-3" /> Tenure Style
            </label>
            <select
              value={filters.positionType}
              onChange={(e) => handleSelectChange('positionType', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Tenure</option>
              <option value="Permanent">Permanent Headcount</option>
              <option value="Contract">Fixed Term Contract</option>
            </select>
          </div>

          {/* Location / Mine Site */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Mine Site
            </label>
            <select
              value={filters.location}
              onChange={(e) => handleSelectChange('location', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Mine Sites</option>
              <option value="HQ">Corporate HQ (Sandton)</option>
              <option value="Kamoa">Kamoa Underground Copper Mine</option>
              <option value="Kolwezi">Kolwezi Concentrator</option>
              <option value="Grasberg">Grasberg Deep Ore</option>
              <option value="OyuTolgoi">Oyu Tolgoi Phase II</option>
            </select>
          </div>

          {/* Sourcing Specialist */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
              <User className="h-3 w-3" /> Sourcing HR
            </label>
            <select
              value={filters.recruitmentHr}
              onChange={(e) => handleSelectChange('recruitmentHr', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium outline-none focus:border-blue-500"
            >
              <option value="">All Recruiter HRs</option>
              <option value="Clara Oswald">Clara Oswald</option>
              <option value="Nils Sjöberg">Nils Sjöberg</option>
              <option value="Priya Sharma">Priya Sharma</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
