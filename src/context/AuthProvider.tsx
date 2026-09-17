import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AuthUser } from '../services/authService';
import { AuthContext, AuthContextValue } from './AuthContext';
import { authService } from '../services/authService';

interface Props {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<Props> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    try {
      unsubscribe = authService.onAuthStateChanged((u) => {
        setUser(u);
        setLoading(false);
      });
    } catch {
      setLoading(false);
    }
    unsubscribeRef.current = unsubscribe;
    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    const u = await authService.signUpWithEmail(email, password, name);
    setUser(u);
    return u;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const u = await authService.signInWithEmail(email, password);
    setUser(u);
    return u;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const u = await authService.signInWithGoogle();
    setUser(u);
    return u;
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
  }, []);

  const sendPasswordResetEmail = useCallback(async (email: string) => {
    await authService.sendPasswordResetEmail(email);
  }, []);

  const deleteAccount = useCallback(async (password?: string) => {
    await authService.deleteAccount(password);
    setUser(null);
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    isAuthenticated: !!user,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    sendPasswordResetEmail,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
