import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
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
      return this.signInLocalPreview('Voyageur Google (Local)', 'google-local@metrorun.local');
    }
    const cred = await signInWithPopup(auth, createGoogleProvider());
    const mapped = mapFirebaseUser(cred.user);
    this.currentUser = mapped;
    this.currentMode = 'authenticated';
    localStorage.setItem(AUTH_CHOICE_KEY, 'authenticated');
    this.emit();
    return mapped;
  }

  public async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    const auth = getFirebaseAuth();
    if (!auth) {
      const name = email.split('@')[0] || 'Voyageur';
      return this.signInLocalPreview(name, email);
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const mapped = mapFirebaseUser(cred.user);
    this.currentUser = mapped;
    this.currentMode = 'authenticated';
    localStorage.setItem(AUTH_CHOICE_KEY, 'authenticated');
    this.emit();
    return mapped;
  }

  public async registerWithEmail(displayName: string, email: string, password: string): Promise<AuthUser> {
    const auth = getFirebaseAuth();
    if (!auth) {
      return this.signInLocalPreview(displayName.trim() || 'Voyageur', email);
    }
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim() });
    }
    const mapped = mapFirebaseUser(cred.user);
    this.currentUser = mapped;
    this.currentMode = 'authenticated';
    localStorage.setItem(AUTH_CHOICE_KEY, 'authenticated');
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
