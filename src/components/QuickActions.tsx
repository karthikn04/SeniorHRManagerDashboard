/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CheckCircle, 
  FileText, 
  UploadCloud, 
  RotateCcw, 
  Activity 
} from 'lucide-react';
import { motion } from 'motion/react';

interface QuickActionsProps {
  onActionTrigger: (action: 'approve' | 'request' | 'submit' | 'revert' | 'track') => void;
  counts: {
    approve: number;
    request: number;
    submit: number;
    revert: number;
    track: number;
  };
}

export default function QuickActions({ onActionTrigger, counts }: QuickActionsProps) {
  const actionsList = [
    {
      id: 'approve' as const,
      title: 'Approve',
      icon: CheckCircle,
      count: counts.approve,
      color: 'from-[#22C55E]/10 to-emerald-500/5 hover:border-[#22C55E]/40 text-[#22C55E]',
      badgeBg: 'bg-[#22C55E] text-white',
      accentBorder: 'hover:shadow-[#22C55E]/5',
      desc: 'Verify and authorize pending requisitions & offers'
    },
    {
      id: 'request' as const,
      title: 'Request',
      icon: FileText,
      count: counts.request,
      color: 'from-[#B38B59]/10 to-[#B38B59]/5 hover:border-[#B38B59]/40 text-[#B38B59]',
      badgeBg: 'bg-[#B38B59] text-white',
      accentBorder: 'hover:shadow-[#B38B59]/5',
      desc: 'Create new personnel recruitment request wizard'
    },
    {
      id: 'submit' as const,
      title: 'Submit',
      icon: UploadCloud,
      count: counts.submit,
      color: 'from-[#2563EB]/10 to-blue-500/5 hover:border-[#2563EB]/40 text-[#2563EB]',
      badgeBg: 'bg-[#2563EB] text-white',
      accentBorder: 'hover:shadow-[#2563EB]/5',
      desc: 'Publish or push drafted vacancies to active market sourcing'
    },
    {
      id: 'revert' as const,
      title: 'Revert',
      icon: RotateCcw,
      count: counts.revert,
      color: 'from-[#F59E0B]/10 to-amber-500/5 hover:border-[#F59E0B]/40 text-[#F59E0B]',
      badgeBg: 'bg-[#F59E0B] text-white',
      accentBorder: 'hover:shadow-[#F59E0B]/5',
      desc: 'Review and revise reverted requests or contract adjustments'
    },
    {
      id: 'track' as const,
      title: 'Track Status',
      icon: Activity,
      count: counts.track,
      color: 'from-[#2563EB]/10 to-indigo-500/5 hover:border-[#2563EB]/40 text-[#2563EB]',
      badgeBg: 'bg-[#2563EB] text-white',
      accentBorder: 'hover:shadow-[#2563EB]/5',
      desc: 'Analyze full real-time recruitment lifecycle pipeline'
    },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest font-mono">
          Executive Operations & Quick Actions
        </h3>
        <span className="text-[11px] text-[#6B7280] font-sans">
          Click cards to trigger workflows or inspect live backlogs
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        {actionsList.map((action, idx) => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.id}
              onClick={() => onActionTrigger(action.id)}
              className={`text-left p-4 rounded-2xl bg-gradient-to-br border border-[#ECECEC] hover:bg-white/90 shadow-sm transition-all duration-300 relative group flex flex-col justify-between h-36 outline-none ${action.color} ${action.accentBorder}`}
              whileHover={{ 
                y: -4, 
                boxShadow: '0 12px 20px -10px rgba(179, 139, 89, 0.12)' 
              }}
              whileTap={{ scale: 0.98 }}
              id={`quick-action-card-${action.id}`}
            >
              {/* Header inside card */}
              <div className="flex items-start justify-between w-full">
                <div className="p-2.5 rounded-xl bg-white shadow-sm border border-[#ECECEC] group-hover:scale-110 transition-transform duration-200">
                  <Icon className="h-5 w-5 stroke-[2]" />
                </div>
                {/* Badge Count */}
                <div className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono shadow-sm ${action.badgeBg}`}>
                  {action.count}
                </div>
              </div>

              {/* Title & Description */}
              <div className="mt-4">
                <h4 className="font-bold text-base text-[#2C2C2C] tracking-tight group-hover:text-[#B38B59] transition-colors flex items-center gap-1.5">
                  {action.title}
                  <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity text-[#6B7280]">
                    &rarr;
                  </span>
                </h4>
                <p className="text-[11px] text-[#6B7280] leading-snug mt-1 font-sans font-normal line-clamp-2">
                  {action.desc}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
