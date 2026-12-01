import React, { useState } from 'react';
import { Lock, Mail, KeyRound, ShieldAlert, ArrowLeft, Loader2, Eye, EyeOff, Zap } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AdminLoginProps {
  onSuccess: () => void;
  externalError?: string | null;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, externalError }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(externalError || null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!supabase || !isSupabaseConfigured) {
      setError('O Supabase ainda não foi configurado nas variáveis de ambiente.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        setError('E-mail ou senha inválidos. Acesso restrito apenas a administradores.');
        return;
      }

      // Garante que o JWT da sessão recém-criada esteja ativo antes da consulta RLS
      if (data.session) {
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
      }

      // Verifica autorização explícita na tabela admin_users (RLS protege leitura apenas do próprio registro)
      const { data: adminRow, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id, email')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (adminError) {
        await supabase.auth.signOut();
        setError(`Erro ao verificar permissão (${adminError.code || 'RLS'}): ${adminError.message}`);
        return;
      }

      if (!adminRow) {
        await supabase.auth.signOut();
        setError(
          `A conta ${data.user.email} (ID: ${data.user.id.slice(0, 8)}...) ainda não está listada na tabela public.admin_users. Execute o INSERT no SQL Editor do Supabase.`
        );
        return;
      }

      onSuccess();
    } catch (err) {
      console.error('Erro no login administrativo:', err);
      setError('Não foi possível conectar ao servidor de autenticação. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-storm-950 flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Ambient background lights */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-purple-600/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl p-0.5 bg-gradient-to-tr from-storm-cyan via-purple-500 to-amber-400 shadow-xl shadow-cyan-500/20 mb-4">
            <img
              src="/images/Logo_Stormprojekt.jpg"
              alt="Storm Projekt"
              className="w-full h-full object-cover rounded-[14px]"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] font-accent uppercase tracking-widest mb-3">
            <Lock className="w-3 h-3" />
            Área Restrita • Somente Produção
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white flex items-center justify-center gap-2">
            STORM <span className="text-cyan-400">PROJEKT</span>
            <Zap className="w-5 h-5 text-cyan-400 fill-cyan-400" />
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Módulo Administrativo de Conteúdo e Vídeos
          </p>
        </div>

        {/* Setup Warning if Supabase Env Vars not configured */}
        {!isSupabaseConfigured ? (
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/40 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-bold text-white text-base">
                  Configuração do Supabase Pendente
                </h2>
                <p className="text-slate-300 text-xs leading-relaxed mt-1">
                  Para ativar o login seguro e salvar shows, ritmos, repertório e vídeos na nuvem, configure as variáveis de ambiente <code className="text-cyan-300">VITE_SUPABASE_URL</code> e <code className="text-cyan-300">VITE_SUPABASE_ANON_KEY</code> na Vercel (ou no arquivo <code className="text-cyan-300">.env.local</code>) e execute o script <code className="text-amber-300">supabase/setup.sql</code>.
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 text-[11px] font-mono text-slate-300 space-y-1">
              <div>1. Crie um projeto gratuito em supabase.com</div>
              <div>2. Rode supabase/setup.sql no SQL Editor</div>
              <div>3. Crie seu usuário em Authentication &gt; Users</div>
              <div>4. Autorize o usuário na tabela admin_users</div>
              <div>5. Adicione as 2 variáveis na Vercel e faça Redeploy</div>
            </div>
            <a
              href="/"
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao Site Público</span>
            </a>
          </div>
        ) : (
          <form
            onSubmit={handleLogin}
            className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl space-y-5"
          >
            {(error || externalError) && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{error || externalError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                E-mail do Administrador
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@stormprojekt.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Senha
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Mostrar ou ocultar senha"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-storm-cyan via-blue-500 to-cyan-400 text-storm-950 font-sans font-extrabold text-sm tracking-wide shadow-lg shadow-cyan-500/25 hover:opacity-95 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando credenciais...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Entrar no Painel Administrativo</span>
                </>
              )}
            </button>

            <div className="pt-3 border-t border-white/10 text-center">
              <a
                href="/"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para a Landing Page</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
