'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface AuthContextType {
  isLoggedIn: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedAuth = sessionStorage.getItem('anugerah-auth');
      if (storedAuth === 'true') {
        setIsLoggedIn(true);
      }
    } catch (error) {
      console.error("Could not read from sessionStorage", error);
    }
    setIsLoading(false);
  }, []);
  
  const login = async (password: string): Promise<boolean> => {
    // This is a simplified, insecure login for demonstration purposes.
    // In a real application, you would call a backend API to verify credentials.
    // For this example, we'll fetch the password from a server action.
    const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
    });
    
    if (res.ok) {
        setIsLoggedIn(true);
        try {
            sessionStorage.setItem('anugerah-auth', 'true');
        } catch (error) {
            console.error("Could not write to sessionStorage", error);
        }
        return true;
    }
    return false;
  };

  const logout = () => {
    setIsLoggedIn(false);
    try {
        sessionStorage.removeItem('anugerah-auth');
    } catch (error) {
        console.error("Could not remove from sessionStorage", error);
    }
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
