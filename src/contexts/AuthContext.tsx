import React, { createContext, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  isPinVerified: boolean;
  setPinVerified: (verified: boolean) => void;
  loading: boolean;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPinVerified, setIsPinVerified] = useState<boolean>(() => {
    return sessionStorage.getItem('forge_pin_verified') === 'true';
  });
  const [loading, setLoading] = useState(false); // No longer loading auth session

  const handleSetPinVerified = (verified: boolean) => {
    setIsPinVerified(verified);
    if (verified) {
      sessionStorage.setItem('forge_pin_verified', 'true');
    } else {
      sessionStorage.removeItem('forge_pin_verified');
    }
  };

  const signOut = () => {
    handleSetPinVerified(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isPinVerified,
        setPinVerified: handleSetPinVerified,
        loading,
        signOut
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
