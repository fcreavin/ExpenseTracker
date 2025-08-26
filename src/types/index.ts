export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: ExpenseCategory;
  subCategory?: ExpenseSubCategory;
  date: string;
  createdAt: string;
  updatedAt?: string;
}

export type ExpenseCategory = 
  | 'Auto'
  | 'Career'
  | 'Food'
  | 'Entertainment'
  | 'Fuel/Transport'
  | 'Giving/Taxes'
  | 'Health'
  | 'Home'
  | 'Other'
  | 'Personal'
  | 'Shopping'
  | 'Subscriptions'
  | 'Travel';

export type ExpenseSubCategory = 
  // Auto
  | 'Ezpass' | 'Insurance' | 'Maintenance' | 'Violations'
  // Career
  | 'AI' | 'Linkedin' | 'Membership' | 'Web Services'
  // Food
  | 'Coffee/Tea' | 'Fast Food' | 'Restaurants'
  // Entertainment
  | 'Alcohol' | 'Broadway' | 'Golf' | 'Movies' | 'Wedding'
  // Fuel/Transport
  | 'Gas/Fuel' | 'Rideshare/Taxi' | 'Tolls/Parking'
  // Giving/Taxes
  | 'Taxes/Govt'
  // Health
  | 'Dental' | 'Medical' | 'Sports/Fitness' | 'Pharmacy'
  // Home
  | 'Appliances' | 'Furniture' | 'Garden' | 'Hardware/DIY' | 'Pest Control'
  // Shopping
  | 'Amazon/Online' | 'Clothing/Apparel' | 'Electronics' | 'Food' | 'General Merchandise' | 'Home Goods' | 'Jewelry'
  // Subscriptions
  | 'Charity' | 'Computer' | 'Mobile Phone' | 'Music/Audio' | 'Software/Cloud' | 'Streaming'
  // Travel
  | 'Airlines' | 'Car Rental' | 'Car Service' | 'Fees' | 'Travel Insurance' | 'Lodging' | 'MTA' | 'Parking';

export const CATEGORY_HIERARCHY: Record<ExpenseCategory, ExpenseSubCategory[]> = {
  'Auto': ['Ezpass', 'Insurance', 'Maintenance', 'Violations'],
  'Career': ['AI', 'Linkedin', 'Membership', 'Web Services'],
  'Food': ['Coffee/Tea', 'Fast Food', 'Restaurants'],
  'Entertainment': ['Alcohol', 'Broadway', 'Golf', 'Movies', 'Wedding'],
  'Fuel/Transport': ['Gas/Fuel', 'Rideshare/Taxi', 'Tolls/Parking'],
  'Giving/Taxes': ['Taxes/Govt'],
  'Health': ['Dental', 'Medical', 'Sports/Fitness', 'Pharmacy'],
  'Home': ['Appliances', 'Furniture', 'Garden', 'Hardware/DIY', 'Pest Control'],
  'Other': [],
  'Personal': [],
  'Shopping': ['Amazon/Online', 'Clothing/Apparel', 'Electronics', 'Food', 'General Merchandise', 'Home Goods', 'Jewelry'],
  'Subscriptions': ['Charity', 'Computer', 'Mobile Phone', 'Music/Audio', 'Software/Cloud', 'Streaming'],
  'Travel': ['Airlines', 'Car Rental', 'Car Service', 'Fees', 'Travel Insurance', 'Lodging', 'MTA', 'Parking']
};

export interface ExpenseFilters {
  category?: ExpenseCategory;
  subCategory?: ExpenseSubCategory;
  dateFrom?: string;
  dateTo?: string;
  searchTerm?: string;
}

export interface ExpenseSummary {
  totalExpenses: number;
  monthlyTotal: number;
  categoryBreakdown: Record<ExpenseCategory, number>;
  topCategories: Array<{ category: ExpenseCategory; amount: number; percentage: number }>;
}

export interface ExpenseFormData {
  amount: string;
  description: string;
  category: ExpenseCategory;
  subCategory?: ExpenseSubCategory;
  date: string;
}

// Cloud Export System Types
export type CloudExportTemplate = 'tax-report' | 'monthly-summary' | 'category-analysis' | 'custom';
export type CloudExportMethod = 'email' | 'google-sheets' | 'dropbox' | 'onedrive' | 'link' | 'scheduled';
export type ExportStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'scheduled';
export type SyncStatus = 'synced' | 'syncing' | 'error' | 'disconnected';

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  type: CloudExportTemplate;
  fields: string[];
  filters?: {
    dateRange?: boolean;
    categories?: ExpenseCategory[];
  };
  format: 'csv' | 'json' | 'xlsx' | 'pdf';
  customizable: boolean;
}

export interface CloudService {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  syncStatus: SyncStatus;
  lastSync?: string;
  features: string[];
}

export interface ExportHistory {
  id: string;
  template: CloudExportTemplate;
  method: CloudExportMethod;
  status: ExportStatus;
  createdAt: string;
  completedAt?: string;
  destination: string;
  recordCount: number;
  fileSize?: string;
  shareLink?: string;
  error?: string;
}

export interface ShareableLink {
  id: string;
  url: string;
  qrCode: string;
  expiresAt: string;
  accessCount: number;
  isPublic: boolean;
  password?: string;
}

export interface ScheduledExport {
  id: string;
  template: CloudExportTemplate;
  method: CloudExportMethod;
  destination: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  nextRun: string;
  enabled: boolean;
  lastRun?: string;
}

export interface CloudExportOptions {
  template: CloudExportTemplate;
  method: CloudExportMethod;
  destination?: string;
  emailRecipients?: string[];
  shareSettings?: {
    isPublic: boolean;
    password?: string;
    expiresIn: number; // hours
  };
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
    startDate: string;
  };
}