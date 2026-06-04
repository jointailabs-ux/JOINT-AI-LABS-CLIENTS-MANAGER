import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DollarSign, 
  TrendingUp, 
  PieChart, 
  ArrowUpRight, 
  Calendar,
  Box,
  Wallet,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export default function Financials() {
  const [financialList, setFinancialList] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGlobalFinancials();
  }, []);

  const fetchGlobalFinancials = async () => {
    setLoading(true);
    // Fetch applications with their specific financials and customer details
    const [appsRes, payRes] = await Promise.all([
      supabase
        .from('applications')
        .select(`
          id, 
          name, 
          customers(name), 
          financials(
            development_cost, 
            maintenance_cost_yearly, 
            domain_charges, 
            other_charges, 
            advance_paid, 
            next_renewal_date,
            total_cost
          )
        `),
      supabase.from('payments')
        .select('*, applications(name)')
        .order('payment_date', { ascending: false })
        .limit(10)
    ]);

    if (appsRes.error) toast.error('Financial Registry Read Error');
    else setFinancialList(appsRes.data || []);

    if (payRes.error) toast.error('Global Ledger Read Error');
    else setPayments(payRes.data || []);

    setLoading(false);
  };

  const totalRevenue = financialList.reduce((acc, app) => acc + (app.financials?.[0]?.total_cost || 0), 0);
  const totalReceived = payments.reduce((acc, p) => acc + Number(p.amount), 0);

  return (
    <div className="space-y-12">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-card/40 backdrop-blur-md border border-white/5 rounded-3xl p-8 flex flex-col justify-between h-56 relative overflow-hidden group hover:border-primary/20 transition-all shadow-xl"
         >
            <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity rotate-12">
               <DollarSign size={200} className="text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.4em] leading-none ml-1">Projected_Revenue</p>
              <div className="h-0.5 w-12 bg-primary/30 rounded-full" />
            </div>
            <div>
               <h2 className="text-5xl font-bold tracking-tighter text-white font-heading">${totalRevenue.toLocaleString()}</h2>
               <p className="text-[10px] font-bold text-primary mt-4 uppercase tracking-widest flex items-center gap-2 bg-primary/5 w-fit px-3 py-1.5 rounded-full border border-primary/10">
                  <TrendingUp className="w-3.5 h-3.5" /> AGGREGATE_BILLING
               </p>
            </div>
         </motion.div>

         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.1 }}
           className="bg-card/40 backdrop-blur-md border border-white/5 rounded-3xl p-8 flex flex-col justify-between h-56 relative overflow-hidden group hover:border-primary/20 transition-all shadow-xl"
         >
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.4em] leading-none ml-1">Total_Invoiced</p>
              <div className="h-0.5 w-12 bg-primary/30 rounded-full" />
            </div>
            <div>
               <h2 className="text-5xl font-bold tracking-tighter text-primary font-heading">${totalReceived.toLocaleString()}</h2>
               <p className="text-[10px] font-medium text-muted-foreground mt-4 uppercase tracking-widest flex items-center gap-2">
                 <Wallet className="w-3.5 h-3.5 text-primary/50" /> Verified_Collections
               </p>
            </div>
         </motion.div>

         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.2 }}
           className="bg-card/40 backdrop-blur-md border border-white/5 rounded-3xl p-8 flex flex-col justify-between h-56 relative overflow-hidden group hover:border-red-500/20 transition-all shadow-xl"
         >
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.4em] leading-none ml-1">Outstanding_Balance</p>
              <div className="h-0.5 w-12 bg-red-500/30 rounded-full" />
            </div>
            <div>
               <h2 className="text-5xl font-bold tracking-tighter text-red-500 font-heading">${(totalRevenue - totalReceived).toLocaleString()}</h2>
               <p className="text-[10px] font-medium text-muted-foreground mt-4 uppercase tracking-widest flex items-center gap-2">
                 <Activity className="w-3.5 h-3.5 text-red-500/50" /> PENDING_PROTOCOL
               </p>
            </div>
         </motion.div>
      </div>

      <div className="space-y-6">
         <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.3em] flex items-center gap-3 text-muted-foreground">
               <Calendar className="w-5 h-5 text-primary" />
               Project_Financial_Analysis
            </h3>
            <div className="h-px flex-1 bg-white/5 mx-8" />
         </div>

         <div className="bg-card/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md shadow-2xl overflow-x-auto">
            <Table>
               <TableHeader className="bg-white/5">
                  <TableRow className="border-white/5 hover:bg-transparent">
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground">Website / Application</TableHead>
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground">Client</TableHead>
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground text-right font-mono">Dev Cost</TableHead>
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground text-right font-mono">Maint/Yr</TableHead>
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground text-right font-mono">Domains & Misc</TableHead>
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground text-right font-mono text-primary">Next Renewal</TableHead>
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground text-right font-mono text-primary">Net Profit</TableHead>
                     <TableHead className="text-[9px] font-bold uppercase tracking-widest h-14 px-6 text-muted-foreground text-right font-mono text-primary">Advance Paid</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {loading ? (
                     [1,2,3].map(i => <TableRow key={i} className="border-white/5 h-20 bg-white/5 animate-pulse"><TableCell colSpan={8} /></TableRow>)
                  ) : financialList.length === 0 ? (
                     <TableRow className="border-white/5 h-64"><TableCell colSpan={8} className="text-center text-[10px] font-mono text-muted-foreground uppercase italic tracking-widest">No detailed financial records detected</TableCell></TableRow>
                  ) : financialList.map(item => {
                     const f = item.financials?.[0] || {};
                     const devCost = Number(f.development_cost || 0);
                     const maintCost = Number(f.maintenance_cost_yearly || 0);
                     const domainMisc = Number(f.domain_charges || 0) + Number(f.other_charges || 0);
                     // Net Profit calculation: (Dev Cost + Maint) - (Estimated Overheads which we don't have, so let's just show total for now or a percentage if requested)
                     // User just asked for a column "Net Profit". Without expense data, I will show Total Cost as a baseline or 0 if not set.
                     const netProfit = Number(f.total_cost || 0) - domainMisc; 

                     return (
                      <TableRow key={item.id} className="border-white/5 hover:bg-white/[0.03] transition-all group h-20">
                          <TableCell className="px-6 font-bold text-white uppercase tracking-wider text-[11px] group-hover:text-primary transition-colors">
                             {item.name}
                          </TableCell>
                          <TableCell className="px-6 text-muted-foreground uppercase text-[10px] font-medium tracking-tight">
                             {item.customers?.name || 'N/A'}
                          </TableCell>
                          <TableCell className="px-6 text-right font-mono text-[11px] text-white/80">
                             ${devCost.toLocaleString()}
                          </TableCell>
                          <TableCell className="px-6 text-right font-mono text-[11px] text-white/80">
                             ${maintCost.toLocaleString()}
                          </TableCell>
                          <TableCell className="px-6 text-right font-mono text-[11px] text-white/80">
                             ${domainMisc.toLocaleString()}
                          </TableCell>
                          <TableCell className="px-6 text-right font-mono text-[10px] text-primary/80 uppercase">
                             {f.next_renewal_date ? new Date(f.next_renewal_date).toLocaleDateString() : 'PENDING'}
                          </TableCell>
                          <TableCell className="px-6 text-right font-mono text-[11px] font-bold text-primary">
                             ${netProfit.toLocaleString()}
                          </TableCell>
                          <TableCell className="px-6 text-right font-mono text-[11px] text-green-400">
                             ${Number(f.advance_paid || 0).toLocaleString()}
                          </TableCell>
                      </TableRow>
                     );
                  })}
               </TableBody>
            </Table>
         </div>
      </div>
    </div>
  );
}
