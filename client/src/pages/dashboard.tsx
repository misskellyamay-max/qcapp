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
  UserPlus
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const currentUser = "Current User"; // Mock logged in user

export default function Dashboard() {
  const [items, setItems] = useState<WorkItem[]>(mockWorkItems);
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null);
  const [newNote, setNewNote] = useState("");
  
  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filters
  const [productFilter, setProductFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  const assignees = useMemo(() => {
    const list = Array.from(new Set(items.map(i => i.assignee).filter(Boolean))) as string[];
    return list;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchProduct = productFilter === "all" || item.productName === productFilter;
      const matchAssignee = assigneeFilter === "all" || 
        (assigneeFilter === "unassigned" ? !item.assignee : item.assignee === assigneeFilter);
      return matchProduct && matchAssignee;
    });
  }, [items, productFilter, assigneeFilter]);

  const resetFilters = () => {
    setProductFilter("all");
    setAssigneeFilter("all");
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map(i => i.id)));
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
      case 'pending': return <Badge variant="secondary" className="font-mono text-xs">PENDING</Badge>;
      case 'in_progress': return <Badge variant="default" className="bg-blue-500 hover:bg-blue-600 font-mono text-xs">IN PROGRESS</Badge>;
      case 'approved': return <Badge variant="default" className="bg-green-500 hover:bg-green-600 font-mono text-xs">APPROVED</Badge>;
      case 'rejected': return <Badge variant="destructive" className="font-mono text-xs">REJECTED</Badge>;
      case 'on_hold': return <Badge variant="outline" className="text-orange-600 border-orange-500 font-mono text-xs">ON HOLD</Badge>;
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

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold font-mono">
              QC
            </div>
            <h1 className="text-xl font-bold tracking-tight">PrintQC</h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <span className="flex items-center gap-2"><User className="w-4 h-4"/> {currentUser}</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-1">Queue</h2>
              <p className="text-muted-foreground">Manage and process quality control items.</p>
            </div>
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                <Badge variant="secondary" className="font-mono">{selectedIds.size} selected</Badge>
                <Button 
                  size="sm" 
                  onClick={handleBulkAssign}
                  className="bg-primary text-primary-foreground shadow-sm"
                  data-testid="btn-bulk-assign"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Take ownership
                </Button>
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-mono font-bold uppercase text-muted-foreground ml-1">Product Type</span>
              <Select value={productFilter} onValueChange={setProductFilter}>
                <SelectTrigger className="w-[160px] bg-card font-medium">
                  <SelectValue placeholder="All Products" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  <SelectItem value="brochure">Brochures</SelectItem>
                  <SelectItem value="waterbottle">Water Bottles</SelectItem>
                  <SelectItem value="business_card">Business Cards</SelectItem>
                  <SelectItem value="banner">Banners</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-mono font-bold uppercase text-muted-foreground ml-1">Assignee</span>
              <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                <SelectTrigger className="w-[160px] bg-card font-medium">
                  <SelectValue placeholder="All Assignees" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assignees</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {assignees.map(a => (
                    <SelectItem key={a} value={a}>{a}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(productFilter !== "all" || assigneeFilter !== "all") && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={resetFilters}
                className="mt-5 h-9 text-muted-foreground hover:text-foreground"
              >
                <FilterX className="w-4 h-4 mr-2" />
                Clear
              </Button>
            )}
          </div>
        </div>

        <Card className="border-border shadow-sm rounded-xl overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[50px]">
                  <Checkbox 
                    checked={filteredItems.length > 0 && selectedIds.size === filteredItems.length}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="font-mono text-xs font-semibold">ORDER ID</TableHead>
                <TableHead className="font-mono text-xs font-semibold">PRODUCT</TableHead>
                <TableHead className="font-mono text-xs font-semibold">VALUE</TableHead>
                <TableHead className="font-mono text-xs font-semibold">TIME IN QC</TableHead>
                <TableHead className="font-mono text-xs font-semibold">STATUS</TableHead>
                <TableHead className="font-mono text-xs font-semibold">ASSIGNEE</TableHead>
                <TableHead className="text-right font-mono text-xs font-semibold">ACTION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow 
                  key={item.id} 
                  className={`cursor-pointer transition-colors ${selectedIds.has(item.id) ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/30'}`}
                  onClick={() => setSelectedItem(item)}
                  data-testid={`row-item-${item.id}`}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox 
                      checked={selectedIds.has(item.id)}
                      onCheckedChange={() => toggleSelect(item.id)}
                      aria-label={`Select ${item.orderNumber}`}
                    />
                  </TableCell>
                  <TableCell className="font-mono font-medium">
                    <div className="flex items-center gap-2">
                      {item.isVIP && <Crown className="w-4 h-4 text-yellow-500" />}
                      {item.orderNumber}
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{item.productName.replace('_', ' ')}</TableCell>
                  <TableCell className="font-mono text-muted-foreground">{formatCurrency(item.totalValue)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-muted-foreground font-mono text-sm">
                      <Clock className="w-3.5 h-3.5" />
                      <span className={item.timeInQCMinutes > 120 ? "text-red-500 font-bold" : ""}>
                        {formatTime(item.timeInQCMinutes)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(item.status)}
                      {getStatusBadge(item.status)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {item.assignee ? (
                      <span className="text-sm font-medium">{item.assignee}</span>
                    ) : (
                      <span className="text-sm text-muted-foreground italic">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItem(item);
                      }}
                      data-testid={`btn-open-${item.id}`}
                    >
                      Open
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </main>

      <Sheet open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <SheetContent className="w-[400px] sm:w-[540px] border-l border-border p-0 flex flex-col h-full bg-background" data-testid="sheet-work-item">
          {selectedItem && (
            <>
              <div className="p-6 border-b border-border bg-card">
                <SheetHeader className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {selectedItem.isVIP && <Badge className="bg-yellow-500 hover:bg-yellow-600 font-mono text-xs"><Crown className="w-3 h-3 mr-1"/> VIP</Badge>}
                      {getStatusBadge(selectedItem.status)}
                    </div>
                    <span className="font-mono text-muted-foreground text-sm flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {formatTime(selectedItem.timeInQCMinutes)}
                    </span>
                  </div>
                  <SheetTitle className="text-2xl font-bold font-mono tracking-tight flex items-center gap-2">
                    {selectedItem.orderNumber}
                  </SheetTitle>
                  <SheetDescription className="text-base text-foreground capitalize flex items-center gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground"/> {selectedItem.productName.replace('_', ' ')}
                  </SheetDescription>
                </SheetHeader>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                    <div className="text-xs font-mono text-muted-foreground mb-1 uppercase">Total Value</div>
                    <div className="font-mono font-medium flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-muted-foreground"/>
                      {formatCurrency(selectedItem.totalValue)}
                    </div>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                    <div className="text-xs font-mono text-muted-foreground mb-1 uppercase">Assignee</div>
                    <div className="font-medium text-sm flex items-center gap-1.5">
                      <User className="w-4 h-4 text-muted-foreground"/>
                      {selectedItem.assignee || "Unassigned"}
                    </div>
                  </div>
                </div>

                {!selectedItem.assignee && (
                  <Button 
                    className="w-full mt-4 font-mono uppercase tracking-wide" 
                    onClick={() => handleAssign(selectedItem.id)}
                    data-testid="btn-assign-self"
                  >
                    Assign to Me
                  </Button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Actions */}
                {selectedItem.assignee === currentUser && selectedItem.status !== 'approved' && selectedItem.status !== 'rejected' && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-mono font-semibold uppercase text-muted-foreground">Actions</h3>
                    <div className="grid grid-cols-3 gap-2">
                      <Button 
                        variant="outline" 
                        className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100 hover:text-green-800 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900"
                        onClick={() => handleUpdateStatus('approved')}
                        data-testid="btn-action-approve"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100 hover:text-orange-800 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-900"
                        onClick={() => handleUpdateStatus('on_hold')}
                        data-testid="btn-action-hold"
                      >
                        <PauseCircle className="w-4 h-4 mr-2" /> Hold
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100 hover:text-red-800 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900"
                        onClick={() => handleUpdateStatus('rejected')}
                        data-testid="btn-action-reject"
                      >
                        <XCircle className="w-4 h-4 mr-2" /> Reject
                      </Button>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="space-y-4">
                  <h3 className="text-sm font-mono font-semibold uppercase text-muted-foreground flex items-center gap-2">
                    Notes <Badge variant="secondary" className="ml-auto text-[10px] h-5">{selectedItem.notes.length}</Badge>
                  </h3>
                  
                  <div className="space-y-3">
                    {selectedItem.notes.map(note => (
                      <div key={note.id} className="bg-muted/30 border border-border p-3 rounded-lg text-sm">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-foreground">{note.author}</span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed">{note.text}</p>
                      </div>
                    ))}
                    {selectedItem.notes.length === 0 && (
                      <div className="text-center py-6 text-sm text-muted-foreground border border-dashed border-border rounded-lg">
                        No notes added yet.
                      </div>
                    )}
                  </div>

                  {selectedItem.assignee === currentUser && (
                    <div className="pt-2 space-y-2">
                      <Textarea 
                        placeholder="Add a note..." 
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="resize-none focus-visible:ring-1 focus-visible:ring-primary min-h-[80px]"
                        data-testid="input-note"
                      />
                      <div className="flex justify-end">
                        <Button 
                          size="sm" 
                          onClick={handleAddNote} 
                          disabled={!newNote.trim()}
                          data-testid="btn-add-note"
                        >
                          Add Note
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
