import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Box,
  User,
  ArrowUpRight,
  Activity,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

interface GlobalTask {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string;
  demo_date?: string;
  progress_details?: string;
  app_id: string;
  applications: { name: string };
  profiles: { full_name: string };
}

export default function Tasks() {
  const [tasks, setTasks] = useState<GlobalTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchGlobalTasks();
  }, []);

  const fetchGlobalTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*, applications(name), profiles(full_name)')
      .order('due_date', { ascending: true });

    if (error) toast.error('Ops Ledger: Data dropped');
    else setTasks(data || []);
    setLoading(false);
  };

  const filteredTasks = tasks.filter(t => filter === 'all' ? true : t.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white/5 p-2 rounded-2xl border border-white/5 backdrop-blur-md">
        <div className="inline-flex bg-card/60 rounded-xl border border-white/5 p-1.5 p-1 gap-1">
           {['all', 'pending', 'in-progress', 'completed'].map((f) => (
             <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-6 py-2 text-[10px] font-bold uppercase tracking-[0.2em] transition-all rounded-lg",
                  filter === f 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
             >
                {f}
             </button>
           ))}
        </div>
        
        <div className="px-6 text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-3">
           <Activity className="w-4 h-4 text-primary" />
           Ops_Registry :: {filteredTasks.length} Active Protocol{filteredTasks.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="bg-card/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md divide-y divide-white/5">
        {loading ? (
          [1,2,3,4].map(i => <div key={i} className="h-24 bg-white/5 animate-pulse" />)
        ) : filteredTasks.length === 0 ? (
          <div className="p-32 text-center text-[11px] font-mono text-muted-foreground uppercase tracking-widest italic bg-white/[0.02]">
             <Activity className="w-10 h-10 text-primary/10 mx-auto mb-4" />
             No active operations matching protocol
          </div>
        ) : filteredTasks.map((task, i) => (
          <motion.div 
            key={task.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-6 flex items-center gap-8 hover:bg-white/[0.03] transition-all group relative cursor-pointer"
          >
             <div className="flex flex-col items-center justify-center min-w-[100px] border-r border-white/5 pr-8">
                <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1 font-bold">Due_Date</div>
                <div className="text-[11px] font-mono text-foreground uppercase tracking-tighter px-3 py-1 bg-white/5 rounded-lg border border-white/5 shadow-inner mb-2">
                  {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'OPEN_LEAD'}
                </div>
                <div className="text-[10px] font-mono text-primary/60 uppercase tracking-widest mb-1 font-bold">Demo_Date</div>
                <div className="text-[11px] font-mono text-primary uppercase tracking-tighter px-3 py-1 bg-primary/5 rounded-lg border border-primary/10">
                  {task.demo_date ? new Date(task.demo_date).toLocaleDateString() : 'NOT_SET'}
                </div>
             </div>
             
             <div className="flex-1 min-w-0">
                <div className="flex items-center gap-4">
                   <h3 className="text-white font-bold uppercase text-sm truncate tracking-wider font-heading group-hover:text-primary transition-colors">{task.title}</h3>
                   <Badge variant="outline" className={cn(
                      "text-[9px] font-bold uppercase h-5 px-3 tracking-widest rounded-full transition-all",
                      task.priority === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-muted/30 text-muted-foreground border-white/5'
                   )}>
                      {task.priority}
                   </Badge>
                </div>
                {task.progress_details && (
                   <p className="text-[10px] text-muted-foreground italic mt-1 line-clamp-1">
                     PROG_UPDATE: {task.progress_details}
                   </p>
                )}
                <div className="flex items-center gap-6 mt-2">
                   <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground/80 transition-all">
                      <Box className="w-3.5 h-3.5 text-primary/50" /> 
                      <Link to={`/applications/${task.app_id}`} className="hover:text-primary transition-all">
                        {task.applications?.name}
                      </Link>
                   </div>
                   <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground/80 transition-all">
                      <User className="w-3.5 h-3.5 text-primary/50" /> {task.profiles?.full_name || 'UNASSIGNED'}
                   </div>
                </div>
             </div>

             <div className="flex items-center gap-10">
                <div className={cn(
                   "text-[10px] font-bold uppercase tracking-[0.14em] px-4 py-1.5 rounded-xl border transition-all",
                   task.status === 'completed' ? 'bg-primary/10 text-primary border-primary/20' : 
                   task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                   'bg-white/5 text-muted-foreground border-white/10'
                )}>
                   {task.status}
                </div>
                
                <Link to={`/applications/${task.app_id}`} className="opacity-0 group-hover:opacity-100 transition-all">
                   <Button size="icon" variant="ghost" className="h-10 w-10 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-xl">
                      <ArrowUpRight className="w-5 h-5" />
                   </Button>
                </Link>
             </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
