/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, ChevronRight, PlayCircle, Users2, CalendarDays, ClipboardCheck, Award } from 'lucide-react';
import { JobOpening } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

interface TrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobs: JobOpening[];
}

export default function TrackerModal({ isOpen, onClose, jobs }: TrackerModalProps) {
  const [activeStage, setActiveStage] = useState<string>('Interview');

  if (!isOpen) return null;

  const stagesList = [
    { name: 'Draft', desc: 'Requisition Planning', icon: PlayCircle, color: 'text-slate-400 border-slate-300 bg-slate-50' },
    { name: 'Approval', desc: 'EXCO Clearance', icon: ShieldCheck, color: 'text-amber-500 border-amber-300 bg-amber-50' },
    { name: 'Advertisement', desc: 'Market Sourcing', icon: ClipboardCheck, color: 'text-sky-500 border-sky-300 bg-sky-50' },
    { name: 'Interview', desc: 'SLA Evaluation', icon: Users2, color: 'text-blue-500 border-blue-300 bg-blue-50' },
    { name: 'Selection', desc: 'Line Sign-Off', icon: CalendarDays, color: 'text-purple-500 border-purple-300 bg-purple-50' },
    { name: 'Offer', desc: 'Contract Release', icon: Award, color: 'text-emerald-500 border-emerald-300 bg-emerald-50' },
    { name: 'Onboarding', desc: 'Medical & Visas', icon: CheckCircle2, color: 'text-indigo-500 border-indigo-300 bg-indigo-50' },
    { name: 'Completed', desc: 'Site Arrival', icon: CheckCircle2, color: 'text-green-500 border-green-300 bg-green-50' },
  ];

  const filteredJobs = jobs.filter(j => j.stage.toLowerCase() === activeStage.toLowerCase());

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden border border-slate-200/50"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold font-sans flex items-center gap-2">
                <span>E2E Recruitment Process Pipeline</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">Corporate SLA Tracking Panel</p>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Interactive Steps Visualizer */}
          <div className="p-6 bg-slate-50 border-b border-slate-100 overflow-x-auto">
            <div className="flex items-center justify-between min-w-[760px] gap-2">
              {stagesList.map((stage, index) => {
                const Icon = stage.icon;
                const isSelected = activeStage.toLowerCase() === stage.name.toLowerCase();
                const jobsInStage = jobs.filter(j => j.stage.toLowerCase() === stage.name.toLowerCase()).length;

                return (
                  <React.Fragment key={stage.name}>
                    <button
                      type="button"
                      onClick={() => setActiveStage(stage.name)}
                      className={`flex flex-col items-center flex-1 p-3.5 rounded-2xl border transition-all duration-200 relative outline-none ${
                        isSelected 
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10' 
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg mb-2 ${isSelected ? 'bg-white/20' : stage.color.split(' ')[2]}`}>
                        <Icon className={`h-4.5 w-4.5 ${isSelected ? 'text-white' : stage.color.split(' ')[0]}`} />
                      </div>
                      <span className="text-xs font-bold font-sans tracking-tight truncate max-w-full text-center">
                        {stage.name}
                      </span>
                      <span className={`text-[10px] font-mono mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                        {jobsInStage} positions
                      </span>
                    </button>

                    {index < stagesList.length - 1 && (
                      <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Active Stage Detail */}
          <div className="p-6 max-h-[380px] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold font-mono text-slate-400 uppercase tracking-widest">
                  Stage Details: <span className="text-blue-600">{activeStage}</span>
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Active headcount allocations undergoing processing in the {activeStage} phase.
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-100 text-xs font-bold text-blue-700">
                SLA Alert Level: Nominal
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-200/40">
                <p className="text-sm text-slate-500">No active positions found in {activeStage} stage.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredJobs.map((job) => (
                  <div 
                    key={job.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold font-mono text-slate-400">{job.id}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          job.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {job.status}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-800 text-sm mt-2">{job.jobTitle}</h5>
                      <p className="text-xs text-slate-500 mt-1">
                        BU Code: <strong className="text-slate-700">{job.buCode}</strong> &bull; Manager: <strong className="text-slate-700">{job.lineManager}</strong>
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Aging: <strong className="text-slate-700">{job.agingDays} days</strong></span>
                      <span>Progress: <strong className="text-blue-600 font-bold">{job.progress}%</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-6 py-4 flex items-center justify-end border-t border-slate-200/60">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
            >
              Close Tracker
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
