export type AppLanguage = 'en' | 'hi' | 'mr';

export type ViewId =
  | 'dashboard'
  | 'complaint'
  | 'ro-details'
  | 'helpline'
  | 'tracker'
  | 'trem-card'
  | 'feedback'
  | 'admin';

export type HelplineFormType = 'dhc' | 'em' | 'iris';

export interface RetailOutlet {
  id: string;
  customerCode: string;
  name: string;
  salesOffice: string;
  salesGroup: string;
  salesArea: string;
  salesOfficer: string;
  address1: string;
  address2: string;
  city: string;
  district: string;
  postCode: string;
  mobile1: string;
  mobile2: string;
  email: string;
  lat: number;
  lng: number;
  rtkm: number;
}

export interface SalesOfficer {
  id: string;
  name: string;
  salesOffice: string;
  salesArea: string;
  mobile: string;
  email: string;
  designation: string;
}

export interface DepotOfficer {
  id: string;
  name: string;
  designation: string;
  depot: string;
  phone: string;
  email: string;
  emailRole: 'to' | 'cc' | 'none';
  showOnTrem: boolean;
}

export interface TankLorry {
  id: string;
  sNo: number;
  vc: string;
  transporterName: string;
  tlNumber: string;
  capacityKl: number;
  email: string;
  phone: string;
  status: 'Active' | 'Maintenance' | 'Blocked';
}

export interface Transporter {
  id: string;
  vc: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  status: 'Active' | 'Inactive';
}

export interface ComplaintRecord {
  id: string;
  reqId: string;
  reporterName: string;
  tlNumber: string;
  transporterName: string;
  roCode: string;
  roName: string;
  salesOfficer: string;
  category: string;
  description: string;
  status: 'open' | 'in-progress' | 'resolved';
  officerNote?: string;
  createdAt: number;
}

export interface DhcRequestRecord {
  id: string;
  reqId: string;
  transporter: string;
  dealerName?: string;
  tlNumber: string;
  change: string;
  reason: string;
  status: 'pending' | 'approved';
  approvedBy?: string;
  approvedAt?: number;
  createdAt: number;
}

export interface GrievanceComment {
  id: string;
  text: string;
  by: string;
  at: number;
}

export interface GrievanceRecord {
  id: string;
  reqId: string;
  dealerName: string;
  contactNumber: string;
  subject: string;
  category: string;
  details: string;
  status: 'open' | 'resolved';
  comments: GrievanceComment[];
  createdAt: number;
}

export interface FeedbackRecord {
  id: string;
  rating: number;
  isAnonymous: boolean;
  userName: string;
  userMobile: string;
  officerFeedback: string;
  depotSuggestion: string;
  createdAt: number;
}

export interface FirebaseConfigState {
  enabled: boolean;
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface SupabaseConfigState {
  enabled: boolean;
  url: string;
  anonKey: string;
}

export interface AppSettings {
  depotName: string;
  officerPin: string;
  whatsappNumber: string;
  supabase: SupabaseConfigState;
  firebase: FirebaseConfigState;
}

export interface MasterDataStore {
  ros: RetailOutlet[];
  salesOfficers: SalesOfficer[];
  depotOfficers: DepotOfficer[];
  tankLorries: TankLorry[];
  transporters: Transporter[];
}
