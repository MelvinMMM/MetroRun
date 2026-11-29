import { Capacitor } from '@capacitor/core';
import { SocialLogin } from '@capgo/capacitor-social-login';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  createGoogleProvider,
  getFirebaseAuth,
  isFirebaseConfigured,
} from '@/infrastructure/firebase/firebase-client';

export interface AuthUser {
  uid: string;
  displayName: string;
  email: string | null;
  isCloudAccount: boolean;
}

export type AuthModeState = 'undecided' | 'guest' | 'authenticated';

const AUTH_CHOICE_KEY = 'metrorun_auth_choice_v1';
const LOCAL_USER_KEY = 'metrorun_local_demo_user_v1';
const AUTH_SYNC_CHANNEL = 'metrorun_auth_sync_v1';
const GOOGLE_WEB_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID || '';
const MIN_PASSWORD_LENGTH = 8;

type AuthListener = (state: { user: AuthUser | null; mode: AuthModeState }) => void;

function mapFirebaseUser(user: User): AuthUser {
  return {
    uid: user.uid,
    displayName: user.displayName || user.email?.split('@')[0] || 'Voyageur IDF',
    email: user.email,
    isCloudAccount: true,
  };
}

class AuthService {
  private listeners = new Set<AuthListener>();
  private currentUser: AuthUser | null = null;
  private currentMode: AuthModeState = 'undecided';
  private initialized = false;
  private socialInitialized = false;
  private channel: BroadcastChannel | null = null;

  private ensureInit() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(AUTH_SYNC_CHANNEL);
      this.channel.onmessage = () => {
        this.hydrateFromStorage();
        this.emit();
      };
    }

    this.hydrateFromStorage();

    const auth = getFirebaseAuth();
    if (auth) {
      onAuthStateChanged(auth, fbUser => {
        if (fbUser) {
          this.currentUser = mapFirebaseUser(fbUser);
          this.currentMode = 'authenticated';
          localStorage.setItem(AUTH_CHOICE_KEY, 'authenticated');
        } else {
          this.currentUser = null;
          const savedChoice = localStorage.getItem(AUTH_CHOICE_KEY);
          this.currentMode = savedChoice === 'guest' ? 'guest' : 'undecided';
        }
        this.emit();
      });
    }
  }

  private hydrateFromStorage() {
    if (typeof window === 'undefined') return;
    try {
      const savedChoice = localStorage.getItem(AUTH_CHOICE_KEY);
      if (!isFirebaseConfigured()) {
        const localRaw = localStorage.getItem(LOCAL_USER_KEY);
        if (localRaw && savedChoice === 'authenticated') {
          this.currentUser = JSON.parse(localRaw) as AuthUser;
          this.currentMode = 'authenticated';
          return;
        }
      }
      if (savedChoice === 'guest') {
        this.currentUser = null;
        this.currentMode = 'guest';
      } else if (!this.currentUser) {
        this.currentMode = 'undecided';
      }
    } catch {
      this.currentMode = 'undecided';
    }
  }

  private emit() {
    const payload = { user: this.currentUser, mode: this.currentMode };
    this.listeners.forEach(cb => cb(payload));
  }

  private broadcast() {
    this.channel?.postMessage({ updatedAt: Date.now() });
  }

  public isCloudAuthAvailable(): boolean {
    return isFirebaseConfigured();
  }

  public getSnapshot(): { user: AuthUser | null; mode: AuthModeState } {
    this.ensureInit();
    return { user: this.currentUser, mode: this.currentMode };
  }

  public subscribe(listener: AuthListener): () => void {
    this.ensureInit();
    this.listeners.add(listener);
    listener({ user: this.currentUser, mode: this.currentMode });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public continueAsGuest(): void {
    this.ensureInit();
    this.currentUser = null;
    this.currentMode = 'guest';
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_CHOICE_KEY, 'guest');
      localStorage.removeItem(LOCAL_USER_KEY);
      this.broadcast();
    }
    this.emit();
  }

  public async signInWithGoogle(): Promise<AuthUser> {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error(
        'Connexion Google indisponible sans Firebase configuré. Utilise Email + Mot de passe (8 car. min) en mode local.'
      );
    }

    if (Capacitor.isNativePlatform()) {
      if (!GOOGLE_WEB_CLIENT_ID) {
        throw new Error(
          'NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID manquant pour la connexion Google sur Android.'
        );
      }

      if (!this.socialInitialized) {
        await SocialLogin.initialize({
          google: {
            webClientId: GOOGLE_WEB_CLIENT_ID,
            skipAuthOnlyAuthorizationAfterSignIn: true,
          },
        });
        this.socialInitialized = true;
      }

      const res = await SocialLogin.login({ provider: 'google', options: {} });
      const idToken = res.result.responseType === 'online' ? res.result.idToken : null;
      if (!idToken) {
        throw new Error('Connexion Google annulée ou jeton manquant.');
      }

      const cred = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
      return this.commitFirebaseUser(cred.user);
    }

    const cred = await signInWithPopup(auth, createGoogleProvider());
    return this.commitFirebaseUser(cred.user);
  }

  public async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    const auth = getFirebaseAuth();
    if (!auth) {
      const name = email.split('@')[0] || 'Voyageur';
      return this.signInLocalPreview(name, email);
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return this.commitFirebaseUser(cred.user);
  }

  public async registerWithEmail(displayName: string, email: string, password: string): Promise<AuthUser> {
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`);
    }
    const auth = getFirebaseAuth();
    if (!auth) {
      return this.signInLocalPreview(displayName.trim() || 'Voyageur', email);
    }
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim() });
    }
    return this.commitFirebaseUser(cred.user);
  }

  private commitFirebaseUser(user: User): AuthUser {
    const mapped = mapFirebaseUser(user);
    this.currentUser = mapped;
    this.currentMode = 'authenticated';
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_CHOICE_KEY, 'authenticated');
    }
    this.emit();
    return mapped;
  }

  private signInLocalPreview(displayName: string, email: string): AuthUser {
    const cleanUid = `local_${email.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 24)}`;
    const localUser: AuthUser = {
      uid: cleanUid,
      displayName,
      email,
      isCloudAccount: false,
    };
    this.currentUser = localUser;
    this.currentMode = 'authenticated';
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_CHOICE_KEY, 'authenticated');
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(localUser));
      this.broadcast();
    }
    this.emit();
    return localUser;
  }

  public async logout(): Promise<void> {
    if (Capacitor.isNativePlatform() && this.socialInitialized) {
      try {
        await SocialLogin.logout({ provider: 'google' });
      } catch {
        // Ignore native logout errors
      }
    }
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
    this.currentUser = null;
    this.currentMode = 'guest';
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_CHOICE_KEY, 'guest');
      localStorage.removeItem(LOCAL_USER_KEY);
      this.broadcast();
    }
    this.emit();
  }
}

export const authService = new AuthService();
