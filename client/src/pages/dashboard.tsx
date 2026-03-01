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
  ChevronDown
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const currentUser = "Current User"; // Mock logged in user

type SortConfig = {
  key: keyof WorkItem | 'timeInQCMinutes';
  direction: 'asc' | 'desc' | null;
};

export default function Dashboard() {
  const [items, setItems] = useState<WorkItem[]>(mockWorkItems);
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null);
  const [newNote, setNewNote] = useState("");
  
  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filters
  const [productFilter, setProductFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  // Sorting
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'orderNumber', direction: null });

  const assignees = useMemo(() => {
    const list = Array.from(new Set(items.map(i => i.assignee).filter(Boolean))) as string[];
    return list;
  }, [items]);

  const sortedAndFilteredItems = useMemo(() => {
    let result = items.filter(item => {
      const matchProduct = productFilter === "all" || item.productName === productFilter;
      const matchAssignee = assigneeFilter === "all" || 
        (assigneeFilter === "unassigned" ? !item.assignee : item.assignee === assigneeFilter);
      return matchProduct && matchAssignee;
    });

    if (sortConfig.direction) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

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
  }, [items, productFilter, assigneeFilter, sortConfig]);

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
      ? <ChevronUp className="w-3 h-3 ml-1.5 text-indigo-600" />
      : <ChevronDown className="w-3 h-3 ml-1.5 text-indigo-600" />;
  };

  const resetFilters = () => {
    setProductFilter("all");
    setAssigneeFilter("all");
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
        <div className="flex items-center gap-2 bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest border border-slate-200/50 shadow-sm">
          <Clock className="w-3 h-3" /> Waiting
        </div>
      );
      case 'in_progress': return (
        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest border border-indigo-100 shadow-sm shadow-indigo-100/50">
          <PlayCircle className="w-3 h-3 fill-current opacity-80" /> In review
        </div>
      );
      case 'approved': return (
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest border border-emerald-100 shadow-sm shadow-emerald-100/50">
          <CheckCircle2 className="w-3 h-3 fill-current opacity-80" /> Passed
        </div>
      );
      case 'rejected': return (
        <div className="flex items-center gap-2 bg-rose-50 text-rose-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest border border-rose-100 shadow-sm shadow-rose-100/50">
          <XCircle className="w-3 h-3 fill-current opacity-80" /> Failed
        </div>
      );
      case 'on_hold': return (
        <div className="flex items-center gap-2 bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest border border-amber-100 shadow-sm shadow-amber-100/50">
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
      notes: [...selectedItem.notes, note]
    };
    setSelectedItem(updated);
    setItems(items.map(item => item.id === selectedItem.id ? updated : item));
    setNewNote("");
  };

  const formatOrderNumber = (num: string) => {
    return `M-${num.padStart(7, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <PlayCircle className="w-6 h-6 fill-current opacity-90" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">Print QC</h1>
              <span className="text-[10px] font-bold text-indigo-600 tracking-widest">Studio pro</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-4 border-r border-slate-200 pr-6">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-900">{currentUser}</div>
                <div className="text-[10px] text-slate-500 font-medium">Senior Controller</div>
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
                  className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-100 px-6 h-11 rounded-xl transition-all active:scale-95"
                  data-testid="btn-bulk-assign"
                >
                  <UserPlus className="w-4 h-4 mr-2 stroke-[2.5px]" />
                  <span className="font-bold">Take Ownership ({selectedIds.size})</span>
                </Button>
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-4 p-2 bg-white rounded-[2rem] border border-slate-200 shadow-sm w-full">
            <div className="flex items-center gap-3 px-6 border-r border-slate-100">
              <span className="text-[11px] font-black tracking-[0.2em] text-slate-400">Filters</span>
            </div>
            <div className="flex-1 flex items-center gap-4">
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

            {(productFilter !== "all" || assigneeFilter !== "all") && (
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

        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl shadow-slate-200/50 overflow-hidden overflow-x-auto">
          <div className="min-w-[1000px]">
            <Table className="table-fixed w-full">
            <TableHeader className="bg-slate-50/50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent border-none h-14">
                <TableHead className="w-[80px] text-center">
                  <Checkbox 
                    checked={sortedAndFilteredItems.length > 0 && selectedIds.size === sortedAndFilteredItems.length}
                    onCheckedChange={toggleSelectAll}
                    className="rounded-md border-slate-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                  />
                </TableHead>
                <TableHead 
                  className="relative text-[11px] font-bold tracking-widest text-slate-400 cursor-pointer group/head transition-colors hover:text-indigo-600 border-r border-slate-100 last:border-r-0 min-w-[120px]"
                  onClick={() => handleSort('orderNumber')}
                >
                  <div className="flex items-center whitespace-normal break-words py-2 pr-4">Order ref <SortIcon columnKey="orderNumber" /></div>
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-indigo-400/30 transition-colors border-r border-slate-200/50" />
                </TableHead>
                <TableHead 
                  className="relative text-[11px] font-bold tracking-widest text-slate-400 text-center cursor-pointer group/head transition-colors hover:text-indigo-600 border-r border-slate-100 last:border-r-0 min-w-[80px]"
                  onClick={() => handleSort('isVIP')}
                >
                  <div className="flex items-center justify-center whitespace-normal break-words py-2 px-4">VIP <SortIcon columnKey="isVIP" /></div>
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-indigo-400/30 transition-colors border-r border-slate-200/50" />
                </TableHead>
                <TableHead 
                  className="relative text-[11px] font-bold tracking-widest text-slate-400 cursor-pointer group/head transition-colors hover:text-indigo-600 border-r border-slate-100 last:border-r-0 min-w-[150px]"
                  onClick={() => handleSort('productName')}
                >
                  <div className="flex items-center whitespace-normal break-words py-2 pr-4">Product <SortIcon columnKey="productName" /></div>
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-indigo-400/30 transition-colors border-r border-slate-200/50" />
                </TableHead>
                <TableHead 
                  className="relative text-[11px] font-bold tracking-widest text-slate-400 cursor-pointer group/head transition-colors hover:text-indigo-600 border-r border-slate-100 last:border-r-0 min-w-[100px]"
                  onClick={() => handleSort('totalValue')}
                >
                  <div className="flex items-center whitespace-normal break-words py-2 pr-4">Value <SortIcon columnKey="totalValue" /></div>
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-indigo-400/30 transition-colors border-r border-slate-200/50" />
                </TableHead>
                <TableHead 
                  className="relative text-[11px] font-bold tracking-widest text-slate-400 cursor-pointer group/head transition-colors hover:text-indigo-600 border-r border-slate-100 last:border-r-0 min-w-[120px]"
                  onClick={() => handleSort('timeInQCMinutes')}
                >
                  <div className="flex items-center whitespace-normal break-words py-2 pr-4">Wait time <SortIcon columnKey="timeInQCMinutes" /></div>
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-indigo-400/30 transition-colors border-r border-slate-200/50" />
                </TableHead>
                <TableHead className="relative text-[11px] font-bold tracking-widest text-slate-400 border-r border-slate-100 last:border-r-0 min-w-[140px]">
                  <div className="py-2 pr-4">Status</div>
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-indigo-400/30 transition-colors border-r border-slate-200/50" />
                </TableHead>
                <TableHead className="relative text-[11px] font-bold tracking-widest text-slate-400 border-r border-slate-100 last:border-r-0 min-w-[140px]">
                  <div className="py-2 pr-4">Assignee</div>
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-indigo-400/30 transition-colors border-r border-slate-200/50" />
                </TableHead>
                <TableHead className="text-right pr-10 text-[11px] font-bold tracking-widest text-slate-400 min-w-[140px]">Control</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAndFilteredItems.map((item) => (
                <TableRow 
                  key={item.id} 
                  className={`group transition-all duration-300 border-b border-slate-50 h-20 ${selectedIds.has(item.id) ? 'bg-indigo-50/40' : 'hover:bg-slate-50/80'}`}
                  onClick={() => setSelectedItem(item)}
                >
                  <TableCell className="text-center border-r border-slate-50 last:border-r-0" onClick={(e) => e.stopPropagation()}>
                    <Checkbox 
                      checked={selectedIds.has(item.id)}
                      onCheckedChange={() => toggleSelect(item.id)}
                      className="rounded-md border-slate-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                    />
                  </TableCell>
                  <TableCell className="border-r border-slate-50 last:border-r-0">
                    <div className="flex flex-col whitespace-normal break-words overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">{formatOrderNumber(item.orderNumber)}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center border-r border-slate-50 last:border-r-0">
                    {item.isVIP ? (
                      <div className="bg-amber-50 text-amber-600 px-2 py-1 rounded-lg text-[10px] font-black tracking-tighter inline-flex items-center shadow-sm shadow-amber-100/50 border border-amber-100/50">
                        <Crown className="w-3.5 h-3.5 mr-1 fill-current" /> VIP
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-300 tracking-widest">Standard</span>
                    )}
                  </TableCell>
                  <TableCell className="border-r border-slate-50 last:border-r-0">
                    <div className="flex items-center gap-3 whitespace-normal break-words overflow-hidden">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-slate-400" />
                      </div>
                      <span className="font-bold text-slate-700 capitalize truncate">{item.productName.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell className="border-r border-slate-50 last:border-r-0">
                    <span className="font-mono text-slate-600 whitespace-nowrap">{formatCurrency(item.totalValue)}</span>
                  </TableCell>
                  <TableCell className="border-r border-slate-50 last:border-r-0">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full w-fit font-bold text-xs shrink-0 ${item.timeInQCMinutes > 120 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                      <Clock className="w-3.5 h-3.5 stroke-[2.5px]" />
                      {formatTime(item.timeInQCMinutes)}
                    </div>
                  </TableCell>
                  <TableCell className="border-r border-slate-50 last:border-r-0">
                    <div className="whitespace-normal">
                      {getStatusBadge(item.status)}
                    </div>
                  </TableCell>
                  <TableCell className="border-r border-slate-50 last:border-r-0">
                    {item.assignee ? (
                      <div className="flex items-center gap-2 whitespace-normal">
                        <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 shrink-0">
                          {item.assignee.charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-slate-700">{item.assignee}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-slate-300">
                        <div className="w-6 h-6 rounded-full border-2 border-dashed border-slate-200 shrink-0" />
                        <span className="text-xs font-bold tracking-wider italic">Waiting</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-8">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="rounded-xl font-bold text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 px-4 transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItem(item);
                      }}
                    >
                      Process Order
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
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
        </div>
      </main>

      <Sheet open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <SheetContent className="w-[450px] sm:w-[600px] border-l border-slate-100 p-0 flex flex-col h-full bg-white shadow-2xl" data-testid="sheet-work-item">
          {selectedItem && (
            <>
              <div className="p-8 border-b border-slate-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/30 rounded-full blur-3xl -mr-32 -mt-32" />
                <SheetHeader className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {selectedItem.isVIP && (
                        <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-black tracking-wider flex items-center">
                          <Crown className="w-3.5 h-3.5 mr-1 fill-current" /> Priority VIP
                        </div>
                      )}
                      {getStatusBadge(selectedItem.status)}
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-xs bg-slate-50 px-3 py-1 rounded-full">
                      <Clock className="w-3.5 h-3.5" /> {formatTime(selectedItem.timeInQCMinutes)}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <SheetTitle className="text-4xl font-black font-mono tracking-tighter text-slate-900 leading-none">
                      {formatOrderNumber(selectedItem.orderNumber)}
                    </SheetTitle>
                    <SheetDescription className="text-lg text-slate-500 font-bold capitalize flex items-center gap-2">
                      <FileText className="w-5 h-5 opacity-50"/> {selectedItem.productName.replace('_', ' ')} Production
                    </SheetDescription>
                  </div>
                </SheetHeader>

                <div className="grid grid-cols-2 gap-4 mt-8 relative z-10">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 group transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-100">
                    <div className="text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Total Valuation</div>
                    <div className="text-2xl font-black text-slate-900 font-mono">
                      {formatCurrency(selectedItem.totalValue)}
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 group transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-100">
                    <div className="text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Active Assignee</div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-indigo-200">
                        {(selectedItem.assignee || "?").charAt(0)}
                      </div>
                      <span className="font-bold text-slate-900 text-sm">{selectedItem.assignee || "Unassigned"}</span>
                    </div>
                  </div>
                </div>

                {!selectedItem.assignee && (
                  <Button 
                    className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-14 rounded-2xl shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]" 
                    onClick={() => handleAssign(selectedItem.id)}
                  >
                    Take Exclusive Ownership
                  </Button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-10">
                {selectedItem.assignee === currentUser && (
                  <div className="space-y-4">
                    <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Decision Control</h3>
                    <div className="grid grid-cols-3 gap-3">
                      <Button 
                        variant="outline" 
                        className="h-20 rounded-2xl flex flex-col gap-2 font-bold text-xs bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100 transition-all group"
                        onClick={() => handleUpdateStatus('approved')}
                      >
                        <CheckCircle2 className="w-6 h-6 transition-transform group-hover:scale-110" /> Approve
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-20 rounded-2xl flex flex-col gap-2 font-bold text-xs bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100 transition-all group"
                        onClick={() => handleUpdateStatus('on_hold')}
                      >
                        <PauseCircle className="w-6 h-6 transition-transform group-hover:scale-110" /> On Hold
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-20 rounded-2xl flex flex-col gap-2 font-bold text-xs bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100 transition-all group"
                        onClick={() => handleUpdateStatus('rejected')}
                      >
                        <XCircle className="w-6 h-6 transition-transform group-hover:scale-110" /> Reject
                      </Button>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                    <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                      QC Documentation <span className="bg-slate-100 text-slate-600 w-5 h-5 flex items-center justify-center rounded-full text-[10px]">{selectedItem.notes.length}</span>
                    </h3>
                  </div>
                  
                  <div className="space-y-6">
                    {selectedItem.notes.map(note => (
                      <div key={note.id} className="relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-indigo-100 before:rounded-full">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-black text-slate-900">{note.author}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(note.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed font-medium">{note.text}</p>
                      </div>
                    ))}
                    {selectedItem.notes.length === 0 && (
                      <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-[2rem] text-slate-300">
                        <FileText className="w-10 h-10 mb-4 opacity-20" />
                        <span className="text-sm font-bold uppercase tracking-widest opacity-50">No Documentation</span>
                      </div>
                    )}
                  </div>

                  {selectedItem.assignee === currentUser && (
                    <div className="pt-6 border-t border-slate-50 space-y-4">
                      <Textarea 
                        placeholder="Log detailed QC findings or issues here..." 
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="rounded-2xl bg-slate-50 border-none focus-visible:ring-2 focus-visible:ring-indigo-600 min-h-[120px] p-4 font-medium text-slate-700"
                      />
                      <div className="flex justify-end">
                        <Button 
                          onClick={handleAddNote} 
                          disabled={!newNote.trim()}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 h-12 font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95"
                        >
                          Submit Log Entry
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
