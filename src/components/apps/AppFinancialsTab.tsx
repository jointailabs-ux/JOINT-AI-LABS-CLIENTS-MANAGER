import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { UserRole } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Wallet, 
  TrendingUp, 
  ArrowDownCircle, 
  History, 
  ShieldAlert,
  FileText,
  DollarSign,
  ArrowUpRight,
  PieChart,
  Server,
  Globe,
  Database,
  Cpu,
  Edit
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface Financials {
  id?: string;
  total_cost: number;
  advance_paid: number;
  advance_date: string | null;
  domain_charges: number;
  hosting_charges: number;
  database_charges: number;
  ai_token_charges: number;
  development_cost: number;
  currency: string;
}

interface Payment {
  id: string;
  amount: number;
  payment_date: string;
  notes: string;
}

export default function AppFinancialsTab({ appId, userRole }: { appId: string, userRole: UserRole }) {
  const [financials, setFinancials] = useState<Financials | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Edit Form State
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Financials>>({
    total_cost: 0,
    advance_paid: 0,
    advance_date: '',
    domain_charges: 0,
    hosting_charges: 0,
    database_charges: 0,
    ai_token_charges: 0,
    development_cost: 0
  });

  // Payment Form State
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    payment_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchFinancialData();
  }, [appId]);

  const fetchFinancialData = async () => {
    setLoading(true);
    const [finRes, payRes] = await Promise.all([
      supabase.from('financials').select('*').eq('app_id', appId).single(),
      supabase.from('payments').select('*').eq('app_id', appId).order('payment_date', { ascending: false })
    ]);

    if (finRes.error && finRes.error.code !== 'PGRST116') toast.error('Financial Registry Read Error');
    else if (finRes.data) {
       setFinancials(finRes.data);
       setEditForm({
         total_cost: finRes.data.total_cost || 0,
         domain_charges: finRes.data.domain_charges || 0,
         hosting_charges: finRes.data.hosting_charges || 0,
         database_charges: finRes.data.database_charges || 0,
         ai_token_charges: finRes.data.ai_token_charges || 0,
         development_cost: finRes.data.development_cost || 0
       });
    }

    if (payRes.error) toast.error('Payment Ledger Read Error');
    else setPayments(payRes.data || []);

    setLoading(false);
  };

  const handleSavePayment = async () => {
    try {
      if (paymentForm.amount <= 0) throw new Error("Amount must be greater than 0");

      const payload = {
        app_id: appId,
        amount: paymentForm.amount,
        payment_date: paymentForm.payment_date,
        notes: paymentForm.notes,
        status: 'completed'
      };

      const { error } = await supabase.from('payments').insert([payload]);
      if (error) throw error;

      toast.success('Transfer recorded successfully');
      setIsPaymentDialogOpen(false);
      setPaymentForm({ amount: 0, payment_date: new Date().toISOString().split('T')[0], notes: '' });
      fetchFinancialData();
    } catch (e: any) {
      toast.error('Transfer failed: ' + e.message);
    }
  };

  const handleSaveFinancials = async () => {
    try {
       const payload = {
         app_id: appId,
         total_cost: editForm.total_cost,
         domain_charges: editForm.domain_charges,
         hosting_charges: editForm.hosting_charges,
         database_charges: editForm.database_charges,
         ai_token_charges: editForm.ai_token_charges,
         development_cost: editForm.development_cost,
         currency: 'INR'
       };

       let error;
       if (financials?.id) {
         const res = await supabase.from('financials').update(payload).eq('id', financials.id);
         error = res.error;
       } else {
         const res = await supabase.from('financials').insert([payload]);
         error = res.error;
       }
       
       if (error) throw error;
       
       toast.success('Financial records updated');
       setIsEditDialogOpen(false);
       fetchFinancialData();
    } catch (e: any) {
       toast.error('Update failed: ' + e.message);
       if (e.message.includes("could not find the 'hosting_charges' column")) {
         toast.error("Please run the SQL command in Supabase to add the new columns!");
       }
    }
  };

  if (!['admin', 'partner'].includes(userRole)) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-32 border border-dashed border-red-500/20 bg-red-500/5 rounded-3xl text-red-400 space-y-6 backdrop-blur-md"
      >
        <ShieldAlert className="w-16 h-16 opacity-50 animate-pulse" />
        <div className="space-y-2 text-center max-w-sm px-6">
          <p className="font-bold text-xs uppercase tracking-[0.3em]">
            ACCESS_VIOLATION_DETECTED
          </p>
          <p className="text-[10px] font-mono uppercase tracking-widest text-red-400/60 leading-relaxed">
            YOUR CURRENT IDENTITY ({userRole.toUpperCase()}) HAS NO PERMISSION TO VIEW BALANCE_UNIT. REQUEST PARTNER ACCESS.
          </p>
        </div>
      </motion.div>
    );
  }

  const totalPaid = payments.reduce((acc, curr) => acc + Number(curr.amount), 0);
  const balance = (financials?.total_cost || 0) - totalPaid;

  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-12">
      {/* HEADER WITH EDIT BUTTON */}
      <div className="flex justify-end">
        {userRole === 'admin' && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl h-10 px-6 uppercase text-[10px] font-bold tracking-widest transition-all">
                <Edit className="w-3.5 h-3.5 mr-2" /> Modify Financials
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] bg-card border border-white/10 rounded-3xl p-8">
              <DialogHeader className="mb-6">
                <DialogTitle className="text-xl font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                  <Wallet className="w-5 h-5" /> Financial Configuration
                </DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Liability (₹)</label>
                  <Input type="number" value={editForm.total_cost} onChange={e => setEditForm({...editForm, total_cost: Number(e.target.value)})} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Dev / Maint Cost (₹)</label>
                  <Input type="number" value={editForm.development_cost} onChange={e => setEditForm({...editForm, development_cost: Number(e.target.value)})} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Domain Charge (₹)</label>
                  <Input type="number" value={editForm.domain_charges} onChange={e => setEditForm({...editForm, domain_charges: Number(e.target.value)})} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Hosting Charge (₹)</label>
                  <Input type="number" value={editForm.hosting_charges} onChange={e => setEditForm({...editForm, hosting_charges: Number(e.target.value)})} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Database Charge (₹)</label>
                  <Input type="number" value={editForm.database_charges} onChange={e => setEditForm({...editForm, database_charges: Number(e.target.value)})} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">AI Token Charge (₹)</label>
                  <Input type="number" value={editForm.ai_token_charges} onChange={e => setEditForm({...editForm, ai_token_charges: Number(e.target.value)})} className="bg-white/5 border-white/10" />
                </div>
              </div>
              <Button onClick={handleSaveFinancials} className="w-full mt-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-widest h-12 rounded-xl">
                Save Records
              </Button>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {/* TOTAL AMOUNT */}
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-card/40 backdrop-blur-md p-8 rounded-3xl border border-white/5 space-y-6 shadow-xl relative overflow-hidden group"
         >
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
               <TrendingUp className="w-20 h-20 text-white" />
            </div>
            <div className="flex items-center gap-3">
               <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-muted-foreground group-hover:text-primary transition-colors">
                  <TrendingUp className="w-4 h-4" />
               </div>
               <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Total_Amount</span>
            </div>
            <div className="space-y-1">
              <p className="text-3xl lg:text-4xl font-bold text-white tracking-tight font-heading">
                 {formatINR(financials?.total_cost || 0)}
              </p>
              <div className="h-1 w-12 bg-primary/20 rounded-full" />
            </div>
         </motion.div>

         {/* ADVANCE PAID */}
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.1 }}
           className="bg-card/40 backdrop-blur-md p-8 rounded-3xl border border-white/5 space-y-6 shadow-xl relative overflow-hidden group"
         >
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
               <ArrowDownCircle className="w-20 h-20 text-primary" />
            </div>
            <div className="flex items-center gap-3">
               <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                  <ArrowDownCircle className="w-4 h-4" />
               </div>
               <span className="text-[11px] font-bold text-primary uppercase tracking-widest leading-none">Advance_Paid</span>
            </div>
            <div className="space-y-1">
              <p className="text-3xl lg:text-4xl font-bold text-white tracking-tight font-heading">
                 {formatINR(totalPaid)}
              </p>
              <div className="h-1 w-12 bg-primary/50 rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)] mt-3" />
            </div>
         </motion.div>

         {/* REMAINING AMOUNT */}
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.2 }}
           className="bg-card/40 backdrop-blur-md p-8 rounded-3xl border border-white/5 space-y-6 shadow-xl relative overflow-hidden group"
         >
            {balance > 0 && <div className="absolute top-6 right-6"><div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]" /></div>}
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
               <PieChart className="w-20 h-20 text-red-500" />
            </div>
            <div className="flex items-center gap-3">
               <div className={cn(
                 "p-2 rounded-xl border transition-colors",
                 balance > 0 ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-white/5 border-white/5 text-muted-foreground"
               )}>
                  <Wallet className="w-4 h-4" />
               </div>
               <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Remaining_Amount</span>
            </div>
            <div className="space-y-1">
              <p className={cn("text-3xl lg:text-4xl font-bold tracking-tight font-heading", balance > 0 ? 'text-red-500' : 'text-muted-foreground opacity-40')}>
                 {formatINR(balance)}
              </p>
              {balance > 0 && <div className="h-1 w-12 bg-red-500/50 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.3)] mt-3" />}
            </div>
         </motion.div>
      </div>

      {/* COSTING BREAKDOWN */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-6"
      >
         <div className="flex items-center gap-4 px-2">
            <PieChart className="w-5 h-5 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-muted-foreground">Project_Costing_Breakdown</h3>
         </div>
         <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.08] transition-colors">
               <Globe className="w-5 h-5 text-muted-foreground mb-4" />
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Domain</p>
               <p className="font-mono text-white text-lg">{formatINR(financials?.domain_charges || 0)}</p>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.08] transition-colors">
               <Server className="w-5 h-5 text-muted-foreground mb-4" />
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Hosting</p>
               <p className="font-mono text-white text-lg">{formatINR(financials?.hosting_charges || 0)}</p>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.08] transition-colors">
               <Database className="w-5 h-5 text-muted-foreground mb-4" />
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Database</p>
               <p className="font-mono text-white text-lg">{formatINR(financials?.database_charges || 0)}</p>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.08] transition-colors">
               <Cpu className="w-5 h-5 text-muted-foreground mb-4" />
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">AI Tokens</p>
               <p className="font-mono text-white text-lg">{formatINR(financials?.ai_token_charges || 0)}</p>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.08] transition-colors">
               <FileText className="w-5 h-5 text-muted-foreground mb-4" />
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Dev/Maint</p>
               <p className="font-mono text-white text-lg">{formatINR(financials?.development_cost || 0)}</p>
            </div>
         </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-6"
      >
         <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-4">
               <History className="w-5 h-5 text-primary" />
               <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-muted-foreground">Transaction_Ledger</h3>
            </div>
            {userRole === 'admin' && (
              <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/5 rounded-xl h-10 px-6 uppercase text-[10px] font-bold tracking-widest transition-all">
                    <ArrowUpRight className="w-4 h-4 mr-2" /> Record_Transfer
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[400px] bg-card border border-white/10 rounded-3xl p-8">
                  <DialogHeader className="mb-6">
                    <DialogTitle className="text-xl font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <DollarSign className="w-5 h-5" /> Record Payment
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Amount Received (₹)</label>
                      <Input type="number" value={paymentForm.amount || ''} onChange={e => setPaymentForm({...paymentForm, amount: Number(e.target.value)})} className="bg-white/5 border-white/10" placeholder="e.g. 5000" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Payment Date</label>
                      <Input type="date" value={paymentForm.payment_date} onChange={e => setPaymentForm({...paymentForm, payment_date: e.target.value})} className="bg-white/5 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Notes / Reference</label>
                      <Input type="text" value={paymentForm.notes} onChange={e => setPaymentForm({...paymentForm, notes: e.target.value})} className="bg-white/5 border-white/10" placeholder="e.g. Advance via UPI" />
                    </div>
                  </div>
                  <Button onClick={handleSavePayment} className="w-full mt-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-widest h-12 rounded-xl">
                    Process Transfer
                  </Button>
                </DialogContent>
              </Dialog>
            )}
         </div>

         <div className="bg-card/40 backdrop-blur-md rounded-3xl border border-white/5 overflow-hidden shadow-2xl divide-y divide-white/5">
            {payments.length === 0 ? (
               <div className="py-24 text-center text-[11px] font-mono text-muted-foreground uppercase tracking-[0.3em] bg-white/[0.01]">
                  <FileText className="w-10 h-10 mx-auto mb-6 opacity-10" />
                  No transaction history recorded in sequence
               </div>
            ) : payments.map((payment, i) => (
               <motion.div 
                 key={payment.id}
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 0.4 + (i * 0.05) }}
                 className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group"
               >
                  <div className="flex items-center gap-6">
                     <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner group-hover:scale-110 transition-transform">
                        <DollarSign className="w-6 h-6" />
                     </div>
                     <div className="space-y-1">
                        <p className="text-sm font-bold text-white uppercase tracking-wider font-heading">INBOUND_TRANSFER :: {payment.id.slice(0, 8)}</p>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase font-bold tracking-widest">{payment.notes || 'No meta-data provided for this entry'}</p>
                     </div>
                  </div>
                     <div className="text-right space-y-1">
                        <p className="text-xl font-bold text-primary tracking-tight font-heading">{formatINR(Number(payment.amount))}</p>
                        <p className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest font-bold">{new Date(payment.payment_date).toLocaleDateString('en-IN')}</p>
                     </div>
               </motion.div>
            ))}
         </div>
      </motion.div>
    </div>
  );
}
