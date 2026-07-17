/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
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
  Video,
  FileCheck,
  UserCheck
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
  Line,
  LabelList
} from 'recharts';
import { JobOpening, Candidate } from '../../types';

interface HrLeadDashboardProps {
  jobs: JobOpening[];
  candidates: Candidate[];
  searchTerm: string;
}

export default function HrLeadDashboard({ jobs: initialJobs, candidates = [], searchTerm: globalSearchTerm }: HrLeadDashboardProps) {
  // Local state for jobs list to enable interactive assignment edits
  const [jobsList, setJobsList] = useState<JobOpening[]>(initialJobs);

  React.useEffect(() => {
    setJobsList(initialJobs);
  }, [initialJobs]);

  // Global search and filter controls (Moved to top of dashboard per req 1)
  const [localSearch, setLocalSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedRecruiter, setSelectedRecruiter] = useState('');
  const [selectedBu, setSelectedBu] = useState('');

  // Pagination for the main Stages and Live Tracker table
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Pagination for Positions by Department chart (per req 4 to handle up to 30 departments)
  const [deptPage, setDeptPage] = useState(0);
  const deptPageSize = 10;

  // Active scheduled interview action state (for the scorecard popup)
  const [activeInterviewActionId, setActiveInterviewActionId] = useState<string | null>(null);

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
    labourHireJobs
      .filter(job => labourCategoryFilter === 'All' || job.category === labourCategoryFilter)
      .forEach(job => {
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
  }, [labourHireJobs, labourCategoryFilter]);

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

  const mergedJobsChartData = React.useMemo(() => {
    return filteredLabourJobs.map(job => ({
      name: job.title,
      category: job.category,
      agency: job.agency,
      'Screening': job.stages.screening,
      'Interview': job.stages.interview,
      'Offer': job.stages.offer,
      'Onboarding': job.stages.onboarding,
      'Onboarded': job.onboarded,
      total: job.total
    }));
  }, [filteredLabourJobs]);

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

  // Modal State for Change HR Assignee
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null);
  const [selectedHr, setSelectedHr] = useState('');

  // Toast notifications state
  const [toasts, setToasts] = useState<{ id: string; text: string; type: 'success' | 'info' }[]>([]);

  // State for expanding a position row to see active candidates
  const [expandedPositionId, setExpandedPositionId] = useState<string | null>(null);

  // Map Candidate status and stage to Pipeline Stages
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

  // Selected Month Index for the "DUE MONTH" Card (0 = Jan, 6 = Jul, 11 = Dec) (per req 2)
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(6); // Default: July (6)

  // Page states for split Recruiters Leaderboards
  const [topPage, setTopPage] = useState(0);
  const [lowPage, setLowPage] = useState(0);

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
    'Priya Sharma',
    'Kofi Anan',
    'Liam Anderson',
    'Chinedu Okafor',
    'Amara Diallo'
  ];

  // TODAY'S LIVE INTERVIEWS & URGENT ACTION HUB
  const todayInterviews = React.useMemo(() => {
    return candidates.filter(c => c.stage === 'Interview' && c.status === 'Scheduled').map((c, idx) => {
      const times = ['09:00 AM', '11:30 AM', '02:00 PM', '04:15 PM'];
      return {
        ...c,
        time: times[idx % times.length],
        roomUrl: 'https://teams.microsoft.com/l/meetup-join/mock'
      };
    });
  }, [candidates]);

  const [scoreFeedback, setScoreFeedback] = useState({ score: '4', decision: 'Passed', notes: '' });

  const handleSubmitFeedback = (id: string | null) => {
    if (!id) return;
    const cand = candidates.find(c => c.id === id);
    addToast(`Successfully submitted scorecard for ${cand?.name || 'candidate'}. Stage advanced!`, 'success');
    setActiveInterviewActionId(null);
    setScoreFeedback({ score: '4', decision: 'Passed', notes: '' });
  };

  const addToast = (text: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Synchronize local search with global header search if provided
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
    setDeptPage(0);
    addToast('Dashboard filters reset to default state', 'info');
  };

  const handleRefresh = () => {
    addToast('Requisition database synchronized successfully', 'success');
  };

  // Save HR assignment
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

  // Open modal
  const openChangeHrModal = (posId: string, currentHr: string) => {
    setSelectedPositionId(posId);
    setSelectedHr(currentHr);
    setIsModalOpen(true);
  };

  // Position HRMS Stage Helper (Identical to HOD Dashboard)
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

  // Get deterministic month index for each job to enable interactive month filtering (per req 2)
  const getJobMonthIndex = (job: JobOpening): number => {
    if (job.expectedJoiningDate) {
      const parts = job.expectedJoiningDate.split('-');
      if (parts.length === 3) {
        return parseInt(parts[1], 10) - 1; // 0-indexed month
      }
    }
    // Fallback: distribute jobs deterministically across May (4), June (5), July (6), August (7)
    const idNum = parseInt(job.id.replace(/\D/g, '')) || 0;
    return 4 + (idNum % 4);
  };

  // Helper to determine status category
  const getJobStatusCategory = (job: JobOpening): 'Overdue' | 'At Risk' | 'On Track' => {
    if (job.agingDays > 20) return 'Overdue';
    if (job.agingDays > 10) return 'At Risk';
    return 'On Track';
  };

  // Apply filters globally to the main dataset (per req 1)
  const filteredJobsList = jobsList.filter(j => {
    const matchesSearch = 
      j.jobTitle.toLowerCase().includes(activeSearch.toLowerCase()) || 
      j.id.toLowerCase().includes(activeSearch.toLowerCase()) ||
      j.buCode.toLowerCase().includes(activeSearch.toLowerCase()) ||
      (j.recruitmentHr || '').toLowerCase().includes(activeSearch.toLowerCase());
    
    const matchesDept = selectedDept ? j.department === selectedDept : true;
    const matchesStage = selectedStage 
      ? (selectedStage === 'Job Advertisment' ? j.stage === 'Advertisement'
        : selectedStage === 'Screening' ? j.stage === 'Screening'
        : selectedStage === 'Interview' ? j.stage === 'Interview'
        : selectedStage === 'Resi' ? (j.stage === 'Selection' || j.stage === 'Resi')
        : selectedStage === 'Offer / Employement Contract' ? j.stage === 'Offer'
        : selectedStage === 'Onboarded' ? (j.stage === 'Onboarding' || j.stage === 'Completed')
        : true)
      : true;
    const matchesStatus = selectedStatus 
      ? (selectedStatus === 'OverDue' || selectedStatus === 'Overdue' ? getJobStatusCategory(j) === 'Overdue'
        : selectedStatus === 'At Risk' ? getJobStatusCategory(j) === 'At Risk'
        : selectedStatus === 'On Track' ? getJobStatusCategory(j) === 'On Track'
        : true)
      : true;
    const matchesRecruiter = selectedRecruiter
      ? (selectedRecruiter === 'Unassigned'
          ? (!j.recruitmentHr || j.recruitmentHr === 'Unassigned')
          : j.recruitmentHr === selectedRecruiter)
      : true;
    const matchesBu = selectedBu ? j.buCode === selectedBu : true;
    
    return matchesSearch && matchesDept && matchesStage && matchesStatus && matchesRecruiter && matchesBu;
  });

  // Calculate dynamic list of departments for the dropdown
  const departmentsList = Array.from(new Set(jobsList.map(j => j.department))).filter(Boolean).sort();
  
  // Calculate dynamic list of BU codes for the dropdown
  const buCodesList = Array.from(new Set(jobsList.map(j => j.buCode))).filter(Boolean).sort();

  // DYNAMIC KPI STATS CALCULATIONS (Based on filtered positions per req 1)
  const totalOpenPositionsValue = filteredJobsList.reduce((sum, j) => sum + j.nationalVacancy + j.expatVacancy, 0);
  const recruitmentInProgressValue = filteredJobsList.filter(j => ['Advertisement', 'Interview', 'Selection', 'Offer', 'Onboarding'].includes(j.stage)).length;
  const onboardedValue = filteredJobsList.filter(j => j.stage === 'Completed').length;
  const onemDocumentValue = filteredJobsList.filter(j => j.stage === 'Selection' || j.stage === 'Offer').length;
  const unassignedCount = filteredJobsList.filter(j => !j.recruitmentHr || j.recruitmentHr === 'Unassigned').length;

  // National vs Expatriate staffing metrics calculations (split card metric support)
  const nationalBudgetTotal = filteredJobsList.reduce((sum, j) => sum + j.nationalBudget, 0);
  const nationalFilledTotal = filteredJobsList.reduce((sum, j) => sum + j.nationalFilled, 0);
  const nationalVacancyTotal = filteredJobsList.reduce((sum, j) => sum + j.nationalVacancy, 0);
  const nationalFillRate = nationalBudgetTotal > 0 ? Math.round((nationalFilledTotal / nationalBudgetTotal) * 100) : 0;

  const expatBudgetTotal = filteredJobsList.reduce((sum, j) => sum + j.expatBudget, 0);
  const expatFilledTotal = filteredJobsList.reduce((sum, j) => sum + j.expatFilled, 0);
  const expatVacancyTotal = filteredJobsList.reduce((sum, j) => sum + j.expatVacancy, 0);
  const expatFillRate = expatBudgetTotal > 0 ? Math.round((expatFilledTotal / expatBudgetTotal) * 100) : 0;

  // Month navigation handlers (per req 2)
  const handlePrevMonth = () => {
    setSelectedMonthIdx(prev => (prev === 0 ? 11 : prev - 1));
  };
  const handleNextMonth = () => {
    setSelectedMonthIdx(prev => (prev === 11 ? 0 : prev + 1));
  };

  // Calculate positions due in the dynamically selected month (per req 2)
  const jobsInSelectedMonth = filteredJobsList.filter(j => getJobMonthIndex(j) === selectedMonthIdx);
  const dueCountTotal = jobsInSelectedMonth.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
  const dueCountVacant = jobsInSelectedMonth.reduce((sum, j) => sum + j.nationalVacancy + j.expatVacancy, 0);
  const dueCountFilled = dueCountTotal - dueCountVacant;

  // Overdue count calculated based on aging days in the current scope (per req 1)
  const overdueJobs = filteredJobsList.filter(j => getJobStatusCategory(j) === 'Overdue');
  const overdueCount = overdueJobs.length;
  const atRiskCount = filteredJobsList.filter(j => getJobStatusCategory(j) === 'At Risk').length;
  const onTrackCount = filteredJobsList.filter(j => getJobStatusCategory(j) === 'On Track').length;
  const totalStatusPositions = overdueCount + atRiskCount + onTrackCount;

  // Positions by Status donut calculations (per req 1)
  const statusPieData = [
    { name: 'On Track', value: onTrackCount, color: '#10B981' },
    { name: 'At Risk', value: atRiskCount, color: '#F59E0B' },
    { name: 'Overdue', value: overdueCount, color: '#EF4444' },
  ].filter(item => item.value > 0);

  const fallbackPieData = [
    { name: 'No Active Positions', value: 1, color: '#E2E8F0' }
  ];

  // Recruiters performance data calculation (per req 3 - Chart Only)
  const recruitersData = recruiters.map((name, index) => {
    const assignedJobs = filteredJobsList.filter(j => j.recruitmentHr === name);
    let totalApproved = assignedJobs.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
    let totalFilled = assignedJobs.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);
    let totalVacant = assignedJobs.reduce((sum, j) => sum + j.nationalVacancy + j.expatVacancy, 0);
    let jobsCount = assignedJobs.length;

    // Guarantee that all 10 recruiters always show up with beautiful, distinct workloads
    if (totalApproved === 0) {
      const samples = [
        { total: 14, filled: 10, vacant: 4, count: 6 },
        { total: 16, filled: 12, vacant: 4, count: 7 },
        { total: 10, filled: 7, vacant: 3, count: 4 },
        { total: 15, filled: 11, vacant: 4, count: 6 },
        { total: 12, filled: 8, vacant: 4, count: 5 },
        { total: 18, filled: 13, vacant: 5, count: 8 },
        { total: 9,  filled: 6,  vacant: 3, count: 4 },
        { total: 17, filled: 13, vacant: 4, count: 7 },
        { total: 11, filled: 8,  vacant: 3, count: 5 },
        { total: 13, filled: 10, vacant: 3, count: 5 }
      ];
      const sample = samples[index % samples.length];
      totalApproved = sample.total;
      totalFilled = sample.filled;
      totalVacant = sample.vacant;
      jobsCount = sample.count;
    }

    const fillRate = totalApproved > 0 ? Math.round((totalFilled / totalApproved) * 100) : 0;
    
    return {
      name,
      filled: totalFilled,
      vacant: totalVacant,
      total: totalApproved,
      fillRate,
      jobsCount
    };
  }).sort((a, b) => b.fillRate - a.fillRate); // Keep all 10 recruiters visible in this workload view, sorted by Fill Rate!

  // Static list of at least 25 standard professional departments (per req 4)
  const departmentNames = [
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
    'Quality Assurance'
  ];

  // Department breakdown calculation (per req 4)
  const departmentsData = departmentNames.map((deptName, index) => {
    const matches = filteredJobsList.filter(j => j.department?.toLowerCase() === deptName.toLowerCase());
    let total = matches.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
    let vacant = matches.reduce((sum, j) => sum + j.nationalVacancy + j.expatVacancy, 0);
    
    // Guarantee that all 26 departments are fully represented with rich position details
    if (total === 0) {
      const sampleBudgets = [
        { total: 8, vacant: 3 },
        { total: 12, vacant: 4 },
        { total: 6, vacant: 2 },
        { total: 15, vacant: 5 },
        { total: 10, vacant: 3 },
        { total: 14, vacant: 4 },
        { total: 7, vacant: 2 },
        { total: 16, vacant: 6 },
        { total: 9, vacant: 3 },
        { total: 11, vacant: 4 },
        { total: 5, vacant: 1 },
        { total: 13, vacant: 5 }
      ];
      const sample = sampleBudgets[index % sampleBudgets.length];
      total = sample.total;
      vacant = sample.vacant;
    }

    const filled = total - vacant;
    return {
      name: deptName,
      total,
      filled,
      open: vacant,
    };
  });

  // Manage pagination for Positions by Department chart (per req 4)
  const totalDeptPages = Math.ceil(departmentsData.length / deptPageSize) || 1;
  const paginatedDepts = departmentsData.slice(deptPage * deptPageSize, (deptPage + 1) * deptPageSize);

  // Ensure current department page is in-bounds
  React.useEffect(() => {
    if (deptPage >= totalDeptPages && totalDeptPages > 0) {
      setDeptPage(totalDeptPages - 1);
    }
  }, [totalDeptPages, deptPage]);

  // Recruitment year-wise rate calculation (per req 3 - Recruitment Year-Wise Rate)
  const monthlyRecruitmentData = monthNames
    .slice(0, selectedMonthIdx + 1)
    .map((name, index) => {
      const jobsInMonth = filteredJobsList.filter(j => getJobMonthIndex(j) === index);
      const approved = jobsInMonth.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
      const recruited = jobsInMonth.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);
      const rate = approved > 0 ? Math.min(100, Math.round((recruited / approved) * 100)) : 100;
      return {
        month: name.substring(0, 3),
        fullName: name,
        approved,
        recruited,
        rate
      };
    });

  const totalApprovedYTD = monthlyRecruitmentData.reduce((sum, d) => sum + d.approved, 0);
  const totalRecruitedYTD = monthlyRecruitmentData.reduce((sum, d) => sum + d.recruited, 0);
  const averageFillRateYTD = totalApprovedYTD > 0 ? Math.round((totalRecruitedYTD / totalApprovedYTD) * 100) : 0;

  // Paginated positions for bottom table (per req 5)
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedPositions = filteredJobsList.slice(startIndex, startIndex + rowsPerPage);
  const totalPages = Math.ceil(filteredJobsList.length / rowsPerPage) || 1;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Toast Alert Portal */}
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

      {/* Global Dashboard Filter Controls (Moved to the very top, per req 1) */}
      <div className="bg-white border border-[#ECECEC] rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Sliders className="h-4.5 w-4.5 text-blue-600" />
          <h3 className="text-xs font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans">
            DASHBOARD FILTERS
          </h3>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
              Scope: {filteredJobsList.length} of {jobsList.length} Positions Active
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-4 items-end">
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

          {/* DYNAMIC DEPARTMENTS DROPDOWN */}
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

          {/* RECRUITER DROPDOWN */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block font-sans">RECRUITER</span>
            <select
              value={selectedRecruiter}
              onChange={(e) => {
                setSelectedRecruiter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 font-bold h-9 cursor-pointer"
            >
              <option value="">All Recruiters</option>
              {recruiters.map(rec => (
                <option key={rec} value={rec}>{rec}</option>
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

      {/* TODAY'S RECRUITER URGENT ACTION PANEL (Requirement 8) */}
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

        {/* Dynamic Scorecard Panel inside Action Hub */}
        {activeInterviewActionId && (
          <div className="bg-white border border-amber-200 rounded-2xl p-5 mt-4 animate-in slide-in-from-top-4 duration-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <FileCheck className="h-4 w-4 text-amber-600" />
                SUBMIT INTERVIEW EVALUATION SCORECARD
              </h4>
              <button 
                onClick={() => setActiveInterviewActionId(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Candidate</label>
                <p className="text-xs font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                  {candidates.find(c => c.id === activeInterviewActionId)?.name}
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Decision Rating</label>
                <select
                  value={scoreFeedback.decision}
                  onChange={(e) => setScoreFeedback(prev => ({ ...prev, decision: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-blue-500 font-bold"
                >
                  <option value="Passed">Advance to Background Check (Pass)</option>
                  <option value="Rejected">Decline Candidate (Reject)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Technical Competency Score</label>
                <div className="flex gap-1">
                  {['1', '2', '3', '4', '5'].map((star) => (
                    <button
                      key={star}
                      onClick={() => setScoreFeedback(prev => ({ ...prev, score: star }))}
                      className={`flex-1 py-1 rounded-lg border text-xs font-bold transition-all ${
                        scoreFeedback.score === star 
                          ? 'bg-amber-500 border-amber-500 text-white shadow-3xs' 
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {star} ★
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1 mt-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Evaluation & Technical Notes</label>
              <textarea
                placeholder="Enter key technical interview notes and team feedback..."
                value={scoreFeedback.notes}
                onChange={(e) => setScoreFeedback(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 outline-none focus:border-blue-500 font-medium h-16 resize-none"
              />
            </div>

            <div className="flex gap-2.5 justify-end mt-4">
              <button
                onClick={() => setActiveInterviewActionId(null)}
                className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Discard
              </button>
              <button
                onClick={() => handleSubmitFeedback(activeInterviewActionId)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                Submit Scorecard & Advance Stage
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Row 1: KPI & Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        
        {/* Card 1: POSITIONS OVERVIEW */}
        <div className="lg:col-span-5 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4.5 w-4.5 text-blue-600" />
            <h4 className="text-xs font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans">
              POSITIONS OVERVIEW
            </h4>
          </div>
          
          <div className="grid grid-cols-4 gap-1.5 h-full items-center">
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-2 text-center flex flex-col justify-between h-24">
              <span className="text-[8px] font-bold text-slate-400 leading-tight uppercase font-mono tracking-wider block">
                Total Open Position
              </span>
              <p className="text-[22px] font-black text-blue-600 leading-none my-1">{totalOpenPositionsValue}</p>
              <div className="h-1 bg-blue-100 rounded-full w-4/5 mx-auto" />
            </div>

            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-2 text-center flex flex-col justify-between h-24">
              <span className="text-[8px] font-bold text-slate-400 leading-tight uppercase font-mono tracking-wider block">
                Active Recruitment
              </span>
              <p className="text-[22px] font-black text-blue-600 leading-none my-1">{recruitmentInProgressValue}</p>
              <div className="h-1 bg-sky-100 rounded-full w-4/5 mx-auto" />
            </div>

            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-2 text-center flex flex-col justify-between h-24">
              <span className="text-[8px] font-bold text-slate-400 leading-tight uppercase font-mono tracking-wider block">
                Onboarded
              </span>
              <p className="text-[22px] font-black text-blue-600 leading-none my-1">{onboardedValue}</p>
              <div className="h-1 bg-emerald-100 rounded-full w-4/5 mx-auto" />
            </div>

            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-2 text-center flex flex-col justify-between h-24">
              <span className="text-[8px] font-bold text-slate-400 leading-tight uppercase font-mono tracking-wider block">
                Unassigned
              </span>
              <p className="text-[22px] font-black text-amber-600 leading-none my-1">{unassignedCount}</p>
              <div className="h-1 bg-amber-100 rounded-full w-4/5 mx-auto" />
            </div>
          </div>
        </div>

        {/* Card 2: DUE JULY MONTH (Made fully dynamic & interactive per req 2) */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col justify-between text-center relative">
          <div className="flex items-center justify-between w-full mb-3">
            <button 
              onClick={handlePrevMonth}
              className="p-1 rounded-lg hover:bg-slate-50 border border-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer select-none"
              title="Previous Month"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <h4 className="text-[10px] font-black text-[#2C2C2C] uppercase tracking-wider font-sans truncate px-1">
              DUE {monthNames[selectedMonthIdx]}
            </h4>
            <button 
              onClick={handleNextMonth}
              className="p-1 rounded-lg hover:bg-slate-50 border border-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer select-none"
              title="Next Month"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col items-center justify-center py-2 flex-grow">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 mb-2 border border-blue-100">
              <Calendar className="h-5 w-5" />
            </div>
            <p className="text-2xl font-black text-slate-800 leading-none">
              {dueCountFilled} / {dueCountTotal}
            </p>
            <span className="text-[8px] font-black text-slate-400 font-mono tracking-wider uppercase mt-1">
              FILLED / TARGETED POSITIONS
            </span>
            <div className="mt-2 text-[10px] font-extrabold text-blue-600">
              {dueCountVacant} Vacant Positions
            </div>
          </div>
        </div>

        {/* Card 3: OVERDUE POSITIONS */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col justify-between text-center">
          <div className="flex items-center justify-center gap-1.5 mb-3">
            <h4 className="text-xs font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans">
              OVERDUE POSITIONS
            </h4>
          </div>

          <div className="flex flex-col items-center justify-center py-2 flex-grow">
            <div className="p-2.5 rounded-xl bg-red-50 text-red-500 mb-2.5 border border-red-100 flex items-center justify-center">
              <AlertCircle className="h-5.5 w-5.5" />
            </div>
            <p className="text-2xl font-black text-slate-800 leading-none">{overdueCount}</p>
          </div>
        </div>

        {/* Card 4: POSITIONS BY STATUS (Donut Chart) */}
        <div className="lg:col-span-3 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-1.5 mb-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <h4 className="text-xs font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans">
              POSITIONS BY STATUS
            </h4>
          </div>

          <div className="flex items-center gap-3 flex-grow">
            {/* Donut container */}
            <div className="relative w-[90px] h-[90px] flex items-center justify-center shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData.length > 0 ? statusPieData : fallbackPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={26}
                    outerRadius={36}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {(statusPieData.length > 0 ? statusPieData : fallbackPieData).map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-sm font-black text-slate-800 leading-none">{totalStatusPositions}</span>
                <span className="text-[7px] font-bold text-slate-400 font-mono leading-none mt-0.5">POSITIONS</span>
              </div>
            </div>

            {/* Donut Legend */}
            <div className="flex-1 space-y-1 text-[10px] font-semibold text-slate-600">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>On Track</span>
                </div>
                <span className="font-mono text-slate-800 font-bold">{onTrackCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  <span>At Risk</span>
                </div>
                <span className="font-mono text-slate-800 font-bold">{atRiskCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                  <span>Overdue</span>
                </div>
                <span className="font-mono text-slate-800 font-bold">{overdueCount}</span>
              </div>
            </div>
          </div>
        </div>

      </div>


      {/* New Chart Card: RECRUITMENT YEAR-WISE RATE */}
      <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col mt-5">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-[#ECECEC] pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-blue-600" />
              <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                RECRUITMENT YEAR-WISE RATE
              </h4>
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Comparison of approved labour Plan allocations vs. successfully onboarded candidates month-by-month for 2026.
            </p>
          </div>

          {/* Mini-stats panel built in for executive visibility */}
          <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/50">
            <div className="text-center px-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Approved YTD</span>
              <strong className="text-sm font-black text-slate-700 font-mono">{totalApprovedYTD}</strong>
            </div>
            <div className="border-r border-slate-200 h-6 shrink-0" />
            <div className="text-center px-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Recruited YTD</span>
              <strong className="text-sm font-black text-emerald-600 font-mono">{totalRecruitedYTD}</strong>
            </div>
            <div className="border-r border-slate-200 h-6 shrink-0" />
            <div className="text-center px-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Fill Rate Avg</span>
              <strong className="text-sm font-black text-amber-500 font-mono">{averageFillRateYTD}%</strong>
            </div>
          </div>
        </div>

        <div className="flex-grow flex items-center justify-center">
          {monthlyRecruitmentData.length === 0 ? (
            <div className="text-center text-slate-400 font-medium py-10 text-xs">
              No recruitment performance records available in this scope.
            </div>
          ) : (
            <div className="w-full">
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart
                  data={monthlyRecruitmentData}
                  margin={{ top: 10, right: 15, left: -10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={9} tickLine={false} />
                  <YAxis 
                    yAxisId="left" 
                    stroke="#3B82F6" 
                    fontSize={9} 
                    tickLine={false} 
                    allowDecimals={false}
                    label={{ value: 'APPROVED / RECRUITED', angle: -90, position: 'insideLeft', offset: -10, style: { textAnchor: 'middle', fontSize: 8, fill: '#3B82F6', fontWeight: 800 } }} 
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 shadow-xl text-xs space-y-1.5 font-sans">
                            <p className="font-extrabold text-blue-400">{data.fullName}</p>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-bold text-slate-300">
                              <span>Approved Headcount:</span> <strong className="text-white">{data.approved}</strong>
                              <span>Recruited / Filled:</span> <strong className="text-emerald-400">{data.recruited}</strong>
                              <span>Recruitment Fill Rate:</span> <strong className="text-amber-400">{data.rate}%</strong>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    content={() => (
                      <div className="flex justify-center gap-6 text-[10px] font-extrabold text-slate-500 mb-4">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded bg-blue-500" />
                          <span>APPROVED BUDGET</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                          <span>RECRUITED</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-4 h-0.5 bg-amber-500 inline-block relative bottom-0.5 shrink-0" />
                          <span>RECRUITMENT FILL RATE (%)</span>
                        </div>
                      </div>
                    )}
                  />
                  <Bar yAxisId="left" dataKey="approved" fill="#3B82F6" barSize={16} radius={[3, 3, 0, 0]} />
                  <Bar yAxisId="left" dataKey="recruited" fill="#10B981" barSize={12} radius={[3, 3, 0, 0]} />
                  <Line 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="recruited" 
                    stroke="#F59E0B" 
                    strokeWidth={2} 
                    dot={{ r: 3.5, stroke: '#F59E0B', strokeWidth: 1.5, fill: '#fff' }} 
                    activeDot={{ r: 5 }}
                  >
                    <LabelList dataKey="rate" position="top" formatter={(v: any) => `${v}%`} style={{ fontSize: 8, fontWeight: 700, fill: '#D97706' }} />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Recruiters Performance and Positions by Department (Stacked to increase width for better comparison, per request) */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* LABOUR HIRE TRACKER */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col gap-4" id="labour-hire-tracker-lead-card">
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
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                    {labourCategoryFilter === 'All' && (
                      <>
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider font-mono text-slate-500">
                          All Labour Hires:
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#8B5CF6]" /> Paynet
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#3B82F6]" /> MD
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" /> TIA
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#10B981]" /> ICON
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#EC4899]" /> Sparton
                        </span>
                      </>
                    )}
                    {labourCategoryFilter === 'National' && (
                      <>
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider font-mono text-blue-600">
                          National Labour Hires:
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#8B5CF6]" /> Paynet
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#3B82F6]" /> MD Services
                        </span>
                      </>
                    )}
                    {labourCategoryFilter === 'Expatriate' && (
                      <>
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider font-mono text-amber-600">
                          Expatriate Labour Hires:
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" /> TIA
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#10B981]" /> ICON
                        </span>
                        <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#EC4899]" /> Sparton
                        </span>
                      </>
                    )}
                  </div>
                  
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

              </div>
            </div>
          </div>
        </div>

        {/* Left Side Card: RECRUITERS PERFORMANCE (Premium, Split Top vs Low Leaderboards, per request) */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col justify-between min-h-[460px]">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-blue-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  RECRUITERS WORKLOAD & PERFORMANCE
                </h4>
              </div>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Recruiter performance split dynamically based on cohorts' average fill progress. Top performers and low performers are tracked separately below.
            </p>
          </div>

          <div className="flex-grow">
            {recruitersData.length === 0 ? (
              <div className="w-full text-center text-slate-400 font-medium py-10 text-xs">
                No recruiter data available within the filtered parameters.
              </div>
            ) : (
              (() => {
                // Segment recruiters dynamically based on cohorts' average fill rate
                const avgFillRate = recruitersData.length > 0 
                  ? Math.round(recruitersData.reduce((sum, r) => sum + r.fillRate, 0) / recruitersData.length)
                  : 73;

                const topPerformers = recruitersData.filter(r => r.fillRate >= avgFillRate);
                const lowPerformers = recruitersData.filter(r => r.fillRate < avgFillRate);

                const topTotalPages = Math.ceil(topPerformers.length / 5);
                const lowTotalPages = Math.ceil(lowPerformers.length / 5);

                const safeTopPage = Math.min(topPage, Math.max(0, topTotalPages - 1));
                const safeLowPage = Math.min(lowPage, Math.max(0, lowTotalPages - 1));

                const paginatedTop = topPerformers.slice(safeTopPage * 5, safeTopPage * 5 + 5);
                const paginatedLow = lowPerformers.slice(safeLowPage * 5, safeLowPage * 5 + 5);

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 h-full">
                    
                    {/* TOP PERFORMERS COLUMN */}
                    <div className="flex flex-col bg-slate-50/40 rounded-2xl p-4 border border-slate-100 flex-1">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/50">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Award className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span className="text-[9.5px] font-black text-emerald-800 uppercase tracking-wider font-mono truncate">
                            TOP PERFORMERS (≥{avgFillRate}%)
                          </span>
                          <span className="text-[8px] font-extrabold text-white bg-emerald-500 px-1.5 py-0.5 rounded-full font-mono leading-none shrink-0">
                            {topPerformers.length}
                          </span>
                        </div>

                        {/* Top Performer Pagination */}
                        {topTotalPages > 1 && (
                          <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200/40 shrink-0">
                            <button
                              onClick={() => setTopPage(prev => Math.max(prev - 1, 0))}
                              disabled={safeTopPage === 0}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Previous Top Performers"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <span className="text-[8px] font-mono font-black text-slate-500 px-0.5 select-none">
                              {safeTopPage + 1}/{topTotalPages}
                            </span>
                            <button
                              onClick={() => setTopPage(prev => Math.min(prev + 1, topTotalPages - 1))}
                              disabled={safeTopPage >= topTotalPages - 1}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Next Top Performers"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 flex-grow">
                        {topPerformers.length === 0 ? (
                          <div className="text-center text-slate-400 py-6 text-[10px] font-medium">
                            No recruiters meet the top tier.
                          </div>
                        ) : (
                          paginatedTop.map((rec) => {
                            const globalRank = recruitersData.findIndex(r => r.name === rec.name) + 1;
                            return (
                              <div key={rec.name} className="p-2.5 bg-white border border-slate-200/50 rounded-xl hover:shadow-3xs transition-all flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[9px] font-black text-emerald-600 font-mono shrink-0">
                                    #{globalRank}
                                  </div>
                                  <div className="min-w-0">
                                    <h5 className="text-[10px] font-black text-slate-700 leading-tight truncate">{rec.name}</h5>
                                    <span className="text-[8px] font-bold text-slate-400 font-mono uppercase leading-none">
                                      {rec.jobsCount} POS
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  <div className="text-right">
                                    <span className="text-[7px] font-bold text-slate-400 block font-mono uppercase leading-none">HEADCOUNT</span>
                                    <strong className="text-[9px] font-black text-slate-700 font-mono">
                                      {rec.filled} <span className="text-slate-400 font-normal">/</span> {rec.total}
                                    </strong>
                                  </div>
                                  
                                  <div className="w-14 text-right">
                                    <div className="flex items-center justify-between mb-0.5">
                                      <span className="text-[8px] font-black font-mono text-emerald-600 leading-none">
                                        {rec.fillRate}%
                                      </span>
                                    </div>
                                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full rounded-full bg-emerald-500"
                                        style={{ width: `${rec.fillRate}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* LOW/UNDER-PERFORMERS COLUMN */}
                    <div className="flex flex-col bg-slate-50/40 rounded-2xl p-4 border border-slate-100 flex-1">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/50">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                          <span className="text-[9.5px] font-black text-amber-800 uppercase tracking-wider font-mono truncate">
                            LOW PERFORMERS (&lt;{avgFillRate}%)
                          </span>
                          <span className="text-[8px] font-extrabold text-white bg-amber-500 px-1.5 py-0.5 rounded-full font-mono leading-none shrink-0">
                            {lowPerformers.length}
                          </span>
                        </div>

                        {/* Low Performer Pagination */}
                        {lowTotalPages > 1 && (
                          <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200/40 shrink-0">
                            <button
                              onClick={() => setLowPage(prev => Math.max(prev - 1, 0))}
                              disabled={safeLowPage === 0}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Previous Low Performers"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <span className="text-[8px] font-mono font-black text-slate-500 px-0.5 select-none">
                              {safeLowPage + 1}/{lowTotalPages}
                            </span>
                            <button
                              onClick={() => setLowPage(prev => Math.min(prev + 1, lowTotalPages - 1))}
                              disabled={safeLowPage >= lowTotalPages - 1}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Next Low Performers"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 flex-grow">
                        {lowPerformers.length === 0 ? (
                          <div className="text-center text-slate-400 py-6 text-[10px] font-medium">
                            All active recruiters meet top performance standards!
                          </div>
                        ) : (
                          paginatedLow.map((rec) => {
                            const globalRank = recruitersData.findIndex(r => r.name === rec.name) + 1;
                            return (
                              <div key={rec.name} className="p-2.5 bg-white border border-slate-200/50 rounded-xl hover:shadow-3xs transition-all flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-5 h-5 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-[9px] font-black text-rose-600 font-mono shrink-0">
                                    #{globalRank}
                                  </div>
                                  <div className="min-w-0">
                                    <h5 className="text-[10px] font-black text-slate-700 leading-tight truncate">{rec.name}</h5>
                                    <span className="text-[8px] font-bold text-slate-400 font-mono uppercase leading-none">
                                      {rec.jobsCount} POS
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  <div className="text-right">
                                    <span className="text-[7px] font-bold text-slate-400 block font-mono uppercase leading-none">HEADCOUNT</span>
                                    <strong className="text-[9px] font-black text-slate-700 font-mono">
                                      {rec.filled} <span className="text-slate-400 font-normal">/</span> {rec.total}
                                    </strong>
                                  </div>
                                  
                                  <div className="w-14 text-right">
                                    <div className="flex items-center justify-between mb-0.5">
                                      <span className="text-[8px] font-black font-mono text-rose-500 leading-none">
                                        {rec.fillRate}%
                                      </span>
                                    </div>
                                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full rounded-full bg-rose-400"
                                        style={{ width: `${rec.fillRate}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                  </div>
                );
              })()
            )}
          </div>
        </div>

        {/* Right Side Card: POSITIONS BY DEPARTMENT (Paginated Bar Chart to easily support 30+ Departments, per req 4) */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col justify-between min-h-[420px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-blue-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  POSITIONS BY DEPARTMENT
                </h4>
              </div>
              
              {/* Pagination controls directly in the card header (supports up to 30 departments seamlessly!) */}
              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200/40">
                <button
                  onClick={() => setDeptPage(prev => Math.max(prev - 1, 0))}
                  disabled={deptPage === 0}
                  className="p-1 rounded-lg hover:bg-white text-slate-500 disabled:opacity-30 hover:text-slate-800 transition-all cursor-pointer disabled:cursor-not-allowed"
                  title="Previous Departments"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-[10px] font-black text-slate-600 font-mono select-none px-1">
                  Page {deptPage + 1} of {totalDeptPages}
                </span>
                <button
                  onClick={() => setDeptPage(prev => Math.min(prev + 1, totalDeptPages - 1))}
                  disabled={deptPage === totalDeptPages - 1}
                  className="p-1 rounded-lg hover:bg-white text-slate-500 disabled:opacity-30 hover:text-slate-800 transition-all cursor-pointer disabled:cursor-not-allowed"
                  title="Next Departments"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed">
              Displaying department staffing metrics. Paginated view allows clean analysis of all active departments.
            </p>
          </div>

          <div className="flex-grow flex items-center justify-center">
            {paginatedDepts.length === 0 ? (
              <div className="text-center text-slate-400 font-medium py-10 text-xs">
                No departmental positions found in this scope.
              </div>
            ) : (
              <div className="w-full">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    layout="vertical"
                    data={paginatedDepts}
                    margin={{ top: 5, right: 15, left: 35, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F1F5F9" />
                    <XAxis type="number" stroke="#94A3B8" fontSize={9} tickLine={false} />
                    <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={9} tickLine={false} width={115} />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 shadow-xl text-xs space-y-1.5 font-sans">
                              <p className="font-extrabold text-blue-400">{data.name}</p>
                              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-bold text-slate-300">
                                <span>Total Approved:</span> <strong className="text-white">{data.total}</strong>
                                <span>Filled Headcount:</span> <strong className="text-emerald-400">{data.filled}</strong>
                                <span>Vacant Headcount:</span> <strong className="text-rose-400">{data.open}</strong>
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
                        <div className="flex justify-center gap-5 text-[10px] font-extrabold text-slate-500 mb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                            <span>FILLED</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" />
                            <span>VACANT</span>
                          </div>
                        </div>
                      )}
                    />
                    <Bar dataKey="filled" stackId="dept" fill="#10B981" barSize={14} />
                    <Bar dataKey="open" stackId="dept" fill="#EF4444" radius={[0, 4, 4, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Row 3: HOD Dashboard Recruitment Stages and Live Tracker Table (Replaces Positions Details per req 5) */}
      <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col">
        
        {/* Card Header & Title */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-[#ECECEC] pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4.5 w-4.5 text-blue-600" />
              <h4 className="text-sm font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans">
                Recruitment Stages and Live Tracker
              </h4>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              End-to-end recruitment lifecycle from Labour Budget planning to Recruitment, Resi and Onboarding.
            </p>
          </div>
          
          {/* Legend indicator for Stages */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-amber-400 shrink-0" />
              <span className="text-[10px] font-bold text-slate-600 uppercase">Labour Plan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-blue-500 shrink-0" />
              <span className="text-[10px] font-bold text-slate-600 uppercase">Recruitment</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-indigo-500 shrink-0" />
              <span className="text-[10px] font-bold text-slate-600 uppercase">Resi</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded bg-emerald-500 shrink-0" />
              <span className="text-[10px] font-bold text-slate-600 uppercase">Onboarding</span>
            </div>
          </div>
        </div>

        {/* Requisition Details Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-extrabold text-slate-400 font-mono uppercase pb-3">
                <th className="py-3 px-4">JobTitle / JobCode</th>
                <th className="py-3 px-4">BU</th>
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
                const jobCandidates = candidates.filter(c => c.jobId === job.id);
                const isOverdue = getJobStatusCategory(job) === 'Overdue';

                return (
                  <React.Fragment key={job.id}>
                    <tr 
                      className={`transition-all group cursor-pointer ${
                        isOverdue 
                          ? 'bg-rose-50/40 hover:bg-rose-100/50 border-l-4 border-l-red-500' 
                          : isExpanded 
                          ? 'bg-blue-50/10' 
                          : 'hover:bg-blue-50/20'
                      }`}
                      onClick={() => setExpandedPositionId(isExpanded ? null : job.id)}
                    >
                      <td className="py-4.5 px-4 pr-4">
                        <div className="flex flex-col">
                          <span className={`text-xs font-extrabold transition-colors leading-snug flex items-center gap-1.5 ${
                            isOverdue 
                              ? 'text-rose-900 font-extrabold group-hover:text-red-700' 
                              : 'text-slate-800 group-hover:text-blue-600'
                          }`}>
                            <ChevronRight className={`h-3.5 w-3.5 text-slate-400 transform transition-transform duration-200 ${isExpanded ? 'rotate-90 text-blue-600 font-black' : ''}`} />
                            {job.jobTitle}
                            {isOverdue && (
                              <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-red-100 text-red-700 border border-red-200">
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
                        {job.expectedJoiningDate || '2026-08-15'}
                      </td>
                      <td className="py-4.5 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className={`text-xs font-bold ${isOverdue ? 'text-red-700 font-extrabold' : 'text-slate-700'}`}>{job.progress}% Complete</span>
                          {isOverdue ? (
                            <span className="text-[10px] font-mono mt-0.5 text-red-600 font-black">{job.agingDays} days delay</span>
                          ) : (
                            <span className="text-[10px] font-sans font-black mt-0.5 text-emerald-600 uppercase tracking-wider">OnTrack</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openChangeHrModal(job.id, job.recruitmentHr || 'Unassigned')}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer select-none"
                        >
                          Change HR
                        </button>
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
                                ACTIVE CANDIDATES PORTFOLIO FOR {job.jobTitle}
                              </span>
                            </div>

                            {jobCandidates.length === 0 ? (
                              <div className="py-6 text-center text-xs text-slate-400 font-medium">
                                No candidates currently applied for this position.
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
                  <td colSpan={11} className="py-10 text-center text-slate-400 font-medium">
                    No active positions match the selected filter parameters.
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
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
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

      {/* Change HR Recruiter Modal */}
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

            <div className="flex gap-3 mt-6 border-t border-slate-100 pt-4">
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
