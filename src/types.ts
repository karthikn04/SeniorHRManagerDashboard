/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'EXCO'             // Dashboard 1: Senior EXCO Dashboard
  | 'DEPT_EXEC'        // Dashboard 2: Department Executive
  | 'HOD'              // Dashboard 3: HOD Dashboard (Technology)
  | 'LINE_MGR'         // Dashboard 4: Line Manager Dashboard
  | 'BUDGET_HOLDER'    // Dashboard 5: Budget Holder Dashboard
  | 'HR_LEAD'          // Dashboard 6: Recruitment HR Lead Dashboard
  | 'HR_RECRUITER'     // Dashboard 7: Recruitment HR Dashboard
  | 'SENIOR_HR_MGR'    // Dashboard 8: Senior HR Manager Dashboard
  | 'HRIS'             // Dashboard 9: HRIS Enterprise Dashboard
  | 'SENIOR_REC_HR_LEAD'; // Dashboard 10: Senior Recruitment HR Lead Dashboard

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatar: string;
}

export interface QuickActionItem {
  id: 'approve' | 'request' | 'submit' | 'revert' | 'track';
  title: string;
  icon: string;
  count: number;
  description: string;
}

// Global data structures for Mining HRMS
export interface JobOpening {
  id: string;
  jobTitle: string;
  buCode: string;
  lineManager: string;
  budgetHolder: string;
  recruitmentHr: string;
  recruitmentLead: string;
  department: string;
  
  // National status
  nationalBudget: number;
  nationalFilled: number;
  nationalVacancy: number;
  
  // Expat status
  expatBudget: number;
  expatFilled: number;
  expatVacancy: number;

  stage: 'Draft' | 'Approval' | 'Advertisement' | 'Interview' | 'Selection' | 'Offer' | 'Onboarding' | 'Completed';
  status: 'Active' | 'Pending Approval' | 'On Hold' | 'Completed' | 'Draft' | 'Reverted';
  progress: number; // 0 to 100
  agingDays: number;
  expectedJoiningDate?: string;
  candidateCount: number;
}

export interface Candidate {
  id: string;
  name: string;
  jobId: string;
  jobTitle: string;
  stage: 'Screening' | 'Interview' | 'Selection' | 'Offer' | 'Medical' | 'Visa' | 'Travel' | 'Onboarding' | 'Joined';
  status: 'Passed' | 'Pending' | 'Rejected' | 'Scheduled' | 'Offer Released' | 'Offer Accepted';
  nationality: 'National' | 'Expatriate';
  countryOfOrigin?: string;
  experienceYears: number;
  currentStepDate: string;
}

export interface ApprovalRequest {
  id: string;
  type: 'Budget' | 'Recruitment Request' | 'Job Advertisement' | 'Offer Approval' | 'Onboarding SLA';
  title: string;
  department: string;
  buCode: string;
  requestedBy: string;
  amount?: number;
  date: string;
  status: 'Pending' | 'Approved' | 'Reverted';
  details: string;
}

export interface WorkloadStats {
  name: string;
  activeJobs: number;
  completedJobs: number;
  avgHiringTime: number; // in days
  pendingApprovals: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  module: string;
  details: string;
  status: 'Success' | 'Warning' | 'Error';
}
