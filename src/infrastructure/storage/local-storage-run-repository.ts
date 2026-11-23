import { Run } from '@/domain/types';

export interface IRunRepository {
  getCurrentRun(): Run | null;
  saveCurrentRun(run: Run): void;
  clearCurrentRun(): void;
  getHistory(): Run[];
  saveCompletedRun(run: Run): void;
  deleteRunFromHistory(id: string): void;
}

const CURRENT_RUN_KEY = 'metrorun_current_run_v1';
const HISTORY_KEY = 'metrorun_history_v1';

export class LocalStorageRunRepository implements IRunRepository {
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  public getCurrentRun(): Run | null {
    if (!this.isBrowser()) return null;
    try {
      const data = localStorage.getItem(CURRENT_RUN_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Erreur lecture active run:', e);
      return null;
    }
  }

  public saveCurrentRun(run: Run): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.setItem(CURRENT_RUN_KEY, JSON.stringify(run));
    } catch (e) {
      console.error('Erreur sauvegarde active run:', e);
    }
  }

  public clearCurrentRun(): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.removeItem(CURRENT_RUN_KEY);
    } catch (e) {
      console.error('Erreur suppression active run:', e);
    }
  }

  public getHistory(): Run[] {
    if (!this.isBrowser()) return [];
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Erreur lecture historique runs:', e);
      return [];
    }
  }

  public saveCompletedRun(run: Run): void {
    if (!this.isBrowser()) return;
    try {
      const history = this.getHistory();
      const updated = [run, ...history.filter(r => r.id !== run.id)];
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Erreur ajout historique run:', e);
    }
  }

  public deleteRunFromHistory(id: string): void {
    if (!this.isBrowser()) return;
    try {
      const history = this.getHistory();
      const filtered = history.filter(r => r.id !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.error('Erreur suppression historique run:', e);
    }
  }
}

export const runRepository = new LocalStorageRunRepository();
