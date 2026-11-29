'use client';

import React, { useState } from 'react';
import { ShieldCheck, Train, AlertTriangle, Star, X, LogIn, UserPlus } from 'lucide-react';

interface AuthGateModalProps {
  isOpen: boolean;
  isCloudAuthAvailable: boolean;
  canDismissToGuest?: boolean;
  reasonMessage?: string;
  onGoogleSignIn: () => Promise<unknown>;
  onEmailSignIn: (email: string, password: string) => Promise<unknown>;
  onEmailRegister: (name: string, email: string, password: string) => Promise<unknown>;
  onContinueAsGuest: () => void;
  onClose?: () => void;
}

/** Authentication & guest gate presenting account perks (Normal Mode, verified incidents, favorites). */
export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  isOpen,
  isCloudAuthAvailable,
  canDismissToGuest = true,
  reasonMessage,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailRegister,
  onContinueAsGuest,
  onClose,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await onEmailSignIn(email, password);
      } else {
        await onEmailRegister(name, email, password);
      }
      onClose?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await onGoogleSignIn();
      onClose?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion Google annulée ou bloquée.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-sm bg-[#0f1220] border border-violet-500/40 rounded-3xl p-5 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-orange-400">
              Compte MetroRun IDF
            </span>
            <h3 className="text-lg font-black text-white leading-tight mt-0.5">
              {mode === 'login' ? 'Connecte-toi pour débloquer tout' : 'Créer un compte'}
            </h3>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {reasonMessage && (
          <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/40 text-xs text-orange-200 font-medium">
            {reasonMessage}
          </div>
        )}

        {/* Liste claire des avantages Compte */}
        <div className="bg-[#090b13] border border-white/10 rounded-2xl p-3 space-y-1.5 text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <Train className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Accès au <strong>Mode Normal</strong> (suivi trajet & correspondances)</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Signaler, confirmer (+1) & résoudre des incidents sur le <strong>Plan 2.5D</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Trajets favoris, suivi GPS & sauvegarde Cloud sécurisée</span>
          </div>
        </div>

        {!isCloudAuthAvailable && (
          <div className="text-[10px] font-mono text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded-xl px-2.5 py-1.5">
            Mode local actif (.env.local requis pour Firebase Auth réel)
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Continuer avec Google</span>
        </button>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          {mode === 'register' && (
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Pseudo ou prénom"
              required
              className="w-full bg-[#07090e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
            />
          )}
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="w-full bg-[#07090e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
          />
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Mot de passe (min 6 car.)"
            minLength={6}
            required
            className="w-full bg-[#07090e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
          />

          {error && <p className="text-[11px] text-rose-400 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-orange-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg disabled:opacity-50"
          >
            {mode === 'login' ? <LogIn className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
            <span>{mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</span>
          </button>
        </form>

        <div className="flex items-center justify-between text-[11px] pt-1">
          <button
            type="button"
            onClick={() => setMode(m => (m === 'login' ? 'register' : 'login'))}
            className="text-violet-300 hover:text-violet-200 font-semibold"
          >
            {mode === 'login' ? 'Créer un compte' : 'Déjà un compte ?'}
          </button>

          {canDismissToGuest && (
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="text-slate-400 hover:text-white font-mono"
            >
              Continuer sans compte →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
