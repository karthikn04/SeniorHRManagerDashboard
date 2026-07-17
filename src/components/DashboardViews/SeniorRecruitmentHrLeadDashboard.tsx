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
  Line,
  LabelList
} from 'recharts';
import { JobOpening, Candidate, AuditLog } from '../../types';

interface SeniorRecruitmentHrLeadDashboardProps {
  jobs: JobOpening[];
  candidates: Candidate[];
  auditLogs: AuditLog[];
  searchTerm: string;
}

export default function SeniorRecruitmentHrLeadDashboard({ jobs, candidates, auditLogs, searchTerm }: SeniorRecruitmentHrLeadDashboardProps) {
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

  // Page states for split Recruitment HR Leads Leaderboards
  const [leadTopPage, setLeadTopPage] = useState(0);
  const [leadLowPage, setLeadLowPage] = useState(0);

  // Compliance / COI States
  const [complianceSearch, setComplianceSearch] = useState('');
  const [complianceSort, setComplianceSort] = useState<'name' | 'coi' | 'disability'>('name');
  const [complianceMetric, setComplianceMetric] = useState<'both' | 'coi' | 'disability'>('both');
  const [compliancePage, setCompliancePage] = useState(0);

  // Labour Hire Tracker States (National Only)
  const [labourCategoryFilter] = useState<'All' | 'National' | 'Expatriate'>('National');
  const [labourAgencyFilter, setLabourAgencyFilter] = useState<string>('All');
  const [labourPerformanceMetric, setLabourPerformanceMetric] = useState<'total' | 'onboarded' | 'active'>('total');
  const [expandedPositionId, setExpandedPositionId] = useState<string | null>(null);

  // Live Tracker Pagination and Modal States
  const [trackerPage, setTrackerPage] = useState(1);
  const [trackerRowsPerPage, setTrackerRowsPerPage] = useState(10);
  const [trackerShowOverdueOnly, setTrackerShowOverdueOnly] = useState(false);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isComplianceModalOpen, setIsComplianceModalOpen] = useState(false);
  const [activeComplianceModalTab, setActiveComplianceModalTab] = useState<'coi' | 'disability'>('coi');
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<string>('');

  // Reset tracker page on filter changes
  React.useEffect(() => {
    setTrackerPage(1);
  }, [localSearch, searchTerm, selectedDept, selectedBu, selectedRecruiter, selectedStage, selectedStatus, selectedRecruitmentLead, trackerShowOverdueOnly]);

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
    return ['Evodie Mushiya Kadima'];
  }, []);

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

  // Status donut calculations
  const overdueCount = 15;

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
            { approved: 20, recruited: 20 }, // May is 100% completed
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

  // Labour Hire Tracker State & Data (National Only)
  const labourHireJobs = useMemo(() => [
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

  const agencyPerformanceData = useMemo(() => {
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

  const agencyPieChartData = useMemo(() => {
    return agencyPerformanceData.map(item => ({
      name: item.agency,
      value: item[labourPerformanceMetric] || 0,
      color: item.color
    })).filter(item => item.value > 0);
  }, [agencyPerformanceData, labourPerformanceMetric]);

  const labourOverdueData = useMemo(() => {
    let offerDelay = 18;
    let contractDelay = 28;

    // Adjust by agency filters for realism
    if (labourAgencyFilter === 'Paynet') {
      offerDelay += 5;
      contractDelay += 8;
    } else if (labourAgencyFilter === 'MD Services') {
      offerDelay += 3;
      contractDelay += 4;
    }

    return [
      { name: 'Offer Delay', value: offerDelay, color: '#F59E0B', label: 'Offer Release' },
      { name: 'Employment Contract Delay', value: contractDelay, color: '#10B981', label: 'Employment Contract' },
    ].filter(item => item.value > 0);
  }, [labourAgencyFilter]);

  const totalLabourDelayDays = useMemo(() => {
    return labourOverdueData.reduce((sum, item) => sum + item.value, 0);
  }, [labourOverdueData]);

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
      const totalSum = filled + open + inProgress;
      const fillRate = totalSum > 0 ? Math.round((filled / totalSum) * 100) : 0;

      return {
        name: leadName,
        filled,
        open,
        inProgress,
        total: totalSum,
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

  const totalDeptPages = useMemo(() => Math.ceil(departmentsData.length / deptPageSize) || 1, [departmentsData]);
  const paginatedDepts = useMemo(() => departmentsData.slice(deptPage * deptPageSize, (deptPage + 1) * deptPageSize), [departmentsData, deptPage]);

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

  const getJobCompanyName = React.useCallback((job: JobOpening) => {
    // Stably assign labour hire company names based on the job ID hash
    const hash = job.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    if (hash % 3 === 0) {
      return "Direct Hire (Internal)";
    }
    const agencies = ['Paynet', 'MD Services', 'TIA', 'ICON', 'Sparton'];
    return agencies[hash % agencies.length];
  }, []);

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

      {/* 2. TOP KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        
        {/* Card 1: Total Positions */}
        <div className="lg:col-span-3 p-5 rounded-3xl bg-white border border-[#ECECEC] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-slate-400 font-mono uppercase tracking-wider">Total Approved Positions</span>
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
            <p className="text-2xl font-black text-rose-600 mt-1">{overdueCount} Positions</p>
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

        {/* Card 4: POSITIONS BY STATUS */}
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

      {/* 3. RECRUITMENT YEAR-WISE RATE */}
      <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col">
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

      {/* STAFFING RATIO METRICS SECTION */}
      <div className="mb-6">
        
        {/* National Position ratio */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm min-h-[340px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-indigo-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  National Position ratio
                </h4>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Analysis of Approved Labour plan position vs onboarding candidates.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-4">
            
            {/* Column 1: Pie Chart */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative w-full max-w-[200px] h-[180px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={nationalRatioData.chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      <Cell name="Onboarded" fill="#6366F1" />
                      <Cell name="Vacant / Pending" fill="#F1F5F9" />
                    </Pie>
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0];
                          return (
                            <div className="bg-slate-900 text-white p-2 rounded-xl border border-slate-800 shadow-xl text-[10px] font-sans font-extrabold">
                              <span className="text-slate-300">{data.name}:</span> <strong className="text-indigo-400 font-mono">{data.value}</strong>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Centered text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-black text-slate-800 font-mono leading-none">{nationalRatioData.fillRate}%</span>
                  <span className="text-[7.5px] font-bold text-slate-400 font-mono uppercase tracking-wider mt-0.5">ONBOARDED</span>
                </div>
              </div>
            </div>

            {/* Column 2: National Position Details */}
            <div className="lg:col-span-4 space-y-4 border-l lg:border-l lg:border-r border-slate-100 px-4 lg:px-6">
              <h5 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                National Position Details
              </h5>
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Approved Positions</span>
                  <strong className="text-sm font-black text-slate-800 font-mono">{nationalRatioData.total}</strong>
                </div>
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Onboarded</span>
                  <strong className="text-sm font-black text-indigo-600 font-mono">{nationalRatioData.filled}</strong>
                </div>
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Vacant Positions</span>
                  <strong className="text-sm font-black text-rose-500 font-mono">{nationalRatioData.vacant}</strong>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1 text-[10px] font-bold text-slate-400">
                  <span>Actuals Progress</span>
                  <span className="font-mono text-indigo-600">{nationalRatioData.fillRate}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full" style={{ width: `${nationalRatioData.fillRate}%` }} />
                </div>
              </div>
            </div>

            {/* Column 3: Innovative National Recruitment Velocity & Stages */}
            <div className="lg:col-span-4 pl-0 lg:pl-2 space-y-4">
              <h5 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono flex items-center justify-between">
                <span>National Pipeline</span>
                <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 px-1.5 py-0.5 rounded text-[8px] font-mono font-black">{nationalPipelineStages.total} VACANT PIPELINE</span>
              </h5>
              
              {/* Pipeline Stage Progress Indicators */}
              <div className="space-y-2 bg-slate-50/55 p-3 rounded-2xl border border-slate-100/70">
                {/* Sourcing */}
                <div>
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="text-[10px] font-bold text-slate-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      Advertisement
                    </span>
                    <span className="text-[10px] font-bold text-slate-700 font-mono">{nationalPipelineStages.sourcing}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${nationalPipelineStages.total > 0 ? (nationalPipelineStages.sourcing / nationalPipelineStages.total) * 100 : 0}%` }} 
                    />
                  </div>
                </div>

                {/* Interviews */}
                <div>
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="text-[10px] font-bold text-slate-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Interview Scheduled
                    </span>
                    <span className="text-[10px] font-bold text-slate-700 font-mono">{nationalPipelineStages.interview}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${nationalPipelineStages.total > 0 ? (nationalPipelineStages.interview / nationalPipelineStages.total) * 100 : 0}%` }} 
                    />
                  </div>
                </div>

                {/* Offer */}
                <div>
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="text-[10px] font-bold text-slate-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      Offer Release and Contract Release
                    </span>
                    <span className="text-[10px] font-bold text-slate-700 font-mono">{nationalPipelineStages.offer}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${nationalPipelineStages.total > 0 ? (nationalPipelineStages.offer / nationalPipelineStages.total) * 100 : 0}%` }} 
                    />
                  </div>
                </div>

                {/* Onboarding */}
                <div>
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="text-[10px] font-bold text-slate-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Onboarded
                    </span>
                    <span className="text-[10px] font-bold text-slate-700 font-mono">{nationalPipelineStages.onboarding}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${nationalPipelineStages.total > 0 ? (nationalPipelineStages.onboarding / nationalPipelineStages.total) * 100 : 0}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* National Position Aging Velocity Risk metrics */}
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-1.5 rounded-xl bg-emerald-50/50 border border-emerald-100/50">
                  <span className="text-[7.5px] font-black text-emerald-600 uppercase block font-mono">FAST TRACK</span>
                  <strong className="text-xs font-black text-slate-700 font-mono">{nationalAgingRisk.lowRisk}</strong>
                  <span className="text-[7px] text-slate-400 block mt-0.5">&le;15 Days</span>
                </div>
                <div className="p-1.5 rounded-xl bg-amber-50/50 border border-amber-100/50">
                  <span className="text-[7.5px] font-black text-amber-600 uppercase block font-mono">ON TRACK</span>
                  <strong className="text-xs font-black text-slate-700 font-mono">{nationalAgingRisk.mediumRisk}</strong>
                  <span className="text-[7px] text-slate-400 block mt-0.5">16-30 Days</span>
                </div>
                <div className="p-1.5 rounded-xl bg-rose-50/50 border border-rose-100/50">
                  <span className="text-[7.5px] font-black text-rose-600 uppercase block font-mono">DELAYED</span>
                  <strong className="text-xs font-black text-rose-600 font-mono">{nationalAgingRisk.highRisk}</strong>
                  <span className="text-[7px] text-slate-400 block mt-0.5">&gt;30 Days</span>
                </div>
              </div>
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


      </div>

      {/* 4 & 5. WORKLOAD AND DEPARTMENT CHARTS */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* RECRUITMENT HR LEAD WORKLOAD */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col justify-between">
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
              You can inspect each recruitment lead's overall metrics and their individual recruiter performance metrics below.
            </p>
          </div>

          <div className="flex-grow">
            {leadsData.length === 0 ? (
              <div className="w-full text-center text-slate-400 font-medium py-10 text-xs">
                No HR Lead data available within the filtered parameters.
              </div>
            ) : (
              <div className="grid grid-cols-1 max-w-xl mx-auto w-full">
                {leadsData.map((lead, idx) => {
                  const globalRank = idx + 1;
                  return (
                    <div key={lead.name} className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl hover:shadow-3xs transition-all flex flex-col gap-3">
                      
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
                            <span className="text-[7px] font-bold text-slate-400 block font-mono uppercase leading-none">TOTAL HEADCOUNT</span>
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
                            <div key={sub} className="flex items-center justify-between bg-white p-1.5 rounded-lg border border-slate-100/50 gap-2">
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
                })}
              </div>
            )}
          </div>
        </div>

        {/* POSITIONS BY DEPARTMENT */}
        <div className="p-6 bg-white border border-[#ECECEC] rounded-3xl shadow-sm flex flex-col justify-between min-h-[420px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-indigo-600" />
                <h4 className="text-xs font-black text-[#2C2C2C] uppercase tracking-wider font-sans">
                  POSITIONS BY DEPARTMENT
                </h4>
              </div>
              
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
                  <option value="Evodie Mushiya Kadima">Evodie Mushiya Kadima</option>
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
