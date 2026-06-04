import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const INACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export const useInactivity = () => {
  const { signOut, isPinVerified } = useAuth();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    if (isPinVerified) {
      timerRef.current = setTimeout(() => {
        console.log('Inactivity detected. Logging out...');
        signOut();
      }, INACTIVITY_TIMEOUT);
    }
  };

  useEffect(() => {
    const events = ['mousemove', 'click', 'scroll', 'keypress'];
    
    const handleActivity = () => resetTimer();

    if (isPinVerified) {
      events.forEach(event => window.addEventListener(event, handleActivity));
      resetTimer();
    }

    return () => {
      events.forEach(event => window.removeEventListener(event, handleActivity));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPinVerified]);

  return resetTimer;
};
