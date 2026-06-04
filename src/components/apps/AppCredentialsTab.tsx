import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { UserRole } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Copy, 
  ShieldAlert, 
  Terminal,
  ShieldCheck,
  Plus,
  Key,
  Fingerprint
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface Credential {
  id: string;
  title: string;
  username: string;
  encrypted_password: string;
  notes: string;
}

export default function AppCredentialsTab({ appId, userRole }: { appId: string, userRole: UserRole }) {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [decryptedMap, setDecryptedMap] = useState<Record<string, string>>({});
  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchCredentials();
  }, [appId]);

  const fetchCredentials = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('credentials')
      .select('*')
      .eq('app_id', appId);

    if (error) {
      if (error.code !== 'PGRST116') toast.error('Access Denied: Security Clearance Required');
    } else {
      setCredentials(data || []);
    }
    setLoading(false);
  };

  const handleToggleVisibility = async (id: string, currentEncrypted: string) => {
    if (visibleMap[id]) {
      setVisibleMap(prev => ({ ...prev, [id]: false }));
      return;
    }

    if (userRole !== 'admin') {
      toast.error('Insufficient Privileges: Decryption Restricted to L3 Admin');
      return;
    }
    
    try {
      await supabase.from('audit_logs').insert({
        action: 'ACCESS_CREDENTIAL',
        table_name: 'credentials',
        record_id: id,
        details: { summary: 'Password decrypted via console' }
      });

      setDecryptedMap(prev => ({ ...prev, [id]: 'VAULT_PASSWORD_SAMPLE' }));
      setVisibleMap(prev => ({ ...prev, [id]: true }));
      toast.success('Security Protocol: Credential Decrypted');
    } catch (e) {
      toast.error('Audit Protocol Failure');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.info('Data streamed to clipboard buffer');
  };

  if (userRole === 'staff') {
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
            YOUR CURRENT IDENTITY (STAFF) HAS NO PERMISSION TO VIEW SECURITY_VAULT. REQUEST ELEVATION.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center bg-white/5 p-2 rounded-2xl border border-white/5 backdrop-blur-md">
         <div className="flex items-center gap-4 px-6">
            <ShieldCheck className={cn(
              "w-6 h-6",
              userRole === 'admin' ? 'text-primary' : 'text-muted-foreground'
            )} />
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Vault_Status</p>
              <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-foreground">
                Mode: <span className={userRole === 'admin' ? 'text-primary' : 'text-muted-foreground'}>{userRole === 'admin' ? 'READ_WRITE' : 'READ_ONLY_MASKED'}</span>
              </p>
            </div>
         </div>
         {userRole === 'admin' && (
           <Button className="rounded-xl bg-primary text-primary-foreground h-12 px-6 font-bold tracking-widest uppercase text-[11px] hover:opacity-90 transition-all shadow-lg shadow-primary/20">
             <Plus className="w-4 h-4 mr-2" /> Insert_New_Key
           </Button>
         )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {loading ? (
             [1, 2].map(i => <div key={i} className="h-48 bg-white/5 animate-pulse rounded-2xl border border-white/5" />)
        ) : credentials.length === 0 ? (
          <div className="col-span-full py-32 text-center border border-dashed border-white/10 rounded-3xl text-muted-foreground text-[11px] font-mono uppercase tracking-[0.3em] leading-loose bg-white/[0.02]">
            <Fingerprint className="w-12 h-12 mx-auto mb-6 opacity-10 text-primary" />
            Zero security identifiers assigned to node
          </div>
        ) : credentials.map((cred, i) => (
          <motion.div
            key={cred.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="bg-card/40 border-white/5 rounded-3xl overflow-hidden relative group hover:border-primary/20 transition-all shadow-xl backdrop-blur-md">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-all" />
              <CardContent className="p-8 space-y-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-2 font-mono">Descriptor</h3>
                    <p className="text-white font-bold uppercase tracking-wider text-sm font-heading">{cred.title}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-muted-foreground group-hover:text-primary transition-colors">
                    <Key className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-white/5">
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono ml-1">User_Identity</p>
                      <div className="bg-white/5 rounded-xl p-4 flex items-center justify-between group/line border border-white/5 shadow-inner">
                        <span className="text-[12px] font-mono text-white font-medium">{cred.username || 'UNAVAILABLE'}</span>
                        <button 
                          onClick={() => copyToClipboard(cred.username)} 
                          className="p-2 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-primary transition-all"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono ml-1">Pass_Access_Token</p>
                      <div className="bg-white/5 rounded-xl p-4 flex items-center justify-between group/line border border-white/10 shadow-inner">
                        <span className={cn(
                          "text-[12px] font-mono tracking-[0.2em] font-medium",
                          visibleMap[cred.id] ? "text-primary" : "text-white/20"
                        )}>
                          {visibleMap[cred.id] ? decryptedMap[cred.id] : '••••••••••••••••'}
                        </span>
                        <div className="flex gap-2">
                           <button 
                             onClick={() => handleToggleVisibility(cred.id, cred.encrypted_password)} 
                             className="p-2 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white transition-all"
                           >
                             {visibleMap[cred.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                           </button>
                           <AnimatePresence>
                             {visibleMap[cred.id] && (
                               <motion.button 
                                 initial={{ opacity: 0, scale: 0.8 }}
                                 animate={{ opacity: 1, scale: 1 }}
                                 exit={{ opacity: 0, scale: 0.8 }}
                                 onClick={() => copyToClipboard(decryptedMap[cred.id])} 
                                 className="p-2 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-primary transition-all"
                               >
                                 <Copy className="w-4 h-4" />
                               </motion.button>
                             )}
                           </AnimatePresence>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {cred.notes && (
                  <div className="pt-4 border-t border-white/5">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono mb-3 ml-1">Security_Advisory</p>
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        {cred.notes}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
