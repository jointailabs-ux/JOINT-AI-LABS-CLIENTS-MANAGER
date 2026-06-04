import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  ShieldCheck, 
  User, 
  Terminal, 
  Lock, 
  Activity, 
  ShieldAlert,
  Database,
  Cpu,
  Monitor
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export default function Settings() {
  const [pin, setPin] = useState('');

  const handleUpdatePin = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Security Protocol: PIN rotation requested');
    setPin('');
  };

  return (
    <div className="max-w-4xl space-y-16">
      {/* Profile Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-4">
            <User className="w-5 h-5 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-muted-foreground">Identity_Context</h2>
           </div>
           <div className="h-px flex-1 bg-white/5 mx-8" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1 font-bold">Designation</Label>
                <div className="p-5 rounded-2xl bg-card border border-white/5 text-white font-bold uppercase tracking-widest text-sm shadow-xl backdrop-blur-md">
                  ROOT_ADMINISTRATOR
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1 font-bold">Network Identity</Label>
                <div className="p-5 rounded-2xl bg-card border border-white/5 text-primary font-mono text-xs shadow-xl backdrop-blur-md">
                  admin@jointailabs.internal
                </div>
              </div>
           </div>
           
           <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1 font-bold">Clearance_Level</Label>
                <div className="p-5 rounded-2xl bg-card border border-white/5 flex items-center justify-between shadow-xl backdrop-blur-md">
                   <span className="text-white font-bold uppercase tracking-widest text-sm">SUPER_ADMIN</span>
                   <ShieldCheck className="w-5 h-5 text-primary shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1 font-bold">Assigned_Node</Label>
                <div className="p-5 rounded-2xl bg-card border border-white/5 text-muted-foreground font-mono text-xs uppercase tracking-wider shadow-xl backdrop-blur-md">
                   JOINT-AI-01 // Primary_Vault
                </div>
              </div>
           </div>
        </div>
      </motion.section>

      {/* Security Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-4">
            <Lock className="w-5 h-5 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-muted-foreground">Security_Protocol</h2>
           </div>
           <div className="h-px flex-1 bg-white/5 mx-8" />
        </div>

        <Card className="bg-card/40 border-white/5 rounded-3xl overflow-hidden max-w-md shadow-2xl backdrop-blur-md">
           <CardHeader className="bg-white/5 p-8 border-b border-white/5">
              <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-white font-heading">Master PIN Rotation</CardTitle>
              <CardDescription className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mt-2 font-bold">
                Used for initial terminal entry gate
              </CardDescription>
           </CardHeader>
           <CardContent className="p-8 space-y-8">
              <form onSubmit={handleUpdatePin} className="space-y-6">
                 <div className="space-y-3">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1 font-bold">Current Identity PIN</Label>
                    <Input 
                       type="password" 
                       placeholder="••••" 
                       className="bg-white/5 border-white/5 rounded-xl h-12 tracking-[1.5em] text-center focus:border-primary/30"
                    />
                 </div>
                 <div className="space-y-3">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono ml-1 font-bold">New Protocol Key</Label>
                    <Input 
                       type="password" 
                       value={pin}
                       onChange={e => setPin(e.target.value)}
                       placeholder="••••" 
                       className="bg-white/5 border-white/10 rounded-xl h-12 tracking-[1.5em] text-center focus:border-primary/50"
                    />
                 </div>
                 <Button className="w-full bg-primary text-primary-foreground hover:opacity-90 rounded-xl uppercase font-bold tracking-widest h-12 shadow-lg shadow-primary/20">Commit_Rotation</Button>
              </form>
           </CardContent>
        </Card>
      </motion.section>

      {/* System Status Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-4">
            <Activity className="w-5 h-5 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-muted-foreground">System_Vitals</h2>
           </div>
           <div className="h-px flex-1 bg-white/5 mx-8" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-card/40 backdrop-blur-md p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center space-y-4 hover:border-primary/20 transition-all shadow-xl group">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                 <Database className="w-6 h-6 text-primary/50 group-hover:text-primary transition-colors" />
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Database_IO</span>
                <p className="text-[11px] font-mono text-primary uppercase font-bold">Operational // 0.04ms</p>
              </div>
           </div>
           <div className="bg-card/40 backdrop-blur-md p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center space-y-4 hover:border-primary/20 transition-all shadow-xl group">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                 <Cpu className="w-6 h-6 text-primary/50 group-hover:text-primary transition-colors" />
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Node_Load</span>
                <p className="text-[11px] font-mono text-muted-foreground uppercase font-bold text-white">Load_Level: 0.12 avg</p>
              </div>
           </div>
           <div className="bg-card/40 backdrop-blur-md p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center space-y-4 hover:border-primary/20 transition-all shadow-xl group relative">
              <div className="w-1.5 h-1.5 rounded-full bg-primary absolute top-4 right-4 animate-pulse shadow-[0_0_10px_rgba(var(--primary),0.8)]" />
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                 <Monitor className="w-6 h-6 text-primary/50 group-hover:text-primary transition-colors" />
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Client_Link</span>
                <p className="text-[11px] font-mono text-muted-foreground uppercase font-bold text-white uppercase italic">Secure_WebSocket_Active</p>
              </div>
           </div>
        </div>
      </motion.section>
    </div>
  );
}
