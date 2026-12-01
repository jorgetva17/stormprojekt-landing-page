import React, { useEffect, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';

export const AdminPage: React.FC = () => {
  const [checking, setChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Impede indexação da rota /admin em buscadores (Google, Bing, etc.)
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = 'Acesso Restrito | Storm Projekt Admin';
    return () => {
      document.head.removeChild(meta);
      document.title = prevTitle;
    };
  }, []);

  const verifyAdminSession = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setIsAuthorized(false);
      setChecking(false);
      return;
    }

    setChecking(true);
    try {
      // Valida sessão diretamente no servidor Supabase (getUser valida o JWT)
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setIsAuthorized(false);
        setAdminEmail('');
        return;
      }

      const { data: adminRow, error: adminErr } = await supabase
        .from('admin_users')
        .select('user_id, email')
        .eq('user_id', user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        await supabase.auth.signOut();
        setIsAuthorized(false);
        setAuthError('Conta autenticada sem permissão administrativa.');
        return;
      }

      setAdminEmail(adminRow.email || user.email || '');
      setIsAuthorized(true);
      setAuthError(null);
    } catch {
      setIsAuthorized(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    verifyAdminSession();

    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthorized(false);
        setAdminEmail('');
      }
    });

    return () => subscription.unsubscribe();
  }, [verifyAdminSession]);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthorized(false);
    setAdminEmail('');
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-storm-950 flex flex-col items-center justify-center text-slate-300 gap-3">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        <span className="text-xs uppercase font-accent tracking-widest text-slate-400">
          Verificando acesso seguro...
        </span>
      </div>
    );
  }

  if (!isAuthorized) {
    return <AdminLogin onSuccess={verifyAdminSession} externalError={authError} />;
  }

  return <AdminDashboard adminEmail={adminEmail} onLogout={handleLogout} />;
};
