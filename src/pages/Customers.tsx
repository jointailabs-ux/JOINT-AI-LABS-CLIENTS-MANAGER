import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  UserPlus, 
  Search, 
  MoreVertical, 
  Mail, 
  Phone, 
  ExternalLink,
  Trash2,
  Edit2,
  Activity,
  X,
  FileText,
  Plus
} from 'lucide-react';

import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company_name: string;
  created_at: string;
  custom_details?: { title: string; value: string }[];
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Dialog States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // Form State for Custom Details
  const [customDetailTitle, setCustomDetailTitle] = useState('');
  const [customDetailValue, setCustomDetailValue] = useState('');
  
  // Form State for Add
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    company_name: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('is_deleted', false)
      .order('created_at', { ascending: false });

    if (error) toast.error('Failed to retrieve client data');
    else setCustomers(data || []);
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('customers')
      .insert([newCustomer])
      .select();

    if (error) {
      toast.error('Creation protocol failed: ' + error.message);
    } else {
      setCustomers([data[0], ...customers]);
      setIsAddOpen(false);
      setNewCustomer({
        name: '',
        email: '',
        phone: '',
        company_name: ''
      });
      toast.success('System: New Client Identity Initialised');
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;

    const { error } = await supabase
      .from('customers')
      .update({
        name: editingCustomer.name,
        email: editingCustomer.email,
        phone: editingCustomer.phone,
        company_name: editingCustomer.company_name
      })
      .eq('id', editingCustomer.id);

    if (error) {
      toast.error('Update protocol failed: ' + error.message);
    } else {
      setCustomers(customers.map(c => c.id === editingCustomer.id ? editingCustomer : c));
      setIsEditOpen(false);
      setEditingCustomer(null);
      toast.success('System: Client Identity Updated');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to terminate this client identity?')) return;
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Termination protocol failed');
    } else {
      setCustomers(customers.filter(c => c.id !== id));
      toast.success('System: Client Identity Terminated');
    }
  };

  // Custom Details Handlers
  const handleAddCustomDetail = async () => {
    if (!customDetailTitle.trim() || !customDetailValue.trim() || !selectedCustomer) return;
    
    try {
      const newDetail = { title: customDetailTitle.trim(), value: customDetailValue.trim() };
      const updatedDetails = [...(selectedCustomer.custom_details || []), newDetail];
      
      const { error } = await supabase
        .from('customers')
        .update({ custom_details: updatedDetails })
        .eq('id', selectedCustomer.id);
        
      if (error) throw error;
      
      const updatedCustomer = { ...selectedCustomer, custom_details: updatedDetails };
      setSelectedCustomer(updatedCustomer);
      setCustomers(customers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));
      
      setCustomDetailTitle('');
      setCustomDetailValue('');
      toast.success('Detail added to customer vault');
    } catch (error: any) {
      toast.error('Failed to add detail: ' + error.message);
    }
  };

  const handleRemoveCustomDetail = async (index: number) => {
    if (!selectedCustomer || !confirm('Permanently delete this detail?')) return;
    
    try {
      const updatedDetails = [...(selectedCustomer.custom_details || [])];
      updatedDetails.splice(index, 1);
      
      const { error } = await supabase
        .from('customers')
        .update({ custom_details: updatedDetails })
        .eq('id', selectedCustomer.id);
        
      if (error) throw error;
      
      const updatedCustomer = { ...selectedCustomer, custom_details: updatedDetails };
      setSelectedCustomer(updatedCustomer);
      setCustomers(customers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));
      
      toast.success('Detail purged');
    } catch (error: any) {
      toast.error('Purge failed: ' + error.message);
    }
  };

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    (c.company_name && c.company_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="SEARCH REGISTRY..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-white/5 border-white/5 text-foreground pl-12 rounded-2xl h-14 focus:border-primary/50 font-mono text-xs uppercase tracking-widest placeholder:text-muted-foreground/50 transition-all backdrop-blur-md"
          />
        </div>

        <div className="flex justify-start lg:justify-end">
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:opacity-90 rounded-2xl h-14 px-8 font-bold tracking-widest uppercase text-[11px] shadow-[0_0_20px_rgba(var(--primary),0.2)]">
                <UserPlus className="w-4 h-4 mr-2" /> Initialise Client
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/5 text-foreground rounded-3xl max-w-2xl backdrop-blur-xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold uppercase tracking-widest border-b border-white/5 pb-6 font-heading">New Identity Registration</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-6 py-4">
                <div className="grid grid-cols-1 gap-6">
                  {/* General Identity Section */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">1. Identity Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Full Designation</Label>
                        <Input 
                          required
                          value={newCustomer.name}
                          onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                          placeholder="E.G. ALEXANDER VANCE" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Entity Name</Label>
                        <Input 
                          value={newCustomer.company_name}
                          onChange={e => setNewCustomer({...newCustomer, company_name: e.target.value})}
                          placeholder="VANCE INDUSTRIES" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Mail Identity</Label>
                        <Input 
                          type="email"
                          value={newCustomer.email}
                          onChange={e => setNewCustomer({...newCustomer, email: e.target.value})}
                          placeholder="CONTACT@VANCE.IO" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Comm Link</Label>
                        <Input 
                          value={newCustomer.phone}
                          onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                          placeholder="+1-800-JOINT" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <DialogFooter className="mt-10">
                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:opacity-90 rounded-xl h-12 uppercase font-bold tracking-widest shadow-lg shadow-primary/20">COMMIT_REGISTRATION</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-white/5 text-foreground rounded-3xl max-w-2xl backdrop-blur-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold uppercase tracking-widest border-b border-white/5 pb-6 font-heading">Modify Identity Registry</DialogTitle>
          </DialogHeader>
          {editingCustomer && (
            <form onSubmit={handleUpdate} className="space-y-6 py-4">
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">1. Identity Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Full Designation</Label>
                      <Input 
                        required
                        value={editingCustomer.name}
                        onChange={e => setEditingCustomer({...editingCustomer, name: e.target.value})}
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Entity Name</Label>
                      <Input 
                        value={editingCustomer.company_name}
                        onChange={e => setEditingCustomer({...editingCustomer, company_name: e.target.value})}
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Mail Identity</Label>
                      <Input 
                        type="email"
                        value={editingCustomer.email}
                        onChange={e => setEditingCustomer({...editingCustomer, email: e.target.value})}
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Comm Link</Label>
                      <Input 
                        value={editingCustomer.phone}
                        onChange={e => setEditingCustomer({...editingCustomer, phone: e.target.value})}
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter className="mt-10">
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:opacity-90 rounded-xl h-12 uppercase font-bold tracking-widest shadow-lg shadow-primary/20">SAVE_REGISTRATION_EDITS</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Details Vault Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="bg-card border-white/5 text-foreground rounded-3xl max-w-4xl backdrop-blur-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold uppercase tracking-widest border-b border-white/5 pb-6 font-heading flex items-center gap-3">
              <FileText className="w-6 h-6 text-primary" /> 
              {selectedCustomer?.name} // Custom Vault
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4 gap-4">
              <h3 className="text-primary text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                <FileText className="w-4 h-4" /> Add Custom Detail
              </h3>
              
              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <input 
                  type="text" 
                  placeholder="Title (e.g. Contract Info)" 
                  className="w-full sm:w-40 bg-white/5 border border-white/10 text-foreground rounded-xl h-10 px-4 text-xs focus:border-primary/50 focus:outline-none transition-all font-mono"
                  value={customDetailTitle}
                  onChange={(e) => setCustomDetailTitle(e.target.value)}
                />
                <input 
                  type="text" 
                  placeholder="Value / Detail / Link" 
                  className="w-full sm:w-64 bg-white/5 border border-white/10 text-foreground rounded-xl h-10 px-4 text-xs focus:border-primary/50 focus:outline-none transition-all font-mono"
                  value={customDetailValue}
                  onChange={(e) => setCustomDetailValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddCustomDetail(); }}
                />
                <Button 
                  onClick={handleAddCustomDetail}
                  disabled={!customDetailTitle.trim() || !customDetailValue.trim()}
                  className="rounded-xl h-10 px-6 text-[10px] font-bold uppercase tracking-widest bg-white/5 hover:bg-white/10 text-white border border-white/5 transition-all shadow-inner"
                >
                  <Plus className="w-3.5 h-3.5 mr-2" /> Add Detail
                </Button>
              </div>
            </div>

            {(!selectedCustomer?.custom_details || selectedCustomer.custom_details.length === 0) ? (
              <div className="h-64 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-muted-foreground font-mono text-[10px] uppercase tracking-widest bg-white/[0.02]">
                <FileText className="w-12 h-12 mb-6 opacity-10 animate-pulse text-primary" />
                No custom details added to this customer
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedCustomer.custom_details.map((detail, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-5 relative group shadow-lg hover:border-primary/20 transition-all">
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleRemoveCustomDetail(i)}
                        className="text-muted-foreground hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h4 className="text-primary text-[10px] font-bold uppercase tracking-widest mb-3 pr-8 truncate">
                      {detail.title}
                    </h4>
                    <div className="text-sm font-mono text-white break-all">
                      {detail.value.startsWith('http') ? (
                        <a href={detail.value} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">
                          {detail.value}
                        </a>
                      ) : (
                        detail.value
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <div className="bg-card/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="overflow-x-auto w-full">
          <Table className="min-w-[800px]">
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground h-16 px-8">Registry_ID</TableHead>
              <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground h-16 px-8">Designation</TableHead>
              <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground h-16 px-8">Organization</TableHead>
              <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground h-16 px-8 text-center">Protocol</TableHead>
              <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground h-16 px-8 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [1,2,3].map(i => (
                <TableRow key={i} className="border-white/5 h-20">
                  <TableCell colSpan={5} className="px-8"><div className="w-full h-4 bg-white/5 animate-pulse rounded-full" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow className="border-white/5 h-64">
                <TableCell colSpan={5} className="text-center text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  <Activity className="w-8 h-8 mx-auto mb-4 opacity-10 text-primary" />
                  No matches found in security registry
                </TableCell>
              </TableRow>
            ) : filtered.map((customer) => (
              <TableRow key={customer.id} className="border-white/5 hover:bg-white/[0.03] transition-all group h-20">
                <TableCell className="px-8 font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
                  #{customer.id.slice(0, 8)}
                </TableCell>
                <TableCell className="px-8 flex-col justify-center">
                  <div className="font-bold text-white uppercase tracking-wider text-sm font-heading">{customer.name}</div>
                  <div className="text-[10px] text-muted-foreground font-mono mt-0.5">{customer.email}</div>
                </TableCell>
                <TableCell className="px-8 text-muted-foreground/80 font-medium uppercase tracking-tight text-xs">
                  {customer.company_name || 'N/A :: INDEPENDENT'}
                </TableCell>
                <TableCell className="px-8">
                  <div className="flex items-center justify-center gap-3">
                    {customer.email && (
                      <a href={`mailto:${customer.email}`} className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-muted-foreground hover:text-primary hover:border-primary/20 transition-all shadow-sm">
                        <Mail className="w-4 h-4" />
                      </a>
                    )}
                    {customer.phone && (
                      <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-muted-foreground">
                        <Phone className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="px-8 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-10 w-10 p-0 text-muted-foreground hover:text-white rounded-xl hover:bg-white/10 transition-all">
                        <MoreVertical className="w-5 h-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card border-white/5 text-foreground rounded-2xl font-mono text-[10px] uppercase p-2 backdrop-blur-xl shadow-2xl">
                      <DropdownMenuItem 
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setIsDetailsOpen(true);
                        }}
                        className="focus:bg-primary/10 focus:text-primary cursor-pointer rounded-xl py-3 px-4 transition-all"
                      >
                        <FileText className="w-3.5 h-3.5 mr-3" /> VAULT_DETAILS
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => {
                          setEditingCustomer({ ...customer });
                          setIsEditOpen(true);
                        }}
                        className="focus:bg-primary/10 focus:text-primary cursor-pointer rounded-xl py-3 px-4 transition-all"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-3" /> MODIFY_ENTRY
                      </DropdownMenuItem>
                      <DropdownMenuItem className="focus:bg-primary/10 focus:text-primary cursor-pointer rounded-xl py-3 px-4 transition-all">
                        <ExternalLink className="w-3.5 h-3.5 mr-3" /> VIEW_APPS
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleDelete(customer.id)}
                        className="focus:bg-red-500/10 focus:text-red-400 text-red-500/80 cursor-pointer rounded-xl py-3 px-4 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-3" /> TERMINATE_ID
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </div>
      </div>
    </div>
  );
}
