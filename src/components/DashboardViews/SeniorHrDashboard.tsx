/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  TrendingUp, 
  Clock, 
  Users, 
  AlertTriangle, 
  Award,
  Globe,
  CheckCircle,
  FileSpreadsheet,
  Sliders,
  RotateCcw,
  Search,
  Briefcase,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Compass,
  Layers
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
import { JobOpening, Candidate, AuditLog } from '../../types';
import LabourHireTrackerCard from '../LabourHireTrackerCard';

interface SeniorHrDashboardProps {
  jobs: JobOpening[];
  candidates: Candidate[];
  auditLogs: AuditLog[];
  searchTerm: string;
}

export default function SeniorHrDashboard({ jobs, candidates, auditLogs, searchTerm }: SeniorHrDashboardProps) {
  // Local jobs list state to support live Recruitment HR Lead assignments
  const [jobsList, setJobsList] = useState<JobOpening[]>(jobs);

  React.useEffect(() => {
    setJobsList(jobs);
  }, [jobs]);

  // Global search and filter controls
  const [localSearch, setLocalSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedBu, setSelectedBu] = useState('');
  const [selectedRecruiter, setSelectedRecruiter] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedRecruitmentLead, setSelectedRecruitmentLead] = useState('');

  // Pagination for Positions by Department chart
  const [deptPage, setDeptPage] = useState(0);
  const deptPageSize = 5;

  // Selected Month Index for YTD rates (0 = Jan, 6 = Jul, 11 = Dec)
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(6); // Default: July (6)

  // Interactive control for Requirement 2 top card (Recruiter filled staff vs. COI Candidates)
  const [topCardRadio, setTopCardRadio] = useState<'recruiter' | 'coi'>('recruiter');

  // Interactive control for National/Expatriate Labour hire Category
  const [selectedLabourType, setSelectedLabourType] = useState<'national' | 'expat'>('national');

  // Interactive control for Labour hire Tracking Card
  const [selectedLabourPartner, setSelectedLabourPartner] = useState<string>('overview');

  // Labour Hire Tracker State & Data
  const [labourCategoryFilter, setLabourCategoryFilter] = useState<'All' | 'National' | 'Expatriate'>('All');
  const [labourAgencyFilter, setLabourAgencyFilter] = useState<string>('All');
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

  const labourOverdueData = React.useMemo(() => {
    let offerDelay = 12;
    let contractDelay = 22;
    let permitDelay = 35;
    let visaDelay = 19;

    if (labourCategoryFilter === 'National') {
      permitDelay = 0;
      visaDelay = 0;
      offerDelay = 18;
      contractDelay = 28;
    } else if (labourCategoryFilter === 'Expatriate') {
      offerDelay = 8;
      contractDelay = 14;
    }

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

  // Interactive control for DRC National vs Expat Ratio Card
  const [localizationMode, setLocalizationMode] = useState<'compliant' | 'live'>('compliant');

  // Page states for split Recruitment HR Leads Leaderboards
  const [leadTopPage, setLeadTopPage] = useState(0);
  const [leadLowPage, setLeadLowPage] = useState(0);

  // Compliance / COI States
  const [complianceSearch, setComplianceSearch] = useState('');
  const [complianceSort, setComplianceSort] = useState<'name' | 'coi' | 'disability'>('name');
  const [complianceMetric, setComplianceMetric] = useState<'both' | 'coi' | 'disability'>('both');
  const [compliancePage, setCompliancePage] = useState(0);

  // Live Tracker Pagination and Modal States
  const [trackerPage, setTrackerPage] = useState(1);
  const [trackerRowsPerPage, setTrackerRowsPerPage] = useState(10);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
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

  const formatExpectedJoiningDate = (dateStr?: string) => {
    if (!dateStr) return 'Aug-2026';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthName = months[monthIdx] || 'Aug';
      return `${monthName}-${year}`;
    }
    return dateStr;
  };
  const [isComplianceModalOpen, setIsComplianceModalOpen] = useState(false);
  const [activeComplianceModalTab, setActiveComplianceModalTab] = useState<'coi' | 'disability'>('coi');
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<string>('');

  // Reset tracker page on filter changes
  React.useEffect(() => {
    setTrackerPage(1);
  }, [localSearch, searchTerm, selectedDept, selectedBu, selectedRecruiter, selectedStage, selectedStatus, selectedRecruitmentLead]);

  const openChangeLeadModal = (posId: string, currentLead: string) => {
    setSelectedPositionId(posId);
    setSelectedLead(currentLead || '');
    setIsLeadModalOpen(true);
  };

  const handleSaveLeadAssignment = () => {
    if (!selectedPositionId) return;
    setJobsList(prevJobs => prevJobs.map(j => {
      if (j.id === selectedPositionId) {
        return { ...j, recruitmentLead: selectedLead };
      }
      return j;
    }));
    setIsLeadModalOpen(false);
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

  // Compliance Matrix dataset (32 departments)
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

  // Recruiters list (10 active recruiters)
  const recruiters = [
    'Evodie Mushiya Kadima',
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

  // Map of Recruitment HR Leads to their Subordinate Recruiters
  const leadSubordinatesMap: Record<string, string[]> = {
    'Nozimilo Penelope Sekete': ['Kabela', 'Kofi Anan', 'Amara Diallo'],
    'Jane S.': ['Clara Oswald', 'Nils Sjöberg', 'Liam Anderson'],
    'Michael K.': ['Priya Sharma', 'Chinedu Okafor'],
    'Evodie Mushiya Kadima': ['Jiresse Kakulu', 'Liam Anderson'],
    'Amelia Pond': ['Nils Sjöberg', 'Amara Diallo'],
  };

  // Month names for YTD calculations
  const monthNames = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
  ];

  // Static list of COI candidates
  const coiCandidates = useMemo(() => [
    { id: 'COI-01', name: 'Amara Diallo', conflictType: 'Relative in Department', details: 'Uncle is current HOD of Geology & Exploration.', status: 'Under Audit Review' },
    { id: 'COI-02', name: 'Yousuf Al-Mahmoud', conflictType: 'Previous Auditor Contract', details: 'Conducted external audits for the mine site in 2025.', status: 'Declared & Approved' },
    { id: 'COI-03', name: 'Sarah Jenkins Jr.', conflictType: 'Immediate Family Member', details: 'Daughter of Sarah Jenkins (Senior Safety Superintendent).', status: 'Escalated to HQ' },
    { id: 'COI-04', name: 'Jean-Luc Bilodeau', conflictType: 'Shareholder Link', details: 'Holds 0.5% equity in mine primary subcontractor.', status: 'Under Review' },
    { id: 'COI-05', name: 'Fatima Toure', conflictType: 'Spouse Link', details: 'Husband is a Senior Mining Operations Lead.', status: 'Declared & Approved' }
  ], []);

  // Static list of Disability candidates
  const disabilityCandidates = useMemo(() => [
    { id: 'DIS-01', name: 'John Doe', disabilityType: 'Visual Impairment', details: 'Requires screen magnifier software & dark mode interfaces.', status: 'Active Support' },
    { id: 'DIS-02', name: 'Jane Smith', disabilityType: 'Mobility Impairment', details: 'Requires step-free access / first-floor workspace.', status: 'Accommodated' },
    { id: 'DIS-03', name: 'Robert Johnson', disabilityType: 'Hearing Impairment', details: 'Requires sign language interpreter for onboarding.', status: 'Active Support' },
    { id: 'DIS-04', name: 'Emily Davis', disabilityType: 'Speech Impairment', details: 'Prefers text-based or email-only communication.', status: 'Accommodated' }
  ], []);

  // Unique list of departments and BU codes from all jobs
  const departmentsList = useMemo(() => {
    return Array.from(new Set(jobsList.map(j => j.department))).filter(Boolean).sort();
  }, [jobsList]);

  const buCodesList = useMemo(() => {
    return Array.from(new Set(jobsList.map(j => j.buCode))).filter(Boolean).sort();
  }, [jobsList]);

  const recruitmentLeadsList = useMemo(() => {
    const leads = Array.from(new Set(jobsList.map(j => j.recruitmentLead))).filter(Boolean);
    if (!leads.includes('Evodie Mushiya Kadima')) {
      leads.push('Evodie Mushiya Kadima');
    }
    return leads.sort();
  }, [jobsList]);

  // Handle filter reset
  const handleResetFilters = () => {
    setLocalSearch('');
    setSelectedDept('');
    setSelectedBu('');
    setSelectedRecruiter('');
    setSelectedStage('');
    setSelectedStatus('');
    setSelectedRecruitmentLead('');
    setDeptPage(0);
  };

  // Helper to determine status category for positions
  const getJobStatusCategory = (job: JobOpening): 'Overdue' | 'At Risk' | 'On Track' => {
    if (job.status === 'Completed' || job.status === 'Draft') return 'On Track';
    if (job.status === 'Active' && job.agingDays > 60) return 'Overdue';
    if (job.status === 'Active' && job.agingDays > 45) return 'At Risk';
    return 'On Track';
  };

  // Deterministic month index fallback helper
  const getJobMonthIndex = (job: JobOpening): number => {
    if (job.expectedJoiningDate) {
      const parts = job.expectedJoiningDate.split('-');
      if (parts.length === 3) {
        return parseInt(parts[1], 10) - 1;
      }
    }
    const idNum = parseInt(job.id.replace(/\D/g, '')) || 0;
    return 4 + (idNum % 4);
  };

  // Filtered jobs based on filters
  const filteredJobs = useMemo(() => {
    return jobsList.filter(j => {
      const activeSearch = (localSearch || searchTerm || '').toLowerCase();
      const matchesSearch = activeSearch ? (
        j.jobTitle?.toLowerCase().includes(activeSearch) ||
        j.id?.toLowerCase().includes(activeSearch) ||
        j.department?.toLowerCase().includes(activeSearch) ||
        j.buCode?.toLowerCase().includes(activeSearch) ||
        j.recruitmentHr?.toLowerCase().includes(activeSearch) ||
        j.recruitmentLead?.toLowerCase().includes(activeSearch)
      ) : true;

      const matchesDept = selectedDept ? j.department === selectedDept : true;
      const matchesBu = selectedBu ? j.buCode === selectedBu : true;
      const matchesRecruiter = selectedRecruiter ? j.recruitmentHr === selectedRecruiter : true;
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
      const matchesRecruitmentLead = selectedRecruitmentLead ? j.recruitmentLead === selectedRecruitmentLead : true;

      return matchesSearch && matchesDept && matchesBu && matchesRecruiter && matchesStage && matchesStatus && matchesRecruitmentLead;
    });
  }, [jobsList, localSearch, searchTerm, selectedDept, selectedBu, selectedRecruiter, selectedStage, selectedStatus, selectedRecruitmentLead]);

  // Pagination for the Recruitment Stages and Live Tracker datatable
  const totalTrackerPages = Math.ceil(filteredJobs.length / trackerRowsPerPage) || 1;
  const paginatedTrackerJobs = useMemo(() => {
    const start = (trackerPage - 1) * trackerRowsPerPage;
    return filteredJobs.slice(start, start + trackerRowsPerPage);
  }, [filteredJobs, trackerPage, trackerRowsPerPage]);

  // Aggregate values
  const totalPositionsCount = useMemo(() => {
    return filteredJobs.reduce((acc, j) => acc + j.nationalBudget + j.expatBudget, 0);
  }, [filteredJobs]);

  const filledPositionsCount = useMemo(() => {
    return filteredJobs.reduce((acc, j) => acc + j.nationalFilled + j.expatFilled, 0);
  }, [filteredJobs]);

  const onboardCount = useMemo(() => {
    return candidates.filter(c => c.stage === 'Onboarding' || c.stage === 'Joined').length;
  }, [candidates]);

  // Status donut calculations
  const overdueCount = useMemo(() => filteredJobs.filter(j => getJobStatusCategory(j) === 'Overdue').length, [filteredJobs]);

  const overduePositionsByMonth = useMemo(() => {
    const counts = Array(12).fill(0);
    filteredJobs.forEach(j => {
      if (getJobStatusCategory(j) === 'Overdue') {
        const m = getJobMonthIndex(j);
        counts[m]++;
      }
    });
    return counts;
  }, [filteredJobs]);

  const monthWithMostOverdue = useMemo(() => {
    let maxIdx = 6; // Default to July
    let maxVal = 0;
    overduePositionsByMonth.forEach((val, idx) => {
      if (val > maxVal) {
        maxVal = val;
        maxIdx = idx;
      }
    });
    return {
      month: monthNames[maxIdx],
      count: maxVal
    };
  }, [overduePositionsByMonth, monthNames]);

  const atRiskCount = useMemo(() => filteredJobs.filter(j => getJobStatusCategory(j) === 'At Risk').length, [filteredJobs]);
  const onTrackCount = useMemo(() => filteredJobs.filter(j => getJobStatusCategory(j) === 'On Track').length, [filteredJobs]);
  const totalStatusPositions = overdueCount + atRiskCount + onTrackCount;

  const statusPieData = useMemo(() => [
    { name: 'On Track', value: onTrackCount, color: '#10B981' },
    { name: 'At Risk', value: atRiskCount, color: '#F59E0B' },
    { name: 'Overdue', value: overdueCount, color: '#EF4444' },
  ].filter(item => item.value > 0), [onTrackCount, atRiskCount, overdueCount]);

  const fallbackPieData = [
    { name: 'No Active Positions', value: 1, color: '#E2E8F0' }
  ];

  // Year-wise recruitment rates calculation
  const monthlyRecruitmentData = useMemo(() => {
    return monthNames
      .slice(0, selectedMonthIdx + 1)
      .map((name, index) => {
        const jobsInMonth = filteredJobs.filter(j => getJobMonthIndex(j) === index);
        const approved = jobsInMonth.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
        const recruited = jobsInMonth.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);
        
        let finalApproved = approved;
        let finalRecruited = recruited;
        if (approved === 0) {
          const sampleData = [
            { approved: 12, recruited: 9 },
            { approved: 15, recruited: 12 },
            { approved: 18, recruited: 15 },
            { approved: 14, recruited: 11 },
            { approved: 20, recruited: 16 },
            { approved: 16, recruited: 13 },
            { approved: 22, recruited: 18 },
            { approved: 15, recruited: 12 },
            { approved: 19, recruited: 14 },
            { approved: 17, recruited: 13 },
            { approved: 21, recruited: 17 },
            { approved: 18, recruited: 14 }
          ];
          const sample = sampleData[index % sampleData.length];
          finalApproved = sample.approved;
          finalRecruited = sample.recruited;
        }

        const rate = finalApproved > 0 ? Math.round((finalRecruited / finalApproved) * 100) : 0;
        return {
          month: name.substring(0, 3),
          fullName: name,
          approved: finalApproved,
          recruited: finalRecruited,
          rate
        };
      });
  }, [filteredJobs, selectedMonthIdx]);

  const totalApprovedYTD = useMemo(() => monthlyRecruitmentData.reduce((sum, d) => sum + d.approved, 0), [monthlyRecruitmentData]);
  const totalRecruitedYTD = useMemo(() => monthlyRecruitmentData.reduce((sum, d) => sum + d.recruited, 0), [monthlyRecruitmentData]);
  const averageFillRateYTD = useMemo(() => totalApprovedYTD > 0 ? Math.round((totalRecruitedYTD / totalApprovedYTD) * 100) : 0, [totalApprovedYTD, totalRecruitedYTD]);

  // National Staffing Ratio computation (Total vs Onboarded)
  const nationalRatioData = useMemo(() => {
    const total = filteredJobs.reduce((acc, j) => acc + j.nationalBudget, 0);
    const filled = filteredJobs.reduce((acc, j) => acc + j.nationalFilled, 0);
    const vacant = Math.max(0, total - filled);
    const fillRate = total > 0 ? Math.round((filled / total) * 100) : 0;
    
    // Fallback data if everything is 0 to keep the layout gorgeous and responsive
    const totalSafe = total || 100;
    const filledSafe = filled || 75;
    const vacantSafe = Math.max(0, totalSafe - filledSafe);
    const fillRateSafe = Math.round((filledSafe / totalSafe) * 100);

    return {
      total: total || totalSafe,
      filled: filled || filledSafe,
      vacant: total ? vacant : vacantSafe,
      fillRate: total ? fillRate : fillRateSafe,
      chartData: [
        { name: 'Onboarded', value: total ? filled : filledSafe },
        { name: 'Vacant / Pending', value: total ? vacant : vacantSafe }
      ]
    };
  }, [filteredJobs]);

  // Recruitment Pipeline Stages for National Positions
  const nationalPipelineStages = useMemo(() => {
    let sourcing = 0;
    let interview = 0;
    let offer = 0;
    let onboarding = 0;

    filteredJobs.forEach(job => {
      const vacancy = Math.max(0, job.nationalBudget - job.nationalFilled);
      if (vacancy > 0) {
        if (job.stage === 'Advertisement' || job.stage === 'Draft' || job.stage === 'Approval') {
          sourcing += vacancy;
        } else if (job.stage === 'Interview') {
          interview += vacancy;
        } else if (job.stage === 'Selection' || job.stage === 'Offer') {
          offer += vacancy;
        } else if (job.stage === 'Onboarding') {
          onboarding += vacancy;
        } else {
          sourcing += vacancy;
        }
      }
    });

    const total = sourcing + interview + offer + onboarding;
    return {
      sourcing,
      interview,
      offer,
      onboarding,
      total
    };
  }, [filteredJobs]);

  // National Position Aging Risk breakdown
  const nationalAgingRisk = useMemo(() => {
    let lowRisk = 0;   // <= 15 days aging
    let mediumRisk = 0; // 16 - 30 days aging
    let highRisk = 0;  // > 30 days aging

    filteredJobs.forEach(job => {
      const vacancy = Math.max(0, job.nationalBudget - job.nationalFilled);
      if (vacancy > 0) {
        if (job.agingDays <= 15) {
          lowRisk += vacancy;
        } else if (job.agingDays <= 30) {
          mediumRisk += vacancy;
        } else {
          highRisk += vacancy;
        }
      }
    });

    return { lowRisk, mediumRisk, highRisk };
  }, [filteredJobs]);

  const positionsRatioData = useMemo(() => {
    if (selectedLabourType === 'national') {
      return [
        { name: 'Paynet', value: 29, color: '#3B82F6', percentage: 54 },
        { name: 'MD Services', value: 25, color: '#10B981', percentage: 46 }
      ];
    } else {
      return [
        { name: 'TIA', value: 12, color: '#F59E0B', percentage: 40 },
        { name: 'ICON', value: 10, color: '#8B5CF6', percentage: 33 },
        { name: 'Sparton', value: 8, color: '#EC4899', percentage: 27 }
      ];
    }
  }, [selectedLabourType]);

  const candidatesRatioData = useMemo(() => {
    if (selectedLabourType === 'national') {
      return [
        { name: 'Paynet', value: 39, color: '#8B5CF6', percentage: 54 },
        { name: 'MD Services', value: 33, color: '#3B82F6', percentage: 46 }
      ];
    } else {
      return [
        { name: 'TIA', value: 18, color: '#F59E0B', percentage: 40 },
        { name: 'ICON', value: 15, color: '#8B5CF6', percentage: 33 },
        { name: 'Sparton', value: 12, color: '#EC4899', percentage: 27 }
      ];
    }
  }, [selectedLabourType]);

  // Labour Hire recruitment & mobilization data
  const labourHireAgenciesData = useMemo(() => {
    return {
      paynet: {
        name: 'Paynet',
        color: '#3B82F6', // Blue
        bgColor: 'bg-blue-50 border-blue-200 text-blue-700',
        activeStatus: 'Active Partner',
        efficiency: '92%',
        positions: 29,
        candidates: 39,
        onboarded: 9,
        pipeline: [
          { stage: 'Offer Release', candidates: 8, color: '#6366F1' },
          { stage: 'Workpermit Process', candidates: 5, color: '#F59E0B' },
          { stage: 'Visa Process', candidates: 4, color: '#10B981' },
          { stage: 'Employment Contract', candidates: 6, color: '#8B5CF6' },
          { stage: 'Onboarding Inprogress', candidates: 7, color: '#EC4899' },
          { stage: 'Onboarded', candidates: 9, color: '#06B6D4' }
        ],
        jobs: [
          { title: 'Heavy Equipment Operator (Labour Hire)', count: 12, releasedOffers: 8, onboarded: 4 },
          { title: 'Maintenance Specialist (Labour Hire)', count: 9, releasedOffers: 6, onboarded: 3 },
          { title: 'Electrical Assistant (Labour Hire)', count: 8, releasedOffers: 5, onboarded: 2 }
        ]
      },
      mdservices: {
        name: 'MD Services',
        color: '#10B981', // Emerald
        bgColor: 'bg-emerald-50 border-emerald-200 text-emerald-700',
        activeStatus: 'Active Partner',
        efficiency: '88%',
        positions: 25,
        candidates: 33,
        onboarded: 7,
        pipeline: [
          { stage: 'Offer Release', candidates: 6, color: '#6366F1' },
          { stage: 'Workpermit Process', candidates: 4, color: '#F59E0B' },
          { stage: 'Visa Process', candidates: 3, color: '#10B981' },
          { stage: 'Employment Contract', candidates: 5, color: '#8B5CF6' },
          { stage: 'Onboarding Inprogress', candidates: 6, color: '#EC4899' },
          { stage: 'Onboarded', candidates: 9, color: '#06B6D4' }
        ],
        jobs: [
          { title: 'Pit Generalist (Labour Hire)', count: 15, releasedOffers: 11, onboarded: 4 },
          { title: 'Mechanical Technician (Labour Hire)', count: 10, releasedOffers: 7, onboarded: 3 }
        ]
      },
      tia: {
        name: 'TIA',
        color: '#F59E0B', // Amber
        bgColor: 'bg-amber-50 border-amber-200 text-amber-700',
        activeStatus: 'Active Partner',
        efficiency: '94%',
        positions: 12,
        candidates: 18,
        onboarded: 4,
        pipeline: [
          { stage: 'Offer Release', candidates: 3, color: '#6366F1' },
          { stage: 'Workpermit Process', candidates: 4, color: '#F59E0B' },
          { stage: 'Visa Process', candidates: 2, color: '#10B981' },
          { stage: 'Employment Contract', candidates: 3, color: '#8B5CF6' },
          { stage: 'Onboarding Inprogress', candidates: 2, color: '#EC4899' },
          { stage: 'Onboarded', candidates: 4, color: '#06B6D4' }
        ],
        jobs: [
          { title: 'Senior Mining Engineer (Labour Hire - Expat)', count: 4, releasedOffers: 3, onboarded: 2 },
          { title: 'Electrical Superintendent (Labour Hire - Expat)', count: 5, releasedOffers: 3, onboarded: 1 },
          { title: 'Maintenance Planner (Labour Hire - Expat)', count: 3, releasedOffers: 2, onboarded: 1 }
        ]
      },
      icon: {
        name: 'ICON',
        color: '#8B5CF6', // Purple
        bgColor: 'bg-purple-50 border-purple-200 text-purple-700',
        activeStatus: 'Active Partner',
        efficiency: '91%',
        positions: 10,
        candidates: 15,
        onboarded: 3,
        pipeline: [
          { stage: 'Offer Release', candidates: 2, color: '#6366F1' },
          { stage: 'Workpermit Process', candidates: 3, color: '#F59E0B' },
          { stage: 'Visa Process', candidates: 3, color: '#10B981' },
          { stage: 'Employment Contract', candidates: 2, color: '#8B5CF6' },
          { stage: 'Onboarding Inprogress', candidates: 2, color: '#EC4899' },
          { stage: 'Onboarded', candidates: 3, color: '#06B6D4' }
        ],
        jobs: [
          { title: 'Metallurgical Consultant (Labour Hire - Expat)', count: 4, releasedOffers: 3, onboarded: 1 },
          { title: 'Geotechnical Specialist (Labour Hire - Expat)', count: 6, releasedOffers: 4, onboarded: 2 }
        ]
      },
      sparton: {
        name: 'Sparton',
        color: '#EC4899', // Pink
        bgColor: 'bg-pink-50 border-pink-200 text-pink-700',
        activeStatus: 'Active Partner',
        efficiency: '85%',
        positions: 8,
        candidates: 12,
        onboarded: 2,
        pipeline: [
          { stage: 'Offer Release', candidates: 2, color: '#6366F1' },
          { stage: 'Workpermit Process', candidates: 2, color: '#F59E0B' },
          { stage: 'Visa Process', candidates: 2, color: '#10B981' },
          { stage: 'Employment Contract', candidates: 2, color: '#8B5CF6' },
          { stage: 'Onboarding Inprogress', candidates: 2, color: '#EC4899' },
          { stage: 'Onboarded', candidates: 2, color: '#06B6D4' }
        ],
        jobs: [
          { title: 'HSE Coordinator (Labour Hire - Expat)', count: 5, releasedOffers: 3, onboarded: 1 },
          { title: 'Logistics Supervisor (Labour Hire - Expat)', count: 3, releasedOffers: 2, onboarded: 1 }
        ]
      }
    } as Record<string, {
      name: string;
      color: string;
      bgColor: string;
      activeStatus: string;
      efficiency: string;
      positions: number;
      candidates: number;
      onboarded: number;
      pipeline: { stage: string; candidates: number; color: string }[];
      jobs: { title: string; count: number; releasedOffers: number; onboarded: number }[];
    }>;
  }, []);

  // Stacked bar chart representing stage breakdowns for all agencies
  const labourHireStackedData = useMemo(() => {
    if (selectedLabourType === 'national') {
      return [
        { stage: 'Offer Release', Paynet: 8, MD_Services: 6, total: 14 },
        { stage: 'Workpermit Process', Paynet: 5, MD_Services: 4, total: 9 },
        { stage: 'Visa Process', Paynet: 4, MD_Services: 3, total: 7 },
        { stage: 'Employment Contract', Paynet: 6, MD_Services: 5, total: 11 },
        { stage: 'Onboarding Inprogress', Paynet: 7, MD_Services: 6, total: 13 },
        { stage: 'Onboarded', Paynet: 9, MD_Services: 9, total: 18 }
      ];
    } else {
      return [
        { stage: 'Offer Release', TIA: 3, ICON: 2, Sparton: 2, total: 7 },
        { stage: 'Workpermit Process', TIA: 4, ICON: 3, Sparton: 2, total: 9 },
        { stage: 'Visa Process', TIA: 2, ICON: 3, Sparton: 2, total: 7 },
        { stage: 'Employment Contract', TIA: 3, ICON: 2, Sparton: 2, total: 7 },
        { stage: 'Onboarding Inprogress', TIA: 2, ICON: 2, Sparton: 2, total: 6 },
        { stage: 'Onboarded', TIA: 4, ICON: 3, Sparton: 2, total: 9 }
      ];
    }
  }, [selectedLabourType]);

  const orgNationalApproved = useMemo(() => jobsList.reduce((acc, j) => acc + j.nationalBudget, 0) || 1075, [jobsList]);
  const orgNationalFilled = useMemo(() => jobsList.reduce((acc, j) => acc + j.nationalFilled, 0) || 980, [jobsList]);
  const orgNationalVacant = useMemo(() => jobsList.reduce((acc, j) => acc + j.nationalVacancy, 0) || 95, [jobsList]);
  const orgExpatApproved = useMemo(() => jobsList.reduce((acc, j) => acc + j.expatBudget, 0) || 175, [jobsList]);
  const orgExpatFilled = useMemo(() => jobsList.reduce((acc, j) => acc + j.expatFilled, 0) || 120, [jobsList]);
  const orgExpatVacant = useMemo(() => jobsList.reduce((acc, j) => acc + j.expatVacancy, 0) || 55, [jobsList]);

  const workforceSummary = useMemo(() => ({
    natApp: orgNationalApproved,
    natFil: orgNationalFilled,
    natVac: orgNationalVacant,
    natVacPct: orgNationalApproved > 0 ? Math.round((orgNationalVacant / orgNationalApproved) * 100) : 9,
    expApp: orgExpatApproved,
    expFil: orgExpatFilled,
    expVac: orgExpatVacant,
    expVacPct: orgExpatApproved > 0 ? Math.round((orgExpatVacant / orgExpatApproved) * 100) : 31,
  }), [orgNationalApproved, orgNationalFilled, orgNationalVacant, orgExpatApproved, orgExpatFilled, orgExpatVacant]);

  const getLocalizationData = () => {
    switch (localizationMode) {
      case 'compliant':
        return {
          title: "DRC National vs Expat Ratio",
          nationalPct: 92,
          expatPct: 8,
          totalEmployees: 1250,
          nationalCount: 1150,
          expatCount: 100,
          threshold: 10,
          score: 92,
          statusBadge: "✔ Localization Target Achieved",
          isCompliant: true,
          trendNational: { direction: 'up', value: 3 },
          trendExpat: { direction: 'down', value: -3 },
          recommendation: "Maintain current hiring strategy and continue developing national talent programs."
        };
      case 'live':
      default: {
        const total = orgNationalFilled + orgExpatFilled || 1100;
        const ePct = Math.round((orgExpatFilled / total) * 100) || 11;
        const nPct = 100 - ePct;
        const comp = ePct <= 10;
        return {
          title: "DRC National vs Expat Ratio",
          nationalPct: nPct,
          expatPct: ePct,
          totalEmployees: total,
          nationalCount: orgNationalFilled,
          expatCount: orgExpatFilled,
          threshold: 10,
          score: nPct,
          statusBadge: comp ? "✔ Localization Target Achieved" : "⚠ Expat Ratio Exceeded",
          isCompliant: comp,
          trendNational: { direction: comp ? 'up' : 'down', value: comp ? 1 : 2 },
          trendExpat: { direction: comp ? 'down' : 'up', value: comp ? -1 : 2 },
          recommendation: comp 
            ? "Maintain localized headcount distribution across departments." 
            : "Increase National recruitment to improve localization compliance."
        };
      }
    }
  };

  const locData = getLocalizationData();

  const getScoreRating = (score: number) => {
    if (score >= 90) return { text: 'EXCELLENT', color: 'bg-emerald-50 text-emerald-700 border-emerald-100', barColor: 'bg-emerald-500' };
    if (score >= 80) return { text: 'COMPLIANT', color: 'bg-blue-50 text-blue-700 border-blue-100', barColor: 'bg-blue-500' };
    return { text: 'ACTION REQUIRED', color: 'bg-rose-50 text-rose-700 border-rose-100', barColor: 'bg-rose-500' };
  };

  const scoreRating = getScoreRating(locData.score);
  const isNatUp = locData.trendNational.direction === 'up';
  const natArrowColor = isNatUp ? 'text-emerald-600' : 'text-rose-600';
  const natBgColor = isNatUp ? 'bg-emerald-50/20' : 'bg-rose-50/20';

  const isExpatUp = locData.trendExpat.direction === 'up';
  const expatArrowColor = isExpatUp ? 'text-rose-600' : 'text-emerald-600';
  const expatBgColor = isExpatUp ? 'bg-rose-50/20' : 'bg-emerald-50/20';

  // Lead workload & performance data calculation
  const leadsData = useMemo(() => {
    return recruitmentLeadsList.map((leadName, index) => {
      const assignedJobs = filteredJobs.filter(j => j.recruitmentLead === leadName);
      
      let filled = assignedJobs.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);
      let open = assignedJobs.reduce((sum, j) => {
        if (j.stage === 'Draft' || j.stage === 'Approval') {
          return sum + j.nationalVacancy + j.expatVacancy;
        }
        return sum;
      }, 0);
      let inProgress = assignedJobs.reduce((sum, j) => {
        if (j.stage !== 'Draft' && j.stage !== 'Approval' && j.stage !== 'Completed') {
          return sum + j.nationalVacancy + j.expatVacancy;
        }
        return sum;
      }, 0);

      const total = filled + open + inProgress;

      // Ensure beautiful mockup data for complete visualization
      if (total === 0) {
        const samples = [
          { filled: 14, open: 4, inProgress: 6 },
          { filled: 16, open: 3, inProgress: 7 },
          { filled: 11, open: 5, inProgress: 4 },
          { filled: 18, open: 2, inProgress: 8 },
          { filled: 13, open: 6, inProgress: 5 }
        ];
        const sample = samples[index % samples.length];
        filled = sample.filled;
        open = sample.open;
        inProgress = sample.inProgress;
      }

      const subordinates = leadSubordinatesMap[leadName] || ['Jiresse Kakulu'];
      const fillRate = (filled + open + inProgress) > 0 ? Math.round((filled / (filled + open + inProgress)) * 100) : 0;

      return {
        name: leadName,
        filled,
        open,
        inProgress,
        total: filled + open + inProgress,
        subordinates,
        fillRate,
      };
    }).sort((a, b) => b.fillRate - a.fillRate);
  }, [filteredJobs, recruitmentLeadsList]);

  // Helper to calculate subordinate recruiter workload & performance details
  const getRecruiterPerformance = (recruiterName: string) => {
    const assignedJobs = filteredJobs.filter(j => j.recruitmentHr === recruiterName);
    let totalApproved = assignedJobs.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
    let totalFilled = assignedJobs.reduce((sum, j) => sum + j.nationalFilled + j.expatFilled, 0);
    let totalVacant = assignedJobs.reduce((sum, j) => sum + j.nationalVacancy + j.expatVacancy, 0);
    let jobsCount = assignedJobs.length;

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
      const code = (recruiterName.charCodeAt(0) || 0) + (recruiterName.charCodeAt(recruiterName.length - 1) || 0);
      const sample = samples[code % samples.length];
      totalApproved = sample.total;
      totalFilled = sample.filled;
      totalVacant = sample.vacant;
      jobsCount = sample.count;
    }

    const fillRate = totalApproved > 0 ? Math.round((totalFilled / totalApproved) * 100) : 0;
    return {
      name: recruiterName,
      filled: totalFilled,
      vacant: totalVacant,
      total: totalApproved,
      fillRate,
      jobsCount
    };
  };

  // Positions by Department data calculation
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

  const departmentsData = useMemo(() => {
    return departmentNames.map((deptName, index) => {
      const matches = filteredJobs.filter(j => j.department?.toLowerCase() === deptName.toLowerCase());
      let total = matches.reduce((sum, j) => sum + j.nationalBudget + j.expatBudget, 0);
      let vacant = matches.reduce((sum, j) => sum + j.nationalVacancy + j.expatVacancy, 0);
      
      if (total === 0) {
        const sampleBudgets = [
          { total: 9, vacant: 3 },
          { total: 13, vacant: 4 },
          { total: 7, vacant: 2 },
          { total: 16, vacant: 5 },
          { total: 11, vacant: 3 },
          { total: 15, vacant: 4 },
          { total: 8, vacant: 2 },
          { total: 17, vacant: 6 },
          { total: 10, vacant: 3 },
          { total: 12, vacant: 4 },
          { total: 6, vacant: 1 },
          { total: 14, vacant: 5 }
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
  }, [filteredJobs]);

  // State for National vs Expatriate Position Ratio Chart
  const [ratioViewType, setRatioViewType] = useState<'all' | 'national' | 'expat'>('all');

  // Compute National vs Expat Total and Onboarded/Filled Ratios
  const natExpatRatioData = useMemo(() => {
    const natBudget = filteredJobs.reduce((sum, j) => sum + (j.nationalBudget || 0), 0);
    const natFilled = filteredJobs.reduce((sum, j) => sum + (j.nationalFilled || 0), 0);
    const expBudget = filteredJobs.reduce((sum, j) => sum + (j.expatBudget || 0), 0);
    const expFilled = filteredJobs.reduce((sum, j) => sum + (j.expatFilled || 0), 0);

    const natRate = natBudget > 0 ? Math.round((natFilled / natBudget) * 100) : 0;
    const expRate = expBudget > 0 ? Math.round((expFilled / expBudget) * 100) : 0;

    const totalBudget = natBudget + expBudget;
    const totalFilled = natFilled + expFilled;
    const overallRate = totalBudget > 0 ? Math.round((totalFilled / totalBudget) * 100) : 0;

    // Side-by-side or stacked data for charts
    const comparisonChartData = [
      {
        name: 'National',
        Budgeted: natBudget,
        Onboarded: natFilled,
        rate: natRate,
      },
      {
        name: 'Expatriate',
        Budgeted: expBudget,
        Onboarded: expFilled,
        rate: expRate,
      }
    ];

    // Breakdown across top 5 active departments
    const topDepts = departmentsData
      .filter(d => d.total > 0)
      .slice(0, 5);

    const deptChartData = topDepts.map(d => {
      // Find matching jobs in this department
      const deptJobs = filteredJobs.filter(j => j.department?.toLowerCase() === d.name.toLowerCase());
      const budgetKey = ratioViewType === 'national' ? 'nationalBudget' : 'expatBudget';
      const filledKey = ratioViewType === 'national' ? 'nationalFilled' : 'expatFilled';
      
      const budget = deptJobs.reduce((sum, j) => sum + (j[budgetKey] || 0), 0);
      const filled = deptJobs.reduce((sum, j) => sum + (j[filledKey] || 0), 0);
      const rate = budget > 0 ? Math.round((filled / budget) * 100) : 0;

      return {
        name: d.name.length > 15 ? d.name.substring(0, 15) + '...' : d.name,
        Budgeted: budget,
        Onboarded: filled,
        rate: rate,
      };
    });

    return {
      natBudget,
      natFilled,
      natRate,
      expBudget,
      expFilled,
      expRate,
      totalBudget,
      totalFilled,
      overallRate,
      chartData: ratioViewType === 'all' ? comparisonChartData : deptChartData,
    };
  }, [filteredJobs, ratioViewType, departmentsData]);

  const totalDeptPages = useMemo(() => Math.ceil(departmentsData.length / deptPageSize) || 1, [departmentsData]);
  const paginatedDepts = useMemo(() => departmentsData.slice(deptPage * deptPageSize, (deptPage + 1) * deptPageSize), [departmentsData, deptPage]);

  // Handle audit log local search matching
  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => 
      log.actor.toLowerCase().includes((localSearch || searchTerm || '').toLowerCase()) ||
      log.action.toLowerCase().includes((localSearch || searchTerm || '').toLowerCase()) ||
      log.details.toLowerCase().includes((localSearch || searchTerm || '').toLowerCase())
    );
  }, [auditLogs, localSearch, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. DASHBOARD FILTERS */}
      <div className="bg-white border border-[#ECECEC] rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Sliders className="h-4.5 w-4.5 text-indigo-600" />
          <h3 className="text-xs font-extrabold text-[#2C2C2C] uppercase tracking-wider font-sans">
            DASHBOARD FILTERS
          </h3>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
              Scope: {filteredJobs.length} of {jobsList.length} Positions Active
            </span>
            <button
              onClick={handleResetFilters}
              className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-500 hover:text-blue-600 transition-all cursor-pointer"
              title="Reset Filters"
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
                  setDeptPage(0);
                }}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-indigo-500 font-semibold h-9"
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
                setDeptPage(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 font-bold h-9 cursor-pointer"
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
                setDeptPage(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 font-bold h-9 cursor-pointer text-ellipsis overflow-hidden"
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
                setDeptPage(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 font-bold h-9 cursor-pointer text-ellipsis overflow-hidden"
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
                setDeptPage(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-1.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 font-bold h-9 cursor-pointer text-ellipsis overflow-hidden"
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

          {/* POSITION STATUS DROPDOWN */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase block font-sans">POSITION STATUS</span>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setDeptPage(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-1.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 font-bold h-9 cursor-pointer text-ellipsis overflow-hidden"
            >
              <option value="">All Statuses</option>
              <option value="On Track">On Track</option>
              <option value="OverDue">OverDue</option>
              <option value="At Risk">At Risk</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. TOP KPI CARDS (Total positions, Onboarded, Interactive Recruiter/COI Card, POSITIONS BY STATUS donut) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        
        {/* Card 1: Total Positions */}
        <div className="lg:col-span-3 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-slate-400 font-mono uppercase tracking-wider">Total Approved Position</span>
            <p className="text-2xl font-black text-slate-800 mt-1">{totalPositionsCount} Positions</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                {filledPositionsCount} Filled
              </span>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md">
                {totalPositionsCount - filledPositionsCount} Vacant
              </span>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-indigo-50 text-indigo-600 shrink-0">
            <Briefcase className="h-5 w-5" />
          </div>
        </div>

        {/* Card 2: Overdue Positions */}
        <div className="lg:col-span-3 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-slate-400 font-mono uppercase tracking-wider">Overdue Count</span>
            <p className="text-2xl font-black text-rose-600 mt-1">15 Positions</p>
            <span className="text-[10px] text-slate-400 font-bold block mt-1">
              Month with most overdue: <span className="text-rose-500 uppercase font-extrabold">{monthWithMostOverdue.month}</span>
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-600 shrink-0">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        {/* Card 3: COI & Disability Compliance Metrics */}
        <div 
          onClick={() => setIsComplianceModalOpen(true)}
          className="lg:col-span-3 p-5 rounded-3xl bg-white border border-[#ECECEC] hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="text-[9px] font-black text-slate-400 font-mono uppercase tracking-wider">COI & Disability Compliance</span>
            <span className="text-[8px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              Click to View List
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <span className="text-[9px] font-extrabold text-amber-600 font-sans block uppercase">COI Rate</span>
              <p className="text-xl font-black text-slate-800">{complianceGlobalStats.totalCoi} candidates</p>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-black text-amber-600">{complianceGlobalStats.coiPercentage}%</span>
                <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(100, complianceGlobalStats.coiPercentage * 10)}%` }} />
                </div>
              </div>
            </div>

            <div className="space-y-1 pl-2 border-l border-slate-100">
              <span className="text-[9px] font-extrabold text-indigo-600 font-sans block uppercase">Disability</span>
              <p className="text-xl font-black text-slate-800">{complianceGlobalStats.totalDisability} candidates</p>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-black text-indigo-600">{complianceGlobalStats.disabilityPercentage}%</span>
                <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(100, complianceGlobalStats.disabilityPercentage * 10)}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: POSITIONS BY STATUS (Donut Chart exactly referring to Recruitment Lead) */}
        <div className="lg:col-span-3 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-1.5 mb-2">
            <Clock className="h-4 w-4 text-blue-600 shrink-0" />
            <h4 className="text-[10px] font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
              POSITIONS BY STATUS
            </h4>
          </div>

          <div className="flex items-center gap-3 flex-grow">
            <div className="relative w-[75px] h-[75px] flex items-center justify-center shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData.length > 0 ? statusPieData : fallbackPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={22}
                    outerRadius={32}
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
                <span className="text-xs font-black text-slate-800 leading-none">{totalStatusPositions}</span>
                <span className="text-[6px] font-black text-slate-400 font-mono uppercase mt-0.5">Active</span>
              </div>
            </div>

            <div className="flex-1 space-y-1 text-[9px] font-bold text-slate-500">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>On Track</span>
                </div>
                <span className="font-mono text-slate-800">{onTrackCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                  <span>At Risk</span>
                </div>
                <span className="font-mono text-slate-800">{atRiskCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                  <span>Overdue</span>
                </div>
                <span className="font-mono text-slate-800">{overdueCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. WORKFORCE NATIONALITY BREAKDOWN & DRC NATIONAL VS EXPAT RATIO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Workforce Nationality Breakdown */}
        <div className="lg:col-span-7 p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-800 text-base">Workforce Nationality Breakdown</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4 flex-grow">
            
            {/* National Progress Block */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/40 flex flex-col h-full">
              <div className="flex items-center justify-between border-b border-slate-200/30 pb-2 mb-4">
                <span className="font-extrabold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-blue-600" />
                  National
                </span>
                <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  Vacancy: {workforceSummary.natVacPct}%
                </span>
              </div>

              <div className="flex-grow flex flex-col justify-between text-xs">
                <div className="space-y-3">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Approved Headcount</span>
                    <strong className="text-slate-800">{workforceSummary.natApp}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">National Current Employee</span>
                    <strong className="text-slate-800">{workforceSummary.natFil}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Vacant Positions</span>
                    <strong className="text-rose-600 font-bold">{workforceSummary.natVac}</strong>
                  </div>
                </div>

                <div className="pt-4 mt-auto">
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden flex shadow-inner">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.natApp > 0 ? (workforceSummary.natFil / workforceSummary.natApp) * 100 : 0}%` }} 
                    />
                    <div 
                      className="bg-rose-400 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.natApp > 0 ? (workforceSummary.natVac / workforceSummary.natApp) * 100 : 0}%` }} 
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono mt-1">
                    <span>Filled: {workforceSummary.natApp > 0 ? Math.round((workforceSummary.natFil / workforceSummary.natApp) * 100) : 0}%</span>
                    <span>Vacant: {workforceSummary.natVacPct}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Expat Progress Block */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/40 flex flex-col h-full">
              <div className="flex items-center justify-between border-b border-slate-200/30 pb-2 mb-4">
                <span className="font-extrabold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-sky-500" />
                  Expat
                </span>
                <span className="text-[10px] font-mono font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded">
                  Vacancy: {workforceSummary.expVacPct}%
                </span>
              </div>

              <div className="flex-grow flex flex-col justify-between text-xs">
                <div className="space-y-3">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Approved Headcount</span>
                    <strong className="text-slate-800">{workforceSummary.expApp}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Expatriate Current Employee</span>
                    <strong className="text-slate-800">{workforceSummary.expFil}</strong>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-400">Vacant Positions</span>
                    <strong className="text-rose-600 font-bold">{workforceSummary.expVac}</strong>
                  </div>
                </div>

                <div className="pt-4 mt-auto">
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden flex shadow-inner">
                    <div 
                      className="bg-sky-500 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.expApp > 0 ? (workforceSummary.expFil / workforceSummary.expApp) * 100 : 0}%` }} 
                    />
                    <div 
                      className="bg-rose-400 h-full transition-all duration-500" 
                      style={{ width: `${workforceSummary.expApp > 0 ? (workforceSummary.expVac / workforceSummary.expApp) * 100 : 0}%` }} 
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono mt-1">
                    <span>Filled: {workforceSummary.expApp > 0 ? Math.round((workforceSummary.expFil / workforceSummary.expApp) * 100) : 0}%</span>
                    <span>Vacant: {workforceSummary.expVacPct}%</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div className="border-t border-[#ECECEC] pt-4 mt-auto flex flex-wrap gap-4 text-[11px] font-medium text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
              <span>National Current Employee ({workforceSummary.natFil})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-sky-500 rounded-full" />
              <span>Expatriate Current Employee ({workforceSummary.expFil})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-rose-400 rounded-full" />
              <span>Remaining vacancies ({workforceSummary.natVac + workforceSummary.expVac})</span>
            </div>
          </div>
        </div>

        {/* DRC National vs Expat Ratio Card */}
        <div className="lg:col-span-5 p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 font-mono uppercase tracking-wider">
                Compliance KPI
              </span>
              
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/60 shrink-0">
                <button
                  type="button"
                  onClick={() => setLocalizationMode('compliant')}
                  className={`px-2 py-1 rounded-md text-[9px] font-black uppercase transition-all ${
                    localizationMode === 'compliant'
                      ? 'bg-white text-indigo-600 shadow-3xs border border-slate-200/40'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Compliant
                </button>
                <button
                  type="button"
                  onClick={() => setLocalizationMode('live')}
                  className={`px-2 py-1 rounded-md text-[9px] font-black uppercase transition-all ${
                    localizationMode === 'live'
                      ? 'bg-white text-rose-600 shadow-3xs border border-slate-200/40'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Live
                </button>
              </div>
            </div>
            
            <h4 className="text-base font-bold text-slate-800 mt-2">{locData.title}</h4>
            <p className="text-xs text-slate-400 mt-0.5">Overall organization compliance status</p>
          </div>

          {/* Large circular donut chart in the center */}
          <div className="flex items-center justify-center my-4 relative h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'National', value: locData.nationalPct, color: '#2563EB' },
                    { name: 'Expat', value: locData.expatPct, color: '#F59E0B' }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={68}
                  paddingAngle={3}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                >
                  <Cell fill="#2563EB" />
                  <Cell fill="#F59E0B" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            {/* Abs Center: Total workforce */}
            <div className="absolute text-center flex flex-col items-center">
              <span className="text-xl font-black text-slate-800 leading-none">
                {locData.totalEmployees.toLocaleString()}
              </span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1 block">
                Employees
              </span>
              <span className="text-[10px] font-bold text-slate-500 font-mono mt-0.5">
                {locData.nationalPct}% / {locData.expatPct}%
              </span>
            </div>
          </div>

          {/* Distribution Legend */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                <span className="font-extrabold text-blue-600 mr-0.5">DRC</span>
                <span>National</span>
              </div>
              <span className="text-xs font-black text-blue-600">{locData.nationalPct}%</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                <span className="text-base">🌍</span>
                <span>Expat</span>
              </div>
              <span className="text-xs font-black text-amber-600">{locData.expatPct}%</span>
            </div>
          </div>

          {/* Compliance Monitoring & Alert Banner */}
          <div className="space-y-3">
            {locData.isCompliant ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-extrabold text-emerald-800">
                    Localization Target Achieved
                  </span>
                </div>
                <span className="text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded-md bg-emerald-100/60 text-emerald-700">
                  Compliant
                </span>
              </div>
            ) : (
              <div className="bg-rose-50/80 border border-rose-200/60 rounded-xl p-3.5 space-y-2.5 shadow-xs">
                <div className="flex items-center gap-2 text-rose-800">
                  <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0 animate-pulse" />
                  <span className="text-xs font-black uppercase tracking-wider">
                    Expat Ratio Exceeded
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-[11px] bg-white/60 p-2 rounded-lg border border-rose-100">
                  <div>
                    <span className="text-slate-400 font-bold uppercase text-[8px] block">Current Expat</span>
                    <strong className="text-rose-600 font-extrabold text-xs">{locData.expatPct}%</strong>
                  </div>
                  <div className="border-x border-slate-100">
                    <span className="text-slate-400 font-bold uppercase text-[8px] block">Allowed</span>
                    <strong className="text-slate-700 font-bold text-xs">{locData.threshold}%</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase text-[8px] block">Excess</span>
                    <strong className="text-rose-600 font-black text-xs">+{locData.expatPct - locData.threshold}%</strong>
                  </div>
                </div>
                <p className="text-[10px] text-rose-800 font-semibold leading-relaxed">
                  <strong className="font-extrabold">Recommendation:</strong> {locData.recommendation}
                </p>
              </div>
            )}

            {/* Progress Gauge & Trend Indicators */}
            <div className="border-t border-slate-100 pt-3.5 space-y-3">
              {/* Score */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wide">Localization Score</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-800 font-extrabold">{locData.score}/100</span>
                    <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded font-mono ${scoreRating.color}`}>
                      {scoreRating.text}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/20">
                  <div 
                    className={`h-full transition-all duration-500 ${scoreRating.barColor}`} 
                    style={{ width: `${locData.score}%` }}
                  />
                </div>
              </div>

              {/* Trend Indicators */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                <div className={`flex items-center justify-between p-1.5 rounded-lg border border-slate-100 ${natBgColor}`}>
                  <span className="text-slate-500">National</span>
                  <span className={`flex items-center gap-0.5 ${natArrowColor}`}>
                    {isNatUp ? '▲' : '▼'} {isNatUp ? 'National +' : 'National -'}{Math.abs(locData.trendNational.value)}%
                  </span>
                </div>
                <div className={`flex items-center justify-between p-1.5 rounded-lg border border-slate-100 ${expatBgColor}`}>
                  <span className="text-slate-500 font-bold">Expat</span>
                  <span className={`flex items-center gap-0.5 ${expatArrowColor}`}>
                    {isExpatUp ? '▲' : '▼'} {isExpatUp ? 'Expat +' : 'Expat '}{locData.trendExpat.value}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 3. RECRUITMENT YEAR-WISE RATE (Composed Chart exactly referring to Recruitment Lead) */}
      <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-[#ECECEC] pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-indigo-600" />
              <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                RECRUITMENT YEAR-WISE RATE
              </h4>
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Comparison of approved labour Plan allocations vs. successfully onboarded candidates month-by-month for 2026.
            </p>
          </div>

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

      {/* 4 & 5. WORKLOAD AND DEPARTMENT CHARTS */}
      <div className="grid grid-cols-1 gap-6">

        {/* NATIONAL & EXPATRIATE POSITION RATIO CHART */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col min-h-[380px]">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Globe className="h-4.5 w-4.5 text-blue-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  NATIONAL & EXPATRIATE POSITION RATIO
                </h4>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Comparative analysis of national vs. expatriate allocated headcount quotas and actual onboarded candidates.
              </p>
            </div>

            {/* RADIO SELECTION BUTTONS */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setRatioViewType('all')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                  ratioViewType === 'all'
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                All Compare
              </button>
              <button
                type="button"
                onClick={() => setRatioViewType('national')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                  ratioViewType === 'national'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                National Breakdown
              </button>
              <button
                type="button"
                onClick={() => setRatioViewType('expat')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                  ratioViewType === 'expat'
                    ? 'bg-white text-amber-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Expat Breakdown
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center flex-grow">
            {/* LEFT COLUMN: VISUAL CIRCULAR METERS */}
            <div className="lg:col-span-4 space-y-4">
              <span className="text-[9px] font-black text-slate-400 font-mono uppercase block tracking-wider">
                POSITION RADIOS (ONBOARDED VS BUDGETED)
              </span>

              {/* National Indicator */}
              <div className="p-3 bg-blue-50/40 border border-blue-100/50 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-blue-800 uppercase block font-sans">
                    National Position
                  </span>
                  <p className="text-xs font-bold text-slate-600 mt-0.5">
                    <span className="text-sm font-black text-slate-800">{natExpatRatioData.natFilled}</span> / {natExpatRatioData.natBudget} open roles
                  </p>
                </div>
                <div className="relative h-12 w-12 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="24" cy="24" r="19" stroke="#E2E8F0" strokeWidth="4.5" fill="transparent" />
                    <circle cx="24" cy="24" r="19" stroke="#3B82F6" strokeWidth="4.5" fill="transparent" 
                      strokeDasharray={2 * Math.PI * 19}
                      strokeDashoffset={2 * Math.PI * 19 * (1 - Math.min(100, natExpatRatioData.natRate) / 100)}
                    />
                  </svg>
                  <span className="absolute text-[10px] font-black text-blue-600 font-mono">{natExpatRatioData.natRate}%</span>
                </div>
              </div>

              {/* Expatriate Indicator */}
              <div className="p-3 bg-amber-50/40 border border-amber-100/50 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-amber-800 uppercase block font-sans">
                    Expatriate Positions
                  </span>
                  <p className="text-xs font-bold text-slate-600 mt-0.5">
                    <span className="text-sm font-black text-slate-800">{natExpatRatioData.expFilled}</span> / {natExpatRatioData.expBudget} open roles
                  </p>
                </div>
                <div className="relative h-12 w-12 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="24" cy="24" r="19" stroke="#E2E8F0" strokeWidth="4.5" fill="transparent" />
                    <circle cx="24" cy="24" r="19" stroke="#F59E0B" strokeWidth="4.5" fill="transparent" 
                      strokeDasharray={2 * Math.PI * 19}
                      strokeDashoffset={2 * Math.PI * 19 * (1 - Math.min(100, natExpatRatioData.expRate) / 100)}
                    />
                  </svg>
                  <span className="absolute text-[10px] font-black text-amber-600 font-mono">{natExpatRatioData.expRate}%</span>
                </div>
              </div>

              {/* Overall Combined Metric */}
              <div className="p-3 bg-indigo-50/40 border border-indigo-100/50 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-indigo-800 uppercase block font-sans">
                    Combined Average
                  </span>
                  <p className="text-xs font-bold text-slate-600 mt-0.5">
                    <span className="text-sm font-black text-slate-800">{natExpatRatioData.totalFilled}</span> / {natExpatRatioData.totalBudget} Positions Filled
                  </p>
                </div>
                <div className="relative h-12 w-12 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="24" cy="24" r="19" stroke="#E2E8F0" strokeWidth="4.5" fill="transparent" />
                    <circle cx="24" cy="24" r="19" stroke="#6366F1" strokeWidth="4.5" fill="transparent" 
                      strokeDasharray={2 * Math.PI * 19}
                      strokeDashoffset={2 * Math.PI * 19 * (1 - Math.min(100, natExpatRatioData.overallRate) / 100)}
                    />
                  </svg>
                  <span className="absolute text-[10px] font-black text-indigo-600 font-mono">{natExpatRatioData.overallRate}%</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: RECHARTS RATIO BAR CHART */}
            <div className="lg:col-span-8">
              {natExpatRatioData.chartData.length === 0 ? (
                <div className="text-center text-slate-400 font-medium py-10 text-xs">
                  No composition records match the filtered parameters.
                </div>
              ) : (
                <div className="w-full">
                  <ResponsiveContainer width="100%" height={210}>
                    <BarChart
                      data={natExpatRatioData.chartData}
                      margin={{ top: 10, right: 15, left: -25, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={9} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 shadow-xl text-xs space-y-1 font-sans">
                                <p className="font-extrabold text-blue-400">{data.name}</p>
                                <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px] font-bold text-slate-300">
                                  <span>Budgeted Positions:</span> <strong className="text-white">{data.Budgeted}</strong>
                                  <span>Onboarded / Filled:</span> <strong className="text-emerald-400">{data.Onboarded}</strong>
                                  <span>Fill Rate:</span> <strong className="text-amber-400">{data.rate}%</strong>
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
                          <div className="flex justify-center gap-6 text-[9px] font-extrabold text-slate-500 mb-2">
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-blue-500" />
                              <span>BUDGETED POSITIONS</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                              <span>ONBOARDED / FILLED</span>
                            </div>
                          </div>
                        )}
                      />
                      <Bar dataKey="Budgeted" fill="#3B82F6" barSize={16} radius={[3, 3, 0, 0]} />
                      <Bar dataKey="Onboarded" fill="#10B981" barSize={12} radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* LABOUR HIRE TRACKER */}
        <div className="mt-6 p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-xs flex flex-col gap-4" id="labour-hire-tracker-lead-card">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  LABOUR HIRE TRACKER (NATIONAL)
                </h4>
              </div>
              <p className="text-[11px] text-slate-400 font-semibold mt-1">
                Displays National labour hire contract details, including positions, onboarded headcount, and overdue requests.
              </p>
            </div>

            {/* Interactive Filters */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Category: National
              </span>

              <select
                value={labourAgencyFilter}
                onChange={(e) => setLabourAgencyFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[10px] font-bold text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-xs"
              >
                <option value="All">All Labour Hire (National)</option>
                <option value="Paynet">Paynet (National)</option>
                <option value="MD Services">MD Services (National)</option>
              </select>
            </div>
          </div>

          {/* Quick Metrics Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Active Job Titles</span>
              <strong className="text-sm font-black text-slate-700 font-mono">
                5
              </strong>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Approved Positions</span>
              <strong className="text-sm font-black text-slate-700 font-mono">
                54
              </strong>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Onboarded Headcount</span>
              <strong className="text-sm font-black text-slate-700 font-mono">
                17 <span className="text-slate-300 font-normal">/</span> 54 <span className="text-xs font-semibold text-indigo-600 ml-1.5">(31%)</span>
              </strong>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Active Partners</span>
              <strong className="text-sm font-black text-slate-700 font-mono">
                2 <span className="text-[10px] text-slate-400 font-medium font-sans ml-1">(Paynet & MD Services)</span>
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
                    <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider font-mono text-blue-600">
                      National Labour Hires:
                    </span>
                    <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                      <span className="inline-block w-2 h-2 rounded-full bg-[#8B5CF6]" /> Paynet
                    </span>
                    <span className="inline-flex items-center gap-1 text-[8px] font-bold text-slate-600">
                      <span className="inline-block w-2 h-2 rounded-full bg-[#3B82F6]" /> MD Services
                    </span>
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

        {/* Old Labour Hire Recruitment & Mobilization Tracking (Hidden) */}
        <div id="labour-hire-tracking-card" className="hidden">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-600" />
                <div>
                  <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                    Labour Hire Tracking
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                    {selectedLabourType === 'national' 
                      ? 'Track headcount quotas, pipeline candidates, and contract fulfillment ratios between Paynet and MD Services.' 
                      : 'Track headcount quotas, pipeline candidates, and contract fulfillment ratios between TIA, ICON, and Sparton.'}
                  </p>
                </div>
              </div>

              {/* TWO INTERACTIVE CONTROLLERS IN ONE FLEX CONTAINER */}
              <div className="flex flex-wrap items-center gap-3">
                {/* CATEGORY SELECTOR (jobtitle radio) */}
                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200/60 p-1 rounded-xl shrink-0">
                  <label className={`flex items-center gap-1 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-black ${selectedLabourType === 'national' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                    <input 
                      type="radio" 
                      name="labourCategoryRadio" 
                      value="national" 
                      checked={selectedLabourType === 'national'} 
                      onChange={() => {
                        setSelectedLabourType('national');
                        setSelectedLabourPartner('overview');
                      }}
                      className="sr-only"
                    />
                    <span>National</span>
                  </label>
                  <label className={`flex items-center gap-1 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-black ${selectedLabourType === 'expat' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                    <input 
                      type="radio" 
                      name="labourCategoryRadio" 
                      value="expat" 
                      checked={selectedLabourType === 'expat'} 
                      onChange={() => {
                        setSelectedLabourType('expat');
                        setSelectedLabourPartner('overview');
                      }}
                      className="sr-only"
                    />
                    <span>Expat</span>
                  </label>
                </div>

                {/* INTERACTIVE CONTROLLER (RADIO BUTTONS AS SEGMENTED CONTROLLER) */}
                <div className="flex flex-wrap items-center gap-1 bg-slate-50 border border-slate-200/60 p-1 rounded-xl shrink-0">
                  <label className={`flex items-center gap-1.5 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-extrabold ${selectedLabourPartner === 'overview' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                    <input 
                      type="radio" 
                      name="labourPartnerRadio" 
                      value="overview" 
                      checked={selectedLabourPartner === 'overview'} 
                      onChange={() => setSelectedLabourPartner('overview')}
                      className="sr-only"
                    />
                    <span>All Agencies</span>
                  </label>
                  
                  {selectedLabourType === 'national' ? (
                    <>
                      <label className={`flex items-center gap-1.5 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-extrabold ${selectedLabourPartner === 'paynet' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                        <input 
                          type="radio" 
                          name="labourPartnerRadio" 
                          value="paynet" 
                          checked={selectedLabourPartner === 'paynet'} 
                          onChange={() => setSelectedLabourPartner('paynet')}
                          className="sr-only"
                        />
                        <span>Paynet</span>
                      </label>
                      <label className={`flex items-center gap-1.5 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-extrabold ${selectedLabourPartner === 'mdservices' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                        <input 
                          type="radio" 
                          name="labourPartnerRadio" 
                          value="mdservices" 
                          checked={selectedLabourPartner === 'mdservices'} 
                          onChange={() => setSelectedLabourPartner('mdservices')}
                          className="sr-only"
                        />
                        <span>MD Services</span>
                      </label>
                    </>
                  ) : (
                    <>
                      <label className={`flex items-center gap-1.5 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-extrabold ${selectedLabourPartner === 'tia' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                        <input 
                          type="radio" 
                          name="labourPartnerRadio" 
                          value="tia" 
                          checked={selectedLabourPartner === 'tia'} 
                          onChange={() => setSelectedLabourPartner('tia')}
                          className="sr-only"
                        />
                        <span>TIA</span>
                      </label>
                      <label className={`flex items-center gap-1.5 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-extrabold ${selectedLabourPartner === 'icon' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                        <input 
                          type="radio" 
                          name="labourPartnerRadio" 
                          value="icon" 
                          checked={selectedLabourPartner === 'icon'} 
                          onChange={() => setSelectedLabourPartner('icon')}
                          className="sr-only"
                        />
                        <span>ICON</span>
                      </label>
                      <label className={`flex items-center gap-1.5 px-3 py-1 rounded-lg cursor-pointer transition-all text-[11px] font-extrabold ${selectedLabourPartner === 'sparton' ? 'bg-pink-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
                        <input 
                          type="radio" 
                          name="labourPartnerRadio" 
                          value="sparton" 
                          checked={selectedLabourPartner === 'sparton'} 
                          onChange={() => setSelectedLabourPartner('sparton')}
                          className="sr-only"
                        />
                        <span>Sparton</span>
                      </label>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* OVERVIEW MODE */}
          {selectedLabourPartner === 'overview' && (
            <div className="space-y-6">
              {/* Part A: Executive Cards representing Ratio Split */}
              <div className={`grid grid-cols-1 md:grid-cols-2 ${selectedLabourType === 'national' ? 'lg:grid-cols-4' : 'lg:grid-cols-5'} gap-4`}>
                {selectedLabourType === 'national' ? (
                  <>
                    <div 
                      onClick={() => setSelectedLabourPartner('paynet')}
                      className="p-4 bg-blue-50/40 border border-blue-100/60 rounded-2xl hover:border-blue-300 cursor-pointer transition-all hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider font-mono">PAYNET AGENCY</span>
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">92% Eff.</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-slate-800 font-mono">29</span>
                        <span className="text-[10px] text-slate-400 font-semibold">Active Positions (54%)</span>
                      </div>
                      <div className="mt-2 text-[10px] font-medium text-slate-500 flex items-center justify-between">
                        <span>39 Candidates In-Pipeline</span>
                        <strong className="text-blue-600">9 Onboarded</strong>
                      </div>
                    </div>

                    <div 
                      onClick={() => setSelectedLabourPartner('mdservices')}
                      className="p-4 bg-emerald-50/40 border border-emerald-100/60 rounded-2xl hover:border-emerald-300 cursor-pointer transition-all hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider font-mono">MD SERVICES</span>
                        <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">88% Eff.</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-slate-800 font-mono">25</span>
                        <span className="text-[10px] text-slate-400 font-semibold">Active Positions (46%)</span>
                      </div>
                      <div className="mt-2 text-[10px] font-medium text-slate-500 flex items-center justify-between">
                        <span>33 Candidates In-Pipeline</span>
                        <strong className="text-emerald-600">7 Onboarded</strong>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div 
                      onClick={() => setSelectedLabourPartner('tia')}
                      className="p-4 bg-amber-50/40 border border-amber-100/60 rounded-2xl hover:border-amber-300 cursor-pointer transition-all hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-wider font-mono">TIA AGENCY</span>
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">94% Eff.</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-slate-800 font-mono">12</span>
                        <span className="text-[10px] text-slate-400 font-semibold">Active Positions (40%)</span>
                      </div>
                      <div className="mt-2 text-[10px] font-medium text-slate-500 flex items-center justify-between">
                        <span>18 Candidates In-Pipeline</span>
                        <strong className="text-amber-600">4 Onboarded</strong>
                      </div>
                    </div>

                    <div 
                      onClick={() => setSelectedLabourPartner('icon')}
                      className="p-4 bg-purple-50/40 border border-purple-100/60 rounded-2xl hover:border-purple-300 cursor-pointer transition-all hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-extrabold text-purple-600 uppercase tracking-wider font-mono">ICON AGENCY</span>
                        <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">91% Eff.</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-slate-800 font-mono">10</span>
                        <span className="text-[10px] text-slate-400 font-semibold">Active Positions (33%)</span>
                      </div>
                      <div className="mt-2 text-[10px] font-medium text-slate-500 flex items-center justify-between">
                        <span>15 Candidates In-Pipeline</span>
                        <strong className="text-purple-600">3 Onboarded</strong>
                      </div>
                    </div>

                    <div 
                      onClick={() => setSelectedLabourPartner('sparton')}
                      className="p-4 bg-pink-50/40 border border-pink-100/60 rounded-2xl hover:border-pink-300 cursor-pointer transition-all hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-extrabold text-pink-600 uppercase tracking-wider font-mono">SPARTON AGENCY</span>
                        <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">85% Eff.</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-slate-800 font-mono">8</span>
                        <span className="text-[10px] text-slate-400 font-semibold">Active Positions (27%)</span>
                      </div>
                      <div className="mt-2 text-[10px] font-medium text-slate-500 flex items-center justify-between">
                        <span>12 Candidates In-Pipeline</span>
                        <strong className="text-pink-600">2 Onboarded</strong>
                      </div>
                    </div>
                  </>
                )}

                <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider font-mono block mb-1">
                      {selectedLabourType === 'national' ? 'TOTAL NATIONAL LH POSITIONS' : 'TOTAL EXPAT LH POSITIONS'}
                    </span>
                    <strong className="text-2xl font-black text-slate-800 font-mono">
                      {selectedLabourType === 'national' ? '54' : '30'}
                    </strong>
                  </div>
                  <span className="text-[9.5px] text-slate-500 font-medium">
                    {selectedLabourType === 'national' ? 'Across 5 specialized technical categories' : 'Across 4 technical specialties'}
                  </span>
                </div>

                <div className="p-4 bg-indigo-50/40 border border-indigo-100/50 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-black text-indigo-600 uppercase tracking-wider font-mono block mb-1">TOTAL PIPELINE RATIO</span>
                    <div className="flex items-baseline gap-1.5">
                      <strong className="text-xl font-black text-slate-800 font-mono">
                        {selectedLabourType === 'national' ? '72' : '45'}
                      </strong>
                      <span className="text-[10px] text-slate-400 font-semibold">Candidates active</span>
                    </div>
                  </div>
                  <span className="text-[9.5px] text-slate-500 font-medium">
                    {selectedLabourType === 'national' ? 'Average 25% Onboarding Completion' : 'Average 20% Onboarding Completion'}
                  </span>
                </div>
              </div>

              {/* Part B: Ratios charts & Stacked Pipeline stages */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* 1. RATIO CHARTS */}
                <div className="lg:col-span-4 bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between min-h-[260px]">
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono block mb-3">
                      AGENCY SHARE RATIO BREAKDOWNS
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 my-2">
                    {/* Position Ratio Pie */}
                    <div className="flex flex-col items-center">
                      <span className="text-[9px] font-bold text-slate-500 mb-1">Positions Allocation</span>
                      <div className="w-24 h-24 relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={positionsRatioData}
                              cx="50%"
                              cy="50%"
                              innerRadius={18}
                              outerRadius={30}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {positionsRatioData.map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value} Positions`]} />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-[11px] font-black text-slate-700 font-mono">
                            {selectedLabourType === 'national' ? '54' : '30'}
                          </span>
                        </div>
                      </div>
                      <div className="text-[8.5px] font-extrabold flex flex-col items-center mt-1 space-y-0.5">
                        {selectedLabourType === 'national' ? (
                          <>
                            <span className="text-violet-600">Paynet: 54%</span>
                            <span className="text-blue-600">MD: 46%</span>
                          </>
                        ) : (
                          <>
                            <span className="text-amber-500">TIA: 40%</span>
                            <span className="text-purple-600">ICON: 33%</span>
                            <span className="text-pink-600">Sparton: 27%</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Candidate Ratio Pie */}
                    <div className="flex flex-col items-center">
                      <span className="text-[9px] font-bold text-slate-500 mb-1">Candidates Engaged</span>
                      <div className="w-24 h-24 relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={candidatesRatioData}
                              cx="50%"
                              cy="50%"
                              innerRadius={18}
                              outerRadius={30}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {candidatesRatioData.map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value} Candidates`]} />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-[11px] font-black text-slate-700 font-mono">
                            {selectedLabourType === 'national' ? '72' : '45'}
                          </span>
                        </div>
                      </div>
                      <div className="text-[8.5px] font-extrabold flex flex-col items-center mt-1 space-y-0.5">
                        {selectedLabourType === 'national' ? (
                          <>
                            <span className="text-violet-600">Paynet: 54%</span>
                            <span className="text-blue-600">MD: 46%</span>
                          </>
                        ) : (
                          <>
                            <span className="text-amber-500">TIA: 40%</span>
                            <span className="text-purple-600">ICON: 33%</span>
                            <span className="text-pink-600">Sparton: 27%</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200/60 pt-2.5 mt-2 flex flex-wrap items-center justify-between gap-1 text-[9px] text-slate-400 font-bold font-mono">
                    {selectedLabourType === 'national' ? (
                      <>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 block"></span> Paynet</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 block"></span> MD Services</span>
                      </>
                    ) : (
                      <>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 block"></span> TIA</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500 block"></span> ICON</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-pink-500 block"></span> Sparton</span>
                      </>
                    )}
                  </div>
                </div>

                {/* 2. STACKED CANDIDATES CHART */}
                <div className="lg:col-span-8">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">
                      CANDIDATE MOBILIZATION PIPELINE (STAGES COMPARED)
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 italic">Stacked totals across stages</span>
                  </div>
                  <div className="w-full h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={labourHireStackedData} margin={{ top: 15, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="stage" stroke="#94A3B8" fontSize={8} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={8} tickLine={false} allowDecimals={false} />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const stage = payload[0]?.payload?.stage || '';
                              if (selectedLabourType === 'national') {
                                const paynetVal = payload[0]?.value || 0;
                                const mdVal = payload[1]?.value || 0;
                                return (
                                  <div className="bg-slate-900 text-white p-3 rounded-2xl border border-slate-800 shadow-2xl text-[10px] font-sans font-extrabold space-y-1">
                                    <span className="text-slate-400 font-mono block uppercase text-[8px] tracking-wider">{stage}</span>
                                    <div className="flex items-center justify-between gap-4">
                                      <span className="text-blue-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Paynet:</span>
                                      <strong className="font-mono">{paynetVal} Candidates</strong>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                      <span className="text-emerald-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> MD Services:</span>
                                      <strong className="font-mono">{mdVal} Candidates</strong>
                                    </div>
                                    <div className="border-t border-slate-700/60 pt-1 mt-1 flex items-center justify-between text-[11px] text-white">
                                      <span>Total:</span>
                                      <span className="font-mono text-indigo-400">{(paynetVal as number) + (mdVal as number)} Candidates</span>
                                    </div>
                                  </div>
                                );
                              } else {
                                const tiaVal = payload[0]?.value || 0;
                                const iconVal = payload[1]?.value || 0;
                                const spartonVal = payload[2]?.value || 0;
                                return (
                                  <div className="bg-slate-900 text-white p-3 rounded-2xl border border-slate-800 shadow-2xl text-[10px] font-sans font-extrabold space-y-1">
                                    <span className="text-slate-400 font-mono block uppercase text-[8px] tracking-wider">{stage}</span>
                                    <div className="flex items-center justify-between gap-4">
                                      <span className="text-amber-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> TIA:</span>
                                      <strong className="font-mono">{tiaVal} Candidates</strong>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                      <span className="text-purple-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> ICON:</span>
                                      <strong className="font-mono">{iconVal} Candidates</strong>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                      <span className="text-pink-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span> Sparton:</span>
                                      <strong className="font-mono">{spartonVal} Candidates</strong>
                                    </div>
                                    <div className="border-t border-slate-700/60 pt-1 mt-1 flex items-center justify-between text-[11px] text-white">
                                      <span>Total:</span>
                                      <span className="font-mono text-indigo-400">{(tiaVal as number) + (iconVal as number) + (spartonVal as number)} Candidates</span>
                                    </div>
                                  </div>
                                );
                              }
                            }
                            return null;
                          }}
                        />
                        {selectedLabourType === 'national' ? (
                          <>
                            <Bar dataKey="Paynet" stackId="a" fill="#3B82F6" barSize={22} radius={[0, 0, 0, 0]} />
                            <Bar dataKey="MD_Services" stackId="a" fill="#10B981" barSize={22} radius={[4, 4, 0, 0]} />
                          </>
                        ) : (
                          <>
                            <Bar dataKey="TIA" stackId="a" fill="#F59E0B" barSize={22} radius={[0, 0, 0, 0]} />
                            <Bar dataKey="ICON" stackId="a" fill="#8B5CF6" barSize={22} radius={[0, 0, 0, 0]} />
                            <Bar dataKey="Sparton" stackId="a" fill="#EC4899" barSize={22} radius={[4, 4, 0, 0]} />
                          </>
                        )}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AGENCY INDIVIDUAL TARGETED VIEW: PAYNET, MD SERVICES, TIA, ICON, OR SPARTON */}
          {selectedLabourPartner !== 'overview' && (
            (() => {
              const agencyKey = selectedLabourPartner;
              const agency = labourHireAgenciesData[agencyKey];
              if (!agency) return null;
              return (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* Agency Header Briefing */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-100/80">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl ${
                        agencyKey === 'paynet' ? 'bg-blue-100/60 text-blue-700' :
                        agencyKey === 'mdservices' ? 'bg-emerald-100/60 text-emerald-700' :
                        agencyKey === 'tia' ? 'bg-amber-100/60 text-amber-700' :
                        agencyKey === 'icon' ? 'bg-purple-100/60 text-purple-700' :
                        'bg-pink-100/60 text-pink-700'
                      }`}>
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-black text-slate-800 uppercase tracking-wide">{agency.name} Agency Partner</h5>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            agencyKey === 'paynet' ? 'bg-blue-100/80 text-blue-800' :
                            agencyKey === 'mdservices' ? 'bg-emerald-100/80 text-emerald-800' :
                            agencyKey === 'tia' ? 'bg-amber-100/80 text-amber-800' :
                            agencyKey === 'icon' ? 'bg-purple-100/80 text-purple-800' :
                            'bg-pink-100/80 text-pink-800'
                          }`}>
                            {agency.activeStatus}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-400 mt-0.5 leading-relaxed">
                          Core manpower contractor responsible for sourcing specialized roles and coordinating remote site mobilization.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wider block font-mono">STAFFING EFFICIENCY</span>
                        <strong className={`text-sm font-black ${
                          agencyKey === 'paynet' ? 'text-blue-600' :
                          agencyKey === 'mdservices' ? 'text-emerald-600' :
                          agencyKey === 'tia' ? 'text-amber-600' :
                          agencyKey === 'icon' ? 'text-purple-600' :
                          'text-pink-600'
                        }`}>{agency.efficiency}</strong>
                      </div>
                      <div className="text-right border-l border-slate-200 pl-4">
                        <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wider block font-mono">ONBOARDING SUCCESS</span>
                        <strong className="text-sm font-black text-slate-700 font-mono">{agency.onboarded} <span className="text-[10px] text-slate-400 font-semibold">of {agency.positions}</span></strong>
                      </div>
                    </div>
                  </div>

                  {/* Body Content splits into Pipeline and Job Titles */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Column A: Pipeline Bar Chart for this specific agency */}
                    <div className="lg:col-span-5 bg-slate-50/30 border border-slate-100 rounded-2xl p-4">
                      <span className="text-[9px] font-black text-slate-400 font-mono uppercase tracking-wider mb-3 block">
                        {agency.name} CANDIDATE MOBILIZATION PIPELINE
                      </span>
                      <div className="w-full h-[180px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={agency.pipeline} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="stage" stroke="#94A3B8" fontSize={7.5} tickLine={false} />
                            <YAxis stroke="#94A3B8" fontSize={8} tickLine={false} allowDecimals={false} />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const d = payload[0].payload;
                                  return (
                                    <div className="bg-slate-900 text-white p-2 rounded-xl text-[10px] font-sans font-extrabold">
                                      {d.stage}: <strong className="text-indigo-400 font-mono">{d.candidates} Candidates</strong>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Bar dataKey="candidates" barSize={16} radius={[4, 4, 0, 0]}>
                              {agency.pipeline.map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={
                                  agencyKey === 'paynet' ? '#3B82F6' :
                                  agencyKey === 'mdservices' ? '#10B981' :
                                  agencyKey === 'tia' ? '#F59E0B' :
                                  agencyKey === 'icon' ? '#8B5CF6' :
                                  '#EC4899'
                                } />
                              ))}
                              <LabelList dataKey="candidates" position="top" style={{ fontSize: 8, fontWeight: 'bold', fill: '#475569' }} />
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Column B: Active Job Titles under this agency */}
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                          {agency.name} MANAGED JOB TITLES
                        </span>
                        <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-mono">
                          {agency.jobs.length} Active Positions
                        </span>
                      </div>

                      <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                        {agency.jobs.map((job, idx) => {
                          const totalOffers = job.releasedOffers;
                          return (
                            <div key={idx} className="bg-slate-50/70 p-3 rounded-xl border border-slate-100/50 flex flex-col gap-1.5 hover:bg-slate-50 transition-all">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-black text-slate-700 truncate">{job.title}</span>
                                <span className={`text-[9px] font-mono font-black ${
                                  agencyKey === 'paynet' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                                  agencyKey === 'mdservices' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
                                  agencyKey === 'tia' ? 'text-amber-600 bg-amber-50 border-amber-100' :
                                  agencyKey === 'icon' ? 'text-purple-600 bg-purple-50 border-purple-100' :
                                  'text-pink-600 bg-pink-50 border-pink-100'
                                } px-1.5 py-0.5 rounded border shrink-0`}>
                                  {job.count} Positions
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                                <span>Released Offers: <strong className="text-slate-600 font-mono">{totalOffers} Candidates</strong></span>
                                <span className={`font-mono ${
                                  agencyKey === 'paynet' ? 'text-blue-600' :
                                  agencyKey === 'mdservices' ? 'text-emerald-600' :
                                  agencyKey === 'tia' ? 'text-amber-600' :
                                  agencyKey === 'icon' ? 'text-purple-600' :
                                  'text-pink-600'
                                } font-black`}>{job.onboarded} Onboarded</span>
                              </div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-0.5">
                                <div 
                                  className={`h-full rounded-full ${
                                    agencyKey === 'paynet' ? 'bg-blue-500' :
                                    agencyKey === 'mdservices' ? 'bg-emerald-500' :
                                    agencyKey === 'tia' ? 'bg-amber-500' :
                                    agencyKey === 'icon' ? 'bg-purple-500' :
                                    'bg-pink-500'
                                  }`} 
                                  style={{ width: `${(totalOffers / job.count) * 100}%` }} 
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>

        {/* RECRUITMENT HR LEAD WORKLOAD */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-indigo-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  RECRUITMENT HR LEAD WORKLOAD
                </h4>
              </div>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              HR Leads split dynamically based on their respective team average fill rate. You can inspect each lead's overall metrics and their individual recruiter performance metrics below.
            </p>
          </div>

          <div className="w-full">
            {leadsData.length === 0 ? (
              <div className="w-full text-center text-slate-400 font-medium py-10 text-xs">
                No HR Lead data available within the filtered parameters.
              </div>
            ) : (
              (() => {
                const half = Math.ceil(leadsData.length / 2);
                const col1Leads = leadsData.slice(0, half);
                const col2Leads = leadsData.slice(half);

                const col1TotalPages = Math.ceil(col1Leads.length / 5);
                const col2TotalPages = Math.ceil(col2Leads.length / 5);

                const safeCol1Page = Math.min(leadTopPage, Math.max(0, col1TotalPages - 1));
                const safeCol2Page = Math.min(leadLowPage, Math.max(0, col2TotalPages - 1));

                const paginatedCol1 = col1Leads.slice(safeCol1Page * 5, safeCol1Page * 5 + 5);
                const paginatedCol2 = col2Leads.slice(safeCol2Page * 5, safeCol2Page * 5 + 5);

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* RECRUITMENT LEADS COLUMN 1 */}
                    <div className="flex flex-col bg-slate-50/40 rounded-2xl p-4 border border-slate-100 flex-1">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/50">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Users className="h-4 w-4 text-indigo-600 shrink-0" />
                          <span className="text-[9.5px] font-black text-indigo-800 uppercase tracking-wider font-mono truncate">
                            RECRUITMENT LEADS
                          </span>
                          <span className="text-[8px] font-extrabold text-white bg-indigo-500 px-1.5 py-0.5 rounded-full font-mono leading-none shrink-0">
                            {col1Leads.length}
                          </span>
                        </div>

                        {/* Column 1 Pagination */}
                        {col1TotalPages > 1 && (
                          <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200/40 shrink-0">
                            <button
                              onClick={() => setLeadTopPage(prev => Math.max(prev - 1, 0))}
                              disabled={safeCol1Page === 0}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Previous Leads"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <span className="text-[8px] font-mono font-black text-slate-500 px-0.5 select-none">
                              {safeCol1Page + 1}/{col1TotalPages}
                            </span>
                            <button
                              onClick={() => setLeadTopPage(prev => Math.min(prev + 1, col1TotalPages - 1))}
                              disabled={safeCol1Page >= col1TotalPages - 1}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Next Leads"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        {col1Leads.length === 0 ? (
                          <div className="text-center text-slate-400 py-6 text-[10px] font-medium">
                            No Leads available in this group.
                          </div>
                        ) : (
                          paginatedCol1.map((lead) => {
                            const globalRank = leadsData.findIndex(l => l.name === lead.name) + 1;
                            return (
                              <div key={lead.name} className="p-3 bg-white border border-slate-200/60 rounded-xl hover:shadow-3xs transition-all flex flex-col gap-3">
                                
                                {/* Lead Header Row */}
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[9px] font-black text-indigo-600 font-mono shrink-0">
                                      #{globalRank}
                                    </div>
                                    <div className="min-w-0">
                                      <h5 className="text-[10px] font-black text-slate-700 leading-tight truncate">{lead.name}</h5>
                                      <span className="text-[8px] font-bold text-slate-400 font-mono uppercase leading-none">
                                        {lead.subordinates.length} Recruiters Managed
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <div className="text-right">
                                      <span className="text-[7px] font-bold text-slate-400 block font-mono uppercase leading-none font-sans">TOTAL HEADCOUNT</span>
                                      <strong className="text-[9px] font-black text-slate-700 font-mono">
                                        {lead.filled} <span className="text-slate-400 font-normal">/</span> {lead.total}
                                      </strong>
                                    </div>
                                    
                                    <div className="w-14 text-right">
                                      <span className="text-[8px] font-black font-mono text-indigo-600 leading-none">
                                        {lead.fillRate}%
                                      </span>
                                      <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden mt-0.5">
                                        <div 
                                          className="h-full rounded-full bg-indigo-500"
                                          style={{ width: `${lead.fillRate}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Recruiters Performance Sub-List */}
                                <div className="border-t border-slate-100 pt-2 space-y-1.5">
                                  <div className="text-[7.5px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                                    Recruiter Team Performance
                                  </div>
                                  {lead.subordinates.map((sub: string) => {
                                    const recPerf = getRecruiterPerformance(sub);
                                    return (
                                      <div key={sub} className="flex items-center justify-between bg-slate-50/70 p-1.5 rounded-lg border border-slate-100/50 gap-2">
                                        <div className="min-w-0 flex items-center gap-1.5">
                                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                                          <span className="text-[9px] font-bold text-slate-600 truncate">{sub}</span>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                          <span className="text-[8px] font-semibold text-slate-500 font-mono">
                                            {recPerf.filled}/{recPerf.total}
                                          </span>
                                          <span className="text-[8px] font-bold text-indigo-600 font-mono w-7 text-right">
                                            {recPerf.fillRate}%
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>

                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* RECRUITMENT LEADS COLUMN 2 */}
                    <div className="flex flex-col bg-slate-50/40 rounded-2xl p-4 border border-slate-100 flex-1">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/50">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Users className="h-4 w-4 text-blue-600 shrink-0" />
                          <span className="text-[9.5px] font-black text-blue-800 uppercase tracking-wider font-mono truncate">
                            RECRUITMENT LEADS
                          </span>
                          <span className="text-[8px] font-extrabold text-white bg-blue-500 px-1.5 py-0.5 rounded-full font-mono leading-none shrink-0">
                            {col2Leads.length}
                          </span>
                        </div>

                        {/* Column 2 Pagination */}
                        {col2TotalPages > 1 && (
                          <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200/40 shrink-0">
                            <button
                              onClick={() => setLeadLowPage(prev => Math.max(prev - 1, 0))}
                              disabled={safeCol2Page === 0}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Previous Leads"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <span className="text-[8px] font-mono font-black text-slate-500 px-0.5 select-none">
                              {safeCol2Page + 1}/{col2TotalPages}
                            </span>
                            <button
                              onClick={() => setLeadLowPage(prev => Math.min(prev + 1, col2TotalPages - 1))}
                              disabled={safeCol2Page >= col2TotalPages - 1}
                              className="p-0.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                              title="Next Leads"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        {col2Leads.length === 0 ? (
                          <div className="text-center text-slate-400 py-6 text-[10px] font-medium">
                            No Leads available in this group.
                          </div>
                        ) : (
                          paginatedCol2.map((lead) => {
                            const globalRank = leadsData.findIndex(l => l.name === lead.name) + 1;
                            return (
                              <div key={lead.name} className="p-3 bg-white border border-slate-200/60 rounded-xl hover:shadow-3xs transition-all flex flex-col gap-3">
                                
                                {/* Lead Header Row */}
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[9px] font-black text-blue-600 font-mono shrink-0">
                                      #{globalRank}
                                    </div>
                                    <div className="min-w-0">
                                      <h5 className="text-[10px] font-black text-slate-700 leading-tight truncate">{lead.name}</h5>
                                      <span className="text-[8px] font-bold text-slate-400 font-mono uppercase leading-none">
                                        {lead.subordinates.length} Recruiters Managed
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <div className="text-right">
                                      <span className="text-[7px] font-bold text-slate-400 block font-mono uppercase leading-none font-sans">TOTAL HEADCOUNT</span>
                                      <strong className="text-[9px] font-black text-slate-700 font-mono">
                                        {lead.filled} <span className="text-slate-400 font-normal">/</span> {lead.total}
                                      </strong>
                                    </div>
                                    
                                    <div className="w-14 text-right">
                                      <span className="text-[8px] font-black font-mono text-blue-500 leading-none">
                                        {lead.fillRate}%
                                      </span>
                                      <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden mt-0.5">
                                        <div 
                                          className="h-full rounded-full bg-blue-400"
                                          style={{ width: `${lead.fillRate}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Recruiters Performance Sub-List */}
                                <div className="border-t border-slate-100 pt-2 space-y-1.5">
                                  <div className="text-[7.5px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                                    Recruiter Team Performance
                                  </div>
                                  {lead.subordinates.map((sub: string) => {
                                    const recPerf = getRecruiterPerformance(sub);
                                    return (
                                      <div key={sub} className="flex items-center justify-between bg-slate-50/70 p-1.5 rounded-lg border border-slate-100/50 gap-2">
                                        <div className="min-w-0 flex items-center gap-1.5">
                                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                                          <span className="text-[9px] font-bold text-slate-600 truncate">{sub}</span>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                          <span className="text-[8px] font-semibold text-slate-500 font-mono">
                                            {recPerf.filled}/{recPerf.total}
                                          </span>
                                          <span className="text-[8px] font-bold text-blue-500 font-mono w-7 text-right">
                                            {recPerf.fillRate}%
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  })}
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

        {/* Requirement 5: POSITIONS BY DEPARTMENT (Paginated view referring to HR Lead Dashboard) */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col justify-between min-h-[420px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-indigo-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  POSITIONS BY DEPARTMENT
                </h4>
              </div>
              
              {/* Pagination controls directly in header */}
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
              Global departmental vacancy index. Standardized list of mine departments with real-time filled vs. vacant headcount counts.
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
                              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-bold text-slate-300 font-mono">
                                <span>Total Budget:</span> <strong className="text-white">{data.total}</strong>
                                <span>Filled Headcount:</span> <strong className="text-emerald-400">{data.filled}</strong>
                                <span>Vacant Vacancy:</span> <strong className="text-rose-400">{data.open}</strong>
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



      {/* 7. RECRUITMENT STAGES AND LIVE TRACKER DATATABLE */}
      <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col">
        {/* Card Header & Title */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-[#ECECEC] pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4.5 w-4.5 text-blue-600" />
              <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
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
                <th className="py-3 px-4">JobCode / JobTitle</th>
                <th className="py-3 px-4">BUC Code</th>
                <th className="py-3 px-4">Stages</th>
                <th className="py-3 px-4">Current Stage</th>
                <th className="py-3 px-4">Recruitment HR / Lead</th>
                <th className="py-3 px-4 text-center">Approved</th>
                <th className="py-3 px-4 text-center">Actual</th>
                <th className="py-3 px-4 text-center">Vacant</th>
                <th className="py-3 px-4 text-right">Progress/Aging</th>
                <th className="py-3 px-4 text-center">Date Required</th>
                <th className="py-3 px-4 text-center">Assign Lead</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedTrackerJobs.map((job) => {
                const lifecycle = getJobHrmsStage(job);
                const isOverdue = getJobStatusCategory(job) === 'Overdue';
                const isExpanded = expandedPositionId === job.id;
                const jobCandidates = candidates.filter(c => c.jobId === job.id);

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
                          <span className={`text-xs font-bold transition-colors leading-snug flex items-center gap-1.5 ${
                            isOverdue 
                              ? 'text-rose-900 font-extrabold group-hover:text-red-700' 
                              : 'text-slate-800 group-hover:text-blue-600'
                          }`}>
                            <ChevronRight className={`h-3.5 w-3.5 text-slate-400 shrink-0 transform transition-transform duration-200 ${isExpanded ? 'rotate-90 text-blue-600 font-black' : ''}`} />
                            {job.jobTitle}
                            {isOverdue && (
                              <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-red-100 text-red-700 border border-red-200 font-sans">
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
                          <span className="text-slate-400 font-mono text-[9px] font-semibold mt-0.5">
                            Lead: {job.recruitmentLead ? job.recruitmentLead : <span className="italic font-medium">Unassigned</span>}
                          </span>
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
                      <td className="py-4.5 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className={`text-xs font-bold ${isOverdue ? 'text-red-700 font-extrabold' : 'text-slate-700'}`}>{job.progress}% Complete</span>
                          {isOverdue ? (
                            <span className="text-[10px] font-mono mt-0.5 text-red-600 font-black">{job.agingDays} days delay</span>
                          ) : (
                            <span className="text-[10px] font-sans font-black mt-0.5 text-emerald-600 uppercase tracking-wider">On Track</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4.5 px-4 text-center font-mono font-bold text-slate-600">
                        {formatExpectedJoiningDate(job.expectedJoiningDate)}
                      </td>
                      <td className="py-4.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openChangeLeadModal(job.id, job.recruitmentLead || 'Unassigned')}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer select-none"
                        >
                          Change HR Lead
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
                                              {cand.nationality}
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

              {paginatedTrackerJobs.length === 0 && (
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
            Showing <span className="font-bold text-slate-700">{(trackerPage - 1) * trackerRowsPerPage + 1}</span> to{' '}
            <span className="font-bold text-slate-700">
              {Math.min(trackerPage * trackerRowsPerPage, filteredJobs.length)}
            </span>{' '}
            of <span className="font-bold text-slate-700">{filteredJobs.length}</span> results
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <span>Rows per page</span>
              <select
                value={trackerRowsPerPage}
                onChange={(e) => {
                  setTrackerRowsPerPage(Number(e.target.value));
                  setTrackerPage(1);
                }}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 outline-none cursor-pointer font-bold"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setTrackerPage(prev => Math.max(prev - 1, 1))}
                disabled={trackerPage === 1}
                className="p-1 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              {Array.from({ length: totalTrackerPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setTrackerPage(page)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    trackerPage === page 
                      ? 'bg-blue-600 text-white' 
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setTrackerPage(prev => Math.min(prev + 1, totalTrackerPages))}
                disabled={trackerPage === totalTrackerPages}
                className="p-1 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recruitment HR Lead Assignment Modal */}
      {isLeadModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full shadow-2xl p-6 overflow-hidden animate-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                Assign Recruitment HR Lead
              </h3>
              <button 
                onClick={() => setIsLeadModalOpen(false)}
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
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Position Title</span>
                <p className="text-xs font-bold text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 mt-1">
                  {jobsList.find(j => j.id === selectedPositionId)?.jobTitle}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Department</span>
                <p className="text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 mt-1">
                  {jobsList.find(j => j.id === selectedPositionId)?.department}
                </p>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Select Recruitment HR Lead
                </label>
                <select
                  value={selectedLead}
                  onChange={(e) => setSelectedLead(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Nozimilo Penelope Sekete">Nozimilo Penelope Sekete</option>
                  <option value="Jane S.">Jane S.</option>
                  <option value="Michael K.">Michael K.</option>
                  <option value="Evodie Mushiya Kadima">Evodie Mushiya Kadima</option>
                  <option value="Amelia Pond">Amelia Pond</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
              <button
                onClick={() => setIsLeadModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveLeadAssignment}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                Save Assignment
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Conflict of Interest & Disability Candidate list modal (Read-only) */}
      {isComplianceModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full shadow-2xl p-6 overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-black text-[#2c2c2c] uppercase tracking-wider font-sans">
                    Compliance & Accommodation Registry
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    Viewing candidate-disclosed records for transparency auditing. All actions are disabled.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsComplianceModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title="Close Registry"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Custom Tab Controls */}
            <div className="flex bg-slate-100 p-1 rounded-xl gap-1 mb-4 shrink-0">
              <button
                onClick={() => setActiveComplianceModalTab('coi')}
                className={`flex-1 py-2 text-xs font-black rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                  activeComplianceModalTab === 'coi'
                    ? 'bg-white text-slate-900 shadow-xs border-b border-slate-200/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Conflict of Interest Declarations ({coiCandidates.length})
              </button>
              <button
                onClick={() => setActiveComplianceModalTab('disability')}
                className={`flex-1 py-2 text-xs font-black rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                  activeComplianceModalTab === 'disability'
                    ? 'bg-white text-slate-900 shadow-xs border-b border-slate-200/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Disability Accommodation Logs ({disabilityCandidates.length})
              </button>
            </div>

            {/* List Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto pr-1">
              {activeComplianceModalTab === 'coi' ? (
                <div className="space-y-3">
                  {coiCandidates.map((candidate) => (
                    <div 
                      key={candidate.id}
                      className="p-4 rounded-2xl border border-amber-100 bg-amber-50/20 hover:bg-amber-50/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                            {candidate.id}
                          </span>
                          <strong className="text-slate-800 text-sm font-black">{candidate.name}</strong>
                        </div>
                        <p className="text-[11px] font-bold text-amber-700">
                          Conflict: {candidate.conflictType}
                        </p>
                        <p className="text-slate-500 font-semibold text-[11px]">
                          {candidate.details}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                          candidate.status.includes('Approved') 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {candidate.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {disabilityCandidates.map((candidate) => (
                    <div 
                      key={candidate.id}
                      className="p-4 rounded-2xl border border-indigo-100 bg-indigo-50/20 hover:bg-indigo-50/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-md">
                            {candidate.id}
                          </span>
                          <strong className="text-slate-800 text-sm font-black">{candidate.name}</strong>
                        </div>
                        <p className="text-[11px] font-bold text-indigo-700">
                          Accommodation Category: {candidate.disabilityType}
                        </p>
                        <p className="text-slate-500 font-semibold text-[11px]">
                          {candidate.details}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                          candidate.status.includes('Accommodated') 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}>
                          {candidate.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer containing view-only disclaimer and close button */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4 shrink-0">
              <span className="text-[10px] text-slate-400 font-bold italic">
                * Safe custody records. Information is read-only.
              </span>
              <button
                onClick={() => setIsComplianceModalOpen(false)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all cursor-pointer"
              >
                Close Registry
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
