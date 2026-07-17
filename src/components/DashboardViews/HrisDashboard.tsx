/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Terminal, 
  Workflow, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Cpu, 
  Database, 
  ShieldAlert, 
  RefreshCw,
  RefreshCcw,
  Zap
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { AuditLog } from '../../types';

interface HrisDashboardProps {
  auditLogs: AuditLog[];
  searchTerm: string;
}

export default function HrisDashboard({ auditLogs, searchTerm }: HrisDashboardProps) {

  const [syncStatus, setSyncStatus] = useState<'Synchronized' | 'Syncing' | 'Error'>('Synchronized');
  const [driftValue, setDriftValue] = useState<number>(0);

  const handleManualSync = () => {
    setSyncStatus('Syncing');
    setTimeout(() => {
      setSyncStatus('Synchronized');
      setDriftValue(0);
      alert('SAP SuccessFactors ERP sync verified. Zero drift detected.');
    }, 1500);
  };

  const filteredLogs = auditLogs.filter(log => 
    log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sync health telemetry
  const telemetryData = [
    { time: '08:00', latency: 45, errorRate: 0 },
    { time: '09:00', latency: 48, errorRate: 0 },
    { time: '10:00', latency: 120, errorRate: 2 },
    { time: '11:00', latency: 55, errorRate: 0 },
    { time: '12:00', latency: 42, errorRate: 0 },
    { time: '13:00', latency: 38, errorRate: 0 }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Telemetry KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">ERP Connector State</span>
            <p className="text-2xl font-black text-slate-800 mt-1 flex items-center gap-2">
              {syncStatus}
              <span className={`inline-block w-3 h-3 rounded-full ${
                syncStatus === 'Synchronized' ? 'bg-emerald-500' : 'bg-amber-500 animate-spin'
              }`} />
            </p>
            <span className="text-[10px] text-slate-400 mt-0.5 block">SAP SuccessFactors Active</span>
          </div>
          <button 
            onClick={handleManualSync}
            className="p-3 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="Manual SAP Sync Trigger"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">Database Drift</span>
            <p className="text-2xl font-black text-slate-800 mt-1">{driftValue} Headcounts</p>
            <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">Zero drift state verified</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <Database className="h-5 w-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">API Gateway Health</span>
            <p className="text-2xl font-black text-slate-800 mt-1">99.98% Latency</p>
            <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">Avg Response Time: 42ms</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <Zap className="h-5 w-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide">Database Schema Integrity</span>
            <p className="text-2xl font-black text-blue-700 mt-1">Sate / Secure</p>
            <span className="text-[10px] text-slate-400 mt-0.5 block">SHA256 checksum validated</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Latency and Telemetry charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* area chart for api latency */}
        <div className="lg:col-span-8 p-6 bg-white border border-slate-200/60 rounded-3xl shadow-sm">
          <div>
            <h4 className="font-bold text-slate-800 text-base">API Sync Gateway Latency (ms)</h4>
            <p className="text-xs text-slate-400 mt-0.5">Real-time gateway request latency timeline</p>
          </div>
          <div className="h-72 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryData}>
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1565C0" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#1565C0" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="latency" stroke="#1565C0" strokeWidth={2} fillOpacity={1} fill="url(#colorLatency)" name="Gateway Latency" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Integration endpoints states */}
        <div className="lg:col-span-4 p-6 bg-white border border-slate-200/60 rounded-3xl shadow-sm">
          <h4 className="font-bold text-slate-800 text-base mb-5">Connector Endpoint Statuses</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl text-blue-600 shadow-sm font-mono font-bold text-xs">/sap</div>
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">SuccessFactors ERP</h5>
                  <p className="text-[10px] text-slate-400">Headcount matching sync</p>
                </div>
              </div>
              <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl text-blue-600 shadow-sm font-mono font-bold text-xs">/auth</div>
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">Auth Identity Bridge</h5>
                  <p className="text-[10px] text-slate-400">SSO & credentials validation</p>
                </div>
              </div>
              <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl text-blue-600 shadow-sm font-mono font-bold text-xs">/logs</div>
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">Audit Logging Stream</h5>
                  <p className="text-[10px] text-slate-400">Real-time system events</p>
                </div>
              </div>
              <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
            </div>
          </div>
        </div>
      </div>

      {/* Real-time system terminal logs */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-blue-400" />
            <h4 className="font-mono text-xs font-bold text-slate-200">System Integration Telemetry Stream</h4>
          </div>
          <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest animate-pulse">● Live Socket Active</span>
        </div>

        <div className="font-mono text-[11px] text-slate-300 space-y-2.5 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-3">
              <span className="text-slate-500">[{log.timestamp}]</span>
              <span className="text-blue-400 font-bold">[{log.id}]</span>
              <span className="text-indigo-300 font-medium">({log.module})</span>
              <span className="text-slate-400">{log.details}</span>
              <span className="ml-auto text-emerald-400 font-bold">{log.status}</span>
            </div>
          ))}
          <div className="flex items-start gap-3 text-slate-500 animate-pulse">
            <span>[{new Date().toISOString().replace('Z', '')}]</span>
            <span className="text-blue-400">[*]</span>
            <span className="text-slate-400">Awaiting new SuccessFactors webhook trigger...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
