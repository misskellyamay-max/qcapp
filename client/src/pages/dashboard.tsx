import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle,
} from "@/components/ui/sheet";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { mockWorkItems, WorkItem, QCStatus, ProductType } from "@/lib/mock-data";
import { 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  PauseCircle, 
  XCircle, 
  User, 
  FileText, 
  DollarSign, 
  Crown,
  PlayCircle,
  FilterX,
  UserPlus,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  Check,
  ChevronLeft,
  Loader2
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

import zimmerPdf from "@/assets/images/zimmer-pdf-layout.png";
import illustratorMockup from "@/assets/images/illustrator-mockup.png";

const currentUser = "Current User"; // Mock logged in user

type SortConfig = {
  key: keyof WorkItem | 'timeInQCMinutes' | 'statusPriority';
  direction: 'asc' | 'desc' | null;
};

export default function Dashboard() {
  const [items, setItems] = useState<WorkItem[]>(mockWorkItems);
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null);
  const [newNote, setNewNote] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [isOpeningIllustrator, setIsOpeningIllustrator] = useState(false);
  const [illustratorSuccess, setIllustratorSuccess] = useState(false);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [rejectReason, setRejectReason] = useState<string>("");

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filters
  const [productFilter, setProductFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("new");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchError, setSearchError] = useState<boolean>(false);

  const [searchApplied, setSearchApplied] = useState<string>("");

  // Sorting
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'orderNumber', direction: null });

  const assignees = useMemo(() => {
    const list = Array.from(new Set(items.map(i => i.assignee).filter(Boolean))) as string[];
    return list;
  }, [items]);

  const formatOrderNumber = (num: string) => {
    return `M-${num.padStart(7, '0')}`;
  };

  const sortedAndFilteredItems = useMemo(() => {
    let result = items.filter(item => {
      const matchProduct = productFilter === "all" || item.productName === productFilter;
      const matchAssignee = assigneeFilter === "all" || 
        (assigneeFilter === "unassigned" ? !item.assignee : item.assignee === assigneeFilter);
      
      const orderRef = formatOrderNumber(item.orderNumber).toLowerCase();
      const matchStatus = statusFilter === "all" || item.status === statusFilter;
      const matchSearch = !searchApplied || orderRef === searchApplied.toLowerCase() || item.orderNumber === searchApplied;
      
      return matchProduct && matchAssignee && matchStatus && matchSearch;
    });

    if (!sortConfig.direction) {
      result.sort((a, b) => {
        if (a.orderNumber < b.orderNumber) return -1;
        if (a.orderNumber > b.orderNumber) return 1;
        return 0;
      });
      return result;
    }

    if (sortConfig.direction) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        // Handle null/undefined values
        if (aValue === null || aValue === undefined) aValue = '';
        if (bValue === null || bValue === undefined) bValue = '';

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [items, productFilter, assigneeFilter, statusFilter, searchApplied, sortConfig]);

  const handleSort = (key: SortConfig['key']) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const SortIcon = ({ columnKey }: { columnKey: SortConfig['key'] }) => {
    if (sortConfig.key !== columnKey || !sortConfig.direction) {
      return <ArrowUpDown className="w-3 h-3 ml-1.5 opacity-30 group-hover/head:opacity-100 transition-opacity" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ChevronUp className="w-3 h-3 ml-1.5 text-emerald-400" />
      : <ChevronDown className="w-3 h-3 ml-1.5 text-emerald-400" />;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      setSearchApplied("");
      setSearchError(false);
      return;
    }

    const exists = items.some(item => 
      formatOrderNumber(item.orderNumber).toLowerCase() === query.toLowerCase() || 
      item.orderNumber === query
    );

    if (exists) {
      setSearchApplied(query);
      setSearchError(false);
    } else {
      setSearchError(true);
      setTimeout(() => setSearchError(false), 3000);
    }
  };

  const resetFilters = () => {
    setProductFilter("all");
    setAssigneeFilter("all");
    setStatusFilter("new");
    setSearchQuery("");
    setSearchApplied("");
    setSearchError(false);
    setSortConfig({ key: 'orderNumber', direction: null });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === sortedAndFilteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sortedAndFilteredItems.map(i => i.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const handleBulkAssign = () => {
    setItems(items.map(item => 
      selectedIds.has(item.id) 
        ? { ...item, assignee: currentUser, status: item.status === 'pending' ? 'in_progress' : item.status } 
        : item
    ));
    setSelectedIds(new Set());
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getStatusIcon = (status: QCStatus) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-muted-foreground" />;
      case 'in_progress': return <PlayCircle className="w-4 h-4 text-blue-500" />;
      case 'approved': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'on_hold': return <PauseCircle className="w-4 h-4 text-orange-500" />;
    }
  };

  const getStatusBadge = (status: QCStatus) => {
    switch (status) {
      case 'pending': return (
        <div className="flex items-center gap-2 bg-slate-100 text-slate-700 px-3 h-7 rounded-lg text-[10px] font-black tracking-widest border border-slate-300 shadow-sm w-fit">
          <Clock className="w-3 h-3" /> Waiting
        </div>
      );
      case 'in_progress': return (
        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 h-7 rounded-lg text-[10px] font-black tracking-widest border border-indigo-200 shadow-sm shadow-indigo-100/50 w-fit">
          <PlayCircle className="w-3 h-3 fill-current opacity-80" /> In review
        </div>
      );
      case 'approved': return (
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 h-7 rounded-lg text-[10px] font-black tracking-widest border border-emerald-200 shadow-sm shadow-emerald-100/50 w-fit">
          <CheckCircle2 className="w-3 h-3 fill-current opacity-80" /> Passed
        </div>
      );
      case 'rejected': return (
        <div className="flex items-center gap-2 bg-rose-50 text-rose-800 px-3 h-7 rounded-lg text-[10px] font-black tracking-widest border border-rose-200 shadow-sm shadow-rose-100/50 w-fit">
          <XCircle className="w-3 h-3 fill-current opacity-80" /> Failed
        </div>
      );
      case 'on_hold': return (
        <div className="flex items-center gap-2 bg-amber-50 text-amber-800 px-3 h-7 rounded-lg text-[10px] font-black tracking-widest border border-amber-200 shadow-sm shadow-amber-100/50 w-fit">
          <PauseCircle className="w-3 h-3 fill-current opacity-80" /> On hold
        </div>
      );
    }
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const handleAssign = (id: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, assignee: currentUser, status: item.status === 'pending' ? 'in_progress' : item.status } : item
    ));
    if (selectedItem?.id === id) {
      setSelectedItem({ ...selectedItem, assignee: currentUser, status: selectedItem.status === 'pending' ? 'in_progress' : selectedItem.status });
    }
  };

  const handleUpdateStatus = (status: QCStatus) => {
    if (!selectedItem) return;
    const updated = { ...selectedItem, status };
    setSelectedItem(updated);
    setItems(items.map(item => item.id === selectedItem.id ? updated : item));
  };

  const handleDeleteNote = (noteId: string) => {
    if (!selectedItem) return;
    const updated = {
      ...selectedItem,
      notes: selectedItem.notes.filter(n => n.id !== noteId)
    };
    setSelectedItem(updated);
    setItems(items.map(item => item.id === selectedItem.id ? updated : item));
  };

  const handleAddNote = () => {
    if (!selectedItem || !newNote.trim()) return;
    const note = {
      id: `n-${Date.now()}`,
      text: newNote,
      author: currentUser,
      timestamp: new Date().toISOString()
    };
    const updated = {
      ...selectedItem,
      notes: [note, ...selectedItem.notes]
    };
    setSelectedItem(updated);
    setItems(items.map(item => item.id === selectedItem.id ? updated : item));
    setNewNote("");
    setShowNoteInput(false);
  };

  if (selectedItem) {
    return (
      <div className="min-h-screen bg-white font-sans animate-in fade-in duration-500">
        <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
          <div className="container mx-auto px-6 py-3 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={() => setSelectedItem(null)}
                className="group flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-all"
              >
                <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
                <span className="text-xs font-bold uppercase tracking-widest">Back to queue</span>
              </Button>
              <div className="h-6 w-px bg-slate-200 mx-2" />
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#008258] flex items-center justify-center text-white shadow-md shadow-emerald-50">
                  <Check className="w-4 h-4 stroke-[4px]" />
                </div>
                <h1 className="text-md font-bold tracking-tight text-slate-900">MOO Backstage</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {selectedItem.isVIP && (
                  <div className="bg-amber-100 text-amber-800 px-3 h-7 rounded-lg text-xs font-black uppercase tracking-wider flex items-center border border-amber-300 w-fit">
                    <Crown className="w-3.5 h-3.5 mr-1 fill-current" /> Priority VIP
                  </div>
                )}
                {getStatusBadge(selectedItem.status)}
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-6 py-8 max-w-4xl">
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-8">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">
                  <Clock className="w-3.5 h-3.5" /> Time in QC: {formatTime(selectedItem.timeInQCMinutes)}
                </div>
                <h2 className="text-4xl font-black tracking-tighter text-slate-900 leading-none">
                  {formatOrderNumber(selectedItem.orderNumber)}
                </h2>
                <div className="text-lg text-slate-500 font-bold capitalize flex items-center gap-2">
                  <FileText className="w-5 h-5 opacity-50"/> {selectedItem.productName.replace('_', ' ')} Production
                </div>
              </div>

              <div className="flex gap-3">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 min-w-[160px]">
                  <div className="text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Total Valuation</div>
                  <div className="text-xl font-black text-slate-900">
                    {formatCurrency(selectedItem.totalValue)}
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 min-w-[160px]">
                  <div className="text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Active Assignee</div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#008258] flex items-center justify-center text-xs font-bold text-white shadow-md shadow-emerald-100">
                      {(selectedItem.assignee || "?").charAt(0)}
                    </div>
                    <span className="font-bold text-slate-900 text-sm">{selectedItem.assignee || "Unassigned"}</span>
                  </div>
                </div>
                {!selectedItem.assignee && (
                  <Button 
                    className="bg-[#008258] hover:bg-[#006b48] text-white font-bold h-[74px] px-6 rounded-2xl shadow-md shadow-emerald-100 transition-all active:scale-[0.98] text-xs uppercase tracking-widest flex flex-col gap-1.5" 
                    onClick={() => handleAssign(selectedItem.id)}
                  >
                    <UserPlus className="w-4 h-4" />
                    Take ownership
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {/* QC Approval Section */}
                <div className="bg-[#122e1e] rounded-[2rem] p-8 space-y-6 text-white shadow-2xl shadow-emerald-900/20">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400/80">Quality Control Decision</h3>
                      <p className="text-xs text-emerald-100/60 font-medium">Select the final status for this work item</p>
                    </div>
                    <div className="bg-emerald-900/50 px-3 py-1.5 rounded-xl border border-emerald-800/50 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Final Review</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button 
                      onClick={() => setShowApproveConfirm(true)}
                      className="h-20 bg-[#008258] hover:bg-[#006b48] text-white rounded-2xl flex flex-col items-center justify-center gap-2 border-none transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-emerald-900/40"
                    >
                      <CheckCircle2 className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Approve</span>
                    </Button>

                    <Button 
                      onClick={() => setShowRejectConfirm(true)}
                      className="h-20 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl flex flex-col items-center justify-center gap-2 border-none transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-rose-900/40"
                    >
                      <XCircle className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Reject</span>
                    </Button>

                    <Button 
                      onClick={() => {
                        const newStatus = selectedItem.status === 'on_hold' ? 'in_progress' : 'on_hold';
                        handleUpdateStatus(newStatus);
                      }}
                      className={`h-20 rounded-2xl flex flex-col items-center justify-center gap-2 border-none transition-all hover:scale-[1.02] active:scale-95 shadow-lg ${selectedItem.status === 'on_hold' ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-900/40' : 'bg-slate-700 hover:bg-slate-600 text-white shadow-slate-900/40'}`}
                    >
                      <PauseCircle className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">{selectedItem.status === 'on_hold' ? 'Resume' : 'On Hold'}</span>
                    </Button>
                  </div>
                </div>

                {/* Modals */}
                {showApproveConfirm && (
                  <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 bg-emerald-100 rounded-3xl flex items-center justify-center text-[#008258]">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Approve Order?</h3>
                          <p className="text-slate-500 text-sm font-medium">Are you sure you want to approve this order for production?</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Approval Reasons (Multi-select)</label>
                        <div className="flex flex-wrap gap-2">
                          {['Bleed Margins', 'Placement', 'Color Profile', 'Resolution', 'Typography'].map(reason => (
                            <button
                              key={reason}
                              onClick={() => {
                                setSelectedReasons(prev => prev.includes(reason) ? prev.filter(r => r !== reason) : [...prev, reason]);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${selectedReasons.includes(reason) ? 'bg-[#008258] text-white border-[#008258]' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-200'}`}
                            >
                              {reason}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button 
                          variant="outline" 
                          onClick={() => setShowApproveConfirm(false)}
                          className="flex-1 h-12 rounded-2xl border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => {
                            setItems(prev => prev.filter(i => i.id !== selectedItem.id));
                            setSelectedItem(null);
                            setShowApproveConfirm(false);
                          }}
                          className="flex-1 h-12 rounded-2xl bg-[#008258] hover:bg-[#006b48] text-white font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-100"
                        >
                          Continue
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {showRejectConfirm && (
                  <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 bg-rose-100 rounded-3xl flex items-center justify-center text-rose-600">
                          <XCircle className="w-8 h-8" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Reject Order?</h3>
                          <p className="text-slate-500 text-sm font-medium">Are you sure you want to reject this order? This will mark it as failed.</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rejection Reason</label>
                        <Select value={rejectReason} onValueChange={setRejectReason}>
                          <SelectTrigger className="w-full h-12 rounded-2xl border-slate-200 bg-slate-50">
                            <SelectValue placeholder="Select a reason..." />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-slate-200 z-[400]">
                            <SelectItem value="no_reply" className="font-medium text-sm">No reply from customer</SelectItem>
                            <SelectItem value="cancellation" className="font-medium text-sm">Customer cancellation</SelectItem>
                            <SelectItem value="policy" className="font-medium text-sm">Content policy violation</SelectItem>
                            <SelectItem value="copyright" className="font-medium text-sm">Copyright infringement</SelectItem>
                            <SelectItem value="fraud" className="font-medium text-sm">Suspected fraudulent order</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button 
                          variant="outline" 
                          onClick={() => setShowRejectConfirm(false)}
                          className="flex-1 h-12 rounded-2xl border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => {
                            handleUpdateStatus('rejected');
                            setShowRejectConfirm(false);
                          }}
                          disabled={!rejectReason}
                          className="flex-1 h-12 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-rose-100"
                        >
                          Continue
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Artwork Review Section */}
                <div className="bg-slate-50 rounded-[2rem] border border-slate-100 p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Artwork Review</h3>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-300 w-fit">
                      <CheckCircle2 className="w-3 h-3" /> Pre-flight Passed
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-100 shadow-sm group hover:border-indigo-100 transition-colors">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500 group-hover:bg-orange-100 transition-colors">
                        <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 0L24 24H0L12 0Z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-black text-slate-900 mb-0.5">Artwork123.pdf</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adobe Illustrator PDF • 4.2 MB</div>
                      </div>
                    </div>
                    
                    <Button 
                      variant="outline" 
                      className={`rounded-xl border-slate-200 font-bold text-xs h-10 px-4 flex items-center gap-2 transition-all active:scale-95 ${isOpeningIllustrator ? 'bg-orange-50 border-orange-200 text-orange-600' : 'hover:border-indigo-600 hover:text-indigo-600'}`}
                      onClick={() => {
                        setIsOpeningIllustrator(true);
                        setTimeout(() => {
                          setIsOpeningIllustrator(false);
                          setIllustratorSuccess(true);
                          setTimeout(() => setIllustratorSuccess(false), 3000);
                        }, 1800);
                      }}
                      disabled={isOpeningIllustrator}
                    >
                      {isOpeningIllustrator ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Launching...
                        </>
                      ) : (
                        <>
                          <PlayCircle className="w-4 h-4" /> Open in Illustrator
                        </>
                      )}
                    </Button>
                  </div>

                  {illustratorSuccess && (
                    <div className="fixed inset-0 z-[200] bg-black animate-in fade-in duration-500 flex flex-col font-sans">
                      <div className="bg-[#262626] px-4 py-2 flex justify-between items-center border-b border-black">
                        <div className="flex items-center gap-4">
                           <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center">
                             <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" xmlns="http://www.w3.org/2000/svg">
                               <path d="M12 0L24 24H0L12 0Z" />
                             </svg>
                           </div>
                           <span className="text-[10px] font-medium text-slate-300 uppercase tracking-widest">Adobe Illustrator 2024 — Artwork123.pdf [CMYK/Preview]</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          onClick={() => setIllustratorSuccess(false)}
                          className="h-8 px-4 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold uppercase rounded-md transition-all shadow-lg active:scale-95"
                        >
                          Exit Illustrator
                        </Button>
                      </div>
                      <div className="flex-1 bg-[#1a1a1a] relative overflow-hidden flex items-center justify-center p-4">
                        <img 
                          src={illustratorMockup} 
                          alt="Illustrator Interface" 
                          className="w-full h-full object-contain rounded shadow-2xl"
                        />
                        {/* Status bar mock */}
                        <div className="absolute bottom-0 left-0 right-0 h-6 bg-[#262626] border-t border-black flex items-center px-4 justify-between">
                          <div className="flex items-center gap-4">
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">66.67% Zoom</span>
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Selection Tool Active</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-[9px] text-emerald-500 font-black uppercase tracking-widest flex items-center gap-1">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Linked to MOO Backstage
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Detected Issues Section */}
                  <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-500" />
                      <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-rose-700">Detected issues</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="flex items-start gap-2 bg-white/60 p-3 rounded-xl border border-rose-100/50">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                        <span className="text-xs font-bold text-slate-700">Low resolution elements detected in background layer</span>
                      </div>
                      <div className="flex items-start gap-2 bg-white/60 p-3 rounded-xl border border-rose-100/50">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                        <span className="text-xs font-bold text-slate-700">File does not contain required 3mm bleed margin</span>
                      </div>
                    </div>
                  </div>

                  <div className="aspect-[4/3] bg-slate-200 rounded-2xl overflow-hidden relative border border-slate-200 group">
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
                      <FileText className="w-12 h-12 text-slate-300" />
                    </div>
                    <img 
                      src={zimmerPdf} 
                      alt="Artwork Preview" 
                      className="w-full h-full object-contain bg-slate-100 p-8 opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center text-white">
                      <span className="text-[10px] font-black uppercase tracking-widest bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-lg">Preview Mode</span>
                      <div className="flex gap-2">
                         <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center hover:bg-white/40 cursor-pointer transition-colors">
                            <ChevronUp className="w-4 h-4 rotate-180" />
                         </div>
                         <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center hover:bg-white/40 cursor-pointer transition-colors">
                            <ChevronUp className="w-4 h-4" />
                         </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes History Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                        Notes <span className="bg-slate-100 text-slate-600 w-4 h-4 flex items-center justify-center rounded-full text-[10px]">{selectedItem.notes.length}</span>
                      </h3>
                    </div>
                    {!showNoteInput && (
                      <Button 
                        onClick={() => setShowNoteInput(true)}
                        className="h-8 px-4 bg-[#008258] hover:bg-[#006b48] text-white text-[10px] font-bold uppercase tracking-widest rounded-lg shadow-md shadow-emerald-100/50 transition-all active:scale-95 flex items-center gap-1.5"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        Add note
                      </Button>
                    )}
                  </div>
                  
                  {showNoteInput && (
                    <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#008258]">New Note</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase italic">Max 5 sentences</span>
                      </div>
                      <Textarea 
                        placeholder="Log detailed QC findings or issues here..." 
                        value={newNote}
                        onChange={(e) => {
                          const val = e.target.value;
                          const sentences = val.split(/[.!?]+/).filter(Boolean);
                          if (sentences.length <= 5) {
                            setNewNote(val);
                          }
                        }}
                        className="rounded-xl bg-white border-emerald-100 focus-visible:ring-2 focus-visible:ring-[#008258] min-h-[80px] p-3 font-medium text-slate-700 text-sm shadow-sm"
                        autoFocus
                      />
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost"
                          onClick={() => {
                            setShowNoteInput(false);
                            setNewNote("");
                          }}
                          className="h-9 px-4 text-[10px] font-bold uppercase text-slate-400 hover:text-slate-600"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => {
                            handleAddNote();
                            setShowNoteInput(false);
                          }} 
                          disabled={!newNote.trim()}
                          className="bg-[#008258] hover:bg-[#006b48] text-white rounded-xl px-5 h-9 text-[10px] font-bold uppercase tracking-widest shadow-md shadow-emerald-100 transition-all active:scale-95"
                        >
                          Save Note
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    {selectedItem.notes.map(note => (
                      <div key={note.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#008258] opacity-20 group-hover:opacity-100 transition-opacity" />
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                              {note.author.charAt(0)}
                            </div>
                            <span className="text-xs font-black text-slate-900">{note.author}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                              {new Date(note.timestamp).toLocaleDateString()} • {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteNote(note.id)}
                              className="w-6 h-6 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed font-medium pl-8">{note.text}</p>
                      </div>
                    ))}
                    {selectedItem.notes.length === 0 && (
                      <div className="py-8 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-300">
                        <FileText className="w-6 h-6 mb-2 opacity-20" />
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">No documentation entries yet</span>
                      </div>
                    )}
                  </div>

                  {selectedItem.assignee === currentUser && (
                    <div className="pt-4 border-t border-slate-50 space-y-3">
                      <Textarea 
                        placeholder="Log detailed QC findings or issues here..." 
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="rounded-2xl bg-white border border-slate-200 focus-visible:ring-2 focus-visible:ring-[#008258] min-h-[100px] p-4 font-medium text-slate-700 text-sm shadow-sm"
                      />
                      <div className="flex justify-end">
                        <Button 
                          onClick={handleAddNote} 
                          disabled={!newNote.trim()}
                          className="bg-[#008258] hover:bg-[#006b48] text-white rounded-xl px-6 h-10 text-xs font-bold shadow-md shadow-emerald-100 transition-all active:scale-95"
                        >
                          Submit Log Entry
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                {selectedItem.assignee === currentUser && (
                  <div className="space-y-4 bg-slate-50 p-6 rounded-[2rem] border border-slate-100 sticky top-24">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-center">Decision Control</h3>
                    <div className="flex flex-col gap-3">
                      <Button 
                        variant="outline" 
                        className="h-16 rounded-2xl flex flex-col gap-1 font-bold text-xs bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100 transition-all group p-2"
                        onClick={() => handleUpdateStatus('approved')}
                      >
                        <CheckCircle2 className="w-5 h-5 transition-transform group-hover:scale-110" /> Approve Production
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-16 rounded-2xl flex flex-col gap-1 font-bold text-xs bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100 transition-all group p-2"
                        onClick={() => handleUpdateStatus('on_hold')}
                      >
                        <PauseCircle className="w-5 h-5 transition-transform group-hover:scale-110" /> Place on Hold
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-16 rounded-2xl flex flex-col gap-1 font-bold text-xs bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100 transition-all group p-2"
                        onClick={() => handleUpdateStatus('rejected')}
                      >
                        <XCircle className="w-5 h-5 transition-transform group-hover:scale-110" /> Reject / Scrap
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#008258] rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
              <Check className="w-6 h-6 stroke-[4px]" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">MOO Backstage</h1>
              <span className="text-xs font-bold text-[#008258] tracking-widest">Quality Control Dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-4 border-r border-slate-200 pr-6">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-900">{currentUser}</div>
                <div className="text-xs text-slate-500 font-medium">Senior Controller</div>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                <User className="w-4 h-4 text-slate-600" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
          <div className="flex items-center gap-6">
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-500">
                <Button 
                  onClick={handleBulkAssign}
                  className="bg-[#008258] hover:bg-[#006b48] text-white shadow-xl shadow-emerald-100 px-6 h-11 rounded-xl transition-all active:scale-95 border-none"
                  data-testid="btn-bulk-assign"
                >
                  <UserPlus className="w-4 h-4 mr-2 stroke-[2.5px]" />
                  <span className="font-bold">Take Ownership ({selectedIds.size})</span>
                </Button>
              </div>
            )}
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-4 w-full">
            <form onSubmit={handleSearch} className="relative flex-1 group">
              <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${searchError ? 'text-rose-500' : 'text-slate-400 group-focus-within:text-indigo-500'}`}>
                <FileText className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Search order ref (e.g. 1234)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (searchError) setSearchError(false);
                }}
                className={`w-full pl-12 pr-4 h-14 bg-white rounded-3xl border shadow-sm ${searchError ? 'border-rose-200 focus:ring-rose-100' : 'border-slate-200 focus:ring-emerald-100'} focus:outline-none focus:ring-4 transition-all font-bold text-slate-700 placeholder:text-slate-300 placeholder:font-medium`}
              />
              {searchError && (
                <div className="absolute -bottom-6 left-4 flex items-center gap-1.5 text-rose-500 text-[10px] font-black uppercase tracking-widest animate-in fade-in slide-in-from-top-1 duration-300">
                  <AlertCircle className="w-3 h-3" /> Order not found
                </div>
              )}
            </form>
            
            <div className="flex flex-wrap items-center gap-4 p-1 bg-white rounded-3xl border border-slate-200 shadow-sm flex-[2]">
              <div className="flex items-center gap-3 px-6 border-r border-slate-100 h-14">
                <span className="text-xs font-black tracking-[0.2em] text-slate-400">Filters</span>
              </div>
              <div className="flex-1 flex items-center gap-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="flex-1 border-none bg-transparent shadow-none focus:ring-0 font-bold text-slate-700 h-12">
                    <SelectValue placeholder="New" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="new" className="font-medium">New</SelectItem>
                    <SelectItem value="in_progress" className="font-medium">In progress</SelectItem>
                    <SelectItem value="on_hold" className="font-medium">On hold</SelectItem>
                    <SelectItem value="complete" className="font-medium">Complete</SelectItem>
                    <SelectItem value="all" className="font-medium">All statuses</SelectItem>
                  </SelectContent>
                </Select>

                <div className="w-px h-8 bg-slate-100" />

                <Select value={productFilter} onValueChange={setProductFilter}>
                  <SelectTrigger className="flex-1 border-none bg-transparent shadow-none focus:ring-0 font-bold text-slate-700 h-12">
                    <SelectValue placeholder="All Products" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="all" className="font-medium">All Products</SelectItem>
                    <SelectItem value="brochure" className="font-medium">Brochures</SelectItem>
                    <SelectItem value="waterbottle" className="font-medium">Water Bottles</SelectItem>
                    <SelectItem value="business_card" className="font-medium">Business Cards</SelectItem>
                    <SelectItem value="banner" className="font-medium">Banners</SelectItem>
                  </SelectContent>
                </Select>

                <div className="w-px h-8 bg-slate-100" />

                <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                  <SelectTrigger className="flex-1 border-none bg-transparent shadow-none focus:ring-0 font-bold text-slate-700 h-12">
                    <SelectValue placeholder="All Assignees" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="all" className="font-medium">All Assignees</SelectItem>
                    <SelectItem value="unassigned" className="font-medium">Unassigned</SelectItem>
                    {assignees.map(a => (
                      <SelectItem key={a} value={a} className="font-medium">{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {(productFilter !== "all" || assigneeFilter !== "all" || statusFilter !== "new" || searchApplied) && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={resetFilters}
                  className="h-10 w-10 rounded-full text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors mr-2"
                >
                  <FilterX className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-2xl shadow-slate-200/50 overflow-hidden">
          <Table>
            <TableHeader className="bg-[#122e1e] border-b border-emerald-900/20">
              <TableRow className="hover:bg-transparent border-none h-14">
                <TableHead className="w-[80px] text-center uppercase">
                  <Checkbox 
                    checked={sortedAndFilteredItems.length > 0 && selectedIds.size === sortedAndFilteredItems.length}
                    onCheckedChange={toggleSelectAll}
                    className="rounded-md border-emerald-800 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 bg-white/10"
                  />
                </TableHead>
                <TableHead 
                  className="text-xs font-bold tracking-widest text-white/80 cursor-pointer group/head transition-colors hover:text-white"
                  onClick={() => handleSort('orderNumber')}
                >
                  <div className="flex items-center">Order ref <SortIcon columnKey="orderNumber" /></div>
                </TableHead>
                <TableHead 
                  className="text-xs font-bold tracking-widest text-white/80 text-center cursor-pointer group/head transition-colors hover:text-white"
                  onClick={() => handleSort('isVIP')}
                >
                  <div className="flex items-center justify-center">VIP <SortIcon columnKey="isVIP" /></div>
                </TableHead>
                <TableHead 
                  className="text-xs font-bold tracking-widest text-white/80 cursor-pointer group/head transition-colors hover:text-white"
                  onClick={() => handleSort('productName')}
                >
                  <div className="flex items-center">Product <SortIcon columnKey="productName" /></div>
                </TableHead>
                <TableHead 
                  className="text-xs font-bold tracking-widest text-white/80 cursor-pointer group/head transition-colors hover:text-white"
                  onClick={() => handleSort('totalValue')}
                >
                  <div className="flex items-center">Value <SortIcon columnKey="totalValue" /></div>
                </TableHead>
                <TableHead 
                  className="text-xs font-bold tracking-widest text-white/80 cursor-pointer group/head transition-colors hover:text-white"
                  onClick={() => handleSort('timeInQCMinutes')}
                >
                  <div className="flex items-center">Wait time <SortIcon columnKey="timeInQCMinutes" /></div>
                </TableHead>
                <TableHead className="text-xs font-bold tracking-widest text-white/80">Status</TableHead>
                <TableHead className="text-xs font-bold tracking-widest text-white/80">Notes</TableHead>
                <TableHead 
                  className="text-xs font-bold tracking-widest text-white/80 cursor-pointer group/head transition-colors hover:text-white"
                  onClick={() => handleSort('assignee')}
                >
                  <div className="flex items-center">Assignee <SortIcon columnKey="assignee" /></div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAndFilteredItems.map((item) => (
                <TableRow 
                  key={item.id} 
                  className={`group transition-all duration-300 h-20 border-b border-slate-100 ${selectedIds.has(item.id) ? 'bg-indigo-50/40' : 'hover:bg-slate-50/80'}`}
                  onClick={() => setSelectedItem(item)}
                >
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                    <Checkbox 
                      checked={selectedIds.has(item.id)}
                      onCheckedChange={() => toggleSelect(item.id)}
                      className="rounded-md border-slate-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 group-hover:text-indigo-600 transition-colors">{formatOrderNumber(item.orderNumber)}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {item.isVIP && (
                      <div className="bg-amber-50 text-amber-600 px-2 h-7 rounded-lg text-[10px] font-black tracking-widest inline-flex items-center shadow-sm shadow-amber-100/50 border border-amber-100/50">
                        <Crown className="w-3.5 h-3.5 mr-1 fill-current" /> VIP
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-xs text-slate-700 capitalize">{item.productName.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-slate-600">{formatCurrency(item.totalValue)}</span>
                  </TableCell>
                  <TableCell>
                    <div className={`flex items-center gap-2 px-3 h-7 rounded-lg w-fit font-bold text-[10px] ${item.timeInQCMinutes > 120 ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-700 border border-slate-300'}`}>
                      <Clock className="w-3.5 h-3.5 stroke-[2.5px]" />
                      {formatTime(item.timeInQCMinutes)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(item.status)}
                  </TableCell>
                  <TableCell>
                    {item.notes.length > 0 ? (
                        <div 
                          className="relative group/notes-container"
                          onMouseEnter={() => setHoveredItemId(item.id)}
                          onMouseLeave={() => setHoveredItemId(null)}
                        >
                          <div 
                            className="flex items-center gap-1.5 cursor-help group/notes transition-opacity hover:opacity-80"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="w-6 h-6 rounded-lg bg-slate-50 border-2 border-white flex items-center justify-center shadow-sm group-hover/notes:border-[#008258]/20 transition-colors">
                              <FileText className="w-3 h-3 text-[#008258]" />
                            </div>
                            <span className="text-xs font-bold text-slate-400 tabular-nums group-hover/notes:text-[#008258] transition-colors">
                              {item.notes.length}
                            </span>
                          </div>

                          {hoveredItemId === item.id && (
                            <div 
                              className={`absolute ${sortedAndFilteredItems.indexOf(item) < 3 ? 'top-0' : 'bottom-full mb-3'} right-0 z-[100] w-80 rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden bg-white animate-in fade-in zoom-in-95 duration-200 origin-top-right`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="bg-[#122e1e] px-5 py-4 flex items-center justify-between border-b border-[#0a1a11]">
                                <div className="flex flex-col">
                                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400/80 mb-0.5">Order Notes</span>
                                  <span className="text-xs font-bold text-white">{formatOrderNumber(item.orderNumber)}</span>
                                </div>
                                <div className="bg-emerald-900/50 px-2.5 py-1 rounded-lg border border-emerald-800/50">
                                  <span className="text-[10px] font-black text-emerald-400">{item.notes.length}</span>
                                </div>
                              </div>
                              <div className="max-h-[400px] overflow-y-auto p-3 space-y-3 bg-slate-50/50">
                                {[...item.notes].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((note) => (
                                  <div key={note.id} className="group/note p-4 rounded-2xl bg-white border border-slate-100 shadow-sm transition-all hover:border-emerald-200 hover:shadow-md">
                                    <div className="flex justify-between items-start mb-2">
                                      <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center text-[10px] font-black text-[#008258] border border-emerald-100">
                                          {note.author.charAt(0)}
                                        </div>
                                        <div className="flex flex-col">
                                          <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{note.author}</span>
                                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                                            {new Date(note.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                    <p className="text-xs text-slate-600 leading-relaxed font-medium pl-0 border-l-2 border-slate-100 group-hover/note:border-emerald-200 transition-colors pl-3">
                                      {note.text}
                                    </p>
                                  </div>
                                ))}
                              </div>
                              <div className="bg-white px-5 py-3 border-t border-slate-100 text-center">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.1em]">Newest entries shown first</span>
                              </div>
                            </div>
                          )}
                        </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-dashed border-slate-100 flex items-center justify-center">
                        <div className="w-1 h-1 rounded-full bg-slate-200" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {item.assignee ? (
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                          {item.assignee.charAt(0)}
                        </div>
                        <span className="text-xs font-bold text-slate-700">{item.assignee}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-slate-300">
                        <div className="w-6 h-6 rounded-full border-2 border-dashed border-slate-200" />
                        <span className="text-xs font-bold tracking-wider italic">Waiting</span>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {sortedAndFilteredItems.length === 0 && (
          <div className="py-24 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FilterX className="w-10 h-10 text-slate-200" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No matching orders</h3>
            <p className="text-slate-400 font-medium">Try adjusting your filters to find what you're looking for.</p>
          </div>
        )}
      </main>
    </div>
  );
}
