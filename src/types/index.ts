export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: ExpenseCategory;
  date: string;
  createdAt: string;
  updatedAt?: string;
}

export type ExpenseCategory = 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';

export interface ExpenseFilters {
  category?: ExpenseCategory;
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
  date: string;
}

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportFilters {
  categories?: ExpenseCategory[];
  dateFrom?: string;
  dateTo?: string;
}

export interface ExportOptions {
  format: ExportFormat;
  filters: ExportFilters;
  filename: string;
  includeHeaders?: boolean;
}

export interface ExportPreview {
  data: Expense[];
  totalRecords: number;
  filteredRecords: number;
  dateRange: {
    from?: string;
    to?: string;
  };
  categories: ExpenseCategory[];
}