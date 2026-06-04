import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  Layers, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  TrendingUp,
  Activity,
  ArrowUpRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const stats = [
  { label: 'Network Clients', value: '1,284', icon: Users, trend: '+12%', positive: true },
  { label: 'Active Deployments', value: '342', icon: Layers, trend: '+3%', positive: true },
  { label: 'Resolved Operations', value: '8,921', icon: CheckCircle2, trend: '+18.4%', positive: true },
  { label: 'Pending Response', value: '14', icon: Clock, trend: '-2', positive: false },
];

export default function Dashboard() {
  return (
    <div className="space-y-12">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
          >
            <Card className="bg-card/40 border-white/5 rounded-2xl overflow-hidden group hover:border-primary/30 transition-all hover:bg-card/60 backdrop-blur-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 p-6">
                <CardTitle className="text-[11px] font-bold tracking-[0.15em] uppercase text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <div className="p-2 bg-white/5 rounded-lg group-hover:bg-primary/10 transition-colors">
                  <stat.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="text-4xl font-bold tracking-tight text-white mb-3 font-heading">{stat.value}</div>
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider",
                    stat.positive ? 'bg-primary/10 text-primary' : 'bg-red-500/10 text-red-400'
                  )}>
                    <TrendingUp className={cn("w-3 h-3", !stat.positive && "rotate-180")} />
                    {stat.trend}
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">Growth Cycle</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Feed / Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3 text-white">
                <Activity className="w-5 h-5 text-primary" />
                System <span className="text-primary/60">Journal</span>
              </h2>
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Real-time operation analysis</p>
            </div>
            <button className="text-[10px] font-bold text-muted-foreground hover:text-primary uppercase tracking-[0.2em] transition-all flex items-center gap-2 group border border-white/5 px-4 py-2 rounded-full hover:bg-primary/5">
              Access Full Log <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
          
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((_, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + (i * 0.05) }}
                className="group p-5 bg-white/5 border border-white/5 hover:border-primary/20 hover:bg-white/[0.08] transition-all rounded-2xl flex items-center gap-5 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-card border border-white/5 flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                    <span className="text-primary font-bold uppercase tracking-tight mr-2">LOG_ENTRY_{i+1024}:</span> 
                    Vault authorization granted for <span className="text-white underline decoration-primary/20 transition-all group-hover:decoration-primary/50">Production_System_01</span>
                  </p>
                  <p className="text-[10px] font-mono text-muted-foreground uppercase mt-1 tracking-widest flex items-center gap-3">
                    <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {i * 2}m ago</span>
                    <span className="flex items-center gap-1.5"><Activity className="w-3 h-3" /> node_master_01</span>
                  </p>
                </div>
                <Badge variant="outline" className="text-[9px] font-bold border-primary/20 text-primary uppercase h-6 px-3 bg-primary/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                  SECURE_PROTOCOL
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Notifications / Alerts */}
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3 text-white">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Critical <span className="text-red-500/60">Alerts</span>
            </h2>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Priority task queue</p>
          </div>

          <div className="space-y-4">
             <Card className="bg-red-500/5 border-red-500/20 rounded-2xl overflow-hidden group shadow-lg shadow-red-500/5 transition-all hover:bg-red-500/10">
                <CardHeader className="p-6 pb-2">
                  <CardTitle className="text-[10px] text-red-400 font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 animate-pulse" /> P_ALFA_SECURITY
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2 space-y-4">
                  <p className="text-sm text-zinc-100 font-medium leading-relaxed">System backbone certificate for <span className="text-red-400 font-bold">CORE_CLUSTER</span> requires rotation.</p>
                  <Button className="w-full bg-red-500 hover:bg-red-400 text-white font-bold uppercase text-[10px] tracking-widest h-10 rounded-xl">
                    INITIATE_OVERRIDE
                  </Button>
                </CardContent>
             </Card>

             {[1, 2].map((_, i) => (
               <Card key={i} className="bg-white/5 border-white/5 rounded-2xl overflow-hidden group hover:bg-white/[0.08] transition-all">
                  <CardHeader className="p-6 pb-2">
                    <CardTitle className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
                      Advisory_Note
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 pt-2">
                    <p className="text-sm text-zinc-300 font-medium leading-relaxed">Node <span className="text-primary/70 font-mono">AP-EAST-1</span> reporting increased latency in query execution.</p>
                    <div className="mt-4 flex items-center justify-between text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                      <span>Latency: 42ms</span>
                      <span className="text-primary font-bold">MONITORING</span>
                    </div>
                  </CardContent>
               </Card>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}
