/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Check, RotateCcw, AlertCircle, DollarSign, UserCheck, Megaphone, FileText } from 'lucide-react';
import { ApprovalRequest } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  approvals: ApprovalRequest[];
  onApprove: (id: string) => void;
  onRevert: (id: string) => void;
}

export default function ApprovalModal({ isOpen, onClose, approvals, onApprove, onRevert }: ApprovalModalProps) {
  if (!isOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'Budget':
        return <DollarSign className="h-5 w-5 text-amber-600" />;
      case 'Recruitment Request':
        return <FileText className="h-5 w-5 text-blue-600" />;
      case 'Job Advertisement':
        return <Megaphone className="h-5 w-5 text-purple-600" />;
      case 'Offer Approval':
        return <UserCheck className="h-5 w-5 text-emerald-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-slate-600" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden border border-slate-200/50"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold font-sans">Corporate Approval Center</h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">Mining Operations HR Requisitions Board</p>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 max-h-[500px] overflow-y-auto space-y-4">
            {approvals.filter(a => a.status === 'Pending').length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-3">
                  <Check className="h-8 w-8 text-emerald-500" />
                </div>
                <h4 className="font-bold text-slate-800">No Pending Approvals</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  All budget allocations and recruitment requests have been fully processed. Excellent SLA response times.
                </p>
              </div>
            ) : (
              approvals.filter(a => a.status === 'Pending').map((request) => (
                <div 
                  key={request.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/50 hover:border-slate-300 transition-all shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/40 shadow-sm shrink-0">
                        {getIcon(request.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                            {request.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-200/60 text-slate-600 text-[10px] font-bold">
                            {request.type}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                            {request.buCode}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm mt-1.5 leading-snug">
                          {request.title}
                        </h4>
                        <div className="flex items-center gap-4 text-xs text-slate-500 mt-2 font-sans">
                          <span>Req by: <strong className="text-slate-700">{request.requestedBy}</strong></span>
                          <span>Dept: <strong className="text-slate-700">{request.department}</strong></span>
                          <span>Date: <strong className="text-slate-700">{request.date}</strong></span>
                        </div>
                        <p className="text-xs text-slate-500 mt-3 leading-relaxed border-t border-slate-200/40 pt-2.5">
                          {request.details}
                        </p>
                        {request.amount && (
                          <div className="mt-3 inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-amber-800 text-xs font-bold">
                            <span>Financial Impact:</span>
                            <span>${request.amount.toLocaleString()} USD</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        onClick={() => onApprove(request.id)}
                        className="flex items-center gap-1 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm hover:shadow-emerald-500/10 transition-all"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => onRevert(request.id)}
                        className="flex items-center gap-1 px-3.5 py-2 bg-white hover:bg-amber-50 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition-all"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Revert</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t border-slate-200/60">
            <span className="text-xs text-slate-500">
              Audit log automatically recorded on approval.
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              Close Center
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
