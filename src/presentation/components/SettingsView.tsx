'use client';

import React, { useState } from 'react';
import { AppTheme } from '@/presentation/hooks/useTheme';
import { useAuth } from '@/presentation/hooks/useAuth';
import { usePlayerProfile } from '@/presentation/hooks/usePlayerProfile';
import { useLiveStationTracking } from '@/presentation/hooks/useLiveStationTracking';
import { AuthGateModal } from './AuthGateModal';
import { PrivacySettingsCard } from './PrivacySettingsCard';
import {
  Bell,
  Check,
  Flame,
  LocateFixed,
  LogIn,
  LogOut,
  Moon,
  Palette,
  Sun,
  UserCheck,
  Volume2,
} from 'lucide-react';

interface SettingsViewProps {
  currentTheme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
}

const THEME_OPTIONS = [
  { id: 'dark' as AppTheme, name: 'Dark Obsidian', icon: Moon, colors: ['#000000', '#121522', '#8B5CF6', '#FF7700'] },
  { id: 'violet_orange' as AppTheme, name: 'Violet & Orange', icon: Flame, colors: ['#0D071E', '#20103A', '#A855F7', '#FF8A00'] },
  { id: 'light' as AppTheme, name: 'Apple Studio Light', icon: Sun, colors: ['#F8F9FD', '#FFFFFF', '#7C3AED', '#EA580C'] },
];

/** Account & Settings page content: Account, Theme, GPS, Notifications, Sound, and Privacy. */
export const SettingsView: React.FC<SettingsViewProps> = ({
  currentTheme,
  onSelectTheme,
}) => {
  const {
    user,
    isCloudAuthAvailable,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    continueAsGuest,
    logout,
  } = useAuth();
  const { profile, toggleSound, refreshProfile } = usePlayerProfile();
  const { gpsEnabled, notifEnabled, toggleGps, toggleNotifications } = useLiveStationTracking({
    targetRouteUrl: '/trajet',
  });
  const [authOpen, setAuthOpen] = useState(false);

  const handleClearLocalData = () => {
    if (!confirm('Effacer ton historique local, tes favoris locaux et ton profil sur cet appareil ?')) return;
    try {
      localStorage.removeItem('metrorun_current_run_v1');
      localStorage.removeItem('metrorun_history_v1');
      localStorage.removeItem('metrorun_player_profile_v1');
      refreshProfile();
      alert('Données locales effacées.');
    } catch {
      // Ignore storage error
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-12 pt-2">
      {/* 1. Section Mon Compte */}
      <section className="bg-[#10131f] border border-white/10 rounded-3xl p-4 space-y-3 shadow-xl">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-orange-400 block">
          Mon Compte
        </span>

        {user ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-black text-white truncate">{user.displayName}</h3>
                <span className="text-[11px] font-mono text-slate-400 block truncate">
                  {user.email || 'Compte connecté'} • {user.isCloudAccount ? 'Firebase Cloud' : 'Mode Local'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void logout()}
              className="shrink-0 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-white">Mode Invité actif</h3>
              <p className="text-[11px] text-slate-400">
                Connecte-toi pour le Mode Normal, le Classement Speedrun et les signalements.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="shrink-0 px-3.5 py-2 rounded-full bg-gradient-to-r from-violet-600 to-orange-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Connexion</span>
            </button>
          </div>
        )}
      </section>

      {/* 2. Section Préférences (GPS, Notifications, Sons) */}
      <section className="bg-[#10131f] border border-white/10 rounded-3xl p-4 space-y-2.5 shadow-xl">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-violet-300 block">
          Capteurs, Alertes & Audio
        </span>

        <button
          type="button"
          onClick={() => void toggleGps()}
          className="w-full p-3 rounded-2xl bg-[#090b13] border border-white/5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-left">
            <LocateFixed className={`w-4 h-4 ${gpsEnabled ? 'text-emerald-400' : 'text-slate-400'}`} />
            <div>
              <span className="text-xs font-bold text-white block">Localisation GPS automatique</span>
              <span className="text-[10px] text-slate-400">Détecte les gares passées & vérifie les incidents</span>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
            gpsEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'
          }`}>
            {gpsEnabled ? 'ACTIF' : 'INACTIF'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => void toggleNotifications()}
          className="w-full p-3 rounded-2xl bg-[#090b13] border border-white/5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-left">
            <Bell className={`w-4 h-4 ${notifEnabled ? 'text-violet-400' : 'text-slate-400'}`} />
            <div>
              <span className="text-xs font-bold text-white block">Notifications de passage en gare</span>
              <span className="text-[10px] text-slate-400">Alerte à chaque nouvelle station détectée</span>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
            notifEnabled ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40' : 'bg-slate-800 text-slate-400'
          }`}>
            {notifEnabled ? 'ACTIF' : 'MUET'}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleSound}
          className="w-full p-3 rounded-2xl bg-[#090b13] border border-white/5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-left">
            <Volume2 className={`w-4 h-4 ${profile.soundEnabled ? 'text-orange-400' : 'text-slate-400'}`} />
            <div>
              <span className="text-xs font-bold text-white block">Effets sonores arcade</span>
              <span className="text-[10px] text-slate-400">Retours sonores tactiles et combos</span>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
            profile.soundEnabled ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' : 'bg-slate-800 text-slate-400'
          }`}>
            {profile.soundEnabled ? 'ON' : 'OFF'}
          </span>
        </button>
      </section>

      {/* 3. Section Thème Visuel */}
      <section className="bg-[#10131f] border border-white/10 rounded-3xl p-4 space-y-2.5 shadow-xl">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-orange-400" /> Apparence & Thème
        </span>

        <div className="space-y-2">
          {THEME_OPTIONS.map(t => {
            const Icon = t.icon;
            const isSelected = currentTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTheme(t.id)}
                className={`w-full p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-violet-600/20 to-orange-500/15 border-orange-500/60'
                    : 'bg-[#090b13] border-white/5 hover:border-white/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-orange-400' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-white">{t.name}</span>
                  <div className="flex items-center gap-1 ml-1">
                    {t.colors.map((c, i) => (
                      <span key={i} style={{ backgroundColor: c }} className="w-3.5 h-3.5 rounded-full border border-white/20" />
                    ))}
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      <PrivacySettingsCard onClearLocalData={handleClearLocalData} />

      <AuthGateModal
        isOpen={authOpen}
        isCloudAuthAvailable={isCloudAuthAvailable}
        onGoogleSignIn={signInWithGoogle}
        onEmailSignIn={signInWithEmail}
        onEmailRegister={registerWithEmail}
        onContinueAsGuest={() => {
          continueAsGuest();
          setAuthOpen(false);
        }}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
};
