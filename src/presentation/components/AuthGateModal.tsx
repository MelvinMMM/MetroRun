'use client';

import React, { useState } from 'react';
import { Train, AlertTriangle, Star, X, LogIn, UserPlus } from 'lucide-react';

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

const GoogleLogoIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.12A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.12Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.12C6.23 6.88 8.88 4.77 12 4.77Z"
    />
  </svg>
);

const MIN_PASSWORD_LENGTH = 8;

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

    if (mode === 'register' && password.length < MIN_PASSWORD_LENGTH) {
      setError(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`);
      return;
    }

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
            <span>Classement Speedrun, trajets favoris & suivi GPS</span>
          </div>
        </div>

        {!isCloudAuthAvailable && (
          <div className="text-[10px] font-mono text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded-xl px-2.5 py-1.5">
            Mode local actif (.env.local / Secrets GitHub requis pour Firebase & Google Sign-In)
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs flex items-center justify-center gap-2.5 shadow-md transition-all disabled:opacity-50"
        >
          <GoogleLogoIcon />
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
            placeholder={
              mode === 'register'
                ? 'Mot de passe (8 caractères minimum)'
                : 'Mot de passe'
            }
            minLength={mode === 'register' ? MIN_PASSWORD_LENGTH : undefined}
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
            onClick={() => {
              setError('');
              setMode(m => (m === 'login' ? 'register' : 'login'));
            }}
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
