/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * High Fidelity Kamoa Copper S.A. Sidebar
 */

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  UserPlus, 
  UserCheck, 
  Workflow,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Settings,
  HelpCircle,
  FileText,
  Palette
} from 'lucide-react';
import { UserRole } from '../types';
import { USER_PROFILES } from '../data/mockData';

interface SidebarProps {
  currentModule: string;
  onSelectModule: (moduleName: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  currentRole: UserRole;
}

export default function Sidebar({ currentModule, onSelectModule, collapsed, setCollapsed, currentRole }: SidebarProps) {
  const currentUser = USER_PROFILES[currentRole] || USER_PROFILES['HOD'];

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'Labour Budget Plan': false,
    'Position Request': false,
    'Recruitment': false,
  });

  const toggleSection = (sectionName: string) => {
    setExpandedSections(prev => {
      const isCurrentlyExpanded = prev[sectionName];
      const nextExpanded: Record<string, boolean> = {};
      if (!isCurrentlyExpanded) {
        nextExpanded[sectionName] = true;
      }
      return nextExpanded;
    });
  };

  const menuItems = [
    { 
      name: 'Overview Dashboard', 
      moduleKey: 'Dashboard',
      icon: LayoutDashboard 
    },
    { 
      name: 'Labour Budget Plan', 
      icon: FileSpreadsheet,
      subItems: [
        { name: 'Dashboard', moduleKey: 'Labor Budget Plan' },
        { name: 'Wishlist Creation', moduleKey: 'Wishlist Creation' },
        { name: 'Reports', moduleKey: 'Reports' }
      ]
    },
    { 
      name: 'Position Request', 
      icon: UserPlus,
      subItems: [
        { name: 'New Position Request', moduleKey: 'Recruitment Request' },
        { name: 'Ad Hoc Headcount Request - Out of Budget', moduleKey: 'Ad Hoc Headcount Request- Out of budget' }
      ]
    },
    { 
      name: 'Recruitment', 
      icon: Workflow,
      subItems: [
        { name: 'Resi', moduleKey: 'Candidate Pipeline' },
        { name: 'National', moduleKey: 'National Onboarding' },
        { name: 'Expatriate', moduleKey: 'Expat Onboarding' }
      ]
    },
    { 
      name: 'Onboarding', 
      moduleKey: 'Onboarding',
      icon: UserCheck
    }
  ];

  const isItemActive = (item: any) => {
    if (item.moduleKey === currentModule) return true;
    if (item.subItems) {
      return item.subItems.some((sub: any) => sub.moduleKey === currentModule);
    }
    return false;
  };

  return (
    <aside 
      className={`bg-slate-900 text-slate-100 flex flex-col justify-between transition-all duration-300 border-r border-slate-800 z-30 relative shrink-0 ${
        collapsed ? 'w-20' : 'w-72'
      }`}
    >
      <div>
        {/* Branding Header with Kamoa Copper S.A. Logo */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3 overflow-hidden w-full justify-center">
            {!collapsed ? (
              <div className="bg-blue-600 px-4 py-3 rounded-2xl flex items-center justify-center border border-blue-500 shadow-md w-full max-w-[210px] transition-all">
                <div className="flex flex-col select-none text-center">
                  <span className="font-sans font-black text-sm text-white leading-none tracking-tight">
                    KAMOA
                  </span>
                  <span className="font-sans font-black text-[8px] text-blue-100 leading-none mt-1.5 tracking-wider uppercase">
                    COPPER S.A.
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-blue-600 p-2.5 rounded-xl flex items-center justify-center border border-blue-500 shadow-md transition-all">
                <svg viewBox="0 0 100 100" className="h-6 w-6 text-white shrink-0 fill-current">
                  <path d="M15,10 L35,10 L35,45 L70,10 L92,10 L52,50 L92,90 L70,90 L35,55 L35,90 L15,90 Z" />
                </svg>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors ml-1 shrink-0"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <div className="p-3 overflow-y-auto max-h-[calc(100vh-140px)] custom-scrollbar space-y-1.5 mt-4">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const hasSub = !!item.subItems;
            const isOpen = expandedSections[item.name] || false;
            const active = isItemActive(item);

            return (
              <div key={item.name} className="space-y-1">
                {/* Parent Menu Item */}
                <button
                  onClick={() => {
                    if (hasSub) {
                      toggleSection(item.name);
                    } else if (item.moduleKey) {
                      onSelectModule(item.moduleKey);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-150 group text-left ${
                    active && (!hasSub || !isOpen)
                      ? 'bg-blue-600 text-white font-bold shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <IconComponent className={`h-4.5 w-4.5 shrink-0 ${
                      active && (!hasSub || !isOpen) ? 'text-white' : 'text-slate-400 group-hover:text-white'
                    }`} />
                    {!collapsed && (
                      <span className="text-xs font-semibold tracking-wide truncate">{item.name}</span>
                    )}
                  </div>
                  {!collapsed && hasSub && (
                    <div>
                      {isOpen ? <ChevronUp className="h-3 w-3.5 opacity-80" /> : <ChevronDown className="h-3 w-3.5 opacity-80" />}
                    </div>
                  )}
                </button>

                {/* Sub-items (Expandable) */}
                {!collapsed && hasSub && isOpen && (
                  <div className="pl-4 pr-1 py-1 space-y-1 bg-slate-950/40 rounded-xl mt-1 border-l border-slate-800">
                    {item.subItems.map((sub) => {
                      const isSubActive = currentModule === sub.moduleKey;
                      return (
                        <button
                          key={sub.name}
                          onClick={() => onSelectModule(sub.moduleKey)}
                          className={`w-full text-left px-3.5 py-2 text-xs rounded-lg font-medium transition-all ${
                            isSubActive
                              ? 'bg-blue-600/10 text-blue-400 font-extrabold border-l-2 border-blue-500 pl-2.5'
                              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                          }`}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col items-center justify-center gap-2">
        {!collapsed ? (
          <div className="flex flex-col items-center justify-center text-center w-full py-2 space-y-2">
            {/* Pill/Badge */}
            <span className="bg-[#5B21B6]/30 text-purple-300 font-extrabold text-[10px] px-3 py-0.5 rounded-full border border-[#5B21B6]/50 select-none">
              v-1.1
            </span>
            {/* Kamoa Copper SA text */}
            <span className="text-xs font-bold text-slate-300 select-none tracking-wide">
              Kamoa Copper SA
            </span>
            {/* Custom Theme with Palette Icon */}
            <div className="flex items-center gap-1.5 text-slate-400 font-semibold text-[11px] hover:text-white transition-colors cursor-pointer pt-1">
              <Palette className="h-3.5 w-3.5 text-slate-400" />
              <span>Custom Theme</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-2 space-y-2 select-none">
            <span className="bg-[#5B21B6]/30 text-purple-300 font-extrabold text-[8px] px-1.5 py-0.5 rounded-full border border-[#5B21B6]/50">
              1.1
            </span>
            <span className="text-[8px] font-bold text-slate-500">KCSA</span>
          </div>
        )}
      </div>
    </aside>
  );
}
