import React, { useState, useMemo } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  Search, 
  Plus, 
  RotateCcw, 
  Eye, 
  Download, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle, 
  Send, 
  ChevronRight, 
  X, 
  FileSpreadsheet, 
  Layers, 
  FileText, 
  User, 
  ArrowRight,
  TrendingUp,
  FileCheck,
  Check,
  Building,
  Calendar,
  SlidersHorizontal,
  Workflow,
  HelpCircle,
  Clock,
  ArrowUpRight,
  AlertTriangle,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  RefreshCw,
  CornerDownRight
} from 'lucide-react';

// Interfaces for our Wishlist system
interface WishlistItem {
  id: number;
  year: string;
  department: string;
  buCode: string;
  activity: string;
  status: 'Completed' | 'Pending Approval' | 'Draft' | 'Reverted';
  submittedBy: string;
  proposedCost: number;
  sourcingType: 'National' | 'Expatriate';
  comments: { sender: string; text: string; timestamp: string }[];
  timeline: { step: string; status: 'done' | 'active' | 'pending'; date?: string; actor?: string }[];
}

interface TrackerItem {
  id: number;
  year: string;
  department: string;
  buCode: string;
  activity: string;
  status: string;
}

export default function WishlistCreationView() {
  // Navigation View modes: 'list' | 'view-wishlist' | 'review-headcount'
  const [viewMode, setViewMode] = useState<'list' | 'view-wishlist' | 'review-headcount'>('list');
  const [selectedBU, setSelectedBU] = useState<string>('AT501108612');

  // Sub-wishlist view states (Image 1)
  const [wishlistSubSearch, setWishlistSubSearch] = useState('');
  const [wishlistSubRequest, setWishlistSubRequest] = useState('All');
  const [wishlistSubNationality, setWishlistSubNationality] = useState('All');

  // Review Headcount view states (Image 2)
  const [activeYear, setActiveYear] = useState<number>(2027);
  const [headcountSearch, setHeadcountSearch] = useState('');
  const [headcountRequest, setHeadcountRequest] = useState('All');
  const [headcountStatus, setHeadcountStatus] = useState('All');

  // Define headcount rows state
  const [headcountRows, setHeadcountRows] = useState([
    {
      id: 1,
      requestType: 'New',
      positionName: 'Data Analysis',
      isNational: true,
      actuals: 0,
      years: {
        '2027': { jan: 10, feb: 10, mar: 10, apr: 10, may: 10, jun: 10, jul: 10, aug: 10, sep: 10, oct: 10, nov: 10, dec: 10 },
        '2028': { jan: 10, feb: 10, mar: 10, apr: 10, may: 10, jun: 10, jul: 10, aug: 10, sep: 10, oct: 10, nov: 10, dec: 10 },
        '2029': { jan: 10, feb: 10, mar: 10, apr: 10, may: 10, jun: 10, jul: 10, aug: 10, sep: 10, oct: 10, nov: 10, dec: 10 },
        '2030': { jan: 10, feb: 10, mar: 10, apr: 10, may: 10, jun: 10, jul: 10, aug: 10, sep: 10, oct: 10, nov: 10, dec: 10 },
        '2031': { jan: 10, feb: 10, mar: 10, apr: 10, may: 10, jun: 10, jul: 10, aug: 10, sep: 10, oct: 10, nov: 10, dec: 10 }
      }
    },
    {
      id: 2,
      requestType: 'Existing',
      positionName: 'Officer - Applications Specialist',
      isNational: true,
      actuals: 1,
      years: {
        '2027': { jan: 1, feb: 1, mar: 2, apr: 2, may: 2, jun: 2, jul: 2, aug: 2, sep: 2, oct: 2, nov: 2, dec: 2 },
        '2028': { jan: 2, feb: 2, mar: 2, apr: 2, may: 2, jun: 2, jul: 2, aug: 2, sep: 2, oct: 2, nov: 2, dec: 2 },
        '2029': { jan: 2, feb: 2, mar: 2, apr: 2, may: 2, jun: 2, jul: 2, aug: 2, sep: 2, oct: 2, nov: 2, dec: 2 },
        '2030': { jan: 2, feb: 2, mar: 2, apr: 2, may: 2, jun: 2, jul: 2, aug: 2, sep: 2, oct: 2, nov: 2, dec: 2 },
        '2031': { jan: 2, feb: 2, mar: 2, apr: 2, may: 2, jun: 2, jul: 2, aug: 2, sep: 2, oct: 2, nov: 2, dec: 2 }
      }
    }
  ]);

  const handleHeadcountChange = (rowId: number, month: string, val: number) => {
    setHeadcountRows(prev => prev.map(r => {
      if (r.id === rowId) {
        return {
          ...r,
          years: {
            ...r.years,
            [activeYear.toString()]: {
              ...(r.years[activeYear.toString() as keyof typeof r.years] as any),
              [month]: val
            }
          }
        };
      }
      return r;
    }));
  };

  const currentMetrics = useMemo(() => {
    const activeYearStr = activeYear.toString();
    let total = 0;
    let national = 0;
    let expat = 0;
    
    headcountRows.forEach(row => {
      const rowYearData = row.years[activeYearStr as keyof typeof row.years] as any;
      const decValue = rowYearData?.dec || 0;
      
      total += decValue;
      if (row.isNational) {
        national += decValue;
      } else {
        expat += decValue;
      }
    });
    
    const ratio = total > 0 ? Math.round((expat / total) * 100) : 0;
    
    return {
      total,
      national,
      expat,
      ratio: `${ratio}%`
    };
  }, [headcountRows, activeYear]);

  // Current active tab state: 'my-submission' | 'pending' | 'consolidated' | 'track-status' | 'reverted'
  const [activeTab, setActiveTab] = useState<'my-submission' | 'pending' | 'consolidated' | 'track-status' | 'reverted'>('my-submission');

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedBUForConsolidation, setSelectedBUForConsolidation] = useState('');
  
  // Sorting states
  const [sortField, setSortField] = useState<string>('id');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // Pagination states
  const [pageSize, setPageSize] = useState<number>(20);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Refresh loading trigger animation state
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Excel Export animation state mapping
  const [exportingId, setExportingId] = useState<number | null>(null);

  // Detail Modal & Drawer states
  const [selectedItem, setSelectedItem] = useState<WishlistItem | null>(null);
  const [commentingItem, setCommentingItem] = useState<WishlistItem | null>(null);
  const [newComment, setNewComment] = useState('');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // Form states for "+ NEW" Wishlist Creation
  const [newYear, setNewYear] = useState('2027-2031');
  const [newDept, setNewDept] = useState('08 - Technology');
  const [newBU, setNewBU] = useState('AT501108612');
  const [newActivity, setNewActivity] = useState('');
  const [newCost, setNewCost] = useState('320000');
  const [newSourcing, setNewSourcing] = useState<'National' | 'Expatriate'>('National');
  const [newDesc, setNewDesc] = useState('');

  // Revert Modal states
  const [revertingItem, setRevertingItem] = useState<WishlistItem | null>(null);
  const [revertComment, setRevertComment] = useState('');

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Prepopulated high-fidelity interactive data matching screenshots
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([
    {
      id: 1624,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108612',
      activity: '612 - Applications and Systems',
      status: 'Completed',
      submittedBy: 'karthikeyan24052001@gmail.com',
      proposedCost: 450000,
      sourcingType: 'Expatriate',
      comments: [
        { sender: 'HOD', text: 'Baseline checked against SAP Q3 allocation.', timestamp: '2026-07-10 11:30' },
        { sender: 'System', text: 'Consolidated report generated.', timestamp: '2026-07-12 14:00' }
      ],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-09', actor: 'HOD Tech' },
        { step: 'Dept Executive clearance', status: 'done', date: '2026-07-10', actor: 'Thomas O\'Connor' },
        { step: 'Budget Holder approval', status: 'done', date: '2026-07-11', actor: 'Ruffin' },
        { step: 'EXCO Final Consent', status: 'done', date: '2026-07-12', actor: 'EXCO Committee' }
      ]
    },
    {
      id: 1622,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108610',
      activity: '610 - IT Ops & Mgmt',
      status: 'Completed',
      submittedBy: 'karthikeyan24052001@gmail.com',
      proposedCost: 320000,
      sourcingType: 'National',
      comments: [
        { sender: 'Thomas O\'Connor', text: 'Approved operations budget baseline.', timestamp: '2026-07-08 09:15' }
      ],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-07', actor: 'HOD Tech' },
        { step: 'Dept Executive clearance', status: 'done', date: '2026-07-08', actor: 'Thomas O\'Connor' },
        { step: 'Budget Holder approval', status: 'done', date: '2026-07-08', actor: 'Ruffin' },
        { step: 'EXCO Final Consent', status: 'done', date: '2026-07-09', actor: 'EXCO Committee' }
      ]
    },
    {
      id: 1620,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108611',
      activity: '611 - Network & Infrastructure',
      status: 'Completed',
      submittedBy: 'system@kamoacopper.com',
      proposedCost: 280000,
      sourcingType: 'National',
      comments: [
        { sender: 'HOD', text: 'Network core expansion required for underground mine expansion.', timestamp: '2026-07-05 15:45' }
      ],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-05', actor: 'HOD Tech' },
        { step: 'Dept Executive clearance', status: 'done', date: '2026-07-06', actor: 'Thomas O\'Connor' },
        { step: 'Budget Holder approval', status: 'done', date: '2026-07-07', actor: 'Ruffin' },
        { step: 'EXCO Final Consent', status: 'done', date: '2026-07-08', actor: 'EXCO Committee' }
      ]
    },
    {
      id: 1625,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108612',
      activity: '615 - Cyber Security Audit Upgrade',
      status: 'Pending Approval',
      submittedBy: 'karthikeyan24052001@gmail.com',
      proposedCost: 195000,
      sourcingType: 'Expatriate',
      comments: [
        { sender: 'HOD', text: 'Submitting security audit requirements for Q4 review.', timestamp: '2026-07-14 16:45' }
      ],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-14', actor: 'HOD Tech' },
        { step: 'Dept Executive clearance', status: 'active', actor: 'Thomas O\'Connor' },
        { step: 'Budget Holder approval', status: 'pending' },
        { step: 'EXCO Final Consent', status: 'pending' }
      ]
    },
    {
      id: 1626,
      year: '2027-2031',
      department: '09 - Finance',
      buCode: 'FN201089901',
      activity: '201 - ERP General Ledger Integration',
      status: 'Pending Approval',
      submittedBy: 'finance_lead@kamoacopper.com',
      proposedCost: 150000,
      sourcingType: 'National',
      comments: [],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-13', actor: 'Finance Mgr' },
        { step: 'Dept Executive clearance', status: 'active', actor: 'Elena Rostova' },
        { step: 'Budget Holder approval', status: 'pending' },
        { step: 'EXCO Final Consent', status: 'pending' }
      ]
    },
    {
      id: 1619,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108614',
      activity: '609 - Legacy HW Upgrades & Server Replacements',
      status: 'Reverted',
      submittedBy: 'karthikeyan24052001@gmail.com',
      proposedCost: 90000,
      sourcingType: 'National',
      comments: [
        { sender: 'Ruffin (Budget Holder)', text: 'Please adjust baseline down by 15% to fit current CapEx envelope.', timestamp: '2026-07-12 10:20' }
      ],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-11', actor: 'HOD Tech' },
        { step: 'Dept Executive clearance', status: 'done', date: '2026-07-11', actor: 'Thomas O\'Connor' },
        { step: 'Budget Holder review', status: 'done', date: '2026-07-12', actor: 'Ruffin' },
        { step: 'Reverted to Draft', status: 'active', date: '2026-07-12', actor: 'Ruffin' }
      ]
    },
    // Adding extra high-fidelity data records to look highly professional and handle corporate mining quantities
    {
      id: 1628,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108612',
      activity: '618 - Mining Fleet Telemetry Integration',
      status: 'Pending Approval',
      submittedBy: 'karthikeyan24052001@gmail.com',
      proposedCost: 580000,
      sourcingType: 'Expatriate',
      comments: [],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-15', actor: 'HOD Tech' },
        { step: 'Dept Executive clearance', status: 'active', actor: 'Thomas O\'Connor' },
        { step: 'Budget Holder approval', status: 'pending' },
        { step: 'EXCO Final Consent', status: 'pending' }
      ]
    },
    {
      id: 1629,
      year: '2027-2031',
      department: '09 - Finance',
      buCode: 'FN201089901',
      activity: '202 - Automated Taxation Workflow Solution',
      status: 'Completed',
      submittedBy: 'finance_lead@kamoacopper.com',
      proposedCost: 110000,
      sourcingType: 'National',
      comments: [],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-02' },
        { step: 'Dept Executive clearance', status: 'done' },
        { step: 'Budget Holder approval', status: 'done' },
        { step: 'EXCO Final Consent', status: 'done' }
      ]
    },
    {
      id: 1630,
      year: '2027-2031',
      department: '10 - Operations',
      buCode: 'OP301109914',
      activity: '304 - Concentrator Plant Pump Upgrades',
      status: 'Pending Approval',
      submittedBy: 'ops_director@kamoacopper.com',
      proposedCost: 850000,
      sourcingType: 'Expatriate',
      comments: [
        { sender: 'HOD Ops', text: 'Critical replacement to sustain copper recovery rates.', timestamp: '2026-07-14 08:30' }
      ],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: '2026-07-14' },
        { step: 'Dept Executive clearance', status: 'active' },
        { step: 'Budget Holder approval', status: 'pending' }
      ]
    }
  ]);

  // List of generated BU reports for Consolidated Report tab
  const [generatedBUs, setGeneratedBUs] = useState<string[]>(['AT501108612', 'AT501108610']);

  // Track Status list - dynamically starts with 518 & 519 from the screenshot
  const [trackStatusList, setTrackStatusList] = useState<TrackerItem[]>([
    {
      id: 519,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108612',
      activity: '612 - Applications and Systems',
      status: 'Completed'
    },
    {
      id: 518,
      year: '2027-2031',
      department: '08 - Technology',
      buCode: 'AT501108610',
      activity: '610 - IT Ops & Mgmt',
      status: 'Completed'
    }
  ]);

  // Unique list of BUs from COMPLETED wishlist items for dropdown selection
  const completedBUs = useMemo(() => {
    const list = wishlistItems
      .filter(item => item.status === 'Completed')
      .map(item => item.buCode);
    return Array.from(new Set(list));
  }, [wishlistItems]);

  // Sort helper
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  // Helper function to sort records
  const sortData = <T extends any>(data: T[]): T[] => {
    return [...data].sort((a: any, b: any) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string') {
        return sortAsc 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortAsc 
          ? (valA > valB ? 1 : -1) 
          : (valA < valB ? 1 : -1);
      }
    });
  };

  // Handle reload action
  const handleReload = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('Enterprise database state refreshed successfully.', 'success');
    }, 1200);
  };

  // Filtered Wishlist Items for "My Submission"
  const filteredMySubmissions = useMemo(() => {
    const list = wishlistItems.filter(item => {
      if (item.status === 'Reverted') return false;

      const matchesSearch = 
        item.id.toString().includes(searchTerm) || 
        item.buCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.activity.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = deptFilter === 'All' || item.department === deptFilter;

      return matchesSearch && matchesDept;
    });

    return sortData(list);
  }, [wishlistItems, searchTerm, deptFilter, sortField, sortAsc]);

  // Filtered Pending Items
  const filteredPendingItems = useMemo(() => {
    const list = wishlistItems.filter(item => {
      if (item.status !== 'Pending Approval') return false;
      
      const matchesSearch = 
        item.id.toString().includes(searchTerm) || 
        item.buCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.activity.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = deptFilter === 'All' || item.department === deptFilter;

      return matchesSearch && matchesDept;
    });

    return sortData(list);
  }, [wishlistItems, searchTerm, deptFilter, sortField, sortAsc]);

  // Filtered Reverted Items
  const filteredRevertedItems = useMemo(() => {
    const list = wishlistItems.filter(item => item.status === 'Reverted');
    return sortData(list);
  }, [wishlistItems, sortField, sortAsc]);

  // Track Status Items
  const filteredTrackStatusItems = useMemo(() => {
    const list = trackStatusList.filter(item => {
      const matchesSearch = 
        item.id.toString().includes(searchTerm) || 
        item.buCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.activity.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = deptFilter === 'All' || item.department === deptFilter;

      return matchesSearch && matchesDept;
    });

    return sortData(list);
  }, [trackStatusList, searchTerm, deptFilter, sortField, sortAsc]);

  // Filter completed items for Consolidated Report based on dropdown BU selection
  const consolidatedItemsByBU = useMemo(() => {
    if (!selectedBUForConsolidation) return [];
    const list = wishlistItems.filter(item => item.buCode === selectedBUForConsolidation && item.status === 'Completed');
    return sortData(list);
  }, [wishlistItems, selectedBUForConsolidation, sortField, sortAsc]);

  // Active records based on the selected tab
  const activeRecordsList = useMemo(() => {
    switch (activeTab) {
      case 'my-submission':
        return filteredMySubmissions;
      case 'pending':
        return filteredPendingItems;
      case 'consolidated':
        return consolidatedItemsByBU;
      case 'track-status':
        return filteredTrackStatusItems;
      case 'reverted':
        return filteredRevertedItems;
      default:
        return [];
    }
  }, [activeTab, filteredMySubmissions, filteredPendingItems, consolidatedItemsByBU, filteredTrackStatusItems, filteredRevertedItems]);

  // Paginated active records
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return activeRecordsList.slice(start, start + pageSize);
  }, [activeRecordsList, currentPage, pageSize]);

  const totalPages = Math.ceil(activeRecordsList.length / pageSize) || 1;

  // Dynamic counts for tab badges
  const pendingCount = useMemo(() => wishlistItems.filter(item => item.status === 'Pending Approval').length, [wishlistItems]);
  const revertedCount = useMemo(() => wishlistItems.filter(item => item.status === 'Reverted').length, [wishlistItems]);

  // Create new submission
  const handleCreateWishlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity) {
      showToast('Please specify the activity description.', 'warning');
      return;
    }

    const proposedId = Math.floor(Math.random() * 1000) + 2000;
    const newItem: WishlistItem = {
      id: proposedId,
      year: newYear,
      department: newDept,
      buCode: newBU,
      activity: newActivity,
      status: 'Pending Approval',
      submittedBy: 'karthikeyan24052001@gmail.com',
      proposedCost: parseFloat(newCost) || 120000,
      sourcingType: newSourcing,
      comments: newDesc ? [{ sender: 'HOD', text: newDesc, timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) }] : [],
      timeline: [
        { step: 'Wishlist Drafted', status: 'done', date: new Date().toISOString().substring(0, 10), actor: 'HOD Tech' },
        { step: 'Dept Executive clearance', status: 'active', actor: 'Thomas O\'Connor' },
        { step: 'Budget Holder approval', status: 'pending' },
        { step: 'EXCO Final Consent', status: 'pending' }
      ]
    };

    setWishlistItems(prev => [newItem, ...prev]);
    setIsNewModalOpen(false);
    setNewActivity('');
    setNewDesc('');
    showToast(`Wishlist ID #${proposedId} successfully created & submitted.`, 'success');
  };

  // Approve a pending wishlist item
  const handleApproveItem = (id: number) => {
    setWishlistItems(prev => prev.map(item => {
      if (item.id === id) {
        const updatedTimeline = item.timeline.map(t => ({
          ...t,
          status: 'done' as const,
          date: t.date || new Date().toISOString().substring(0, 10)
        }));
        return {
          ...item,
          status: 'Completed',
          timeline: updatedTimeline
        };
      }
      return item;
    }));
    showToast(`Wishlist Request #${id} approved successfully and marked Completed.`, 'success');
  };

  // Revert a pending wishlist item
  const handleTriggerRevert = (item: WishlistItem) => {
    setRevertingItem(item);
    setRevertComment('');
  };

  const handleConfirmRevert = () => {
    if (!revertingItem) return;
    if (!revertComment.trim()) {
      showToast('Please provide a comment for reverting the submission.', 'warning');
      return;
    }

    setWishlistItems(prev => prev.map(item => {
      if (item.id === revertingItem.id) {
        return {
          ...item,
          status: 'Reverted',
          comments: [
            { sender: 'Ruffin (Budget Holder)', text: revertComment, timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) },
            ...item.comments
          ],
          timeline: [
            ...item.timeline.slice(0, 2),
            { step: 'Reverted to Draft', status: 'active', date: new Date().toISOString().substring(0, 10), actor: 'Ruffin' }
          ]
        };
      }
      return item;
    }));

    setRevertingItem(null);
    showToast(`Submission #${revertingItem.id} reverted back to HOD drafting queue.`, 'info');
  };

  // Resubmit a Reverted submission
  const handleResubmitReverted = (item: WishlistItem) => {
    setWishlistItems(prev => prev.map(w => {
      if (w.id === item.id) {
        return {
          ...w,
          status: 'Pending Approval',
          comments: [
            { sender: 'HOD', text: 'Resubmitting with adjusted values and audit clarifications.', timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) },
            ...w.comments
          ],
          timeline: [
            { step: 'Wishlist Drafted', status: 'done', date: new Date().toISOString().substring(0, 10), actor: 'HOD Tech' },
            { step: 'Dept Executive clearance', status: 'active', actor: 'Thomas O\'Connor' },
            { step: 'Budget Holder approval', status: 'pending' },
            { step: 'EXCO Final Consent', status: 'pending' }
          ]
        };
      }
      return w;
    }));
    showToast(`Wishlist ID #${item.id} has been resubmitted for approval review.`, 'success');
  };

  // Generate BU Based approval consolidated report
  const [isCompilingReport, setIsCompilingReport] = useState(false);
  const handleGenerateConsolidatedReport = () => {
    if (!selectedBUForConsolidation) {
      showToast('Please select a Business Unit Code first.', 'warning');
      return;
    }

    if (generatedBUs.includes(selectedBUForConsolidation)) {
      showToast(`Consolidated report for BU ${selectedBUForConsolidation} has already been generated.`, 'info');
      return;
    }

    setIsCompilingReport(true);
    setTimeout(() => {
      setIsCompilingReport(false);
      setGeneratedBUs(prev => [...prev, selectedBUForConsolidation]);
      
      const newTrackId = Math.floor(Math.random() * 50) + 520;
      const matchingActivity = consolidatedItemsByBU[0]?.activity || `${selectedBUForConsolidation} - Operations Baseline`;
      
      setTrackStatusList(prev => [
        {
          id: newTrackId,
          year: '2027-2031',
          department: '08 - Technology',
          buCode: selectedBUForConsolidation,
          status: 'Completed',
          activity: matchingActivity
        },
        ...prev
      ]);

      showToast(`Consolidated Approval Generated! Saved in Track Status as Record #${newTrackId}.`, 'success');
      setActiveTab('track-status');
    }, 1500);
  };

  // Excel simulated download
  const handleDownloadExcel = (id: number, activity: string) => {
    setExportingId(id);
    setTimeout(() => {
      const headers = 'ID,Year,Department,BusinessUnitCode,Activity,Status\n';
      const row = `${id},2027-2031,08 - Technology,AT501108612,"${activity}",Completed\n`;
      const blob = new Blob([headers + row], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', `Budget_Wishlist_${id}_export.csv`);
      a.click();

      setExportingId(null);
      showToast(`Excel workbook sheet generated for Record ID #${id}`, 'success');
    }, 1200);
  };

  // Submit comment in detail view
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !commentingItem) return;

    const commentObj = {
      sender: 'HOD User',
      text: newComment,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    setWishlistItems(prev => prev.map(w => {
      if (w.id === commentingItem.id) {
        return {
          ...w,
          comments: [...w.comments, commentObj]
        };
      }
      return w;
    }));

    setCommentingItem(prev => prev ? {
      ...prev,
      comments: [...prev.comments, commentObj]
    } : null);

    setNewComment('');
    showToast('Corporate audit trail comment appended.', 'success');
  };

  // Render function for detailed "View Wishlist" table (Image 1)
  const renderWishlistDetailTable = () => {
    // Generate items where the business unit matches selectedBU
    const subItems = [
      {
        request: 'New',
        buCode: selectedBU,
        department: '08 - Technology',
        subDept: '0801-ICT',
        section: '08011-ICT',
        deptCode: '8100',
        posEnglish: 'Data Analysis',
        posFrench: 'Data Analysis',
        nationality: 'Nationals (Congolese)',
        patersonGrade: 'C5 Lower',
        drcGrade: 'VII-3',
        successiveShift: 'No',
        underground: 'No',
        overtime: 'No',
        continuity: 'Other',
        roleDoc: '',
        roleDesc: 'View Profile'
      },
      {
        request: 'Existing',
        buCode: selectedBU,
        department: '08 - Technology',
        subDept: '0803-Business Systems',
        section: '08031-Business Systems',
        deptCode: '8101',
        posEnglish: 'Officer - Applications Specialist',
        posFrench: 'Agent - Spécialiste des Applications',
        nationality: 'Nationals (Congolese)',
        patersonGrade: 'C2',
        drcGrade: 'VI-2',
        successiveShift: 'No',
        underground: 'No',
        overtime: 'No',
        continuity: 'Other',
        roleDoc: 'Officer A...',
        roleDesc: 'View Profile'
      }
    ];

    const filtered = subItems.filter(item => {
      const matchesSearch = 
        item.posEnglish.toLowerCase().includes(wishlistSubSearch.toLowerCase()) ||
        item.subDept.toLowerCase().includes(wishlistSubSearch.toLowerCase()) ||
        item.deptCode.includes(wishlistSubSearch);
      
      const matchesRequest = wishlistSubRequest === 'All' || item.request === wishlistSubRequest;
      const matchesNationality = wishlistSubNationality === 'All' || (
        wishlistSubNationality === 'Congolese' ? item.nationality.includes('Congolese') : !item.nationality.includes('Congolese')
      );
      
      return matchesSearch && matchesRequest && matchesNationality;
    });

    return (
      <div className="border border-slate-800 rounded-3xl bg-slate-900 shadow-xl overflow-hidden animate-slide-up space-y-4 p-6 text-slate-100" id="view-wishlist-detailed-screen">
        {/* Header Breadcrumbs/Title matching Image 1 */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <span className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">Labour Budget Plan › Wishlist Creation</span>
            <h2 className="text-lg font-extrabold text-blue-400 mt-0.5">View Wishlist</h2>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold text-slate-400">Business Unit</span>
            <p className="text-sm font-black text-white font-mono">{selectedBU}</p>
          </div>
        </div>

        {/* Filters Strip: Search, Request, Nationality, Reset */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 py-2">
          {/* Search Box */}
          <div className="flex items-stretch flex-grow max-w-xl border border-slate-700 rounded-lg overflow-hidden bg-slate-950 shadow-3xs">
            <input 
              type="text" 
              placeholder="Search..." 
              value={wishlistSubSearch}
              onChange={(e) => setWishlistSubSearch(e.target.value)}
              className="flex-grow px-4 py-2.5 text-sm font-sans placeholder-slate-500 bg-slate-950 text-slate-100 focus:outline-none border-none"
            />
            <button className="px-4 bg-slate-900 border-l border-slate-700 hover:bg-slate-800 transition-colors flex items-center justify-center text-slate-400 cursor-pointer">
              <Search className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Request Dropdown */}
            <div className="flex flex-col min-w-[140px]">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Request</span>
              <div className="relative">
                <select 
                  value={wishlistSubRequest}
                  onChange={(e) => setWishlistSubRequest(e.target.value)}
                  className="w-full pl-3 pr-10 py-2 border border-slate-700 bg-slate-950 rounded-lg text-xs font-medium text-slate-200 focus:outline-none appearance-none h-[38px] cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="New">New</option>
                  <option value="Existing">Existing</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500 border-l border-slate-200 bg-slate-50 rounded-r-lg">
                  <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {/* Nationality Dropdown */}
            <div className="flex flex-col min-w-[160px]">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Nationality</span>
              <div className="relative">
                <select 
                  value={wishlistSubNationality}
                  onChange={(e) => setWishlistSubNationality(e.target.value)}
                  className="w-full pl-3 pr-10 py-2 border border-slate-700 bg-slate-950 rounded-lg text-xs font-medium text-slate-200 focus:outline-none appearance-none h-[38px] cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="Congolese">Nationals (Congolese)</option>
                  <option value="Expatriate">Expatriate</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400 border-l border-slate-700 bg-slate-900 rounded-r-lg">
                  <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {/* Reset Button (Reload Circular Arrow Icon) */}
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono invisible">Reload</span>
              <button 
                onClick={() => {
                  setWishlistSubSearch('');
                  setWishlistSubRequest('All');
                  setWishlistSubNationality('All');
                  showToast('Wishlist details refreshed.', 'info');
                }}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white border-none rounded-lg transition-all cursor-pointer shadow-md flex items-center justify-center h-[38px] w-[38px]"
                title="Reset Filters"
              >
                <RotateCcw className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Wide Table Container */}
        <div className="overflow-x-auto rounded-xl border border-slate-800 shadow-3xs custom-scrollbar bg-slate-950/40">
          <table className="w-full text-left text-xs border-collapse min-w-[1600px]" id="wishlist-detailed-subtable">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                <th className="py-3 px-4 font-bold select-none flex items-center gap-1">Request <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Business Unit code <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Department <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Sub-Department <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Section <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Department Code <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Position Name (English) <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Position Name (French) <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Nationality <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Proposed Paterson Grade <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Proposed DRC Grade <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Successive Shift <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Fully Underground Profile <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Overtime Probability <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Continuity PrimeArea <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold select-none">Role Profile Document <span className="text-[9px]">⇅</span></th>
                <th className="py-3 px-4 font-bold text-center">Role Profile Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-sans">
              {filtered.map((item, idx) => (
                <tr key={idx} className={idx % 2 === 1 ? 'bg-slate-950/20 hover:bg-slate-800/30' : 'hover:bg-slate-800/30'}>
                  <td className="py-3 px-4 font-medium text-slate-300">{item.request}</td>
                  <td className="py-3 px-4 font-mono text-slate-400">{item.buCode}</td>
                  <td className="py-3 px-4 text-slate-300">{item.department}</td>
                  <td className="py-3 px-4 text-slate-400 font-medium">{item.subDept}</td>
                  <td className="py-3 px-4 text-slate-400 font-medium">{item.section}</td>
                  <td className="py-3 px-4 font-mono text-slate-500">{item.deptCode}</td>
                  <td className="py-3 px-4 font-bold text-white">{item.posEnglish}</td>
                  <td className="py-3 px-4 font-semibold text-slate-400 italic">{item.posFrench}</td>
                  <td className="py-3 px-4 text-slate-400">{item.nationality}</td>
                  <td className="py-3 px-4 font-mono text-blue-400 font-bold">{item.patersonGrade}</td>
                  <td className="py-3 px-4 font-mono text-blue-400 font-bold">{item.drcGrade}</td>
                  <td className="py-3 px-4 font-medium text-slate-500">{item.successiveShift}</td>
                  <td className="py-3 px-4 font-medium text-slate-500">{item.underground}</td>
                  <td className="py-3 px-4 font-medium text-slate-500">{item.overtime}</td>
                  <td className="py-3 px-4 font-medium text-slate-500">{item.continuity}</td>
                  <td className="py-3 px-4">
                    {item.roleDoc ? (
                      <a href="#" className="text-blue-400 font-bold hover:underline" onClick={(e) => { e.preventDefault(); showToast(`Opening document: ${item.roleDoc}`, 'info'); }}>{item.roleDoc}</a>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="py-2 px-4 text-center">
                    <button 
                      onClick={() => showToast(`Reviewing job description specs for ${item.posEnglish}...`, 'info')}
                      className="p-1 hover:bg-slate-800 text-slate-400 hover:text-blue-400 border border-slate-800 rounded transition-colors cursor-pointer inline-flex items-center justify-center"
                      title="Inspect Description Profile"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={17} className="py-8 text-center text-slate-500 font-medium bg-slate-950/20">
                    No matching headcount wishlist items found in this business unit.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <select className="px-2 py-1 border border-slate-700 rounded focus:outline-none text-xs bg-slate-950 text-slate-200">
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
            <span>items per page</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-300 select-none">
            <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono">1 to {filtered.length} of {filtered.length}</span>
            <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
              <ChevronRight className="h-4 w-4" />
            </button>
            <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Footer Navigation Buttons matching Image 1 */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
          <button 
            onClick={() => setViewMode('list')}
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded font-bold text-xs shadow-md cursor-pointer transition-colors"
          >
            Back
          </button>
          <button 
            onClick={() => {
              setViewMode('review-headcount');
              showToast('Entering Headcount Review Module.', 'success');
            }}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-xs shadow-md cursor-pointer transition-colors"
          >
            Review Head Count
          </button>
        </div>
      </div>
    );
  };

  // Render function for the Year-Wise Reports Headcount Review panel (Image 2)
  const renderReviewHeadcountPanel = () => {
    const activeYearStr = activeYear.toString();

    const filteredRows = headcountRows.filter(row => {
      const matchesSearch = row.positionName.toLowerCase().includes(headcountSearch.toLowerCase());
      const matchesRequest = headcountRequest === 'All' || row.requestType === headcountRequest;
      return matchesSearch && matchesRequest;
    });

    return (
      <div className="space-y-6 animate-slide-up text-slate-100" id="review-headcount-screen">
        {/* Year Tabs Bar (Dark bluish header block) matching Image 2 */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-2.5 flex items-center gap-1.5 overflow-x-auto shadow-sm">
          {[2027, 2028, 2029, 2030, 2031].map((yr) => (
            <button
              key={yr}
              onClick={() => {
                setActiveYear(yr);
                showToast(`Switched active review cycle to Year ${yr}.`, 'info');
              }}
              className={`px-6 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                activeYear === yr 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {/* Sub-header text & Business Unit Indicator (Red text BU) */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <span>View Wishlist</span>
            <span>|</span>
            <span className="text-blue-400 font-extrabold">Review Headcount</span>
          </div>
          <div className="text-sm font-extrabold text-slate-300">
            Business Unit Code : <span className="text-blue-400 font-black font-mono">{selectedBU}</span>
          </div>
        </div>

        {/* Four Summary Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-slate-950/40 border border-slate-800 rounded-2xl shadow-3xs flex flex-col justify-between min-h-[90px]">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Total Headcount</span>
            <span className="text-2xl font-black text-white font-mono mt-1">{currentMetrics.total}</span>
          </div>
          <div className="p-5 bg-slate-950/40 border border-slate-800 rounded-2xl shadow-3xs flex flex-col justify-between min-h-[90px]">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">National</span>
            <span className="text-2xl font-black text-white font-mono mt-1">{currentMetrics.national}</span>
          </div>
          <div className="p-5 bg-slate-950/40 border border-slate-800 rounded-2xl shadow-3xs flex flex-col justify-between min-h-[90px]">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Expatriate</span>
            <span className="text-2xl font-black text-white font-mono mt-1">{currentMetrics.expat}</span>
          </div>
          <div className="p-5 bg-slate-950/40 border border-slate-800 rounded-2xl shadow-3xs flex flex-col justify-between min-h-[90px]">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Expat Ratio</span>
            <span className="text-2xl font-black text-white font-mono mt-1">{currentMetrics.ratio}%</span>
          </div>
        </div>

        {/* Search, Request, Status & Refresh Strip */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-3xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="flex items-stretch flex-grow max-w-xl border border-slate-700 rounded-lg overflow-hidden bg-slate-950 shadow-3xs">
            <input 
              type="text" 
              placeholder="Search..." 
              value={headcountSearch}
              onChange={(e) => setHeadcountSearch(e.target.value)}
              className="flex-grow px-4 py-2 text-sm placeholder-slate-500 bg-slate-950 text-white focus:outline-none border-none"
            />
            <button className="px-3 bg-slate-900 border-l border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-400 cursor-pointer">
              <Search className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* REQUEST Selector */}
            <div className="flex flex-col min-w-[140px]">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Request</span>
              <div className="relative">
                <select 
                  value={headcountRequest}
                  onChange={(e) => setHeadcountRequest(e.target.value)}
                  className="w-full pl-3 pr-10 py-1.5 border border-slate-700 bg-slate-950 rounded-lg text-xs font-medium text-slate-200 focus:outline-none appearance-none h-[36px] cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="New">New</option>
                  <option value="Existing">Existing</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400 border-l border-slate-700 bg-slate-900 rounded-r-lg">
                  <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {/* Status Selector */}
            <div className="flex flex-col min-w-[140px]">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Status</span>
              <div className="relative">
                <select 
                  value={headcountStatus}
                  onChange={(e) => setHeadcountStatus(e.target.value)}
                  className="w-full pl-3 pr-10 py-1.5 border border-slate-700 bg-slate-950 rounded-lg text-xs font-medium text-slate-200 focus:outline-none appearance-none h-[36px] cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400 border-l border-slate-700 bg-slate-900 rounded-r-lg">
                  <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {/* Refresh Feed */}
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono invisible">Reload</span>
              <button 
                onClick={() => {
                  setHeadcountSearch('');
                  setHeadcountRequest('All');
                  setHeadcountStatus('All');
                  showToast('Headcount review records re-synchronized.', 'success');
                }}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white border-none rounded-lg transition-all cursor-pointer shadow-md flex items-center justify-center h-[36px] w-[36px]"
                title="Reset Filters"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Headcount Data Table with monthly inputs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-3xs overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar bg-slate-950/40">
            <table className="w-full text-left text-xs border-collapse min-w-[1200px]" id="review-headcount-input-table">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                  <th className="py-3 px-4 font-bold select-none">Request</th>
                  <th className="py-3 px-4 font-bold select-none">Position</th>
                  <th className="py-3 px-4 font-bold select-none text-center">Actuals</th>
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(m => (
                    <th key={m} className="py-3 px-3 font-bold select-none text-center min-w-[65px]">{m}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 font-sans text-slate-300">
                {filteredRows.map((row) => {
                  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
                  const yearData = row.years[activeYearStr as keyof typeof row.years] as any;
                  return (
                    <tr key={row.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4 font-extrabold text-blue-400">
                        {row.requestType} - ({row.isNational ? 'N' : 'E'})
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 text-emerald-400 font-bold">
                          <AlertCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                          <span>{row.positionName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold font-mono text-center text-slate-200">{row.actuals}</td>
                      {months.map((m) => (
                        <td key={m} className="py-2 px-1 text-center">
                          <input
                            type="number"
                            min="0"
                            max="99"
                            value={yearData?.[m] ?? 0}
                            onChange={(e) => {
                              const val = Math.max(0, parseInt(e.target.value) || 0);
                              handleHeadcountChange(row.id, m, val);
                            }}
                            className="w-[48px] px-1 py-1.5 border border-slate-700 hover:border-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded text-center font-mono font-bold text-xs bg-slate-950 hover:bg-slate-900 text-slate-100 transition-all outline-none"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table footer with pagination */}
          <div className="p-4 border-t border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <select className="px-2 py-1 border border-slate-700 rounded focus:outline-none text-xs bg-slate-950 text-slate-200">
                <option value="20">20</option>
              </select>
              <span>items per page</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-300 select-none">
              <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
                <ChevronsLeft className="h-4 w-4" />
              </button>
              <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono">1 to {filteredRows.length} of {filteredRows.length}</span>
              <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
                <ChevronRight className="h-4 w-4" />
              </button>
              <button className="p-1 hover:bg-slate-800 rounded opacity-30 cursor-not-allowed">
                <ChevronsRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer actions exactly matching Image 2 */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <button 
            onClick={() => setViewMode('view-wishlist')}
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded font-bold text-xs shadow-md cursor-pointer transition-colors"
          >
            Back to Labour Plan
          </button>
          
          <span className="text-xs font-bold text-slate-400 font-mono">
            Current Tab : {activeYear}
          </span>

          <button 
            onClick={() => {
              if (activeYear < 2031) {
                const nextYr = activeYear + 1;
                setActiveYear(nextYr);
                showToast(`Advanced to Year ${nextYr} headcount review.`, 'success');
              } else {
                showToast('Hooray! Labour budget headcount review compiled successfully!', 'success');
                setViewMode('list');
              }
            }}
            className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-xs shadow-md cursor-pointer transition-colors"
          >
            {activeYear === 2031 ? 'Complete Review' : 'Next'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="wishlist-corporate-root">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold ${
              toast.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : toast.type === 'warning' 
                ? 'bg-amber-50 text-amber-800 border-amber-200' 
                : 'bg-indigo-50 text-indigo-800 border-indigo-200'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4.5 w-4.5 text-amber-600 shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container conforming exactly to screenshot 1 but with ultra-premium styling */}
      {viewMode === 'list' && (
        <div className="border border-slate-800 rounded-3xl bg-slate-900 shadow-xl overflow-hidden text-slate-100">
        
        {/* Navigation Tabs Bar - Exact replica of the original layout from screenshots */}
        <div className="bg-slate-950 border-b border-slate-800 px-6 pt-5 flex items-center overflow-x-auto gap-0.5 custom-scrollbar">
          
          <button 
            onClick={() => { setActiveTab('my-submission'); setSearchTerm(''); setCurrentPage(1); }}
            className={`px-6 pb-4 text-xs font-bold uppercase tracking-wider relative transition-all cursor-pointer shrink-0 ${
              activeTab === 'my-submission' ? 'text-blue-400 font-extrabold border-b-[3px] border-blue-500' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            My Submission
          </button>

          <button 
            onClick={() => { setActiveTab('pending'); setSearchTerm(''); setCurrentPage(1); }}
            className={`px-6 pb-4 text-xs font-bold uppercase tracking-wider relative transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'pending' ? 'text-blue-400 font-extrabold border-b-[3px] border-blue-500' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <span>Pending Actions ({pendingCount})</span>
          </button>

          {/* Separator Pipe exact like screenshot */}
          <div className="h-6 w-[2px] bg-slate-800 mx-3 self-center mb-4 shrink-0" />

          <button 
            onClick={() => { setActiveTab('consolidated'); setSearchTerm(''); setCurrentPage(1); }}
            className={`px-6 pb-4 text-xs font-bold uppercase tracking-wider relative transition-all cursor-pointer shrink-0 ${
              activeTab === 'consolidated' ? 'text-blue-400 font-extrabold border-b-[3px] border-blue-500' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Consolidated Report
          </button>

          <button 
            onClick={() => { setActiveTab('track-status'); setSearchTerm(''); setCurrentPage(1); }}
            className={`px-6 pb-4 text-xs font-bold uppercase tracking-wider relative transition-all cursor-pointer shrink-0 ${
              activeTab === 'track-status' ? 'text-blue-400 font-extrabold border-b-[3px] border-blue-500' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Track Status
          </button>

          <button 
            onClick={() => { setActiveTab('reverted'); setSearchTerm(''); setCurrentPage(1); }}
            className={`px-6 pb-4 text-xs font-bold uppercase tracking-wider relative transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'reverted' ? 'text-blue-400 font-extrabold border-b-[3px] border-blue-500' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <span>Reverted Submission ({revertedCount})</span>
          </button>
        </div>

        {/* Filters and Search Strip - Exact replica of screenshots, styled with high professional fidelity */}
        {activeTab !== 'consolidated' && (
          <div className="p-6 bg-slate-900 border-b border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            
            {/* Search Box with Magnifier button exactly matching screenshot 1 */}
            <div className="flex items-stretch flex-grow max-w-xl border border-slate-700 rounded-lg overflow-hidden bg-slate-950 shadow-3xs">
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="flex-grow px-4 py-2.5 text-sm font-sans placeholder-slate-500 bg-slate-950 text-slate-100 focus:outline-none"
              />
              <button className="px-4 bg-slate-900 border-l border-slate-700 hover:bg-slate-850 transition-colors flex items-center justify-center text-slate-400">
                <Search className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Department Filter Selector and controls strip */}
            <div className="flex items-center gap-3 shrink-0">
              
              {/* Department Dropdown exact match */}
              <div className="relative">
                <select 
                  value={deptFilter}
                  onChange={(e) => { setDeptFilter(e.target.value); setCurrentPage(1); }}
                  className="pl-4 pr-10 py-2.5 border border-slate-700 bg-slate-950 rounded-lg text-sm font-sans font-medium text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500/30 appearance-none min-w-[200px]"
                >
                  <option value="All">Department (All)</option>
                  <option value="08 - Technology">08 - Technology</option>
                  <option value="09 - Finance">09 - Finance</option>
                  <option value="10 - Operations">10 - Operations</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 border-l border-slate-700 bg-slate-900 rounded-r-lg">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>

              {/* Refresh Feed button */}
              <button 
                onClick={handleReload}
                className="p-3 bg-blue-600 hover:bg-blue-700 text-white border-none rounded-lg transition-all cursor-pointer shadow-md"
                title="Synchronize ERP Baseline"
              >
                <RotateCcw className={`h-4.5 w-4.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>

              {/* + NEW button matching screenshots */}
              <button 
                onClick={() => setIsNewModalOpen(true)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <Plus className="h-4 w-4" />
                <span>+ NEW</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab Content body render */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            
            {/* Tab: My Submission */}
            {activeTab === 'my-submission' && (
              <motion.div 
                key="my-submission"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {filteredMySubmissions.length === 0 ? (
                  <div className="text-center py-16 bg-slate-950/20 rounded-2xl border border-dashed border-slate-800">
                    <Layers className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 font-bold font-mono">No matching submission entries found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                          <th onClick={() => handleSort('id')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Wishlist ID {sortField === 'id' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('year')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Year {sortField === 'year' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('department')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Department {sortField === 'department' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('buCode')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            BusinessUnitCode {sortField === 'buCode' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('activity')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Activity {sortField === 'activity' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('status')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Status {sortField === 'status' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th className="py-3 px-5 font-extrabold text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {paginatedRecords.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                            <td className="py-3 px-5 font-mono text-slate-300 font-medium">#{item.id}</td>
                            <td className="py-3 px-5 font-mono text-slate-400">{item.year}</td>
                            <td className="py-3 px-5 font-semibold text-slate-300">{item.department}</td>
                            <td className="py-3 px-5 font-mono text-slate-400">{item.buCode}</td>
                            <td className="py-3 px-5 font-medium text-slate-200">{item.activity}</td>
                            <td className="py-3 px-5">
                              <span className={`px-3 py-0.5 rounded text-[11px] font-bold font-sans uppercase tracking-wide ${
                                item.status === 'Completed' 
                                  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900' 
                                  : 'bg-amber-950/30 text-amber-400 border border-amber-900'
                              }`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="py-3 px-5 text-center">
                              <button 
                                onClick={() => {
                                  setSelectedBU(item.buCode);
                                  setViewMode('view-wishlist');
                                }}
                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-blue-400 border border-slate-800 hover:border-slate-700 rounded transition-colors cursor-pointer"
                                title="View details"
                              >
                                <Eye className="h-4.5 w-4.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Pending Actions */}
            {activeTab === 'pending' && (
              <motion.div 
                key="pending"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="p-4 bg-amber-950/30 border border-amber-900 text-amber-300 rounded-xl flex items-start gap-2.5 shadow-3xs">
                  <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs leading-normal font-sans">
                    <strong>Pending Baselines Waiting validation:</strong> Review wishlists submitted for validation and executive budget sign-off.
                  </p>
                </div>

                {filteredPendingItems.length === 0 ? (
                  <div className="text-center py-16 bg-slate-950/20 rounded-2xl border border-dashed border-slate-800">
                    <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 font-bold font-mono">No pending items found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                          <th onClick={() => handleSort('id')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            ID {sortField === 'id' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('year')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Year {sortField === 'year' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('department')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Department {sortField === 'department' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('buCode')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            BusinessUnitCode {sortField === 'buCode' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('activity')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Activity {sortField === 'activity' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th className="py-3 px-5 font-extrabold text-slate-400">Submitted By</th>
                          <th onClick={() => handleSort('status')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Status {sortField === 'status' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th className="py-3 px-5 text-center font-extrabold text-slate-400">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {paginatedRecords.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                            <td className="py-3 px-5 font-mono text-slate-300 font-medium">#{item.id}</td>
                            <td className="py-3 px-5 font-mono text-slate-400">{item.year}</td>
                            <td className="py-3 px-5 font-semibold text-slate-300">{item.department}</td>
                            <td className="py-3 px-5 font-mono text-slate-400">{item.buCode}</td>
                            <td className="py-3 px-5 font-medium text-slate-200">{item.activity}</td>
                            <td className="py-3 px-5 font-mono text-slate-400">{item.submittedBy}</td>
                            <td className="py-3 px-5">
                              <span className="px-3 py-0.5 rounded text-[11px] font-bold font-sans bg-amber-950/30 text-amber-400 border border-amber-900">
                                {item.status}
                              </span>
                            </td>
                            <td className="py-3 px-5">
                              <div className="flex items-center justify-center gap-2">
                                <button 
                                  onClick={() => handleApproveItem(item.id)}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold cursor-pointer transition-colors shadow-3xs"
                                >
                                  Approve
                                </button>
                                <button 
                                  onClick={() => handleTriggerRevert(item)}
                                  className="px-3 py-1 bg-rose-950/30 hover:bg-rose-900/30 text-rose-400 border border-rose-900 rounded text-[11px] font-bold cursor-pointer transition-colors"
                                >
                                  Revert
                                </button>
                                <button 
                                  onClick={() => {
                                    setSelectedBU(item.buCode);
                                    setViewMode('view-wishlist');
                                  }}
                                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-blue-400 rounded border border-slate-800 cursor-pointer"
                                  title="View details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Consolidated Report - EXACT Replica of layout 2 */}
            {activeTab === 'consolidated' && (
              <motion.div 
                key="consolidated"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* Notes warning banner matching red text exact constraint */}
                <div className="p-5 bg-rose-950/30 border border-rose-900 rounded-xl space-y-1">
                  <span className="text-xs font-extrabold text-rose-400 uppercase tracking-wider font-sans block">
                    Notes :The generated consolidated report will be available under the Track Status tab for your review.
                  </span>
                  {generatedBUs.length > 0 && (
                    <span className="text-xs text-rose-400 font-semibold block leading-normal">
                      The consolidated report for the specified Business Unit Codes ({generatedBUs.join(', ')}) has already been generated.
                    </span>
                  )}
                </div>

                {/* BU selector panel with Generate action */}
                <div className="p-6 bg-slate-950/40 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-end gap-4">
                  <div className="space-y-1.5 flex-grow max-w-md">
                    <label className="text-xs font-black text-slate-300 uppercase tracking-wider font-mono">
                      Business Unit Code <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={selectedBUForConsolidation}
                        onChange={(e) => { setSelectedBUForConsolidation(e.target.value); setCurrentPage(1); }}
                        className="w-full pl-3 pr-10 py-2.5 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg text-sm font-sans focus:outline-none focus:ring-1 focus:ring-blue-500/30 appearance-none"
                      >
                        <option value="">-- Select --</option>
                        {completedBUs.map(bu => (
                          <option key={bu} value={bu}>{bu} - Approved Baseline</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 border-l border-slate-700 bg-slate-900 rounded-r-lg">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateConsolidatedReport}
                    disabled={isCompilingReport || !selectedBUForConsolidation}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 h-[44px]"
                  >
                    {isCompilingReport ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Compiling...</span>
                      </>
                    ) : (
                      <span>Generate BU based Approval</span>
                    )}
                  </button>
                </div>

                {/* Table conforming to "No available options" or matched consolidated entries */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider font-mono">
                    Matching Completed Wishlist Items
                  </h4>

                  {!selectedBUForConsolidation ? (
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/20 py-12 text-center">
                      <p className="text-sm font-bold text-slate-500 font-mono">No available options</p>
                    </div>
                  ) : consolidatedItemsByBU.length === 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/20 py-12 text-center">
                      <p className="text-sm font-bold text-slate-500 font-mono">No available options</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                            <th onClick={() => handleSort('id')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                              ID {sortField === 'id' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                            </th>
                            <th onClick={() => handleSort('year')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                              Year {sortField === 'year' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                            </th>
                            <th onClick={() => handleSort('department')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                              Department {sortField === 'department' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                            </th>
                            <th onClick={() => handleSort('buCode')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                              BusinessUnitCode {sortField === 'buCode' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                            </th>
                            <th onClick={() => handleSort('activity')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                              Activity {sortField === 'activity' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                            </th>
                            <th className="py-3 px-5 font-extrabold text-slate-400">Submitted By</th>
                            <th onClick={() => handleSort('status')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                              Status {sortField === 'status' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                            </th>
                            <th className="py-3 px-5 text-center font-extrabold text-slate-400">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {paginatedRecords.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                              <td className="py-3 px-5 font-mono text-slate-300 font-medium">#{item.id}</td>
                              <td className="py-3 px-5 font-mono text-slate-400">{item.year}</td>
                              <td className="py-3 px-5 font-semibold text-slate-300">{item.department}</td>
                              <td className="py-3 px-5 font-mono text-slate-400">{item.buCode}</td>
                              <td className="py-3 px-5 font-medium text-slate-200">{item.activity}</td>
                              <td className="py-3 px-5 font-mono text-slate-400">{item.submittedBy}</td>
                              <td className="py-3 px-5">
                                <span className="px-3 py-0.5 rounded text-[11px] font-bold font-sans bg-emerald-950/30 text-emerald-400 border border-emerald-900">
                                  {item.status}
                                </span>
                              </td>
                              <td className="py-3 px-5 text-center">
                                <button 
                                  onClick={() => {
                                    setSelectedBU(item.buCode);
                                    setViewMode('view-wishlist');
                                  }}
                                  className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-blue-400 rounded border border-slate-800 cursor-pointer"
                                  title="View details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Tab: Track Status */}
            {activeTab === 'track-status' && (
              <motion.div 
                key="track-status"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {filteredTrackStatusItems.length === 0 ? (
                  <div className="text-center py-16 bg-slate-950/20 rounded-2xl border border-dashed border-slate-800">
                    <p className="text-sm text-slate-500 font-bold font-mono">No tracking records found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                          <th onClick={() => handleSort('id')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            ID {sortField === 'id' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('year')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Year {sortField === 'year' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('department')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Department {sortField === 'department' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('buCode')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            BusinessUnitCode {sortField === 'buCode' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('activity')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Activity {sortField === 'activity' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('status')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Status {sortField === 'status' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th className="py-3 px-5 text-center font-extrabold text-slate-400">View Comments</th>
                          <th className="py-3 px-5 text-center font-extrabold text-slate-400">Excel Export</th>
                          <th className="py-3 px-5 text-center font-extrabold text-slate-400">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {paginatedRecords.map((item) => {
                          const linkedWishlist = wishlistItems.find(w => w.buCode === item.buCode);
                          return (
                            <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                              <td className="py-3 px-5 font-mono text-slate-300 font-medium">#{item.id}</td>
                              <td className="py-3 px-5 font-mono text-slate-400">{item.year}</td>
                              <td className="py-3 px-5 font-semibold text-slate-300">{item.department}</td>
                              <td className="py-3 px-5 font-mono text-slate-400">{item.buCode}</td>
                              <td className="py-3 px-5 font-medium text-slate-200">{item.activity}</td>
                              <td className="py-3 px-5">
                                <span className="px-3 py-0.5 rounded text-[11px] font-bold font-sans bg-emerald-950/30 text-emerald-400 border border-emerald-900">
                                  {item.status}
                                </span>
                              </td>
                              <td className="py-3 px-5 text-center">
                                <button 
                                  onClick={() => setCommentingItem(linkedWishlist || null)}
                                  className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-blue-400 border border-slate-800 rounded transition-colors cursor-pointer inline-flex items-center justify-center"
                                  title="Add/View comments"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </td>
                              <td className="py-3 px-5 text-center">
                                <button 
                                  onClick={() => handleDownloadExcel(item.id, item.activity)}
                                  disabled={exportingId === item.id}
                                  className="p-1.5 hover:bg-slate-800 border border-slate-800 text-blue-400 rounded transition-colors cursor-pointer inline-flex items-center justify-center disabled:opacity-50"
                                  title="Export CSV"
                                >
                                  {exportingId === item.id ? (
                                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <Download className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="py-3 px-5 text-center">
                                <button 
                                  onClick={() => {
                                    if (linkedWishlist) {
                                      setSelectedBU(linkedWishlist.buCode);
                                      setViewMode('view-wishlist');
                                    } else {
                                      showToast('No detailed roadmap found for this baseline.', 'warning');
                                    }
                                  }}
                                  className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-blue-400 border border-slate-800 rounded cursor-pointer"
                                  title="View details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Reverted Submission */}
            {activeTab === 'reverted' && (
              <motion.div 
                key="reverted"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="p-4 bg-rose-950/30 border border-rose-900 text-rose-400 rounded-xl flex items-start gap-2.5 shadow-3xs">
                  <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <p className="text-xs leading-normal">
                    <strong>Reverted Baselines:</strong> These items were returned to draft because of budget constraints. Review audit logs, make adjustments, and resubmit immediately.
                  </p>
                </div>

                {filteredRevertedItems.length === 0 ? (
                  <div className="text-center py-16 bg-slate-950/20 rounded-2xl border border-dashed border-slate-800">
                    <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 font-bold font-mono">No reverted wishlists in queue.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                          <th onClick={() => handleSort('id')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            ID {sortField === 'id' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('year')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Year {sortField === 'year' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('department')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Department {sortField === 'department' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('buCode')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            BusinessUnitCode {sortField === 'buCode' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th onClick={() => handleSort('activity')} className="py-3 px-5 font-extrabold cursor-pointer hover:bg-slate-850 select-none">
                            Activity {sortField === 'activity' ? (sortAsc ? '↑' : '↓') : '↑↓'}
                          </th>
                          <th className="py-3 px-5 font-extrabold text-right text-slate-400">Proposed Cost</th>
                          <th className="py-3 px-5 font-extrabold text-slate-400">Revert Reason Log</th>
                          <th className="py-3 px-5 text-center font-extrabold text-slate-400">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {paginatedRecords.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                            <td className="py-3 px-5 font-mono text-slate-300 font-medium">#{item.id}</td>
                            <td className="py-3 px-5 font-mono text-slate-400">{item.year}</td>
                            <td className="py-3 px-5 font-semibold text-slate-300">{item.department}</td>
                            <td className="py-3 px-5 font-mono text-slate-400">{item.buCode}</td>
                            <td className="py-3 px-5 font-medium text-slate-200">{item.activity}</td>
                            <td className="py-3 px-5 text-right font-mono font-bold text-slate-300">${item.proposedCost.toLocaleString()}</td>
                            <td className="py-3 px-5 font-medium text-rose-400 max-w-xs truncate">
                              {item.comments[0]?.text || "Required modifications requested."}
                            </td>
                            <td className="py-3 px-5">
                              <div className="flex items-center justify-center gap-2">
                                <button 
                                  onClick={() => handleResubmitReverted(item)}
                                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-bold cursor-pointer transition-colors shadow-3xs"
                                >
                                  Resubmit
                                </button>
                                <button 
                                  onClick={() => {
                                    setSelectedBU(item.buCode);
                                    setViewMode('view-wishlist');
                                  }}
                                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-blue-400 rounded border border-slate-800 cursor-pointer"
                                  title="View details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Real Pagination Strip Conforming Exact to Screenshot 1 */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-4">
          
          <div className="flex items-center gap-2 text-xs text-slate-400 font-sans">
            {/* Page Size Selector dropdown exact replica */}
            <select 
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
              className="px-2.5 py-1.5 border border-slate-700 bg-slate-900 text-slate-100 rounded focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span className="font-medium text-slate-500">items per page</span>
          </div>

          {/* Double-arrow controls identical to screenshot 1 */}
          <div className="flex items-center gap-4 text-xs font-sans font-semibold text-slate-300 select-none">
            
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              className="p-1 hover:bg-slate-800 rounded disabled:opacity-30 cursor-pointer"
            >
              <ChevronsLeft className="h-4.5 w-4.5 text-slate-400" />
            </button>

            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="p-1 hover:bg-slate-800 rounded disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="h-4.5 w-4.5 text-slate-400" />
            </button>

            {/* Pagination Range Display matched */}
            <span className="text-slate-400 font-mono text-xs">
              {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, activeRecordsList.length)} of {activeRecordsList.length}
            </span>

            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="p-1 hover:bg-slate-800 rounded disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="h-4.5 w-4.5 text-slate-400" />
            </button>

            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="p-1 hover:bg-slate-800 rounded disabled:opacity-30 cursor-pointer"
            >
              <ChevronsRight className="h-4.5 w-4.5 text-slate-400" />
            </button>

          </div>

          <div className="hidden sm:block text-xs text-slate-600 font-mono font-semibold">
            Enterprise Grid
          </div>

        </div>

      </div>
      )}

      {viewMode === 'view-wishlist' && renderWishlistDetailTable()}

      {viewMode === 'review-headcount' && renderReviewHeadcountPanel()}

      {/* Floating Detailed Inspection Drawer Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-3xs flex items-center justify-end z-50">
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-slate-900 h-full w-full max-w-xl shadow-2xl border-l border-slate-800 flex flex-col text-slate-100"
            >
              <div className="p-6 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-black tracking-widest font-mono text-blue-400 uppercase">Wishlist Audit Log</span>
                  <h3 className="text-base font-extrabold text-slate-100">Inspect Record #{selectedItem.id}</h3>
                </div>
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6 flex-grow custom-scrollbar">
                
                {/* Visual Header specs block */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-950/40 border border-slate-800 rounded-xl">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono block">Year Cycle</span>
                    <span className="text-sm font-bold text-slate-200 font-mono">{selectedItem.year}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono block">Department</span>
                    <span className="text-sm font-bold text-slate-200">{selectedItem.department}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono block">BusinessUnitCode</span>
                    <span className="text-sm font-black text-slate-200 font-mono">{selectedItem.buCode}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono block">Proposed Baseline Cost</span>
                    <span className="text-sm font-black text-emerald-400 font-mono">${selectedItem.proposedCost.toLocaleString()} USD</span>
                  </div>
                </div>

                {/* Sourcing details */}
                <div className="space-y-1.5">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-wider font-mono block">Sourcing Type</span>
                  <div className="p-3 border border-slate-800 rounded-xl flex items-center justify-between text-sm font-sans">
                    <span className="font-semibold text-slate-200">{selectedItem.sourcingType} Allocation</span>
                    <span className="text-xs font-mono text-slate-500">Created by {selectedItem.submittedBy}</span>
                  </div>
                </div>

                {/* Workflow Milestones Tracker */}
                <div className="space-y-3">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-wider font-mono block">Workflow Process Roadmap</span>
                  <div className="relative pl-5 border-l-2 border-slate-800 space-y-4">
                    {selectedItem.timeline.map((step, idx) => (
                      <div key={idx} className="relative">
                        {/* Dot indicator */}
                        <div className={`absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 ${
                          step.status === 'done' 
                            ? 'bg-emerald-500 border-emerald-950' 
                            : step.status === 'active' 
                            ? 'bg-amber-500 border-amber-950 animate-pulse' 
                            : 'bg-slate-800 border-slate-750'
                        }`} />
                        
                        <div className="text-xs font-bold text-slate-200 flex justify-between">
                          <span>{step.step}</span>
                          {step.date && <span className="text-[10px] font-mono font-normal text-slate-500">{step.date}</span>}
                        </div>
                        {step.actor && (
                          <span className="text-[10px] font-mono text-slate-500">Action logged: {step.actor}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit Comments History */}
                <div className="space-y-3">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-wider font-mono block">Internal Audit Comments Log</span>
                  {selectedItem.comments.length === 0 ? (
                    <p className="text-xs text-slate-500 italic font-medium">No comments posted yet for this wishlist baseline.</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedItem.comments.map((c, i) => (
                        <div key={i} className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl space-y-1 text-xs">
                          <div className="flex justify-between font-mono text-[10px] font-bold text-slate-500">
                            <span>{c.sender}</span>
                            <span>{c.timestamp}</span>
                          </div>
                          <p className="text-slate-300 font-medium leading-relaxed">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Close Footer bar */}
              <div className="p-6 bg-slate-950 border-t border-slate-800 flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="px-5 py-2.5 bg-slate-800 text-slate-200 rounded-lg text-xs font-bold hover:bg-slate-750 transition-colors cursor-pointer"
                >
                  Close Specification Panel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Comments Audit Overlay Drawer */}
      <AnimatePresence>
        {commentingItem && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-3xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] text-slate-100"
            >
              <div className="p-6 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-black tracking-widest font-mono text-blue-400 uppercase">Interactive Audit Channel</span>
                  <h3 className="text-base font-extrabold text-slate-100">Audit Comments: #{commentingItem.id}</h3>
                </div>
                <button 
                  onClick={() => setCommentingItem(null)}
                  className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 flex-grow custom-scrollbar">
                
                {commentingItem.comments.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <MessageSquare className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs font-bold font-mono">No feedback trails on this baseline yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {commentingItem.comments.map((c, idx) => (
                      <div key={idx} className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl space-y-1 text-xs">
                        <div className="flex justify-between font-mono text-[9px] font-bold text-slate-500">
                          <span>{c.sender}</span>
                          <span>{c.timestamp}</span>
                        </div>
                        <p className="text-slate-300 font-medium leading-relaxed">{c.text}</p>
                      </div>
                    ))}
                  </div>
                )}

              </div>

              {/* Live comment creation trigger */}
              <form onSubmit={handleAddComment} className="p-6 border-t border-slate-800 bg-slate-950 space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Post Professional Feedback Note</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Add an audit trail comment..." 
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-grow px-3.5 py-2 border border-slate-700 rounded-xl bg-slate-900 text-xs font-sans placeholder-slate-500 text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <button 
                      type="submit"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shrink-0"
                    >
                      Post Note
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Revert Audit Comment Modal Form */}
      <AnimatePresence>
        {revertingItem && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-3xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full overflow-hidden text-slate-100"
            >
              <div className="p-6 bg-rose-950 text-white flex items-center justify-between border-b border-rose-900">
                <div>
                  <span className="text-[10px] font-black tracking-widest font-mono text-rose-300 uppercase">Workflow Intervention</span>
                  <h3 className="text-base font-extrabold text-slate-100">Revert Submission #{revertingItem.id}</h3>
                </div>
                <button onClick={() => setRevertingItem(null)} className="p-1 hover:bg-rose-900 rounded-lg text-slate-300 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Reverting this wishlist moves it back to 'Reverted' drafts status, allowing the HOD to adjust the activity description or cost values. Please clarify the reason below.
                </p>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Comments / Adjustments needed <span className="text-rose-400">*</span></label>
                  <textarea 
                    rows={4}
                    placeholder="E.g., Please trim baseline proposed budget down by 15% to align with CAPEX limits..."
                    value={revertComment}
                    onChange={(e) => setRevertComment(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-700 rounded-xl text-xs font-sans placeholder-slate-500 bg-slate-950 text-slate-100 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="p-6 bg-slate-950 border-t border-slate-800 flex justify-end gap-2">
                <button 
                  onClick={() => setRevertingItem(null)}
                  className="px-4 py-2 border border-slate-700 text-slate-300 bg-slate-900 hover:bg-slate-800 rounded-lg text-xs font-bold"
                >
                  Cancel Action
                </button>
                <button 
                  onClick={handleConfirmRevert}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                >
                  Confirm Revert
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating NEW WISHLIST Modal Dialog */}
      <AnimatePresence>
        {isNewModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-3xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden text-slate-100"
            >
              <div className="p-6 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-black tracking-widest font-mono text-blue-400 uppercase">Operations Input Form</span>
                  <h3 className="text-base font-extrabold text-slate-100">New Wishlist Baseline Allocation</h3>
                </div>
                <button onClick={() => setIsNewModalOpen(false)} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateWishlist} className="p-6 space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Year Cycle</label>
                    <select 
                      value={newYear} 
                      onChange={(e) => setNewYear(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg text-xs font-sans focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="2027-2031">2027-2031</option>
                      <option value="2026-2030">2026-2030</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Department</label>
                    <select 
                      value={newDept} 
                      onChange={(e) => setNewDept(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg text-xs font-sans focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="08 - Technology">08 - Technology</option>
                      <option value="09 - Finance">09 - Finance</option>
                      <option value="10 - Operations">10 - Operations</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Business Unit Code</label>
                    <select 
                      value={newBU} 
                      onChange={(e) => setNewBU(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg text-xs font-sans focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="AT501108612">AT501108612</option>
                      <option value="AT501108610">AT501108610</option>
                      <option value="FN201089901">FN201089901</option>
                      <option value="OP301109914">OP301109914</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Proposed Cost (USD)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 350000" 
                      value={newCost}
                      onChange={(e) => setNewCost(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg text-xs font-sans font-semibold font-mono focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Sourcing Type Allocation</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                      <input 
                        type="radio" 
                        name="sourcing" 
                        checked={newSourcing === 'National'} 
                        onChange={() => setNewSourcing('National')}
                        className="accent-blue-500"
                      />
                      <span>National Sourcing</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                      <input 
                        type="radio" 
                        name="sourcing" 
                        checked={newSourcing === 'Expatriate'} 
                        onChange={() => setNewSourcing('Expatriate')}
                        className="accent-blue-500"
                      />
                      <span>Expatriate Sourcing</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Activity Description Baseline <span className="text-rose-400">*</span></label>
                  <input 
                    type="text" 
                    placeholder="e.g. 612 - Applications and Core Cloud Systems upgrade"
                    value={newActivity}
                    onChange={(e) => setNewActivity(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg text-xs font-sans placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">Supplementary Audit Notes</label>
                  <textarea 
                    rows={3}
                    placeholder="Provide additional context details for the corporate budget holder..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg text-xs font-sans placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => setIsNewModalOpen(false)}
                    className="px-4 py-2 border border-slate-700 text-slate-300 hover:bg-slate-800 rounded-lg text-xs font-bold cursor-pointer bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                  >
                    Draft Allocation Request
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

