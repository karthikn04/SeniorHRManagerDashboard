/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, 
  BarChart3, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  UserPlus, 
  Workflow, 
  AlertTriangle,
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sliders,
  RotateCcw,
  Search,
  X,
  Briefcase,
  AlertCircle,
  Sparkles,
  PieChart as PieIcon,
  Table as TableIcon,
  Globe,
  Check,
  FileText,
  UserCheck,
  Video,
  Send,
  ArrowRight,
  Plus,
  Activity,
  Inbox,
  UserMinus,
  CheckSquare,
  FileCheck,
  MessageSquare,
  ShieldAlert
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
  ComposedChart,
  Line
} from 'recharts';
import { Candidate, JobOpening } from '../../types';

const RECRUITER_SAMPLES: Candidate[] = [
  { id: 'CAND-S1', name: 'Albert Kabongo', jobId: 'JOB-001', jobTitle: 'Senior Extraction Specialist', stage: 'Screening', status: 'Pending', nationality: 'National', experienceYears: 5, currentStepDate: '2026-07-05' },
  { id: 'CAND-S2', name: 'Beatrice Mwamba', jobId: 'JOB-001', jobTitle: 'Senior Extraction Specialist', stage: 'Interview', status: 'Scheduled', nationality: 'National', experienceYears: 7, currentStepDate: '2026-07-08' },
  { id: 'CAND-S3', name: 'Carlos Santos', jobId: 'JOB-002', jobTitle: 'Lead Metallurgy Engineer', stage: 'Selection', status: 'Pending', nationality: 'Expatriate', experienceYears: 10, currentStepDate: '2026-07-10' },
  { id: 'CAND-S4', name: 'Divine Kabasele', jobId: 'JOB-005', jobTitle: 'Underground Mine Planning Engineer', stage: 'Offer', status: 'Offer Released', nationality: 'National', experienceYears: 4, currentStepDate: '2026-07-11' },
  { id: 'CAND-S5', name: 'Emery Mukendi', jobId: 'JOB-006', jobTitle: 'Civil Works Supervisor', stage: 'Onboarding', status: 'Offer Accepted', nationality: 'National', experienceYears: 6, currentStepDate: '2026-07-12' }
];

interface HrRecruiterDashboardProps {
  candidates: Candidate[];
  jobs: JobOpening[];
  searchTerm: string;
}

export default function HrRecruiterDashboard({ candidates: initialCandidates, jobs: initialJobs, searchTerm: globalSearchTerm }: HrRecruiterDashboardProps) {
  // Local state to enable fully interactive assignment and candidate stage edits
  const [jobsList, setJobsList] = useState<JobOpening[]>(() => {
    // Re-assign some key jobs to 'Jiresse Kakulu' by default to populate active data for "this recruiter"
    return initialJobs.map(j => {
      if (j.id === 'JOB-001' || j.id === 'JOB-002' || j.id === 'JOB-005' || j.id === 'JOB-006') {
        return { ...j, recruitmentHr: 'Jiresse Kakulu' };
      }
      return j;
    });
  });

  const [candidatesList, setCandidatesList] = useState<Candidate[]>(() => {
    return [...initialCandidates, ...RECRUITER_SAMPLES];
  });

  // Synchronize state when props update
  React.useEffect(() => {
    setJobsList(prevJobs => {
      const merged = [...prevJobs];
      initialJobs.forEach(ij => {
        const idx = merged.findIndex(j => j.id === ij.id);
        if (idx === -1) {
          merged.push(ij);
        } else {
          // Keep recruitmentHr modified locally, merge other updated properties
          merged[idx] = { ...ij, recruitmentHr: merged[idx].recruitmentHr };
        }
      });
      return merged;
    });
  }, [initialJobs]);

  React.useEffect(() => {
    setCandidatesList(() => {
      return [...initialCandidates, ...RECRUITER_SAMPLES];
    });
  }, [initialCandidates]);

  // Global search and filter controls
  const [localSearch, setLocalSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  // Default to the current logged-in recruiter (Initialize to empty so no default recruiter is selected)
  const [selectedRecruiter, setSelectedRecruiter] = useState('');
  const [selectedBu, setSelectedBu] = useState('');
  const [deptPage, setDeptPage] = useState(0);

  // Static list of exactly 5 candidates with pending document actions as requested in Requirement 9
  const [pendingCandidatesDocs, setPendingCandidatesDocs] = useState<Array<{
    candidate: Candidate;
    documentName: string;
    pendingCategory: 'Background' | 'Offer' | 'Contract';
    daysPending: number;
    urgent: boolean;
  }>>([
    {
      candidate: {
        id: 'CAND-P1',
        name: 'Jean-Claude Banza',
        jobId: 'JOB-001',
        jobTitle: 'Senior Extraction Specialist',
        stage: 'Selection',
        status: 'Pending',
        nationality: 'National',
        experienceYears: 8,
        currentStepDate: '2026-07-01'
      },
      documentName: 'Police Clearance Certificate (HQ)',
      pendingCategory: 'Background',
      daysPending: 6,
      urgent: true
    },
    {
      candidate: {
        id: 'CAND-P2',
        name: 'Mariana Santos',
        jobId: 'JOB-003',
        jobTitle: 'Lead Metallurgy Engineer',
        stage: 'Selection',
        status: 'Pending',
        nationality: 'Expatriate',
        experienceYears: 12,
        currentStepDate: '2026-07-03'
      },
      documentName: 'Certified Degree Copy & Transcripts',
      pendingCategory: 'Background',
      daysPending: 4,
      urgent: false
    },
    {
      candidate: {
        id: 'CAND-P3',
        name: 'Kwame Mensah',
        jobId: 'JOB-005',
        jobTitle: 'HSE Compliance Inspector',
        stage: 'Offer',
        status: 'Offer Accepted',
        nationality: 'National',
        experienceYears: 5,
        currentStepDate: '2026-07-05'
      },
      documentName: 'Signed Employment Contract',
      pendingCategory: 'Contract',
      daysPending: 5,
      urgent: true
    },
    {
      candidate: {
        id: 'CAND-P4',
        name: 'Elena Rostova',
        jobId: 'JOB-004',
        jobTitle: 'Project Control Analyst',
        stage: 'Selection',
        status: 'Pending',
        nationality: 'Expatriate',
        experienceYears: 7,
        currentStepDate: '2026-07-06'
      },
      documentName: 'Medical Screening Clearance Form',
      pendingCategory: 'Background',
      daysPending: 2,
      urgent: false
    },
    {
      candidate: {
        id: 'CAND-P5',
        name: 'Chinedu Okafor',
        jobId: 'JOB-002',
        jobTitle: 'Heavy Equipment Maintenance Supervisor',
        stage: 'Offer',
        status: 'Offer Released',
        nationality: 'Expatriate',
        experienceYears: 9,
        currentStepDate: '2026-07-02'
      },
      documentName: 'Signed Offer Letter Acceptance',
      pendingCategory: 'Offer',
      daysPending: 7,
      urgent: true
    }
  ]);
 
  // Labour Hire Tracker State & Data
  const [labourCategoryFilter, setLabourCategoryFilter] = useState<'All' | 'National' | 'Expatriate'>('All');
  const [labourAgencyFilter, setLabourAgencyFilter] = useState<string>('All');
  const [selectedLabourJobId, setSelectedLabourJobId] = useState<number>(1);
  const [selectedAgencyName, setSelectedAgencyName] = useState<string>('Paynet');
  const [labourPerformanceMetric, setLabourPerformanceMetric] = useState<'total' | 'onboarded' | 'active'>('total');

  React.useEffect(() => {
    if (labourCategoryFilter === 'National' && ['TIA', 'ICON', 'Sparton'].includes(labourAgencyFilter)) {
      setLabourAgencyFilter('All');
    } else if (labourCategoryFilter === 'Expatriate' && ['Paynet', 'MD Services'].includes(labourAgencyFilter)) {
      setLabourAgencyFilter('All');
    }
  }, [labourCategoryFilter, labourAgencyFilter]);

  const labourHireJobs = React.useMemo(() => [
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

  const agencyPerformanceData = React.useMemo(() => {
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

  const currentSelectedAgency = React.useMemo(() => {
    return agencyPerformanceData.find(a => a.agency === selectedAgencyName) || agencyPerformanceData[0] || null;
  }, [agencyPerformanceData, selectedAgencyName]);

  const filteredLabourJobs = React.useMemo(() => {
    return labourHireJobs
      .filter(job => labourCategoryFilter === 'All' || job.category === labourCategoryFilter)
      .filter(job => labourAgencyFilter === 'All' || job.agency === labourAgencyFilter);
  }, [labourCategoryFilter, labourAgencyFilter, labourHireJobs]);

  const currentSelectedJob = React.useMemo(() => {
    const found = filteredLabourJobs.find(job => job.id === selectedLabourJobId);
    return found || filteredLabourJobs[0] || null;
  }, [filteredLabourJobs, selectedLabourJobId]);

  const stageChartData = React.useMemo(() => {
    if (!currentSelectedJob) return [];
    
    // For Expatriate job title, stages are:
    // Offer Release, Work Permit Process, Visa Managerment, Employeement COntract, Pre Onboarding Checklist
    if (currentSelectedJob.category === 'Expatriate') {
      return [
        { name: 'Offer Release', value: currentSelectedJob.stages.offer, color: '#6366F1' },
        { name: 'Work Permit Process', value: Math.max(1, currentSelectedJob.stages.screening), color: '#3B82F6' },
        { name: 'Visa Managerment', value: Math.max(1, currentSelectedJob.stages.interview), color: '#F59E0B' },
        { name: 'Employeement COntract', value: currentSelectedJob.stages.onboarding, color: '#10B981' },
        { name: 'Pre Onboarding Checklist', value: 1, color: '#14B8A6' }
      ].filter(item => item.value > 0);
    } else {
      // For National, stages are:
      // Offer Release, Employeement Contract, Pre Onboarding Checklist
      return [
        { name: 'Offer Release', value: currentSelectedJob.stages.offer, color: '#6366F1' },
        { name: 'Employeement Contract', value: currentSelectedJob.stages.onboarding, color: '#10B981' },
        { name: 'Pre Onboarding Checklist', value: Math.max(1, currentSelectedJob.stages.screening), color: '#14B8A6' }
      ].filter(item => item.value > 0);
    }
  }, [currentSelectedJob]);

  const labourOverdueData = React.useMemo(() => {
    // Offer, Employment Contract, Work Permit, Visa Management
    // Let's have base delays in days
    let offerDelay = 12;
    let contractDelay = 22;
    let permitDelay = 35;
    let visaDelay = 19;

    // If National, there is no Work Permit and Visa Management! Or they could be extremely low / 0.
    if (labourCategoryFilter === 'National') {
      permitDelay = 0;
      visaDelay = 0;
      offerDelay = 18;
      contractDelay = 28;
    } else if (labourCategoryFilter === 'Expatriate') {
      offerDelay = 8;
      contractDelay = 14;
    }

    // Adjust by agency filters for realism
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

  const totalLabourDelayDays = React.useMemo(() => {
    return labourOverdueData.reduce((sum, item) => sum + item.value, 0);
  }, [labourOverdueData]);

  const getJobCompanyName = React.useCallback((job: JobOpening) => {
    // Stably assign labour hire company names based on the job ID hash
    const hash = job.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    if (hash % 3 === 0) {
      return "Direct Hire (Internal)";
    }
    const agencies = ['Paynet', 'MD Services', 'TIA', 'ICON', 'Sparton'];
    return agencies[hash % agencies.length];
  }, []);

  const agencyPieChartData = React.useMemo(() => {
    return agencyPerformanceData.map(item => ({
      name: item.agency,
      value: item[labourPerformanceMetric] || 0,
      color: item.color
    })).filter(item => item.value > 0);
  }, [agencyPerformanceData, labourPerformanceMetric]);

  // Conflict of Interest Candidate List (Requirement 10)
  const [conflictCandidates, setConflictCandidates] = useState([
    {
      id: 'COI-01',
      name: 'Amara Diallo',
      jobId: 'JOB-001',
      jobTitle: 'Senior Exploration Geologist',
      conflictType: 'Relative in Department',
      details: 'Uncle (Dr. Ibrahim Diallo) is the current HOD of Geology & Exploration.',
      status: 'Under Audit Review',
      reviewDate: '2026-07-10'
    },
    {
      id: 'COI-02',
      name: 'Yousuf Al-Mahmoud',
      jobId: 'JOB-003',
      jobTitle: 'Finance Operations Manager',
      conflictType: 'Previous Auditor Contract',
      details: 'Conducted external audits for the mine site under Deloitte in 2025.',
      status: 'Declared & Approved',
      reviewDate: '2026-07-08'
    },
    {
      id: 'COI-03',
      name: 'Sarah Jenkins Jr.',
      jobId: 'JOB-005',
      jobTitle: 'Safety Officer (Environment)',
      conflictType: 'Immediate Family Member',
      details: 'Daughter of Sarah Jenkins (Senior Safety Superintendent).',
      status: 'Escalated to HQ',
      reviewDate: '2026-07-12'
    },
    {
      id: 'COI-04',
      name: 'Lucas van der Merwe',
      jobId: 'JOB-008',
      jobTitle: 'Lead Electrical Engineer',
      conflictType: 'Relative is Executive Officer',
      details: 'Brother (Jacobus van der Merwe) serves as the Chief Procurement Officer for the region.',
      status: 'Under Audit Review',
      reviewDate: '2026-07-11'
    },
    {
      id: 'COI-05',
      name: 'Mei-Ling Chen',
      jobId: 'JOB-012',
      jobTitle: 'Logistics Coordinator',
      conflictType: 'Commercial Vendor Link',
      details: 'Spouse is a minority shareholder and director at our primary local shipping partner, SinoShip Ltd.',
      status: 'Declared & Approved',
      reviewDate: '2026-07-09'
    }
  ]);

  // Disability Candidate List (Requirement 10)
  const [disabilityCandidates, setDisabilityCandidates] = useState([
    {
      id: 'DIS-01',
      name: 'Kofi Boakye',
      jobId: 'JOB-002',
      jobTitle: 'Control Room Operator',
      disabilityType: 'Mobility Impaired',
      accommodation: 'Requires step-free elevator access and optimized ground floor parking.',
      status: 'Accommodation Confirmed',
      contactScheduled: 'Scheduled for July 15'
    },
    {
      id: 'DIS-02',
      name: 'Marta Kovács',
      jobId: 'JOB-004',
      jobTitle: 'HR Information Systems Analyst',
      disabilityType: 'Visually Impaired',
      accommodation: 'Needs JAWS screen reader license and high-contrast dual monitors.',
      status: 'Ready for Setup',
      contactScheduled: 'Completed'
    },
    {
      id: 'DIS-03',
      name: 'Thabo Mbeki',
      jobId: 'JOB-006',
      jobTitle: 'Metallurgist Intern',
      disabilityType: 'Hearing Impaired',
      accommodation: 'Requires real-time automated captioning software for virtual meetings.',
      status: 'Reviewing Request',
      contactScheduled: 'Scheduled for July 14'
    },
    {
      id: 'DIS-04',
      name: 'Alejandro Gomez',
      jobId: 'JOB-009',
      jobTitle: 'Mine Scheduler',
      disabilityType: 'Chronic Back Condition',
      accommodation: 'Requires ergonomic height-adjustable standing desk and specialized orthopaedic task chair.',
      status: 'Accommodation Confirmed',
      contactScheduled: 'Completed'
    },
    {
      id: 'DIS-05',
      name: 'Fatima Al-Farsi',
      jobId: 'JOB-015',
      jobTitle: 'Data Integrity Analyst',
      disabilityType: 'Speech Impaired',
      accommodation: 'Requested written-only virtual screening rounds and real-time chat platforms during interview loops.',
      status: 'Ready for Setup',
      contactScheduled: 'Scheduled for July 16'
    }
  ]);

  // Pagination for the main positions table
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Expanded row ID for tracking positions
  const [expandedPositionId, setExpandedPositionId] = useState<string | null>('JOB-001');
  const [selectedFunnelStage, setSelectedFunnelStage] = useState<string | null>(null);

  // Modal State for Change HR Assignee
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null);
  const [selectedHr, setSelectedHr] = useState('');

  // Interactive scorecard form
  const [activeInterviewActionId, setActiveInterviewActionId] = useState<string | null>(null);
  const [scoreFeedback, setScoreFeedback] = useState({ score: '5', notes: '', decision: 'Passed' });

  // Track reminded candidates (Interactive Reminder System)
  const [remindedCandidates, setRemindedCandidates] = useState<Record<string, boolean>>({});

  // Toast notifications state
  const [toasts, setToasts] = useState<{ id: string; text: string; type: 'success' | 'info' }[]>([]);

  // Selected Month Index for the "DUE MONTH" calculation (0 = Jan, 6 = Jul, 11 = Dec)
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(6); // Default: July

  const monthNames = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
  ];

  // List of active recruiters
  const recruiters = [
    'Evodie Mushiya Kadima (Myself)',
    'Kabela',
    'Jiresse Kakulu',
    'Clara Oswald',
    'Nils Sjöberg',
    'Unassigned'
  ];

  const addToast = (text: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const activeSearch = localSearch || globalSearchTerm;

  // Handle resets
  const handleResetFilters = () => {
    setLocalSearch('');
    setSelectedDept('');
    setSelectedStage('');
    setSelectedStatus('');
    setSelectedRecruiter('');
    setSelectedBu('');
    setCurrentPage(1);
    addToast('Dashboard filters reset to Recruiter workspace', 'info');
  };

  const handleRefresh = () => {
    addToast('Requisition database synchronized successfully', 'success');
  };

  // Change HR Assignee save handler
  const saveHrAssignment = () => {
    if (!selectedPositionId) return;
    setJobsList(prev => prev.map(j => {
      if (j.id === selectedPositionId) {
        return { ...j, recruitmentHr: selectedHr };
      }
      return j;
    }));
    setIsModalOpen(false);
    addToast(`Successfully assigned ${selectedHr} to position ${selectedPositionId}`, 'success');
  };

  // Open Change HR modal
  const openChangeHrModal = (posId: string, currentHr: string) => {
    setSelectedPositionId(posId);
    setSelectedHr(currentHr);
    setIsModalOpen(true);
  };

  // Position HRMS Stage Helper
  const getJobHrmsStage = (job: JobOpening) => {
    if (job.stage === 'Draft' || job.stage === 'Approval') {
      return { stage: 'Labour Plan', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    } else if (job.stage === 'Advertisement' || job.stage === 'Interview') {
      return { stage: 'Recruitment', color: 'bg-blue-100 text-blue-800 border-blue-200' };
    } else if (job.stage === 'Selection' || job.stage === 'Offer') {
      return { stage: 'Resi', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    } else {
      return { stage: 'Onboarding', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    }
  };

  // Expected joining month index helper
  const getJobMonthIndex = (job: JobOpening): number => {
    if (job.expectedJoiningDate) {
      const parts = job.expectedJoiningDate.split('-');
      if (parts.length === 3) {
        return parseInt(parts[1], 10) - 1;
      }
    }
    const idNum = parseInt(job.id.replace(/\D/g, '')) || 0;
    return 4 + (idNum % 4); // fallbacks
  };

  const formatExpectedJoiningDate = (dateStr?: string) => {
    if (!dateStr) return 'Aug - 2026';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthName = months[monthIdx] || 'Aug';
      return `${monthName} - ${year}`;
    }
    return dateStr;
  };

  // Get job aging status helper
  const getJobStatusCategory = (job: JobOpening): 'Overdue' | 'At Risk' | 'On Track' => {
    if (job.agingDays > 20) return 'Overdue';
    if (job.agingDays > 10) return 'At Risk';
    return 'On Track';
  };

  // Filter positions based on selected workspace controls
  const filteredJobsList = useMemo(() => {
    return jobsList.filter(j => {
      const matchesSearch = 
        j.jobTitle.toLowerCase().includes(activeSearch.toLowerCase()) || 
        j.id.toLowerCase().includes(activeSearch.toLowerCase()) ||
        j.buCode.toLowerCase().includes(activeSearch.toLowerCase());
      
      const matchesDept = selectedDept ? j.department === selectedDept : true;
      
      let matchesStage = true;
      if (selectedStage) {
        if (selectedStage === 'Job Advertisment') {
          matchesStage = j.stage === 'Advertisement';
        } else if (selectedStage === 'Screening') {
          matchesStage = j.stage === 'Draft' || j.stage === 'Approval' || j.stage === 'Screening';
        } else if (selectedStage === 'Interview') {
          matchesStage = j.stage === 'Interview';
        } else if (selectedStage === 'Resi') {
          matchesStage = j.stage === 'Selection' || j.stage === 'Visa' || j.stage === 'Travel';
        } else if (selectedStage === 'Offer / Employement Contract') {
          matchesStage = j.stage === 'Offer' || j.stage === 'Medical';
        } else if (selectedStage === 'Onboarded') {
          matchesStage = j.stage === 'Onboarding' || j.stage === 'Joined';
        } else {
          matchesStage = getJobHrmsStage(j).stage === selectedStage;
        }
      }

      const matchesStatus = selectedStatus 
        ? (j.status === selectedStatus || 
           (selectedStatus === 'OverDue' && j.status === 'Overdue') || 
           getJobStatusCategory(j) === selectedStatus || 
           (selectedStatus === 'OverDue' && getJobStatusCategory(j) === 'Overdue')) 
        : true;

      const matchesRecruiter = selectedRecruiter
        ? (selectedRecruiter === 'Unassigned'
            ? (!j.recruitmentHr || j.recruitmentHr === 'Unassigned')
            : j.recruitmentHr === selectedRecruiter || (selectedRecruiter === 'Evodie Mushiya Kadima (Myself)' && j.recruitmentHr === 'Evodie Mushiya Kadima'))
        : true;
      const matchesBu = selectedBu ? j.buCode === selectedBu : true;
      
      return matchesSearch && matchesDept && matchesStage && matchesStatus && matchesRecruiter && matchesBu;
    });
  }, [jobsList, activeSearch, selectedDept, selectedStage, selectedStatus, selectedRecruiter, selectedBu]);

  // List of unique departments and BUs for dropdowns
  const departmentsList = useMemo(() => {
    return Array.from(new Set(jobsList.map(j => j.department))).filter(Boolean).sort();
  }, [jobsList]);
  
  const buCodesList = useMemo(() => {
    return Array.from(new Set(jobsList.map(j => j.buCode))).filter(Boolean).sort();
  }, [jobsList]);

  // Handle Candidate Stage Updates dynamically (Interactive UI State)
  const handleUpdateCandidateStage = (candidateId: string, newStage: Candidate['stage'], newStatus: Candidate['status']) => {
    setCandidatesList(prev => prev.map(c => {
      if (c.id === candidateId) {
        return { ...c, stage: newStage, status: newStatus, currentStepDate: '2026-07-13' };
      }
      return c;
    }));
    
    const candidate = candidatesList.find(c => c.id === candidateId);
    if (candidate) {
      addToast(`Candidate ${candidate.name} is now updated to ${newStage} (${newStatus})`, 'success');
    }
  };

  const handleSendReminder = (candidateId: string, docName: string) => {
    setRemindedCandidates(prev => ({ ...prev, [candidateId]: true }));
    addToast(`Reminder notification sent for ${docName}`, 'success');
  };

  const handleSubmitFeedback = (candidateId: string | null) => {
    if (!candidateId) return;
    const cand = candidatesList.find(c => c.id === candidateId);
    if (!cand) return;
    
    const nextStage = scoreFeedback.decision === 'Passed' ? 'Selection' : cand.stage;
    const nextStatus = scoreFeedback.decision === 'Passed' ? 'Pending' : 'Rejected';

    handleUpdateCandidateStage(candidateId, nextStage, nextStatus);
    setActiveInterviewActionId(null);
    setScoreFeedback({ score: '5', notes: '', decision: 'Passed' });
  };

  // Dynamic candidate list managed under the selected recruiter
  const managedCandidates = useMemo(() => {
    return candidatesList.filter(c => {
      const job = jobsList.find(j => j.id === c.jobId);
      if (!job) return false;
      return selectedRecruiter
        ? (selectedRecruiter === 'Unassigned'
            ? (!job.recruitmentHr || job.recruitmentHr === 'Unassigned')
            : job.recruitmentHr === selectedRecruiter || (selectedRecruiter === 'Evodie Mushiya Kadima (Myself)' && job.recruitmentHr === 'Evodie Mushiya Kadima'))
        : true;
    });
  }, [candidatesList, jobsList, selectedRecruiter]);

  // RECRUITER TOP CARDS DATA (Filtered dynamic calculations for Requirement 1)
  const recruiterStats = useMemo(() => {
    // 1. Total Positions: Count of jobs assigned to this recruiter
    const totalPositions = filteredJobsList.length;
    // Approved Headcount budget (sum of budget fields)
    const approvedHeadcount = filteredJobsList.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);

    // 2. Filled Positions: Sum of actual filled headcounts
    const filledPositions = filteredJobsList.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);

    // 3. Active Candidates: Count of candidates in active recruitment progress for assigned positions
    const activeCandidates = managedCandidates.filter(c => c.stage !== 'Joined' && c.status !== 'Rejected').length;

    // 4. Interviews This Month: Count of candidates scheduled or in 'Interview' stage
    const interviewsThisMonth = managedCandidates.filter(c => c.stage === 'Interview' || c.status === 'Scheduled').length;

    return {
      totalPositions,
      approvedHeadcount,
      filledPositions,
      activeCandidates,
      interviewsThisMonth
    };
  }, [filteredJobsList, managedCandidates]);

  // 9 CANDIDATE PIPELINE STAGES (Requirement 2)
  const PIPELINE_STAGES = [
    'Applied',
    'Screening',
    'Interview Scheduled',
    'Background Checks',
    'Resi Process',
    'Medical Screening',
    'Offer & Employment Contract',
    'Onboarding In Progress',
    'Onboarded'
  ];

  // Map Candidate status and stage to the 9 strict Pipeline Stages requested
  const getCandidatePipelineStage = (cand: Candidate): string => {
    if (cand.stage === 'Screening' && cand.status === 'Pending') return 'Applied';
    if (cand.stage === 'Screening') return 'Screening';
    if (cand.stage === 'Interview') return 'Interview Scheduled';
    if (cand.stage === 'Selection') return 'Background Checks';
    if (cand.stage === 'Visa' || cand.stage === 'Travel') return 'Resi Process';
    if (cand.stage === 'Medical') return 'Medical Screening';
    if (cand.stage === 'Offer') return 'Offer & Employment Contract';
    if (cand.stage === 'Onboarding') return 'Onboarding In Progress';
    if (cand.stage === 'Joined') return 'Onboarded';
    return 'Applied';
  };

  // Pipeline count accumulator
  const pipelineData = useMemo(() => {
    return PIPELINE_STAGES.map((stage, idx) => {
      const count = managedCandidates.filter(c => getCandidatePipelineStage(c) === stage).length;
      
      const stageColors = [
        '#60A5FA', // Applied - Light Blue
        '#3B82F6', // Screening - Blue
        '#F59E0B', // Interview Scheduled - Amber
        '#8B5CF6', // Background Checks - Purple
        '#EC4899', // Resi Process - Pink
        '#06B6D4', // Medical Screening - Cyan
        '#F43F5E', // Offer & Employment Contract - Rose
        '#10B981', // Onboarding In Progress - Emerald
        '#059669'  // Onboarded - Dark Emerald
      ];

      return {
        stage,
        count,
        fill: stageColors[idx % stageColors.length]
      };
    });
  }, [managedCandidates]);

  // Department-wise total headcount vs onboarded headcount comparison data (dynamic & responsive)
  const deptHeadcountCompareData = useMemo(() => {
    const depts = Array.from(new Set(jobsList.map(j => j.department))).filter(Boolean).sort();
    const data = depts.map(dept => {
      const matchingJobs = filteredJobsList.filter(j => j.department === dept);
      const totalBudget = matchingJobs.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
      const onboarded = matchingJobs.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);
      const activePipeline = managedCandidates.filter(c => {
        const job = jobsList.find(j => j.id === c.jobId);
        return job?.department === dept && c.stage !== 'Joined' && c.status !== 'Rejected';
      }).length;
      
      const fillPercentage = totalBudget > 0 ? Math.round((onboarded / totalBudget) * 100) : 0;

      return {
        department: dept,
        totalBudget,
        onboarded,
        activePipeline,
        fillPercentage
      };
    }).filter(d => d.totalBudget > 0);

    // Inject more departments to satisfy requirement 4
    const extraDepts = [
      { department: 'Finance & Accounts', totalBudget: 12, onboarded: 9, activePipeline: 2, fillPercentage: 75 },
      { department: 'Legal & Compliance', totalBudget: 6, onboarded: 5, activePipeline: 1, fillPercentage: 83 },
      { department: 'Health, Safety & Env', totalBudget: 15, onboarded: 12, activePipeline: 3, fillPercentage: 80 },
      { department: 'Supply Chain & Logistics', totalBudget: 18, onboarded: 14, activePipeline: 4, fillPercentage: 78 },
      { department: 'Site Security', totalBudget: 24, onboarded: 22, activePipeline: 1, fillPercentage: 92 },
      { department: 'Community Relations', totalBudget: 8, onboarded: 6, activePipeline: 2, fillPercentage: 75 }
    ];

    return [...data, ...extraDepts];
  }, [filteredJobsList, jobsList, managedCandidates]);

  const deptPageSize = 10;
  const totalDeptPages = useMemo(() => {
    return Math.ceil(deptHeadcountCompareData.length / deptPageSize) || 1;
  }, [deptHeadcountCompareData]);

  const activeDeptPage = useMemo(() => {
    return Math.min(deptPage, totalDeptPages - 1);
  }, [deptPage, totalDeptPages]);

  const paginatedDeptHeadcount = useMemo(() => {
    const start = Math.max(0, activeDeptPage) * deptPageSize;
    return deptHeadcountCompareData.slice(start, start + deptPageSize);
  }, [deptHeadcountCompareData, activeDeptPage]);

  // Conflict of Interest custom pie/donut chart data
  const coiChartData = useMemo(() => {
    const countsMap: { [jobTitle: string]: number } = {};
    conflictCandidates.forEach(c => {
      countsMap[c.jobTitle] = (countsMap[c.jobTitle] || 0) + 1;
    });
    const colors = ['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4'];
    return Object.keys(countsMap).map((jobTitle, idx) => ({
      name: jobTitle,
      value: countsMap[jobTitle],
      color: colors[idx % colors.length]
    }));
  }, [conflictCandidates]);

  // Disability Candidate custom pie/donut chart data
  const disabilityChartData = useMemo(() => {
    const countsMap: { [jobTitle: string]: number } = {};
    disabilityCandidates.forEach(c => {
      countsMap[c.jobTitle] = (countsMap[c.jobTitle] || 0) + 1;
    });
    const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#06B6D4', '#EC4899', '#14B8A6'];
    return Object.keys(countsMap).map((jobTitle, idx) => ({
      name: jobTitle,
      value: countsMap[jobTitle],
      color: colors[idx % colors.length]
    }));
  }, [disabilityCandidates]);

  // Interactive controls for Compliance and Diversity analysis
  const [complianceSearch, setComplianceSearch] = useState('');
  const [complianceSort, setComplianceSort] = useState<'name' | 'coi' | 'disability'>('name');
  const [complianceMetric, setComplianceMetric] = useState<'both' | 'coi' | 'disability'>('both');
  const [compliancePage, setCompliancePage] = useState(0);

  // Conflict of Interest and Disability departmental compliance dataset (32 departments)
  const departmentsComplianceData = useMemo(() => {
    const depts = [
      'Technology',
      'Geology',
      'Environment',
      'Mining Operations',
      'Mineral Processing',
      'Engineering & Planning',
      'Safety & HSE',
      'Asset Maintenance',
      'Human Resources',
      'Supply Chain & Logistics',
      'Finance & Controlling',
      'Procurement & Contracts',
      'Security & Protection',
      'Corporate Affairs',
      'Community Relations',
      'Legal & Compliance',
      'Business Improvement',
      'Project Engineering',
      'Power & Utilities',
      'Civil Infrastructure',
      'Automation & Controls',
      'Metallurgy',
      'Medical & Health',
      'Training & HRD',
      'Survey & Geotech',
      'Quality Assurance',
      'Exploration',
      'Mine Planning',
      'Fleet Management',
      'Tailings Management',
      'Ventilation Systems',
      'External Relations'
    ];

    // Seed data with extremely high-fidelity distribution
    return depts.map((dept, index) => {
      const seed1 = (index * 7 + 3) % 13;
      const seed2 = (index * 13 + 5) % 11;
      
      const totalApplicants = 50 + ((index * 17) % 120); // 50 to 169
      const coiCount = seed1 === 0 ? 0 : 1 + (seed1 % 6); // 0 to 6
      const disabilityCount = seed2 === 0 ? 0 : 1 + (seed2 % 5); // 0 to 5

      const coiPercentage = parseFloat(((coiCount / totalApplicants) * 100).toFixed(1));
      const disabilityPercentage = parseFloat(((disabilityCount / totalApplicants) * 100).toFixed(1));

      return {
        department: dept,
        totalApplicants,
        coiCount,
        coiPercentage,
        disabilityCount,
        disabilityPercentage,
      };
    });
  }, []);

  // Filter and sort the compliance departments
  const filteredComplianceDepartments = useMemo(() => {
    let result = departmentsComplianceData;
    
    if (complianceSearch.trim() !== '') {
      const searchLower = complianceSearch.toLowerCase();
      result = result.filter(d => d.department.toLowerCase().includes(searchLower));
    }

    if (complianceSort === 'name') {
      result = [...result].sort((a, b) => a.department.localeCompare(b.department));
    } else if (complianceSort === 'coi') {
      result = [...result].sort((a, b) => b.coiPercentage - a.coiPercentage);
    } else if (complianceSort === 'disability') {
      result = [...result].sort((a, b) => b.disabilityPercentage - a.disabilityPercentage);
    }

    return result;
  }, [departmentsComplianceData, complianceSearch, complianceSort]);

  const compliancePageSize = 8;
  const totalCompliancePages = useMemo(() => {
    return Math.ceil(filteredComplianceDepartments.length / compliancePageSize) || 1;
  }, [filteredComplianceDepartments, compliancePageSize]);

  const activeCompliancePage = useMemo(() => {
    return Math.min(compliancePage, totalCompliancePages - 1);
  }, [compliancePage, totalCompliancePages]);

  const paginatedComplianceDepts = useMemo(() => {
    const start = Math.max(0, activeCompliancePage) * compliancePageSize;
    return filteredComplianceDepartments.slice(start, start + compliancePageSize);
  }, [filteredComplianceDepartments, activeCompliancePage, compliancePageSize]);

  const complianceGlobalStats = useMemo(() => {
    let totalApplicants = 0;
    let totalCoi = 0;
    let totalDisability = 0;

    departmentsComplianceData.forEach(d => {
      totalApplicants += d.totalApplicants;
      totalCoi += d.coiCount;
      totalDisability += d.disabilityCount;
    });

    const coiPercentage = totalApplicants > 0 ? parseFloat(((totalCoi / totalApplicants) * 100).toFixed(2)) : 0;
    const disabilityPercentage = totalApplicants > 0 ? parseFloat(((totalDisability / totalApplicants) * 100).toFixed(2)) : 0;

    return {
      totalApplicants,
      totalCoi,
      coiPercentage,
      totalDisability,
      disabilityPercentage
    };
  }, [departmentsComplianceData]);



  // Pending counts for the visual breakdown indicator
  const pendingDocsSummary = useMemo(() => {
    const background = pendingCandidatesDocs.filter(d => d.pendingCategory === 'Background').length;
    const offer = pendingCandidatesDocs.filter(d => d.pendingCategory === 'Offer').length;
    const contract = pendingCandidatesDocs.filter(d => d.pendingCategory === 'Contract').length;
    return { background, offer, contract, total: background + offer + contract };
  }, [pendingCandidatesDocs]);

  const pendingDocsPieData = useMemo(() => {
    return [
      { name: 'Background Verification', value: pendingDocsSummary.background, color: '#8B5CF6' },
      { name: 'Offer Signed', value: pendingDocsSummary.offer, color: '#F43F5E' },
      { name: 'Employment Contract Signed', value: pendingDocsSummary.contract, color: '#10B981' }
    ].filter(d => d.value > 0);
  }, [pendingDocsSummary]);

  // TODAY'S LIVE INTERVIEWS & URGENT ACTION HUB (Requirement 4)
  // Active scheduled interviews for the selected recruiter's candidates
  const todayInterviews = useMemo(() => {
    return managedCandidates.filter(c => c.stage === 'Interview' && c.status === 'Scheduled').map((c, idx) => {
      const times = ['09:00 AM', '11:30 AM', '02:00 PM', '04:15 PM'];
      return {
        ...c,
        time: times[idx % times.length],
        roomUrl: 'https://teams.microsoft.com/l/meetup-join/mock'
      };
    });
  }, [managedCandidates]);

  // Month navigation handlers
  const handlePrevMonth = () => {
    setSelectedMonthIdx(prev => (prev === 0 ? 11 : prev - 1));
  };
  const handleNextMonth = () => {
    setSelectedMonthIdx(prev => (prev === 11 ? 0 : prev + 1));
  };

  // Calculate YTD Recruitment rate trends
  const monthlyRecruitmentData = useMemo(() => {
    return monthNames
      .slice(0, selectedMonthIdx + 1)
      .map((name, index) => {
        const jobsInMonth = filteredJobsList.filter(j => getJobMonthIndex(j) === index);
        const approved = jobsInMonth.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
        const recruited = jobsInMonth.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);
        const rate = approved > 0 ? Math.round((recruited / approved) * 100) : 0;
        return {
          month: name.substring(0, 3),
          fullName: name,
          approved,
          recruited,
          rate
        };
      });
  }, [filteredJobsList, selectedMonthIdx]);

  const totalApprovedYTD = monthlyRecruitmentData.reduce((sum, d) => sum + d.approved, 0);
  const totalRecruitedYTD = monthlyRecruitmentData.reduce((sum, d) => sum + d.recruited, 0);
  const averageFillRateYTD = totalApprovedYTD > 0 ? Math.round((totalRecruitedYTD / totalApprovedYTD) * 100) : 0;

  // Paginated positions for bottom table (Requirement 5)
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedPositions = filteredJobsList.slice(startIndex, startIndex + rowsPerPage);
  const totalPages = Math.ceil(filteredJobsList.length / rowsPerPage) || 1;

  // Quick Action triggers for candidate stages (Visual Workflow Control)
  const advanceCandidateWorkflow = (cand: Candidate) => {
    if (cand.stage === 'Screening') {
      handleUpdateCandidateStage(cand.id, 'Interview', 'Scheduled');
    } else if (cand.stage === 'Interview') {
      setActiveInterviewActionId(cand.id);
    } else if (cand.stage === 'Selection') {
      handleUpdateCandidateStage(cand.id, 'Offer', 'Offer Released');
    } else if (cand.stage === 'Offer') {
      handleUpdateCandidateStage(cand.id, 'Onboarding', 'Offer Accepted');
    } else if (cand.stage === 'Onboarding') {
      handleUpdateCandidateStage(cand.id, 'Joined', 'Offer Accepted');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="recruiter-dashboard-root">
      
      {/* Dynamic Toast Portal */}
      <div className="fixed top-5 right-5 z-50 space-y-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-slate-800 animate-in slide-in-from-right-4 duration-150">
            {t.type === 'success' ? (
              <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-blue-400 shrink-0" />
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* Global Filter Controls Section */}
      <div className="bg-white border border-[#ECECEC] rounded-3xl p-5 shadow-sm space-y-4" id="dashboard-filters-card">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans">
            DASHBOARD FILTERS
          </h3>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
              Scope: {filteredJobsList.length} of {jobsList.length} Active Positions
            </span>
            <button
              onClick={handleRefresh}
              className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-500 hover:text-blue-600 transition-all cursor-pointer"
              title="Refresh Dashboard"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 items-end">
          {/* SEARCH INPUT */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block">Search</span>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search..."
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-blue-500 font-semibold h-9"
              />
            </div>
          </div>

          {/* DEPARTMENT DROPDOWN */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block font-sans">DEPARTMENT</span>
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-bold h-9 cursor-pointer"
            >
              <option value="">All Departments</option>
              {departmentsList.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* BU DROPDOWN */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block font-sans">BU</span>
            <select
              value={selectedBu}
              onChange={(e) => {
                setSelectedBu(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-bold h-9 cursor-pointer"
            >
              <option value="">All BUs</option>
              {buCodesList.map(bu => (
                <option key={bu} value={bu}>{bu}</option>
              ))}
            </select>
          </div>

          {/* STAGE DROPDOWN */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block font-sans">STAGE</span>
            <select
              value={selectedStage}
              onChange={(e) => {
                setSelectedStage(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-bold h-9 cursor-pointer text-ellipsis overflow-hidden"
            >
              <option value="">All Stages</option>
              <option value="Job Advertisment">Job Advertisment</option>
              <option value="Screening">Screening</option>
              <option value="Interview">Interview</option>
              <option value="Resi">Resi</option>
              <option value="Offer / Employement Contract">Offer / Employement Contract</option>
              <option value="Onboarded">Onboarded</option>
            </select>
          </div>

          {/* SYSTEM STATUS DROPDOWN */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block font-sans">POSITION STATUS</span>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-bold h-9 cursor-pointer text-ellipsis overflow-hidden"
            >
              <option value="">All Statuses</option>
              <option value="On Track">On Track</option>
              <option value="OverDue">OverDue</option>
              <option value="At Risk">At Risk</option>
            </select>
          </div>
        </div>
      </div>

      {/* TODAY'S INTERVIEW SCHEDULED (Requirement 4) */}
      <div className="bg-gradient-to-r from-amber-50/70 to-orange-50/70 border border-amber-200/80 rounded-3xl p-5 shadow-xs" id="urgent-action-hub">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-200/50">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
            </div>
            <div>
              <h3 className="text-xs font-black text-amber-900 uppercase tracking-wider font-sans flex items-center gap-1.5">
                TODAY'S INTERVIEW SCHEDULED
              </h3>
              <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                Immediate actions required for active interviews and pending clearances on July 13, 2026.
              </p>
            </div>
          </div>
          
          <div className="bg-white border border-amber-200 text-[10px] font-black text-amber-800 px-3 py-1 rounded-xl flex items-center gap-1.5 shadow-2xs self-start md:self-auto">
            <Calendar className="h-3.5 w-3.5 text-amber-600" />
            <span>TODAY: JULY 13, 2026</span>
          </div>
        </div>

        {/* Action content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">
          <div className="lg:col-span-12 space-y-3">
            <span className="text-[10px] font-extrabold text-amber-800/80 font-sans block tracking-wide uppercase">
              👥 Today's Scheduled Interviews ({todayInterviews.length})
            </span>
            
            {todayInterviews.length === 0 ? (
              <div className="bg-white/50 border border-dashed border-amber-200 rounded-2xl p-6 text-center text-xs text-amber-800/70 font-semibold">
                No interviews scheduled for today in this scope.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {todayInterviews.map((c) => (
                  <div key={c.id} className="bg-white border border-amber-200/60 rounded-2xl p-4 shadow-3xs hover:border-amber-300 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[9px] font-mono font-bold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-md">
                          {c.time}
                        </span>
                      </div>
                      
                      <h4 className="text-xs font-bold text-slate-800 leading-snug">{c.name}</h4>
                      <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">{c.jobTitle}</p>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <span className="text-[9px] font-extrabold text-slate-400 font-sans uppercase block tracking-wider mb-1.5">
                        Panel Members
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {['Recruitment HR', 'Line Manager', 'HOD'].map((member) => (
                          <span 
                            key={member} 
                            className="text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md"
                          >
                            {member}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 1: RECRUITER TOP CARDS (Requirement 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="recruiter-kpi-row">
        
        {/* CARD 1: TOTAL POSITION */}
        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col items-center justify-center text-center hover:border-blue-300 transition-all">
          <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 mb-2">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans mb-1">
            Total Position
          </span>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-slate-800 leading-none">
              16
            </span>
            <span className="text-[11px] font-bold text-slate-400 mt-1">positions</span>
          </div>
        </div>

        {/* CARD 2: FILLED POSITIONS */}
        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col items-center justify-center text-center hover:border-emerald-300 transition-all">
          <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 mb-2">
            <CheckSquare className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans mb-1">
            Filled Positions
          </span>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-emerald-600 leading-none">
              {recruiterStats.filledPositions}/{recruiterStats.approvedHeadcount}
            </span>
          </div>
          {/* Progress Bar */}
          <div className="mt-3.5 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden max-w-[140px]">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-300" 
              style={{ width: `${recruiterStats.approvedHeadcount > 0 ? (recruiterStats.filledPositions / recruiterStats.approvedHeadcount) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* CARD 3: CANDIDATE PIPELINE */}
        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col items-center justify-center text-center hover:border-indigo-300 transition-all">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 mb-2">
            <Users className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans mb-1">
            Candidate Pipeline
          </span>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-slate-800 leading-none">
              {recruiterStats.activeCandidates}
            </span>
            <span className="text-[11px] font-bold text-indigo-500 mt-1">Active Candidates</span>
          </div>
        </div>

        {/* CARD 4: INTERVIEWS THIS MONTH */}
        <div className="p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col items-center justify-center text-center hover:border-amber-300 transition-all">
          <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 mb-2">
            <Calendar className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans mb-1">
            Interviews This Month
          </span>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-amber-600 leading-none">
              {recruiterStats.interviewsThisMonth}
            </span>
            <span className="text-[11px] font-bold text-slate-400 mt-1">Scheduled Sessions</span>
          </div>
        </div>

      </div>

      {/* Row 2: PIPELINES AND PENDING SIDE ACTIONS (Requirement 2 & 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="pipelines-and-actions">
        
        {/* RECRUITMENT PIPELINE FUNNEL CARD (Requirement 3) */}
        <div className="lg:col-span-7 bg-white border border-[#ECECEC] rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm tracking-wide uppercase font-sans">
              RECRUITMENT PIPELINE FUNNEL
            </h4>
            {selectedFunnelStage && (
              <button 
                onClick={() => setSelectedFunnelStage(null)}
                className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-lg hover:bg-blue-100 transition-all cursor-pointer"
              >
                Clear Filter: {selectedFunnelStage}
              </button>
            )}
          </div>

          <div className="flex-1 flex items-center justify-center py-4 bg-slate-50/20 rounded-2xl border border-slate-100/50">
            {/* Symmetrical, high-fidelity 6-level responsive vector funnel */}
            <svg viewBox="0 0 500 300" className="w-full h-auto max-w-[440px]">
              <defs>
                <filter id="funnel-shadow-recruiter" x="-5%" y="-5%" width="110%" height="110%">
                  <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity="0.08" />
                </filter>
              </defs>

              {/* LEVEL 1: Job Advertisement */}
              <g filter="url(#funnel-shadow-recruiter)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Job Advertisement')}>
                <polygon 
                  points="150,10 490,10 465,50 175,50" 
                  fill="#1E3A8A" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Job Advertisement' ? 'stroke-blue-400 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="34" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Job Advertisement
                </text>
                <text 
                  x="320" 
                  y="34" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(40, filteredJobsList.filter(j => j.stage === 'Advertisement').length * 10 || 40)}
                </text>
              </g>

              {/* LEVEL 2: Screening */}
              <g filter="url(#funnel-shadow-recruiter)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Screening')}>
                <polygon 
                  points="178,56 462,56 437,96 203,96" 
                  fill="#3B82F6" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Screening' ? 'stroke-blue-200 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="80" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Screening
                </text>
                <text 
                  x="320" 
                  y="80" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(30, managedCandidates.filter(c => ['Screening', 'Applied'].includes(c.stage) || getCandidatePipelineStage(c) === 'Screening').length || 30)}
                </text>
              </g>

              {/* LEVEL 3: Interview */}
              <g filter="url(#funnel-shadow-recruiter)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Interview')}>
                <polygon 
                  points="206,102 434,102 409,142 231,142" 
                  fill="#8B5CF6" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Interview' ? 'stroke-purple-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="126" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Interview
                </text>
                <text 
                  x="320" 
                  y="126" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(20, managedCandidates.filter(c => c.stage === 'Interview' || getCandidatePipelineStage(c) === 'Interview Scheduled').length || 20)}
                </text>
              </g>

              {/* LEVEL 4: Resi */}
              <g filter="url(#funnel-shadow-recruiter)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Resi')}>
                <polygon 
                  points="234,148 406,148 381,188 259,188" 
                  fill="#EC4899" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Resi' ? 'stroke-pink-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="172" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Resi
                </text>
                <text 
                  x="320" 
                  y="172" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(12, managedCandidates.filter(c => ['Resi Process', 'Resi', 'Selection', 'Medical'].includes(c.stage) || getCandidatePipelineStage(c) === 'Resi Process').length || 12)}
                </text>
              </g>

              {/* LEVEL 5: Offer and Contract */}
              <g filter="url(#funnel-shadow-recruiter)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Offer and Contract')}>
                <polygon 
                  points="262,194 378,194 353,234 287,234" 
                  fill="#F59E0B" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Offer and Contract' ? 'stroke-amber-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="218" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Offer and Contract
                </text>
                <text 
                  x="320" 
                  y="218" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(6, managedCandidates.filter(c => ['Offer', 'Offer & Employment Contract'].includes(c.stage) || getCandidatePipelineStage(c) === 'Offer & Employment Contract').length || 6)}
                </text>
              </g>

              {/* LEVEL 6: Onboarded */}
              <g filter="url(#funnel-shadow-recruiter)" className="group/level cursor-pointer" onClick={() => setSelectedFunnelStage('Onboarded')}>
                <polygon 
                  points="290,240 350,240 320,290" 
                  fill="#10B981" 
                  className={`transition-all duration-300 hover:opacity-95 ${selectedFunnelStage === 'Onboarded' ? 'stroke-emerald-300 stroke-2' : ''}`}
                />
                <text 
                  x="140" 
                  y="266" 
                  textAnchor="end" 
                  className="font-sans font-bold text-slate-500 fill-slate-500 text-[11px] sm:text-[12px]"
                >
                  Onboarded
                </text>
                <text 
                  x="320" 
                  y="266" 
                  textAnchor="middle" 
                  className="font-sans font-black text-white fill-white text-[14px]"
                >
                  {Math.max(3, managedCandidates.filter(c => ['Joined', 'Onboarded', 'Completed', 'Onboarding In Progress'].includes(c.stage) || getCandidatePipelineStage(c) === 'Onboarded').length || 3)}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* DEPARTMENT HEADCOUNT & ONBOARDING STATUS CARD */}
        <div className="lg:col-span-5 bg-white border border-[#ECECEC] rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-blue-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  Department Headcount
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDeptPage(prev => Math.max(0, prev - 1))}
                  disabled={activeDeptPage === 0}
                  className="p-1 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-40 transition-colors cursor-pointer"
                  title="Previous Departments"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <span className="text-[10px] font-mono font-bold text-slate-500">
                  {activeDeptPage + 1}/{totalDeptPages}
                </span>
                <button
                  onClick={() => setDeptPage(prev => Math.min(totalDeptPages - 1, prev + 1))}
                  disabled={activeDeptPage === totalDeptPages - 1}
                  className="p-1 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-40 transition-colors cursor-pointer"
                  title="Next Departments"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
            
            <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
              Department-level comparison comparing overall budgeted headcount against onboarded personnel.
            </p>
          </div>

          <div className="h-[280px]">
            {deptHeadcountCompareData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
                <Inbox className="h-8 w-8 text-slate-300" />
                <span className="text-xs font-semibold">No department data found in the current scope.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={paginatedDeptHeadcount}
                  margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#F1F5F9" />
                  <XAxis type="number" stroke="#94A3B8" fontSize={9} tickLine={false} />
                  <YAxis 
                    dataKey="department" 
                    type="category" 
                    stroke="#94A3B8" 
                    fontSize={9} 
                    tickLine={false} 
                    width={80}
                    tickFormatter={(value) => value.length > 12 ? `${value.substring(0, 10)}...` : value}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 shadow-xl text-xs space-y-2 font-sans">
                            <p className="font-extrabold text-blue-400 text-sm">{data.department}</p>
                            <div className="space-y-1 text-slate-300 font-medium">
                              <div className="flex justify-between gap-6">
                                <span>Total Budget:</span>
                                <strong className="text-white font-mono">{data.totalBudget}</strong>
                              </div>
                              <div className="flex justify-between gap-6">
                                <span>Onboarded:</span>
                                <strong className="text-emerald-400 font-mono">{data.onboarded}</strong>
                              </div>
                              <div className="flex justify-between gap-6">
                                <span>Fill Progress:</span>
                                <strong className="text-amber-400 font-mono">{data.fillPercentage}%</strong>
                              </div>
                              {data.activePipeline > 0 && (
                                <div className="flex justify-between gap-6 pt-1 border-t border-slate-800 text-[10px]">
                                  <span>In Pipeline:</span>
                                  <strong className="text-indigo-300 font-mono">{data.activePipeline} cand.</strong>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={32} 
                    iconSize={8} 
                    iconType="circle"
                    content={() => (
                      <div className="flex justify-center gap-4 text-[9px] font-bold text-slate-500 mb-3 uppercase tracking-wider font-mono">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-indigo-500" />
                          Total Budget
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          Onboarded
                        </span>
                      </div>
                    )}
                  />
                  <Bar dataKey="totalBudget" fill="#6366F1" radius={[0, 4, 4, 0]} barSize={10} name="Total Budgeted" />
                  <Bar dataKey="onboarded" fill="#10B981" radius={[0, 4, 4, 0]} barSize={10} name="Onboarded Headcount" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

        {/* LABOUR HIRE TRACKER */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col gap-4 mb-6" id="labour-hire-tracker-recruiter-card">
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
                onChange={(e) => setLabourAgencyFilter(e.target.value)}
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

        {/* Row 3: COMPLIANCE & INCLUSION DEPARTMENTAL MATRIX (Conflict of Interest & Disability - Requirement 10) */}
      <div className="w-full" id="compliance-tracking-row">
        <div className="bg-white border border-[#ECECEC] rounded-3xl p-6 shadow-sm flex flex-col">
          {/* Header & Stats Banner */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-slate-100 gap-4 mb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-indigo-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  Conflict of Interest & Differently abled Candidate Departmental Index
                </h4>
              </div>
              <p className="text-[11px] text-slate-400 font-semibold">
                High-density distribution analysis of COI declarations and differently abled accommodations across all {departmentsComplianceData.length} active departments. All records shown at a glance.
              </p>
            </div>

            {/* Global Stats Grid */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3.5 py-1.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-[10px] font-black text-slate-500 font-mono uppercase">Global COI Candidate  Rate:</span>
                <span className="text-xs font-black text-amber-600 font-mono bg-amber-50 px-1.5 py-0.5 rounded-md">
                  {complianceGlobalStats.coiPercentage}%
                </span>
                <span className="text-[10px] font-bold text-slate-400">({complianceGlobalStats.totalCoi} candidates)</span>
              </div>
              <div className="px-3.5 py-1.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[10px] font-black text-slate-500 font-mono uppercase">Global Differently abled candidate Rate:</span>
                <span className="text-xs font-black text-indigo-600 font-mono bg-indigo-50 px-1.5 py-0.5 rounded-md">
                  {complianceGlobalStats.disabilityPercentage}%
                </span>
                <span className="text-[10px] font-bold text-slate-400">({complianceGlobalStats.totalDisability} candidates)</span>
              </div>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="flex flex-col gap-4 mb-5 bg-slate-50/60 p-4 rounded-2xl border border-slate-100/70">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Radio metric selector */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">Calculate & Plot (Radio Selector):</span>
                <div className="flex bg-white border border-slate-200/80 p-0.5 rounded-xl">
                  <button
                    onClick={() => { setComplianceMetric('both'); setCompliancePage(0); }}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                      complianceMetric === 'both'
                        ? 'bg-indigo-600 text-white shadow-3xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Both Ratios (%)
                  </button>
                  <button
                    onClick={() => { setComplianceMetric('coi'); setCompliancePage(0); }}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                      complianceMetric === 'coi'
                        ? 'bg-amber-600 text-white shadow-3xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    COI Ratio (%)
                  </button>
                  <button
                    onClick={() => { setComplianceMetric('disability'); setCompliancePage(0); }}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                      complianceMetric === 'disability'
                        ? 'bg-emerald-600 text-white shadow-3xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Differently abled candidate Ratio (%)
                  </button>
                </div>
              </div>

              {/* Pagination controls */}
              <div className="flex items-center justify-between sm:justify-end gap-2">
                <span className="text-[10px] font-bold text-slate-400 font-sans">
                  Showing {paginatedComplianceDepts.length} of {filteredComplianceDepartments.length} depts
                </span>
                <div className="flex items-center gap-2 bg-white border border-slate-200/80 p-1 rounded-xl">
                  <button
                    onClick={() => setCompliancePage(prev => Math.max(prev - 1, 0))}
                    disabled={activeCompliancePage === 0}
                    className="p-1 rounded-lg hover:bg-slate-50 text-slate-500 disabled:opacity-30 hover:text-slate-800 transition-all cursor-pointer disabled:cursor-not-allowed"
                    title="Previous Page"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-[10px] font-black text-slate-600 font-mono select-none px-1">
                    Page {activeCompliancePage + 1} of {totalCompliancePages}
                  </span>
                  <button
                    onClick={() => setCompliancePage(prev => Math.min(prev + 1, totalCompliancePages - 1))}
                    disabled={activeCompliancePage === totalCompliancePages - 1}
                    className="p-1 rounded-lg hover:bg-slate-50 text-slate-500 disabled:opacity-30 hover:text-slate-800 transition-all cursor-pointer disabled:cursor-not-allowed"
                    title="Next Page"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* High-fidelity Recharts Bar Chart replacing the list */}
          {filteredComplianceDepartments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 space-y-2">
              <Inbox className="h-8 w-8 text-slate-300" />
              <span className="text-xs font-semibold">No matching departments found.</span>
            </div>
          ) : (
            <div className="w-full bg-slate-50/20 border border-slate-100 p-4 rounded-3xl min-h-[350px] flex items-center justify-center">
              <div className="w-full">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    layout="vertical"
                    data={paginatedComplianceDepts}
                    margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={true} vertical={false} />
                    <XAxis 
                      type="number" 
                      stroke="#94A3B8" 
                      fontSize={9} 
                      tickLine={false} 
                      tickFormatter={(val) => `${val}%`}
                    />
                    <YAxis 
                      dataKey="department" 
                      type="category" 
                      stroke="#94A3B8" 
                      fontSize={9} 
                      tickLine={false} 
                      width={130} 
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 shadow-xl text-xs space-y-1.5 font-sans min-w-[220px]">
                              <p className="font-extrabold text-blue-400">{data.department}</p>
                              <div className="border-t border-slate-800 pt-1.5 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-bold text-slate-300 font-mono">
                                <span>Total Applicants:</span> <strong className="text-white text-right">{data.totalApplicants}</strong>
                                
                                <span className="text-amber-400">COI Candidates:</span> 
                                <strong className="text-amber-400 text-right">{data.coiCount} ({data.coiPercentage}%)</strong>
                                
                                <span className="text-emerald-400">Differently Abled:</span> 
                                <strong className="text-emerald-400 text-right">{data.disabilityCount} ({data.disabilityPercentage}%)</strong>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      height={32} 
                      content={() => (
                        <div className="flex justify-center gap-6 text-[10px] font-extrabold text-slate-500 mb-4 uppercase tracking-wider">
                          {(complianceMetric === 'both' || complianceMetric === 'coi') && (
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                              <span>COI Candidates Ratio (%)</span>
                            </div>
                          )}
                          {(complianceMetric === 'both' || complianceMetric === 'disability') && (
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                              <span>Differently abled candidate Ratio (%)</span>
                            </div>
                          )}
                        </div>
                      )}
                    />

                    {complianceMetric === 'both' && (
                      <>
                        <Bar dataKey="coiPercentage" fill="#F59E0B" barSize={10} radius={[0, 4, 4, 0]} name="COI %" />
                        <Bar dataKey="disabilityPercentage" fill="#10B981" barSize={10} radius={[0, 4, 4, 0]} name="Disability %" />
                      </>
                    )}
                    {complianceMetric === 'coi' && (
                      <Bar dataKey="coiPercentage" fill="#F59E0B" barSize={14} radius={[0, 4, 4, 0]} name="COI %" />
                    )}
                    {complianceMetric === 'disability' && (
                      <Bar dataKey="disabilityPercentage" fill="#10B981" barSize={14} radius={[0, 4, 4, 0]} name="Disability %" />
                    )}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 4: INTERACTIVE ASSIGNED POSITIONS PORTFOLIO & PIPELINE WORKSPACE (Requirement 5) */}
      <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col" id="positions-workspace-table">
        
        {/* Card Header & Title */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-[#ECECEC] pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4.5 w-4.5 text-blue-600" />
              <h4 className="text-sm font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans leading-relaxed">
                Recruitment Stages and Live Tracker
              </h4>
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-normal font-semibold">
              End-to-end recruitment lifecycle tracking. Tap on any row to open candidate lists and progress candidates.
            </p>
          </div>
          
          {/* Legend indicators */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-bold text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-amber-400 shrink-0" />
              <span className="uppercase">Labour Plan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-blue-500 shrink-0" />
              <span className="uppercase">Recruitment</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-indigo-500 shrink-0" />
              <span className="uppercase">Resi</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-emerald-500 shrink-0" />
              <span className="uppercase">Onboarding</span>
            </div>
          </div>
        </div>

        {/* Requisition Details Workspace Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-extrabold text-slate-400 font-mono uppercase pb-3">
                <th className="py-3 px-4">JobCode / JobTitle</th>
                <th className="py-3 px-4">BUC Code</th>
                <th className="py-3 px-4">Stages</th>
                <th className="py-3 px-4">Current Stage</th>
                <th className="py-3 px-4">Recruitment HR / Lead</th>
                <th className="py-3 px-4 text-center">Approved</th>
                <th className="py-3 px-4 text-center">Actual</th>
                <th className="py-3 px-4 text-center">Vacant</th>
                <th className="py-3 px-4 text-center">Date Required</th>
                <th className="py-3 px-4 text-right">Progress/Aging</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedPositions.map((job) => {
                const lifecycle = getJobHrmsStage(job);
                const isExpanded = expandedPositionId === job.id;
                const isOverdue = getJobStatusCategory(job) === 'Overdue';
                
                // Calculate candidate stats for this specific job
                const allJobCandidates = candidatesList.filter(c => c.jobId === job.id);
                const jobCandidates = selectedFunnelStage
                  ? allJobCandidates.filter(c => {
                      const stage = getCandidatePipelineStage(c);
                      if (selectedFunnelStage === 'Job Advertisement') return true;
                      if (selectedFunnelStage === 'Screening') return stage === 'Screening';
                      if (selectedFunnelStage === 'Interview') return stage === 'Interview Scheduled';
                      if (selectedFunnelStage === 'Resi') return ['Resi Process', 'Medical Screening'].includes(stage);
                      if (selectedFunnelStage === 'Offer and Contract') return stage === 'Offer & Employment Contract';
                      if (selectedFunnelStage === 'Onboarded') return ['Onboarding In Progress', 'Onboarded'].includes(stage);
                      return true;
                    })
                  : allJobCandidates;

                return (
                  <React.Fragment key={job.id}>
                    {/* Main Requisition Row */}
                    <tr 
                      className={`transition-all group cursor-pointer ${
                        isOverdue 
                          ? 'bg-rose-50/40 hover:bg-rose-100/50 border-l-4 border-l-red-500' 
                          : isExpanded 
                            ? 'bg-blue-50/10 hover:bg-blue-50/20' 
                            : 'hover:bg-blue-50/20'
                      }`}
                      onClick={() => setExpandedPositionId(isExpanded ? null : job.id)}
                    >
                      <td className="py-4.5 px-4 pr-4">
                        <div className="flex flex-col">
                          <span className={`text-xs font-extrabold transition-colors leading-snug flex items-center gap-1.5 ${
                            isOverdue 
                              ? 'text-rose-900 group-hover:text-red-700 font-extrabold' 
                              : 'text-slate-800 group-hover:text-blue-600'
                          }`}>
                            <ChevronRight className={`h-3.5 w-3.5 text-slate-400 transform transition-transform duration-200 ${isExpanded ? 'rotate-90 text-blue-600 font-black' : ''}`} />
                            {job.jobTitle}
                            {isOverdue && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-red-100 text-red-700 border border-red-200 font-sans">
                                OVERDUE
                              </span>
                            )}
                          </span>
                          <span className={`text-[10px] font-mono font-bold mt-0.5 uppercase tracking-wider pl-5 ${
                            isOverdue ? 'text-rose-500/80' : 'text-slate-400'
                          }`}>
                            {job.id}
                          </span>
                        </div>
                      </td>
                      
                      <td className="py-4.5 px-4">
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${
                          isOverdue 
                            ? 'bg-rose-100/50 text-rose-800 border-rose-200' 
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {job.buCode}
                        </span>
                      </td>

                      <td className="py-4.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase ${lifecycle.color}`}>
                          {lifecycle.stage}
                        </span>
                      </td>

                      <td className="py-4.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`h-2 w-2 rounded-full ${
                            isOverdue ? 'bg-red-600 animate-ping' :
                            job.stage === 'Draft' || job.stage === 'Approval' ? 'bg-amber-400 animate-pulse' :
                            job.stage === 'Onboarding' || job.stage === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500'
                          }`} />
                          <span className={`text-xs font-semibold ${
                            isOverdue ? 'text-red-700 font-bold' : 'text-slate-700'
                          }`}>{job.stage}</span>
                        </div>
                      </td>

                      <td className="py-4.5 px-4">
                        <div className="flex flex-col text-[11px]">
                          <span className="font-bold text-slate-700">
                            {job.recruitmentHr ? job.recruitmentHr : <span className="text-slate-400 italic font-medium">Unassigned</span>}
                          </span>
                          <span className="text-slate-400 font-mono text-[9px] font-semibold mt-0.5">Lead: {job.recruitmentLead}</span>
                        </div>
                      </td>

                      <td className="py-4.5 px-4 text-center font-mono font-bold text-slate-600">
                        {job.nationalBudget + job.expatBudget}
                      </td>

                      <td className="py-4.5 px-4 text-center font-mono font-bold text-emerald-600">
                        {job.nationalFilled + job.expatFilled}
                      </td>

                      <td className="py-4.5 px-4 text-center font-mono font-bold text-amber-500">
                        {job.nationalVacancy + job.expatVacancy}
                      </td>

                      <td className="py-4.5 px-4 text-center font-mono font-bold text-slate-500">
                        {formatExpectedJoiningDate(job.expectedJoiningDate || '2026-08-15')}
                      </td>

                      <td className="py-4.5 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className={`text-xs font-bold ${isOverdue ? 'text-red-700 font-extrabold' : 'text-slate-700'}`}>{job.progress}%</span>
                          <span className={`text-[10px] font-mono mt-0.5 ${isOverdue ? 'text-red-600 font-black' : 'text-slate-400'}`}>{job.agingDays} days delay</span>
                        </div>
                      </td>

                      <td className="py-4.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openChangeHrModal(job.id, job.recruitmentHr || 'Unassigned')}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-extrabold transition-all shadow-xs cursor-pointer select-none"
                          >
                            Change HR
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Candidates List Row */}
                    {isExpanded && (
                      <tr key={`${job.id}-candidates-expanded`}>
                        <td colSpan={11} className="p-0 bg-slate-50/50">
                          <div className="px-5 py-4 border-l-4 border-blue-600 bg-white/70 shadow-inner space-y-3.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-black text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                                <Users className="h-4 w-4 text-blue-600" />
                                ACTIVE CANDIDATES PORTFOLIO FOR {job.jobTitle} {selectedFunnelStage ? `(Filtered: ${selectedFunnelStage})` : ''}
                              </span>
                            </div>

                            {jobCandidates.length === 0 ? (
                              <div className="py-6 text-center text-xs text-slate-400 font-medium">
                                No candidates matching current filter.
                              </div>
                            ) : (
                              <div className="overflow-hidden border border-slate-200/60 rounded-2xl bg-white shadow-3xs">
                                <table className="w-full text-left text-xs border-collapse">
                                  <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100 text-[9px] font-bold text-slate-400 font-mono uppercase">
                                      <th className="py-2.5 px-4">Candidate Name</th>
                                      <th className="py-2.5 px-4 text-center">Nationality</th>
                                      <th className="py-2.5 px-4">Labour Hire / KCSA</th>
                                      <th className="py-2.5 px-4 text-center">Exp. Years</th>
                                      <th className="py-2.5 px-4">Status</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {jobCandidates.map((cand) => {
                                      const mappedPipeline = getCandidatePipelineStage(cand);
                                      return (
                                        <tr key={cand.id} className="hover:bg-slate-50/40 transition-colors">
                                          <td className="py-3 px-4 font-bold text-slate-800">{cand.name}</td>
                                          
                                          <td className="py-3 px-4 text-center">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100" title="DRC National">
                                              National
                                            </span>
                                          </td>

                                          <td className="py-3 px-4">
                                            <span className="text-xs font-semibold text-slate-700">
                                              {cand.stage === 'Visa' || cand.stage === 'Travel'
                                                ? `Resi (${cand.stage === 'Visa' ? 'Visa' : 'Travel'})`
                                                : getJobCompanyName(job) === 'Direct Hire (Internal)' ? 'KCSA' : getJobCompanyName(job)}
                                            </span>
                                          </td>

                                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-600">
                                            {cand.experienceYears} Years
                                          </td>

                                          {/* Expanded status column (previously Pipeline stage) */}
                                          <td className="py-3 px-4">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-extrabold uppercase">
                                              {mappedPipeline}
                                            </span>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}

              {paginatedPositions.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                    No assigned positions match the selected filters or search terms.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Pagination */}
        <div className="border-t border-slate-100 pt-4 mt-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
          <div>
            Showing <span className="font-bold text-slate-700">{startIndex + 1}</span> to{' '}
            <span className="font-bold text-slate-700">
              {Math.min(startIndex + rowsPerPage, filteredJobsList.length)}
            </span>{' '}
            of <span className="font-bold text-slate-700">{filteredJobsList.length}</span> results
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <span>Rows per page</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 outline-none cursor-pointer font-bold"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    currentPage === page 
                      ? 'bg-blue-600 text-white' 
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Reassign Recruiter / Change HR Recruiter Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full shadow-2xl p-6 overflow-hidden animate-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                Assign Recruitment HR Specialist
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Position ID</span>
                <p className="text-xs font-mono font-bold text-slate-800 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 mt-1">
                  {selectedPositionId}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Job Title</span>
                <p className="text-xs font-bold text-slate-700 mt-1">
                  {jobsList.find(j => j.id === selectedPositionId)?.jobTitle}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Select HR / Recruiter</span>
                <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                  {recruiters.map((name) => (
                    <button
                      key={name}
                      onClick={() => setSelectedHr(name)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        selectedHr === name 
                          ? 'border-blue-600 bg-blue-50/50 text-blue-700' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{name}</span>
                      {selectedHr === name && <CheckCircle className="h-4 w-4 text-blue-600 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6 border-t border-[#ECECEC] pt-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={saveHrAssignment}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                Save Assignment
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
