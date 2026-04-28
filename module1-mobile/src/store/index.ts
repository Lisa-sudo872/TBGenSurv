/**
 * TBGenSurv — Global State (offline-capable, no backend needed)
 */
import { create } from 'zustand';
import { localAuth, MOCK_SAMPLES, MOCK_STATS } from '../services/localAuth';

interface User {
  id: string; username: string; fullName: string;
  role: string; clinic: string; province: string; email: string;
}
interface AuthState {
  user: User | null; isLoggedIn: boolean; isLoading: boolean; error: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void; loadUser: () => void; clearError: () => void;
}

let _sessionUser: User | null = null;

export const useAuthStore = create<AuthState>((set) => ({
  user: null, isLoggedIn: false, isLoading: false, error: null,

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    await new Promise(r => setTimeout(r, 800));
    const result = localAuth.login(username, password);
    if (result.success && result.user) {
      _sessionUser = result.user as User;
      set({ user: result.user as User, isLoggedIn: true, isLoading: false, error: null });
    } else {
      set({ error: result.error || 'Login failed', isLoading: false });
    }
  },
  logout: () => { _sessionUser = null; set({ user: null, isLoggedIn: false, error: null }); },
  loadUser: () => { if (_sessionUser) set({ user: _sessionUser, isLoggedIn: true }); },
  clearError: () => set({ error: null }),
}));

interface SampleStats {
  total_samples: number; registered_today: number; in_transit: number;
  overdue: number; completed: number; compliance_rate_pct: number;
}
interface SampleState {
  samples: any[]; stats: SampleStats | null; overdue: any[];
  isLoading: boolean; error: string | null;
  fetchSamples: (params?: any) => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchOverdue: () => Promise<void>;
  registerSample: (data: any) => Promise<any>;
  updateStatus: (id: string, data: any) => Promise<void>;
  getSampleById: (id: string) => any | null;
  reset: () => void;
}

export const useSampleStore = create<SampleState>((set, get) => ({
  samples: [...MOCK_SAMPLES], stats: MOCK_STATS,
  overdue: MOCK_SAMPLES.filter(s => s.is_overdue),
  isLoading: false, error: null,

  fetchSamples: async (params) => {
    set({ isLoading: true });
    await new Promise(r => setTimeout(r, 400));
    let filtered = [...MOCK_SAMPLES];
    if (params?.status) filtered = filtered.filter(s => s.status === params.status);
    set({ samples: filtered, isLoading: false });
  },

  fetchStats: async () => {
    await new Promise(r => setTimeout(r, 200));
    set({ stats: { total_samples: MOCK_SAMPLES.length, registered_today: 1,
      in_transit: MOCK_SAMPLES.filter(s => s.status === 'IN_TRANSIT').length,
      overdue: MOCK_SAMPLES.filter(s => s.is_overdue).length,
      completed: MOCK_SAMPLES.filter(s => s.status === 'COMPLETE').length,
      compliance_rate_pct: 80.0 }});
  },

  fetchOverdue: async () => {
    await new Promise(r => setTimeout(r, 200));
    set({ overdue: MOCK_SAMPLES.filter(s => s.is_overdue) });
  },

  registerSample: async (data) => {
    set({ isLoading: true });
    await new Promise(r => setTimeout(r, 600));
    const user = useAuthStore.getState().user;
    const newCode = `TBS-HAR-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${String(MOCK_SAMPLES.length + 1).padStart(4,'0')}`;
    const newSample: any = {
      id: `smp-${Date.now()}`, sample_code: newCode, status: 'REGISTERED',
      is_overdue: false, days_since_collection: 0, sample_type: data.sample_type,
      compliance_status: 'ON_TRACK', transit_days: null,
      collection_date: data.collection_date, dispatched_at: null,
      received_at_nmrl: null, completed_at: null,
      clinic: { name: user?.clinic || 'Clinic', province: user?.province || 'Harare', district: user?.province || 'Harare' },
      tracking_events: [{ id: `e-${Date.now()}`, event_type: 'REGISTERED',
        description: `Sample registered at ${user?.clinic || 'clinic'}`,
        location: user?.clinic || 'Clinic', created_at: new Date().toISOString() }],
    };
    MOCK_SAMPLES.unshift(newSample);
    set(state => ({ samples: [newSample, ...state.samples], isLoading: false }));
    return { sample: newSample, qr_code_url: null };
  },

  updateStatus: async (id, data) => {
    await new Promise(r => setTimeout(r, 400));
    set(state => ({
      samples: state.samples.map(s => {
        if (s.id !== id) return s;
        const now = new Date().toISOString();
        const newEvent = { id: `e-${Date.now()}`, event_type: data.status,
          description: data.description || `Status updated to ${data.status}`,
          location: data.location || 'Field update', created_at: now };
        return { ...s, status: data.status, is_overdue: data.status === 'OVERDUE',
          dispatched_at: data.status === 'IN_TRANSIT' ? now : s.dispatched_at,
          received_at_nmrl: data.status === 'RECEIVED_NMRL' ? now : s.received_at_nmrl,
          tracking_events: [...(s.tracking_events || []), newEvent] };
      })
    }));
  },

  getSampleById: (id) => get().samples.find(s => s.id === id) || null,
  reset: () => set({ samples: [...MOCK_SAMPLES], stats: MOCK_STATS, error: null }),
}));
