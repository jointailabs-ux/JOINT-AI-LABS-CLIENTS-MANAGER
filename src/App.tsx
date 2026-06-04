import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { useInactivity } from '@/hooks/useInactivity';
import { Toaster } from '@/components/ui/sonner';

// Pages (to be created)
import Dashboard from '@/pages/Dashboard';
import Customers from '@/pages/Customers';
import Applications from '@/pages/Applications';
import ApplicationDetail from '@/pages/ApplicationDetail';
import Tasks from '@/pages/Tasks';
import Financials from '@/pages/Financials';
import Settings from '@/pages/Settings';
import PinGate from '@/pages/PinGate';
import Shell from '@/components/layout/Shell';

const AppRoutes = () => {
  const { isPinVerified, loading } = useAuth();
  useInactivity();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-950 text-zinc-400">
        <div className="animate-pulse">Initializing JOINT AI LABS...</div>
      </div>
    );
  }

  // Gate: PIN Entry
  if (!isPinVerified) {
    return <PinGate />;
  }

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/applications/:id" element={<ApplicationDetail />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/financials" element={<Financials />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </Router>
    </AuthProvider>
  );
}
