import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { 
  Plus, 
  ExternalLink, 
  Activity,
  Box,
  ChevronRight,
  X,
  MoreVertical,
  Edit2,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

interface Application {
  id: string;
  name: string;
  url: string;
  status: string;
  tech_stack: string[];
  customer_id?: string;
  customers?: { name: string };
  
  // Project specifics
  domain_names?: string[];
  domain_account_id?: string;
  domain_password?: string;
  
  database_account_id?: string;
  database_account_password?: string;
  database_id?: string;
  database_password?: string;
  database_company?: string;

  host_id?: string;
  host_password?: string;
  hosting_company?: string;
  host_name?: string; // Legacy from previous schema
  
  project_start_date?: string;
  project_end_date?: string;
  yearly_payment_due_date?: string;
  hosting_renew_date?: string;
  domain_renew_date?: string;
}

interface CustomerBasic {
  id: string;
  name: string;
}

export default function Applications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [customers, setCustomers] = useState<CustomerBasic[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [domainInput, setDomainInput] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editDomainInput, setEditDomainInput] = useState('');
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  
  const initialNewApp = {
    name: '',
    url: '',
    customer_id: '',
    domain_names: [] as string[],
    domain_account_id: '',
    domain_password: '',
    database_account_id: '',
    database_account_password: '',
    database_id: '',
    database_password: '',
    database_company: '',
    host_id: '',
    host_password: '',
    hosting_company: '',
    project_start_date: '',
    project_end_date: '',
    yearly_payment_due_date: ''
  };

  const [newApp, setNewApp] = useState(initialNewApp);

  useEffect(() => {
    fetchApps();
    fetchCustomers();
  }, []);

  const fetchApps = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        customers ( name )
      `)
      .order('created_at', { ascending: false });

    if (error) toast.error('Failed to retrieve deployment protocols');
    else setApps(data || []);
    setLoading(false);
  };

  const fetchCustomers = async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('id, name')
      .eq('is_deleted', false)
      .order('name', { ascending: true });
    
    if (!error && data) {
      setCustomers(data);
    }
  };

  const handleAddDomain = () => {
    if (!domainInput.trim()) return;
    const cleanDomain = domainInput.trim().toLowerCase();
    if (newApp.domain_names.includes(cleanDomain)) {
      toast.error('Domain already registered in list');
      return;
    }
    setNewApp({
      ...newApp,
      domain_names: [...newApp.domain_names, cleanDomain]
    });
    setDomainInput('');
  };

  const handleRemoveDomain = (domainToRemove: string) => {
    setNewApp({
      ...newApp,
      domain_names: newApp.domain_names.filter(d => d !== domainToRemove)
    });
  };

  const handleAddApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApp.customer_id) {
      toast.error('Please assign a client to this deployment.');
      return;
    }
    
    const appToInsert = { ...newApp };
    
    const { data, error } = await supabase
      .from('applications')
      .insert([appToInsert])
      .select(`*, customers ( name )`);

    if (error) {
      toast.error('Deployment creation failed: ' + error.message);
    } else {
      setApps([data[0], ...apps]);
      setIsAddOpen(false);
      setNewApp(initialNewApp);
      toast.success('System: New Deployment Initialised');
    }
  };

  // Edit App functions
  const handleEditDomainAdd = () => {
    if (!editingApp || !editDomainInput.trim()) return;
    const cleanDomain = editDomainInput.trim().toLowerCase();
    const currentDomains = editingApp.domain_names || [];
    if (currentDomains.includes(cleanDomain)) {
      toast.error('Domain already registered in list');
      return;
    }
    setEditingApp({
      ...editingApp,
      domain_names: [...currentDomains, cleanDomain]
    });
    setEditDomainInput('');
  };

  const handleEditDomainRemove = (domainToRemove: string) => {
    if (!editingApp) return;
    setEditingApp({
      ...editingApp,
      domain_names: (editingApp.domain_names || []).filter(d => d !== domainToRemove)
    });
  };

  const handleUpdateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp) return;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { customers: _c, ...appToUpdate } = editingApp;

    const { data, error } = await supabase
      .from('applications')
      .update(appToUpdate)
      .eq('id', editingApp.id)
      .select(`*, customers ( name )`);

    if (error) {
      toast.error('Update protocol failed: ' + error.message);
    } else {
      setApps(apps.map(a => a.id === editingApp.id ? data[0] : a));
      setIsEditOpen(false);
      setEditingApp(null);
      toast.success('System: Deployment Updated');
    }
  };

  const handleDeleteApp = async (id: string) => {
    if (!confirm('Are you sure you want to terminate this deployment node?')) return;
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Termination protocol failed');
    } else {
      setApps(apps.filter(a => a.id !== id));
      toast.success('System: Deployment Terminated');
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-center bg-white/5 p-2 rounded-2xl border border-white/5 backdrop-blur-md">
         <div className="flex gap-6 px-6 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <span className="flex items-center gap-2"><Activity className="w-3 h-3 text-primary" /> Filter: ALL_NODES</span>
            <span className="flex items-center gap-2"><Activity className="w-3 h-3 text-primary" /> Status: SYNCED</span>
         </div>
         
         <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl h-11 px-6 text-[11px] font-bold uppercase tracking-widest bg-primary text-primary-foreground hover:opacity-90 transition-all shadow-[0_0_20px_rgba(var(--primary),0.3)]">
                <Plus className="w-4 h-4 mr-2" /> New Deployment
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/5 text-foreground rounded-3xl max-w-3xl backdrop-blur-xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold uppercase tracking-widest border-b border-white/5 pb-6 font-heading">Initialise New Project Deployment</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddApp} className="space-y-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* General App Details */}
                  <div className="space-y-4 md:col-span-2">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">1. Deployment Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Project Name</Label>
                        <Input 
                          required
                          value={newApp.name}
                          onChange={e => setNewApp({...newApp, name: e.target.value})}
                          placeholder="E.G. PROJECT PHOENIX" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Assign Client (Customer)</Label>
                        <select 
                          required
                          value={newApp.customer_id}
                          onChange={e => setNewApp({...newApp, customer_id: e.target.value})}
                          className="w-full bg-white/5 border border-white/5 text-foreground rounded-xl h-12 px-3 focus:border-primary/30 focus:outline-none appearance-none font-mono text-sm"
                        >
                          <option value="" disabled className="bg-card text-muted-foreground">SELECT CLIENT...</option>
                          {customers.map(c => (
                            <option key={c.id} value={c.id} className="bg-card text-foreground">{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Live URL (Optional)</Label>
                        <Input 
                          value={newApp.url}
                          onChange={e => setNewApp({...newApp, url: e.target.value})}
                          placeholder="HTTPS://..." 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Domain Registry Section */}
                  <div className="space-y-4 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">2. Domain Registry</h3>
                    
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Register Domains</Label>
                      <div className="flex gap-2">
                        <Input 
                          value={domainInput}
                          onChange={e => setDomainInput(e.target.value)}
                          onKeyDown={e => { if(e.key === 'Enter') { e.preventDefault(); handleAddDomain(); } }}
                          placeholder="E.G. VANCE.IO" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30 flex-1"
                        />
                        <Button type="button" onClick={handleAddDomain} className="h-11 bg-white/10 hover:bg-white/20 text-white rounded-xl px-4">Add</Button>
                      </div>
                      
                      <div className="flex flex-wrap gap-1.5 mt-2 min-h-8 p-2 bg-white/5 rounded-xl border border-white/5">
                        {newApp.domain_names.length === 0 ? (
                          <span className="text-[10px] text-muted-foreground/40 font-mono italic p-1">No domains added yet</span>
                        ) : (
                          newApp.domain_names.map(d => (
                            <span key={d} className="inline-flex items-center gap-1 text-[10px] bg-primary/20 text-primary border border-primary/20 px-2 py-1 rounded font-mono">
                              {d}
                              <button type="button" onClick={() => handleRemoveDomain(d)} className="hover:text-red-400">
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Domain Account ID</Label>
                      <Input 
                        value={newApp.domain_account_id}
                        onChange={e => setNewApp({...newApp, domain_account_id: e.target.value})}
                        placeholder="ACCOUNT ID" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Domain Password</Label>
                      <Input 
                        type="password"
                        value={newApp.domain_password}
                        onChange={e => setNewApp({...newApp, domain_password: e.target.value})}
                        placeholder="••••••••" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                  </div>

                  {/* Database Registry Section */}
                  <div className="space-y-4 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">3. Database Registry</h3>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Company Name</Label>
                      <Input 
                        value={newApp.database_company}
                        onChange={e => setNewApp({...newApp, database_company: e.target.value})}
                        placeholder="E.G. SUPABASE, MONGODB" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Account ID</Label>
                      <Input 
                        value={newApp.database_account_id}
                        onChange={e => setNewApp({...newApp, database_account_id: e.target.value})}
                        placeholder="DB USER / ACC ID" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Account Password</Label>
                      <Input 
                        type="password"
                        value={newApp.database_account_password}
                        onChange={e => setNewApp({...newApp, database_account_password: e.target.value})}
                        placeholder="••••••••" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Name / ID</Label>
                      <Input 
                        value={newApp.database_id}
                        onChange={e => setNewApp({...newApp, database_id: e.target.value})}
                        placeholder="DB_PROD" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Password</Label>
                      <Input 
                        type="password"
                        value={newApp.database_password}
                        onChange={e => setNewApp({...newApp, database_password: e.target.value})}
                        placeholder="••••••••" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                  </div>

                  {/* Host Registry Section */}
                  <div className="space-y-4 md:col-span-2 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">4. Host Infrastructure Registry</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Hosting Company Name</Label>
                        <Input 
                          value={newApp.hosting_company}
                          onChange={e => setNewApp({...newApp, hosting_company: e.target.value})}
                          placeholder="E.G. HOSTINGER, VERCEL" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Host ID / Username</Label>
                        <Input 
                          value={newApp.host_id}
                          onChange={e => setNewApp({...newApp, host_id: e.target.value})}
                          placeholder="HOST_ROOT" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Host Password</Label>
                        <Input 
                          type="password"
                          value={newApp.host_password}
                          onChange={e => setNewApp({...newApp, host_password: e.target.value})}
                          placeholder="••••••••" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Project Timeline Section */}
                  <div className="space-y-4 md:col-span-2 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">5. Project Timeline & Renewal</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Project Start Date</Label>
                        <Input 
                          type="date"
                          value={newApp.project_start_date}
                          onChange={e => setNewApp({...newApp, project_start_date: e.target.value})}
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Project End Date</Label>
                        <Input 
                          type="date"
                          value={newApp.project_end_date}
                          onChange={e => setNewApp({...newApp, project_end_date: e.target.value})}
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Yearly Service Payment Due</Label>
                        <Input 
                          type="date"
                          value={newApp.yearly_payment_due_date}
                          onChange={e => setNewApp({...newApp, yearly_payment_due_date: e.target.value})}
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                    </div>
                  </div>

                </div>
                <DialogFooter className="mt-10">
                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:opacity-90 rounded-xl h-12 uppercase font-bold tracking-widest shadow-lg shadow-primary/20">DEPLOY_NEW_PROJECT</Button>
                </DialogFooter>
              </form>
            </DialogContent>
         </Dialog>

         {/* Edit Dialog */}
         <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogContent className="bg-card border-white/5 text-foreground rounded-3xl max-w-3xl backdrop-blur-xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold uppercase tracking-widest border-b border-white/5 pb-6 font-heading">Modify Project Deployment</DialogTitle>
              </DialogHeader>
              {editingApp && (
              <form onSubmit={handleUpdateApp} className="space-y-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* General App Details */}
                  <div className="space-y-4 md:col-span-2">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">1. Deployment Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Project Name</Label>
                        <Input 
                          required
                          value={editingApp.name}
                          onChange={e => setEditingApp({...editingApp, name: e.target.value})}
                          placeholder="E.G. PROJECT PHOENIX" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Assign Client (Customer)</Label>
                        <select 
                          required
                          value={editingApp.customer_id || ''}
                          onChange={e => setEditingApp({...editingApp, customer_id: e.target.value})}
                          className="w-full bg-white/5 border border-white/5 text-foreground rounded-xl h-12 px-3 focus:border-primary/30 focus:outline-none appearance-none font-mono text-sm"
                        >
                          <option value="" disabled className="bg-card text-muted-foreground">SELECT CLIENT...</option>
                          {customers.map(c => (
                            <option key={c.id} value={c.id} className="bg-card text-foreground">{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Live URL (Optional)</Label>
                        <Input 
                          value={editingApp.url || ''}
                          onChange={e => setEditingApp({...editingApp, url: e.target.value})}
                          placeholder="HTTPS://..." 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-12 focus:border-primary/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Domain Registry Section */}
                  <div className="space-y-4 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">2. Domain Registry</h3>
                    
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Register Domains</Label>
                      <div className="flex gap-2">
                        <Input 
                          value={editDomainInput}
                          onChange={e => setEditDomainInput(e.target.value)}
                          onKeyDown={e => { if(e.key === 'Enter') { e.preventDefault(); handleEditDomainAdd(); } }}
                          placeholder="E.G. VANCE.IO" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30 flex-1"
                        />
                        <Button type="button" onClick={handleEditDomainAdd} className="h-11 bg-white/10 hover:bg-white/20 text-white rounded-xl px-4">Add</Button>
                      </div>
                      
                      <div className="flex flex-wrap gap-1.5 mt-2 min-h-8 p-2 bg-white/5 rounded-xl border border-white/5">
                        {(editingApp.domain_names || []).length === 0 ? (
                          <span className="text-[10px] text-muted-foreground/40 font-mono italic p-1">No domains added yet</span>
                        ) : (
                          (editingApp.domain_names || []).map(d => (
                            <span key={d} className="inline-flex items-center gap-1 text-[10px] bg-primary/20 text-primary border border-primary/20 px-2 py-1 rounded font-mono">
                              {d}
                              <button type="button" onClick={() => handleEditDomainRemove(d)} className="hover:text-red-400">
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Domain Account ID</Label>
                      <Input 
                        value={editingApp.domain_account_id || ''}
                        onChange={e => setEditingApp({...editingApp, domain_account_id: e.target.value})}
                        placeholder="ACCOUNT ID" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Domain Password</Label>
                      <Input 
                        type="password"
                        value={editingApp.domain_password || ''}
                        onChange={e => setEditingApp({...editingApp, domain_password: e.target.value})}
                        placeholder="••••••••" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                  </div>

                  {/* Database Registry Section */}
                  <div className="space-y-4 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">3. Database Registry</h3>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Company Name</Label>
                      <Input 
                        value={editingApp.database_company || ''}
                        onChange={e => setEditingApp({...editingApp, database_company: e.target.value})}
                        placeholder="E.G. SUPABASE, MONGODB" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Account ID</Label>
                      <Input 
                        value={editingApp.database_account_id || ''}
                        onChange={e => setEditingApp({...editingApp, database_account_id: e.target.value})}
                        placeholder="DB USER / ACC ID" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Account Password</Label>
                      <Input 
                        type="password"
                        value={editingApp.database_account_password || ''}
                        onChange={e => setEditingApp({...editingApp, database_account_password: e.target.value})}
                        placeholder="••••••••" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Name / ID</Label>
                      <Input 
                        value={editingApp.database_id || ''}
                        onChange={e => setEditingApp({...editingApp, database_id: e.target.value})}
                        placeholder="DB_PROD" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Database Password</Label>
                      <Input 
                        type="password"
                        value={editingApp.database_password || ''}
                        onChange={e => setEditingApp({...editingApp, database_password: e.target.value})}
                        placeholder="••••••••" 
                        className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                      />
                    </div>
                  </div>

                  {/* Host Registry Section */}
                  <div className="space-y-4 md:col-span-2 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">4. Host Infrastructure Registry</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Hosting Company Name</Label>
                        <Input 
                          value={editingApp.hosting_company || ''}
                          onChange={e => setEditingApp({...editingApp, hosting_company: e.target.value})}
                          placeholder="E.G. HOSTINGER, VERCEL" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Host ID / Username</Label>
                        <Input 
                          value={editingApp.host_id || ''}
                          onChange={e => setEditingApp({...editingApp, host_id: e.target.value})}
                          placeholder="HOST_ROOT" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Host Password</Label>
                        <Input 
                          type="password"
                          value={editingApp.host_password || ''}
                          onChange={e => setEditingApp({...editingApp, host_password: e.target.value})}
                          placeholder="••••••••" 
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Project Timeline Section */}
                  <div className="space-y-4 md:col-span-2 border border-white/5 bg-white/[0.02] p-4 rounded-2xl">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-white/5 pb-2">5. Project Timeline & Renewal</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Project Start Date</Label>
                        <Input 
                          type="date"
                          value={editingApp.project_start_date || ''}
                          onChange={e => setEditingApp({...editingApp, project_start_date: e.target.value})}
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Project End Date</Label>
                        <Input 
                          type="date"
                          value={editingApp.project_end_date || ''}
                          onChange={e => setEditingApp({...editingApp, project_end_date: e.target.value})}
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1">Yearly Service Payment Due</Label>
                        <Input 
                          type="date"
                          value={editingApp.yearly_payment_due_date || ''}
                          onChange={e => setEditingApp({...editingApp, yearly_payment_due_date: e.target.value})}
                          className="bg-white/5 border-white/5 text-foreground rounded-xl h-11 focus:border-primary/30"
                        />
                      </div>
                    </div>
                  </div>

                </div>
                <DialogFooter className="mt-10">
                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:opacity-90 rounded-xl h-12 uppercase font-bold tracking-widest shadow-lg shadow-primary/20">SAVE_DEPLOYMENT_EDITS</Button>
                </DialogFooter>
              </form>
              )}
            </DialogContent>
         </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="h-80 bg-white/5 animate-pulse rounded-2xl border border-white/5" />)
        ) : apps.length === 0 ? (
          <div className="lg:col-span-3 h-80 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-muted-foreground font-mono text-[10px] uppercase tracking-widest bg-white/[0.02]">
            <Activity className="w-12 h-12 mb-6 opacity-10 animate-pulse text-primary" />
            No active deployments detected in current cluster
          </div>
        ) : apps.map((app) => (
          <motion.div
            key={app.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="bg-card/40 border-white/5 rounded-2xl overflow-hidden group hover:border-primary/30 transition-all flex flex-col h-full backdrop-blur-md shadow-xl hover:shadow-primary/5">
              <CardHeader className="bg-white/5 border-b border-white/5 p-6">
                <div className="flex justify-between items-start">
                  <div className="p-3 rounded-xl bg-card border border-white/5 text-muted-foreground group-hover:text-primary transition-colors shadow-inner">
                    <Box className="w-6 h-6" />
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline" className={cn(
                      "rounded-full font-mono text-[10px] uppercase border px-3 py-1 tracking-widest flex items-center",
                      app.status === 'active' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-muted/50 text-muted-foreground border-border'
                    )}>
                      {app.status}
                    </Badge>
                    
                    {/* EDIT & DELETE DROPDOWN */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-7 w-7 p-0 text-muted-foreground hover:text-white rounded-full hover:bg-white/10 transition-all">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-white/5 text-foreground rounded-2xl font-mono text-[10px] uppercase p-2 backdrop-blur-xl shadow-2xl">
                        <DropdownMenuItem 
                          onClick={() => {
                            setEditingApp({ ...app });
                            setIsEditOpen(true);
                          }}
                          className="focus:bg-primary/10 focus:text-primary cursor-pointer rounded-xl py-3 px-4 transition-all"
                        >
                          <Edit2 className="w-3.5 h-3.5 mr-3" /> Edit_Node
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteApp(app.id)}
                          className="focus:bg-red-500/10 focus:text-red-400 text-red-500/80 cursor-pointer rounded-xl py-3 px-4 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-3" /> Terminate_Node
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <div className="mt-6">
                  <CardTitle className="text-2xl font-bold tracking-tight text-white font-heading">
                    {app.name}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">ASSIGNED_TO:</span>
                    <span className="text-[10px] font-bold text-primary uppercase underline decoration-primary/20 underline-offset-4 tracking-wider">{app.customers?.name || 'Unknown'}</span>
                  </div>
                </div>
              </CardHeader>
              
              {/* Clickable Card Body to go to details page */}
              <Link to={`/applications/${app.id}`} className="flex-1 flex flex-col cursor-pointer group-hover:bg-white/[0.02] transition-colors">
                <CardContent className="p-6 space-y-8 flex-1">
                  {/* Technical Summary */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase border-b border-white/5 pb-2 tracking-[0.2em] flex items-center justify-between">
                      Technical Infrastructure
                      <ChevronRight className="w-3 h-3 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </h4>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-muted-foreground">HOST:</span>
                          <span className="text-white">{app.hosting_company || app.host_name || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-muted-foreground text-[10px] italic">RENEWAL:</span>
                          <span className="text-primary/80">{app.yearly_payment_due_date || 'TBD'}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-muted-foreground">DOMAIN(S):</span>
                          <span className="text-white truncate max-w-[120px]">{(app.domain_names && app.domain_names.length > 0) ? app.domain_names.join(', ') : 'N/A'}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-muted-foreground">DB:</span>
                          <span className="text-white">{app.database_company || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-muted-foreground text-[10px] italic">PROJECT:</span>
                          <span className="text-white/60">{app.database_id || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(app.tech_stack || ['LEGACY', 'STACK']).map(tech => (
                      <span key={tech} className="text-[10px] font-bold text-muted-foreground border border-white/10 px-3 py-1 rounded-lg uppercase tracking-tight bg-white/5 group-hover:bg-primary/5 group-hover:text-primary transition-all">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-auto">
                    <a 
                      href={app.url || '#'} 
                      target="_blank" 
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[10px] font-bold text-muted-foreground hover:text-primary uppercase tracking-widest flex items-center gap-3 transition-colors px-3 py-2 rounded-lg hover:bg-primary/5"
                    >
                      <ExternalLink className="w-4 h-4" /> Visit_Live
                    </a>
                    <Button variant="ghost" className="rounded-xl h-10 px-4 text-[10px] font-bold uppercase tracking-widest bg-white/5 group-hover:bg-primary/10 text-white border border-white/5 group-hover:border-primary/20 transition-all pointer-events-none">
                      VIEW_ALL_DETAILS <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
