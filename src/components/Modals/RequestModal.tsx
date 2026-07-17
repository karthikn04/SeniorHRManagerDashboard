/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, FilePlus2, User, Landmark, Users2, ShieldAlert } from 'lucide-react';
import { JobOpening } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

interface RequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (job: Partial<JobOpening>) => void;
}

export default function RequestModal({ isOpen, onClose, onSubmit }: RequestModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    jobTitle: '',
    buCode: 'A104000023',
    lineManager: 'Thomas O\'Connor',
    budgetHolder: 'Elena Rostova',
    department: 'Technology',
    nationalBudget: 1,
    expatBudget: 0,
    expectedJoiningDate: '2026-09-01',
    description: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.jobTitle.trim()) {
      errs.jobTitle = 'Job title is required';
    }
    if (formData.nationalBudget < 0 || formData.expatBudget < 0) {
      errs.budget = 'Budgets must be zero or positive';
    }
    if (formData.nationalBudget === 0 && formData.expatBudget === 0) {
      errs.budget = 'At least one position (National or Expat) must be allocated';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.jobTitle.trim()) {
        setErrors({ jobTitle: 'Job title is required' });
        return;
      } else {
        setErrors({});
      }
    }
    setStep((prev) => prev + 1);
  };

  const handlePrev = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    onSubmit({
      jobTitle: formData.jobTitle,
      buCode: formData.buCode,
      lineManager: formData.lineManager,
      budgetHolder: formData.budgetHolder,
      department: formData.department,
      nationalBudget: formData.nationalBudget,
      nationalFilled: 0,
      nationalVacancy: formData.nationalBudget,
      expatBudget: formData.expatBudget,
      expatFilled: 0,
      expatVacancy: formData.expatBudget,
      stage: 'Approval',
      status: 'Pending Approval',
      progress: 15,
      agingDays: 1,
      expectedJoiningDate: formData.expectedJoiningDate,
      candidateCount: 0,
    });

    // Reset Form
    setStep(1);
    setFormData({
      jobTitle: '',
      buCode: 'A104000023',
      lineManager: 'Thomas O\'Connor',
      budgetHolder: 'Elena Rostova',
      department: 'Technology',
      nationalBudget: 1,
      expatBudget: 0,
      expectedJoiningDate: '2026-09-01',
      description: '',
    });
    onClose();
  };

  const buCodes = ['A104000023', 'A104000024', 'A104000025', 'A104000026', 'A104000027'];
  const managers = ['Thomas O\'Connor', 'Sarah Jenkins', 'Linda Zhao', 'Jameson Vance', 'Marcus Venter'];
  const holders = ['Elena Rostova', 'Devon Miller'];
  const departments = ['Technology', 'Operations', 'Geology', 'Environment', 'Finance'];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-200/50"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <FilePlus2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-sans">New Recruitment Requisition</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">Labour Budget Plan Linkage Wizard</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Progress Indicators */}
          <div className="px-8 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs font-mono font-bold text-slate-400">
            <span className={`${step >= 1 ? 'text-blue-600' : ''}`}>1. Job details</span>
            <div className="h-px bg-slate-200 flex-1 mx-4" />
            <span className={`${step >= 2 ? 'text-blue-600' : ''}`}>2. Stakeholders</span>
            <div className="h-px bg-slate-200 flex-1 mx-4" />
            <span className={`${step >= 3 ? 'text-blue-600' : ''}`}>3. Manpower Budget</span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="min-h-[260px]">
              {/* STEP 1: Job Details */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                      Job Position Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Metallurgy Specialist"
                      value={formData.jobTitle}
                      onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                    />
                    {errors.jobTitle && (
                      <p className="text-xs text-rose-600 font-medium mt-1.5">{errors.jobTitle}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                        Business Unit / BU Code
                      </label>
                      <select
                        value={formData.buCode}
                        onChange={(e) => setFormData({ ...formData, buCode: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                      >
                        {buCodes.map((code) => (
                          <option key={code} value={code}>{code}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                        Department Division
                      </label>
                      <select
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                      >
                        {departments.map((dept) => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Stakeholders */}
              {step === 2 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                        Line Manager / Supervisor
                      </label>
                      <select
                        value={formData.lineManager}
                        onChange={(e) => setFormData({ ...formData, lineManager: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                      >
                        {managers.map((mgr) => (
                          <option key={mgr} value={mgr}>{mgr}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                        Authorized Budget Holder
                      </label>
                      <select
                        value={formData.budgetHolder}
                        onChange={(e) => setFormData({ ...formData, budgetHolder: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                      >
                        {holders.map((holder) => (
                          <option key={holder} value={holder}>{holder}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                      Operational Reason for Request
                    </label>
                    <textarea
                      placeholder="Specify drilling depth increases, automation shifts, shift schedules, mine expansion justifications..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans h-24 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Manpower Budget & Staff Type */}
              {step === 3 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                        National Allocation Headcount
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.nationalBudget}
                        onChange={(e) => setFormData({ ...formData, nationalBudget: parseInt(e.target.value) || 0 })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                        Expatriate Allocation Headcount
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.expatBudget}
                        onChange={(e) => setFormData({ ...formData, expatBudget: parseInt(e.target.value) || 0 })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">
                        Expected Mobilization / Joining Date
                      </label>
                      <input
                        type="date"
                        value={formData.expectedJoiningDate}
                        onChange={(e) => setFormData({ ...formData, expectedJoiningDate: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-sans"
                      />
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
                      <ShieldAlert className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
                      <div className="text-xs text-blue-900 font-sans">
                        <strong className="block font-bold">Policy Reminder:</strong>
                        Expatriate recruitment requires a formal skill deficit justification and approval from HR Directorate.
                      </div>
                    </div>
                  </div>

                  {errors.budget && (
                    <p className="text-xs text-rose-600 font-medium mt-1.5">{errors.budget}</p>
                  )}
                </div>
              )}
            </div>

            {/* Footer buttons */}
            <div className="flex items-center justify-between border-t border-slate-100 mt-6 pt-4">
              <button
                type="button"
                onClick={step === 1 ? onClose : handlePrev}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
              >
                {step === 1 ? 'Cancel' : 'Back'}
              </button>

              <div>
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                  >
                    Submit Requisition
                  </button>
                )}
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
