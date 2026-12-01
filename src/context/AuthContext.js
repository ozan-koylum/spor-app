
import { createContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let authEventReceived = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!active) return;

        if (event === 'INITIAL_SESSION') return;

        authEventReceived = true;
        setSession(newSession);
      }
    );

    async function initialize() {
      try {
        const { data, error } =
          await supabase.auth.getSession();

        if (!active) return;

        if (error) {
          console.log('Oturum hatası:', error.message);
        } else if (!authEventReceived) {
          setSession(data.session);
        }
      } catch (error) {
        console.log('Beklenmeyen hata:', error.message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;

  return (
    <AuthContext.Provider
      value={{ session, user, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}
