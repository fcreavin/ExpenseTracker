import { Expense, ExpenseCategory, ExpenseSubCategory, CATEGORY_HIERARCHY } from '@/types';
import { generateId } from '@/lib/utils';

export interface CSVImportRow {
  date: string;
  vendor: string;
  amount: string;
  category: string;
  subCategory: string;
}

export interface CSVImportResult {
  success: boolean;
  expenses: Expense[];
  errors: string[];
  skippedRows: number;
  duplicatesSkipped: number;
}

export const csvImportService = {
  parseCSV(csvContent: string, existingExpenses: Expense[] = []): CSVImportResult {
    const result: CSVImportResult = {
      success: false,
      expenses: [],
      errors: [],
      skippedRows: 0,
      duplicatesSkipped: 0
    };

    try {
      const lines = csvContent.trim().split('\n');
      
      if (lines.length === 0) {
        result.errors.push('CSV file is empty');
        return result;
      }

      // Skip header row if it exists
      const dataLines = lines.slice(1);
      
      if (dataLines.length === 0) {
        result.errors.push('CSV file contains only headers, no data rows');
        return result;
      }

      for (let i = 0; i < dataLines.length; i++) {
        const lineNumber = i + 2; // +2 because we skipped header and arrays are 0-indexed
        const line = dataLines[i].trim();
        
        if (!line) {
          result.skippedRows++;
          continue;
        }

        const row = this.parseCSVRow(line);
        if (!row) {
          result.errors.push(`Line ${lineNumber}: Invalid CSV format`);
          result.skippedRows++;
          continue;
        }

        const expense = this.convertRowToExpense(row, lineNumber);
        if (expense.errors.length > 0) {
          result.errors.push(...expense.errors.map(error => `Line ${lineNumber}: ${error}`));
          result.skippedRows++;
        } else if (expense.expense) {
          // Check for duplicates
          if (this.isDuplicate(expense.expense, existingExpenses, result.expenses)) {
            result.duplicatesSkipped++;
            continue;
          }
          result.expenses.push(expense.expense);
        }
      }

      result.success = result.expenses.length > 0;
      return result;
    } catch (error) {
      result.errors.push(`Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return result;
    }
  },

  parseCSVRow(line: string): CSVImportRow | null {
    try {
      // Handle CSV parsing with quoted fields
      const fields: string[] = [];
      let currentField = '';
      let inQuotes = false;
      let i = 0;

      while (i < line.length) {
        const char = line[i];

        if (char === '"' && (i === 0 || line[i - 1] === ',')) {
          inQuotes = true;
        } else if (char === '"' && inQuotes && (i === line.length - 1 || line[i + 1] === ',')) {
          inQuotes = false;
        } else if (char === ',' && !inQuotes) {
          fields.push(currentField.trim());
          currentField = '';
        } else if (char !== '"' || !inQuotes) {
          currentField += char;
        }
        i++;
      }
      
      // Add the last field
      fields.push(currentField.trim());

      if (fields.length < 5) {
        return null;
      }

      return {
        date: fields[0],
        vendor: fields[1], 
        amount: fields[2],
        category: fields[3],
        subCategory: fields[4]
      };
    } catch (error) {
      return null;
    }
  },

  convertRowToExpense(row: CSVImportRow, lineNumber: number): { expense?: Expense; errors: string[] } {
    const errors: string[] = [];

    // Validate and parse date
    let parsedDate: string;
    try {
      const date = new Date(row.date);
      if (isNaN(date.getTime())) {
        errors.push('Invalid date format');
        return { errors };
      }
      parsedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD format
    } catch (error) {
      errors.push('Invalid date format');
      return { errors };
    }

    // Validate and parse amount
    const amountStr = row.amount.replace(/[$,]/g, ''); // Remove currency symbols and commas
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      errors.push('Invalid amount - must be a positive number');
      return { errors };
    }

    // Validate vendor (description)
    if (!row.vendor.trim()) {
      errors.push('Vendor/description cannot be empty');
      return { errors };
    }

    // Validate and map category
    const mappedCategory = this.mapCategory(row.category);
    if (!mappedCategory) {
      errors.push(`Invalid category: "${row.category}". Valid categories are: ${Object.keys(CATEGORY_HIERARCHY).join(', ')}`);
      return { errors };
    }

    // Validate and map sub-category
    let mappedSubCategory: ExpenseSubCategory | undefined;
    if (row.subCategory.trim()) {
      const subCat = this.mapSubCategory(row.subCategory, mappedCategory);
      if (subCat) {
        mappedSubCategory = subCat;
      } else {
        // If category matches but sub-category doesn't exist, use the provided sub-category as-is
        // This effectively creates a new sub-category for this import
        mappedSubCategory = row.subCategory.trim() as ExpenseSubCategory;
      }
    }

    const expense: Expense = {
      id: generateId(),
      amount: amount,
      description: row.vendor.trim(),
      category: mappedCategory,
      subCategory: mappedSubCategory,
      date: parsedDate,
      createdAt: new Date().toISOString()
    };

    return { expense, errors: [] };
  },

  mapCategory(categoryString: string): ExpenseCategory | null {
    const normalized = categoryString.trim().toLowerCase();
    
    // Exact matches first
    for (const category of Object.keys(CATEGORY_HIERARCHY) as ExpenseCategory[]) {
      if (category.toLowerCase() === normalized) {
        return category;
      }
    }

    // Partial matches and common variations
    const categoryMappings: Record<string, ExpenseCategory> = {
      'food': 'Food',
      'dining': 'Food',
      'restaurant': 'Food',
      'groceries': 'Food',
      'transport': 'Fuel/Transport',
      'transportation': 'Fuel/Transport',
      'fuel': 'Fuel/Transport',
      'gas': 'Fuel/Transport',
      'car': 'Auto',
      'automobile': 'Auto',
      'vehicle': 'Auto',
      'entertainment': 'Entertainment',
      'fun': 'Entertainment',
      'recreation': 'Entertainment',
      'shopping': 'Shopping',
      'retail': 'Shopping',
      'purchase': 'Shopping',
      'bills': 'Subscriptions',
      'utilities': 'Home',
      'health': 'Health',
      'medical': 'Health',
      'healthcare': 'Health',
      'home': 'Home',
      'house': 'Home',
      'travel': 'Travel',
      'vacation': 'Travel',
      'trip': 'Travel',
      'personal': 'Personal',
      'work': 'Career',
      'career': 'Career',
      'job': 'Career',
      'giving': 'Giving/Taxes',
      'taxes': 'Giving/Taxes',
      'charity': 'Giving/Taxes',
      'other': 'Other'
    };

    return categoryMappings[normalized] || null;
  },

  mapSubCategory(subCategoryString: string, category: ExpenseCategory): ExpenseSubCategory | null {
    const normalized = subCategoryString.trim().toLowerCase();
    const validSubCategories = CATEGORY_HIERARCHY[category];
    
    // Exact matches first
    for (const subCat of validSubCategories) {
      if (subCat.toLowerCase() === normalized) {
        return subCat;
      }
    }

    // Partial matches
    for (const subCat of validSubCategories) {
      if (subCat.toLowerCase().includes(normalized) || normalized.includes(subCat.toLowerCase())) {
        return subCat;
      }
    }

    return null;
  },

  generateSampleCSV(): string {
    const headers = ['Date', 'Vendor', 'Amount', 'Expense Category', 'Expense Sub-Category'];
    const sampleData = [
      ['2024-01-15', 'Starbucks', '5.50', 'Food', 'Coffee/Tea'],
      ['2024-01-16', 'Shell Gas Station', '45.00', 'Fuel/Transport', 'Gas/Fuel'],
      ['2024-01-17', 'Amazon', '29.99', 'Shopping', 'Amazon/Online'],
      ['2024-01-18', 'Netflix', '15.99', 'Subscriptions', 'Streaming'],
      ['2024-01-19', 'Uber', '12.75', 'Fuel/Transport', 'Rideshare/Taxi']
    ];

    return [headers, ...sampleData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
  },

  isDuplicate(newExpense: Expense, existingExpenses: Expense[], importedExpenses: Expense[]): boolean {
    const allExpenses = [...existingExpenses, ...importedExpenses];
    
    return allExpenses.some(expense => 
      expense.date === newExpense.date &&
      expense.amount === newExpense.amount &&
      expense.description.toLowerCase().trim() === newExpense.description.toLowerCase().trim() &&
      expense.category === newExpense.category
    );
  }
};