/**
 * TBGenSurv — Local Auth Service
 * Works completely offline — no backend required for development.
 * In production, swap localAuth.login() calls to AuthAPI.login()
 *
 * USER MANAGEMENT PHILOSOPHY:
 * - NO self-registration. Ever.
 * - Accounts are created by the Network/System Administrator only.
 * - Users receive credentials from their admin and log in with them.
 * - This mirrors how clinical systems work (DHIS2, OpenMRS, etc.)
 */

// ── DEMO USER ACCOUNTS (Admin-created) ────────────────────────────────
// In production these live in the PostgreSQL database
export const DEMO_USERS: Record<string, DemoUser> = {
  'nmrl.admin': {
    id:        'usr-001',
    username:  'nmrl.admin',
    password:  'Admin@NMRL2026',
    fullName:  'NMRL System Administrator',
    role:      'nmrl_admin',
    clinic:    'National Microbiology Reference Laboratory',
    province:  'Harare',
    email:     'admin@nmrl.gov.zw',
    isActive:  true,
  },
  'nurse.mbare': {
    id:        'usr-002',
    username:  'nurse.mbare',
    password:  'Mbare@2026',
    fullName:  'Clinic Nurse — Mbare Polyclinic',
    role:      'clinic_nurse',
    clinic:    'Mbare Polyclinic',
    province:  'Harare',
    email:     'nurse@mbare.mohcc.gov.zw',
    isActive:  true,
  },
  'nurse.bulawayo': {
    id:        'usr-003',
    username:  'nurse.bulawayo',
    password:  'Byo@2026',
    fullName:  'Clinic Nurse — Bulawayo Central',
    role:      'clinic_nurse',
    clinic:    'Bulawayo Central Hospital',
    province:  'Bulawayo',
    email:     'nurse@bch.mohcc.gov.zw',
    isActive:  true,
  },
  'lab.tech': {
    id:        'usr-004',
    username:  'lab.tech',
    password:  'Lab@NMRL2026',
    fullName:  'Laboratory Technician',
    role:      'lab_technician',
    clinic:    'National Microbiology Reference Laboratory',
    province:  'Harare',
    email:     'labtech@nmrl.gov.zw',
    isActive:  true,
  },
  'district.harare': {
    id:        'usr-005',
    username:  'district.harare',
    password:  'District@2026',
    fullName:  'Harare District Health Officer',
    role:      'district_officer',
    clinic:    'Harare District Health Office',
    province:  'Harare',
    email:     'dho@harare.mohcc.gov.zw',
    isActive:  true,
  },
};

export interface DemoUser {
  id:       string;
  username: string;
  password: string;
  fullName: string;
  role:     string;
  clinic:   string;
  province: string;
  email:    string;
  isActive: boolean;
}

export interface AuthResult {
  success:  boolean;
  user?:    Omit<DemoUser, 'password'>;
  error?:   string;
}

// ── LOCAL AUTH ────────────────────────────────────────────────────────
export const localAuth = {
  login: (username: string, password: string): AuthResult => {
    const trimmedUser = username.trim().toLowerCase();
    const user        = DEMO_USERS[trimmedUser];

    if (!user) {
      return {
        success: false,
        error:   'Username not found. Contact your system administrator for access.',
      };
    }

    if (!user.isActive) {
      return {
        success: false,
        error:   'This account has been deactivated. Contact your administrator.',
      };
    }

    if (user.password !== password) {
      return {
        success: false,
        error:   'Incorrect password. Please try again or contact your administrator.',
      };
    }

    const { password: _, ...safeUser } = user;
    return { success: true, user: safeUser };
  },

  getRoleLabel: (role: string): string => {
    const labels: Record<string, string> = {
      nmrl_admin:      'NMRL Administrator',
      clinic_nurse:    'Clinic Nurse',
      lab_technician:  'Laboratory Technician',
      district_officer:'District Health Officer',
      system_admin:    'System Administrator',
    };
    return labels[role] || role;
  },

  getRoleIcon: (role: string): string => {
    const icons: Record<string, string> = {
      nmrl_admin:      '🏛️',
      clinic_nurse:    '🏥',
      lab_technician:  '🔬',
      district_officer:'📋',
      system_admin:    '⚙️',
    };
    return icons[role] || '👤';
  },

  getRoleColor: (role: string): string => {
    const colors: Record<string, string> = {
      nmrl_admin:      '#2E75B6',
      clinic_nurse:    '#0F7B6C',
      lab_technician:  '#7C3AED',
      district_officer:'#F59E0B',
      system_admin:    '#DC2626',
    };
    return colors[role] || '#64748B';
  },
};

// ── MOCK SAMPLE DATA ──────────────────────────────────────────────────
// Used when backend is offline — realistic Zimbabwe TB data
export const MOCK_SAMPLES = [
  {
    id: 'smp-001', sample_code: 'TBS-HAR-20260315-0042',
    status: 'IN_TRANSIT', is_overdue: false, days_since_collection: 3,
    sample_type: 'Sputum', compliance_status: 'ON_TRACK', transit_days: null,
    collection_date: '2026-03-15T09:32:00Z', dispatched_at: '2026-03-16T14:00:00Z',
    received_at_nmrl: null, completed_at: null,
    clinic: { name: 'Mbare Polyclinic', province: 'Harare', district: 'Harare' },
    tracking_events: [
      { id: 'e1', event_type: 'REGISTERED', description: 'Sample registered at Mbare Polyclinic', location: 'Mbare Polyclinic, Harare', created_at: '2026-03-15T09:32:00Z' },
      { id: 'e2', event_type: 'IN_TRANSIT', description: 'Sample dispatched to NMRL', location: 'Mbare Polyclinic, Harare', created_at: '2026-03-16T14:00:00Z' },
    ],
  },
  {
    id: 'smp-002', sample_code: 'TBS-HAR-20260310-0039',
    status: 'OVERDUE', is_overdue: true, days_since_collection: 9,
    sample_type: 'Sputum', compliance_status: 'NON_COMPLIANT', transit_days: 9,
    collection_date: '2026-03-10T08:15:00Z', dispatched_at: '2026-03-12T10:00:00Z',
    received_at_nmrl: null, completed_at: null,
    clinic: { name: 'Epworth Clinic', province: 'Harare', district: 'Harare' },
    tracking_events: [
      { id: 'e3', event_type: 'REGISTERED',  description: 'Sample registered at Epworth Clinic', location: 'Epworth Clinic, Harare', created_at: '2026-03-10T08:15:00Z' },
      { id: 'e4', event_type: 'IN_TRANSIT',  description: 'Sample dispatched to NMRL', location: 'Epworth Clinic, Harare', created_at: '2026-03-12T10:00:00Z' },
      { id: 'e5', event_type: 'ALERT_SENT',  description: 'Overdue alert triggered — 9 days in transit', location: 'System', created_at: '2026-03-18T09:15:00Z' },
    ],
  },
  {
    id: 'smp-003', sample_code: 'TBS-BUL-20260308-0015',
    status: 'COMPLETE', is_overdue: false, days_since_collection: 11,
    sample_type: 'Sputum', compliance_status: 'COMPLIANT', transit_days: 4,
    collection_date: '2026-03-08T11:00:00Z', dispatched_at: '2026-03-09T08:00:00Z',
    received_at_nmrl: '2026-03-12T14:30:00Z', completed_at: '2026-03-14T16:00:00Z',
    clinic: { name: 'Bulawayo Central Hospital', province: 'Bulawayo', district: 'Bulawayo' },
    lab_result: {
      smear_result: 'Positive', genexpert_result: 'MTB DETECTED',
      genexpert_rif_resist: 'DETECTED', dst_isoniazid: 'Resistant',
      dst_rifampicin: 'Resistant', dst_pyrazinamide: 'Susceptible',
      dst_ethambutol: 'Susceptible', tb_classification: 'MDR-TB',
      wgs_requested: true, result_date: '2026-03-14T16:00:00Z',
    },
    tracking_events: [
      { id: 'e6', event_type: 'REGISTERED',    description: 'Sample registered at Bulawayo Central', location: 'Bulawayo Central Hospital', created_at: '2026-03-08T11:00:00Z' },
      { id: 'e7', event_type: 'IN_TRANSIT',    description: 'Dispatched to NMRL Harare', location: 'Bulawayo Central Hospital', created_at: '2026-03-09T08:00:00Z' },
      { id: 'e8', event_type: 'RECEIVED_NMRL', description: 'Sample received at NMRL — Day 4', location: 'NMRL, Harare', created_at: '2026-03-12T14:30:00Z' },
      { id: 'e9', event_type: 'PROCESSING',    description: 'GeneXpert and culture processing started', location: 'NMRL Lab, Harare', created_at: '2026-03-12T15:00:00Z' },
      { id: 'e10', event_type: 'COMPLETE',     description: 'Results available — MDR-TB detected. WGS requested.', location: 'NMRL Lab, Harare', created_at: '2026-03-14T16:00:00Z' },
    ],
  },
  {
    id: 'smp-004', sample_code: 'TBS-MAN-20260312-0007',
    status: 'RECEIVED_NMRL', is_overdue: false, days_since_collection: 7,
    sample_type: 'Sputum', compliance_status: 'COMPLIANT', transit_days: 6,
    collection_date: '2026-03-12T07:45:00Z', dispatched_at: '2026-03-13T09:00:00Z',
    received_at_nmrl: '2026-03-18T11:00:00Z', completed_at: null,
    clinic: { name: 'Mutare Provincial Hospital', province: 'Manicaland', district: 'Mutare' },
    tracking_events: [
      { id: 'e11', event_type: 'REGISTERED',    description: 'Sample registered at Mutare Provincial', location: 'Mutare Provincial Hospital', created_at: '2026-03-12T07:45:00Z' },
      { id: 'e12', event_type: 'IN_TRANSIT',    description: 'Dispatched to NMRL Harare', location: 'Mutare Provincial Hospital', created_at: '2026-03-13T09:00:00Z' },
      { id: 'e13', event_type: 'RECEIVED_NMRL', description: 'Sample received at NMRL — Day 6', location: 'NMRL, Harare', created_at: '2026-03-18T11:00:00Z' },
    ],
  },
  {
    id: 'smp-005', sample_code: 'TBS-MID-20260316-0003',
    status: 'REGISTERED', is_overdue: false, days_since_collection: 2,
    sample_type: 'BALF', compliance_status: 'ON_TRACK', transit_days: null,
    collection_date: '2026-03-16T14:20:00Z', dispatched_at: null,
    received_at_nmrl: null, completed_at: null,
    clinic: { name: 'Gweru Provincial Hospital', province: 'Midlands', district: 'Gweru' },
    tracking_events: [
      { id: 'e14', event_type: 'REGISTERED', description: 'Sample registered at Gweru Provincial', location: 'Gweru Provincial Hospital', created_at: '2026-03-16T14:20:00Z' },
    ],
  },
];

export const MOCK_STATS = {
  total_samples:       MOCK_SAMPLES.length,
  registered_today:    1,
  in_transit:          MOCK_SAMPLES.filter(s => s.status === 'IN_TRANSIT').length,
  overdue:             MOCK_SAMPLES.filter(s => s.is_overdue).length,
  completed:           MOCK_SAMPLES.filter(s => s.status === 'COMPLETE').length,
  compliance_rate_pct: 80.0,
};
