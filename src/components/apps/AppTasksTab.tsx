import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Clock, Calendar, MessageSquare, AlertCircle, ChevronDown, ChevronUp, Send, User, Activity } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string;
  profiles?: { full_name: string };
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  profiles: { full_name: string, role: string };
}

export default function AppTasksTab({ appId }: { appId: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchTasks();
  }, [appId]);

  const fetchTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*, profiles(full_name)')
      .eq('app_id', appId)
      .order('due_date', { ascending: true });

    if (error) toast.error('Ops Protocol: Task retrieval failed');
    else setTasks(data || []);
    setLoading(false);
  };

  const fetchComments = async (taskId: string) => {
    const { data, error } = await supabase
      .from('task_comments')
      .select('*, profiles(full_name, role)')
      .eq('task_id', taskId)
      .order('created_at', { ascending: false });

    if (error) toast.error('Comm Link: Data dropped');
    else setComments(prev => ({ ...prev, [taskId]: data || [] }));
  };

  const toggleExpand = (taskId: string) => {
    if (expandedTask === taskId) {
      setExpandedTask(null);
    } else {
      setExpandedTask(taskId);
      if (!comments[taskId]) fetchComments(taskId);
    }
  };

  const handlePostComment = async (taskId: string) => {
    if (!newComment.trim()) return;

    const { data, error } = await supabase
      .from('task_comments')
      .insert({ task_id: taskId, content: newComment })
      .select('*, profiles(full_name, role)');

    if (error) toast.error('Comm Link: Transmission failed');
    else {
      setComments(prev => ({
        ...prev,
        [taskId]: [data[0], ...(prev[taskId] || [])]
      }));
      setNewComment('');
      toast.success('System: Log entry committed');
    }
  };

  return (
    <div className="space-y-6">
      {loading ? (
        [1,2].map(i => <div key={i} className="h-24 bg-white/5 animate-pulse rounded-2xl border border-white/5" />)
      ) : tasks.length === 0 ? (
        <div className="py-32 text-center border border-dashed border-white/10 rounded-3xl text-muted-foreground text-[11px] font-mono uppercase tracking-[0.3em] leading-loose bg-white/[0.02]">
          <Activity className="w-12 h-12 mx-auto mb-6 opacity-10 text-primary" />
          Deployment buffer empty: No operations tracked on this node
        </div>
      ) : tasks.map((task, idx) => (
        <motion.div 
          key={task.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="rounded-2xl border border-white/5 bg-card/40 backdrop-blur-md overflow-hidden transition-all hover:border-primary/20 shadow-xl"
        >
          <div 
            onClick={() => toggleExpand(task.id)}
            className="p-6 flex items-center justify-between cursor-pointer hover:bg-white/[0.03] transition-all"
          >
            <div className="flex items-center gap-6">
              <div className={cn(
                "w-1.5 h-12 rounded-full shadow-[0_0_10px_rgba(var(--color),0.5)]",
                task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-primary/40'
              )} />
              <div>
                <div className="flex items-center gap-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-heading">{task.title}</h3>
                  <Badge variant="outline" className={cn(
                    "rounded-full text-[10px] h-6 font-bold px-3 border uppercase tracking-widest",
                    task.status === 'completed' ? 'bg-primary/10 text-primary border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.1)]' : 
                    task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                    'bg-white/5 text-muted-foreground border-white/10'
                  )}>
                    {task.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-6 mt-2">
                   <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      <Calendar className="w-3.5 h-3.5 text-primary/50" /> {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'NO_DEADLINE'}
                   </div>
                   <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      <User className="w-3.5 h-3.5 text-primary/50" /> <span className="text-[10px] opacity-60">ASSIGNED_TO:</span> {task.profiles?.full_name || 'UNASSIGNED'}
                   </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-8">
               <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-bold uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  <MessageSquare className="w-3.5 h-3.5 text-primary/50" /> {comments[task.id]?.length || '0'}
               </div>
               <div className="p-2 rounded-full hover:bg-white/5 text-muted-foreground transition-all">
                {expandedTask === task.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
               </div>
            </div>
          </div>

          <AnimatePresence>
            {expandedTask === task.id && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-white/5 bg-white/[0.02]"
              >
                <div className="p-8 space-y-10">
                  <div className="bg-white/5 p-6 rounded-2xl border-l-[3px] border-primary shadow-inner">
                      <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3 ml-1">Internal_Description</h4>
                      <p className="text-sm text-foreground leading-relaxed italic font-medium">{task.description || 'No detailed log provided for this operation node.'}</p>
                  </div>

                  <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-foreground uppercase tracking-[0.2em]">Comm_Channel</h4>
                        <div className="h-px flex-1 bg-white/5 mx-8" />
                      </div>
                      
                      <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                        <AnimatePresence initial={false}>
                          {(comments[task.id] || []).length === 0 ? (
                            <div className="py-12 text-center text-[10px] font-mono text-muted-foreground uppercase tracking-widest opacity-40">
                              No transmissions logged in channel
                            </div>
                          ) : (
                            (comments[task.id] || []).map((comment, i) => (
                              <motion.div 
                                key={comment.id}
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col gap-2"
                              >
                                  <div className="flex items-center justify-between px-1">
                                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
                                      {comment.profiles?.full_name} <span className="opacity-40 text-muted-foreground ml-2 font-mono">[{comment.profiles?.role}]</span>
                                    </span>
                                    <span className="text-[9px] font-mono text-muted-foreground uppercase opacity-50">
                                      {new Date(comment.created_at).toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="bg-card/60 backdrop-blur-md p-4 text-[13px] text-foreground border border-white/5 rounded-2xl shadow-sm leading-relaxed">
                                    {comment.content}
                                  </div>
                              </motion.div>
                            ))
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="flex gap-4 pt-4 sticky bottom-0 bg-transparent backdrop-blur-sm">
                        <textarea 
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="TRANSMIT SECURE MESSAGE..."
                            className="flex-1 bg-card border border-white/10 rounded-2xl text-[12px] font-medium p-4 text-foreground focus:border-primary/50 outline-none placeholder:text-muted-foreground/30 transition-all shadow-xl min-h-[56px] max-h-[120px]"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handlePostComment(task.id);
                              }
                            }}
                        />
                        <Button 
                            onClick={() => handlePostComment(task.id)}
                            disabled={!newComment.trim()}
                            className="bg-primary text-primary-foreground rounded-2xl hover:opacity-90 h-14 px-8 shadow-lg shadow-primary/20 transition-all font-bold uppercase tracking-widest text-[11px]"
                        >
                            <Send className="w-4 h-4" />
                        </Button>
                      </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
