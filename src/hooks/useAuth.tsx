import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  userRole: 'admin' | 'collector' | null;
  displayName: string | null;
  /** When set, this staff member only sees orders for this shop. */
  allowedLocation: string | null;
  /** True once the signed-in staff member's details have loaded. */
  profileLoaded: boolean;
  signInWithPin: (pin: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<'admin' | 'collector' | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [allowedLocation, setAllowedLocation] = useState<string | null>(null);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  // Session keepalive - refresh every 10 minutes to prevent timeout
  useEffect(() => {
    if (!session) return;

    const REFRESH_INTERVAL = 10 * 60 * 1000; // 10 minutes

    const refreshSession = async () => {
      try {
        const { error } = await supabase.auth.refreshSession();
        if (error) {
          console.error('Session refresh failed:', error);
        }
      } catch (error) {
        console.error('Session refresh error:', error);
      }
    };

    // Periodic refresh while app is open
    const intervalId = setInterval(refreshSession, REFRESH_INTERVAL);

    // Refresh when tab becomes visible again
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshSession();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [session]);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        // Defer fetching user data with setTimeout to avoid deadlock
        if (session?.user) {
          setTimeout(() => {
            fetchUserData(session.user.id);
          }, 0);
        } else {
          setUserRole(null);
          setDisplayName(null);
          setAllowedLocation(null);
          setProfileUserId(null);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserData(session.user.id);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserData = async (userId: string) => {
    try {
      // Fetch role
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();
      
      if (roleData) {
        setUserRole(roleData.role as 'admin' | 'collector');
      }

      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('display_name, allowed_location')
        .eq('user_id', userId)
        .single();
      
      if (profileData) {
        setDisplayName(profileData.display_name);
      }
      setAllowedLocation(profileData?.allowed_location ?? null);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setProfileUserId(userId);
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          display_name: displayName
        }
      }
    });
    
    return { error: error as Error | null };
  };

  const signInWithPin = async (pin: string) => {
    // Must match the account the pin-login function creates for a PIN
    const credentials = {
      email: `pin-${pin}@pin.buzzybee.co.uk`,
      password: `buzzybee-pin-${pin}`,
    };

    let { error } = await supabase.auth.signInWithPassword(credentials);
    if (error) {
      // First use of this PIN: set its account up, then sign in again
      const { error: setupError } = await supabase.functions.invoke('pin-login', { body: { pin } });
      if (setupError) {
        const status = (setupError as any)?.context?.status;
        return { error: new Error(status === 401 ? 'Wrong PIN' : 'Could not sign in. Please try again.') };
      }
      ({ error } = await supabase.auth.signInWithPassword(credentials));
    }

    return { error: error ? new Error('Could not sign in. Please try again.') : null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setUserRole(null);
    setDisplayName(null);
    setAllowedLocation(null);
    setProfileUserId(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      isLoading,
      userRole,
      displayName,
      allowedLocation,
      profileLoaded: !!user && profileUserId === user.id,
      signInWithPin,
      signUp,
      signIn,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
