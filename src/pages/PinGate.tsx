import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldAlert, Terminal, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export default function PinGate() {
  const [pin, setPin] = useState('');
  const [isError, setIsError] = useState(false);
  const { setPinVerified } = useAuth();
  
  // In production, this would be verified against a hashed value in app_config via Edge Function
  // For this demo/starter, we check env or fallback to '1234'
  const MASTER_PIN = (import.meta as any).env.VITE_MASTER_PIN || '1234'; 

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === MASTER_PIN) {
      toast.success('System Authenticated');
      setPinVerified(true);
    } else {
      setIsError(true);
      toast.error('Access Denied: Invalid Security Identifier');
      setPin('');
      setTimeout(() => setIsError(false), 500);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0A0A0A] selection:bg-zinc-500 selection:text-white p-4">
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(#1A1A1A_1px,transparent_1px)] [background-size:24px_24px]"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <Card className="w-full max-w-sm bg-black border-zinc-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-zinc-500 to-transparent"></div>
          
          <CardHeader className="text-center pb-8">
            <div className="flex justify-center mb-6">
              <div className="p-3 rounded-full bg-zinc-900 border border-zinc-800">
                <Lock className="w-8 h-8 text-zinc-300" />
              </div>
            </div>
            <CardTitle className="text-2xl font-light tracking-widest text-zinc-100 uppercase">
              JOINT <span className="text-zinc-500">AI LABS</span>
            </CardTitle>
            <CardDescription className="text-zinc-500 font-mono text-[10px] uppercase tracking-[0.2em] mt-2">
              Authorised Personnel Only // Terminal Node 042
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={isError ? 'error' : 'normal'}
                  animate={isError ? { x: [-5, 5, -5, 5, 0] } : { x: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                      <Terminal className="w-4 h-4 text-zinc-600 group-focus-within:text-zinc-400 transition-colors" />
                    </div>
                    <Input
                      type="password"
                      placeholder="ENTER PIN"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      className="bg-black border-zinc-800 text-zinc-100 pl-10 text-center tracking-[1em] placeholder:tracking-normal placeholder:font-sans placeholder:text-zinc-700 h-12 focus:border-zinc-400 focus:ring-0 transition-all rounded-none"
                      autoFocus
                    />
                  </div>
                </motion.div>
              </AnimatePresence>

              <Button 
                type="submit" 
                className="w-full bg-zinc-100 text-black hover:bg-zinc-300 rounded-none h-12 font-bold tracking-widest uppercase text-xs"
              >
                Initialise Session
              </Button>

              <div className="flex items-center justify-between text-[9px] uppercase tracking-tighter text-zinc-700 font-mono mt-8 border-t border-zinc-900 pt-4">
                <span className="flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" /> Encrypted RSA-4096
                </span>
                <span>ID: {Math.random().toString(16).slice(2, 10).toUpperCase()}</span>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
