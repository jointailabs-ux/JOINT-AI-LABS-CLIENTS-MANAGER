import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Users, 
  Layers, 
  CheckSquare, 
  Wallet, 
  Settings, 
  LogOut, 
  Terminal,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Customers', path: '/customers' },
  { icon: Layers, label: 'Applications', path: '/applications' },
  { icon: CheckSquare, label: 'Task Console', path: '/tasks' },
  { icon: Wallet, label: 'Financials', path: '/financials' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function Shell() {
  const { signOut } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeLabel = navItems.find(item => item.path === location.pathname)?.label || 'System';

  const SidebarContent = () => (
    <>
      <div className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-8 md:mb-10">
          <div className="w-10 h-10 bg-primary/10 border border-primary/20 flex items-center justify-center rounded-xl">
            <Terminal className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-[0.2em] uppercase leading-none text-foreground">JOINT <span className="text-primary">AI LABS</span></h1>
            <span className="text-[10px] text-muted-foreground font-mono tracking-tighter uppercase">v.4.2.0-STABLE</span>
          </div>
        </div>

        <nav className="space-y-1.5 font-heading">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) => cn(
                "group flex items-center gap-3 px-3 py-3 text-[11px] font-semibold transition-all rounded-lg relative overflow-hidden",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn(
                    "w-4 h-4 transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )} />
                  <span className="uppercase tracking-[0.1em]">{item.label}</span>
                  <ChevronRight className={cn(
                    "w-3 h-3 ml-auto opacity-0 transition-all",
                    isActive ? "opacity-100" : "group-hover:opacity-40 group-hover:translate-x-1"
                  )} />
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6 space-y-4">
        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center text-xs font-bold text-primary border border-primary/30 shrink-0">
              A
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold truncate uppercase tracking-widest text-foreground">ADMINISTRATOR</p>
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider truncate">node_01 @ root</p>
            </div>
          </div>
        </div>
        <Button 
          onClick={signOut}
          variant="ghost" 
          className="w-full justify-start text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-lg h-11 px-3 transition-colors group"
        >
          <LogOut className="w-4 h-4 mr-3 shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Logout Session</span>
        </Button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-background text-foreground font-sans selection:bg-primary/30 selection:text-primary">
      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
        <div className="absolute top-[60%] -right-[10%] w-[30%] h-[30%] bg-primary/10 blur-[100px] rounded-full" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 border-r border-border flex-col bg-card/50 backdrop-blur-xl shrink-0 z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 left-0 w-[80%] max-w-sm border-r border-border flex flex-col bg-card z-50 lg:hidden shadow-2xl"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-transparent">
        {/* Header Bar */}
        <header className="h-16 border-b border-white/5 bg-card/30 backdrop-blur-md flex items-center justify-between px-4 lg:px-10 shrink-0 relative z-10">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden text-muted-foreground hover:text-white"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="text-muted-foreground uppercase tracking-widest hidden sm:inline">System_Path //</span>
              <span className="text-primary font-bold uppercase tracking-widest truncate max-w-[150px] sm:max-w-none">{activeLabel}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 lg:gap-8 text-[10px] font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(var(--primary),0.5)] shrink-0" />
              <span className="uppercase tracking-wider hidden sm:inline">Status: Online</span>
              <span className="uppercase tracking-wider sm:hidden">Online</span>
            </div>
            <Separator orientation="vertical" className="h-4 bg-border/50 hidden sm:block" />
            <span className="uppercase tracking-wider hidden sm:inline">Clock: {new Date().toISOString().split('T')[1].slice(0, 8)} UTC</span>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-10 space-y-8 lg:space-y-10">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-2"
            >
              <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tight text-white font-heading">
                {activeLabel} <span className="text-primary">.</span>
              </h1>
              <div className="h-1 w-16 sm:w-20 bg-primary/30" />
              <p className="text-[9px] sm:text-[11px] font-mono text-muted-foreground uppercase tracking-[0.2em] sm:tracking-[0.4em] pt-1 sm:pt-2">
                Operational Command Center // Node_Alpha
              </p>
            </motion.div>
            
            <div className="relative z-10 pb-20">
              <Outlet />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
