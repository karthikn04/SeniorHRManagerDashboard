/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  Calendar as CalendarIcon, 
  Mail, 
  ChevronDown, 
  SlidersHorizontal,
  Building2,
  CalendarDays,
  Shield,
  CircleHelp,
  LogOut,
  UserCheck,
  FileSpreadsheet,
  FileText,
  Hammer,
  Sliders,
  Sparkles,
  Clock
} from 'lucide-react';
import { UserRole, UserProfile } from '../types';
import { USER_PROFILES } from '../data/mockData';

interface HeaderProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedMonth: string;
  setSelectedMonth: (value: string) => void;
  onExport: (format: 'pdf' | 'excel') => void;
  onToggleFilterPanel?: () => void;
  currentModule: string;
}

export default function Header({ 
  currentRole, 
  onChangeRole, 
  searchTerm, 
  onSearchChange,
  selectedMonth,
  setSelectedMonth,
  onExport,
  onToggleFilterPanel,
  currentModule
}: HeaderProps) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [roleSelectorOpen, setRoleSelectorOpen] = useState(false);
  const [activeNotification, setActiveNotification] = useState(true);
  const [currentTime, setCurrentTime] = useState('');

  const currentUser: UserProfile = USER_PROFILES[currentRole];

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short'
      };
      setCurrentTime(now.toLocaleString('en-US', options).replace(/,/g, ''));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const rolesList: { role: UserRole; label: string; desc: string }[] = [
    { role: 'EXCO', label: '1. Senior EXCO Dashboard', desc: 'HQ Org-Wide HR Analytics' },
    { role: 'DEPT_EXEC', label: '2. Department Executive', desc: 'Technology Dept Performance' },
    { role: 'HOD', label: '3. HOD Dashboard (Most Rich)', desc: 'Multi-BU Code Management' },
    { role: 'LINE_MGR', label: '4. Line Manager Dashboard', desc: 'Assigned BU Recruitment' },
    { role: 'BUDGET_HOLDER', label: '5. Budget Holder Dashboard', desc: 'Labour Manpower Budget' },
    { role: 'HR_LEAD', label: '6. Recruitment HR Lead', desc: 'Talent Acquisition Team Performance' },
    { role: 'HR_RECRUITER', label: '7. Recruitment HR Specialist', desc: 'Active Candidate Pipelines' },
    { role: 'SENIOR_HR_MGR', label: '8. Senior HR Manager', desc: 'E2E Talent Operations Analytics' },
    { role: 'SENIOR_REC_HR_LEAD', label: '9. Senior Recruitment HR Lead', desc: 'Audit, Compliance & Workloads' },
    { role: 'HRIS', label: '10. HRIS Dashboard', desc: 'End-to-End System Audit & Sync' },
  ];

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#ECECEC] sticky top-0 z-40 px-8 py-3.5 flex items-center justify-between shadow-xs">
      {/* Left side: Application Header Title */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-extrabold text-[#2C2C2C] tracking-tight font-sans">
          Human Resource Management System
        </span>
      </div>

      {/* Center/Right panel: Quick Filters, Month Selector, Exports, User Profile */}
      <div className="flex items-center gap-4">
        {/* Dynamic Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setRoleSelectorOpen(!roleSelectorOpen)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            id="role-context-selector-btn"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Perspective</span>
            <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${roleSelectorOpen ? 'rotate-180' : ''}`} />
          </button>

          {roleSelectorOpen && (
            <div className="absolute right-0 mt-2.5 w-80 bg-white border border-[#ECECEC] rounded-2xl shadow-xl z-50 py-2.5 overflow-hidden ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2 border-b border-[#ECECEC] text-[10px] font-bold text-[#6B7280] uppercase tracking-widest font-mono flex items-center justify-between">
                <span>Select User View</span>
                <span className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[9px]">10 Dashboards</span>
              </div>
              <div className="max-h-[380px] overflow-y-auto">
                {rolesList.map((item) => (
                  <button
                    key={item.role}
                    onClick={() => {
                      onChangeRole(item.role);
                      setRoleSelectorOpen(false);
                    }}
                    className={`w-full flex flex-col px-4 py-2.5 text-left transition-colors hover:bg-[#FAFAF8] border-l-4 ${
                      currentRole === item.role
                        ? 'border-blue-600 bg-blue-50/50 text-[#2C2C2C] font-medium'
                        : 'border-transparent text-[#6B7280]'
                    }`}
                  >
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      {item.label}
                      {currentRole === item.role && (
                        <span className="h-1.5 w-1.5 bg-blue-600 rounded-full" />
                      )}
                    </span>
                    <span className="text-[10px] text-[#6B7280] mt-0.5 leading-tight font-sans font-normal">
                      {item.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Messages, Notifications & Profile */}
        <div className="flex items-center gap-2 border-l border-[#ECECEC] pl-4">
          {/* Notifications */}
          <button 
            onClick={() => setActiveNotification(false)}
            className="p-2 hover:bg-[#FAFAF8] text-[#6B7280] hover:text-[#2C2C2C] rounded-lg transition-colors relative" 
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {activeNotification && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#F59E0B] rounded-full animate-ping" />
            )}
          </button>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-3 text-right focus:outline-none group"
              id="profile-dropdown-trigger"
            >
              <div className="hidden xl:flex flex-col text-right">
                <span className="text-sm font-extrabold text-[#2C2C2C] leading-tight group-hover:text-blue-600 transition-colors">
                  {currentUser.name}
                </span>
                <span className="text-[10px] font-extrabold text-[#6B7280] leading-none mt-1 uppercase tracking-wider">
                  {currentUser.department}
                </span>
              </div>
              <div className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0 group-hover:border-blue-300 transition-all select-none">
                <span className="text-blue-600 font-extrabold text-sm uppercase">
                  {currentUser.name ? currentUser.name.charAt(0) : 'K'}
                </span>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-[#6B7280] group-hover:text-[#2C2C2C] transition-colors" />
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2.5 w-60 bg-white border border-[#ECECEC] rounded-xl shadow-xl z-50 py-2 overflow-hidden ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2.5 bg-[#FAFAF8] border-b border-[#ECECEC]">
                  <p className="text-[10px] text-[#6B7280] font-mono">Signed in as</p>
                  <p className="text-xs font-bold text-[#2C2C2C] truncate mt-0.5">{currentUser.email}</p>
                </div>
                
                <div className="py-1">
                  <button 
                    onClick={() => {
                      onChangeRole('HOD');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-4 py-1.5 text-left text-xs text-[#2C2C2C] hover:bg-[#FAFAF8] flex items-center gap-2"
                  >
                    <UserCheck className="h-3.5 w-3.5 text-[#6B7280]" />
                    <span>HOD Mode</span>
                  </button>
                  <button 
                    onClick={() => {
                      onChangeRole('EXCO');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-4 py-1.5 text-left text-xs text-[#2C2C2C] hover:bg-[#FAFAF8] flex items-center gap-2"
                  >
                    <Shield className="h-3.5 w-3.5 text-[#6B7280]" />
                    <span>EXCO Mode</span>
                  </button>
                </div>

                <div className="border-t border-[#ECECEC] mt-1 pt-1 px-1">
                  <button
                    onClick={() => {
                      alert('Exiting security context...');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Exit Session</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
