import { Expense } from '@/types';

const EXPENSES_KEY = 'expense-tracker-expenses';

export const storageService = {
  getExpenses(): Expense[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(EXPENSES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading expenses from localStorage:', error);
      return [];
    }
  },

  saveExpenses(expenses: Expense[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    } catch (error) {
      console.error('Error saving expenses to localStorage:', error);
    }
  },

  addExpense(expense: Expense): Expense[] {
    const expenses = this.getExpenses();
    const updatedExpenses = [expense, ...expenses];
    this.saveExpenses(updatedExpenses);
    return updatedExpenses;
  },

  updateExpense(id: string, updatedExpense: Partial<Expense>): Expense[] {
    const expenses = this.getExpenses();
    const index = expenses.findIndex(e => e.id === id);
    if (index !== -1) {
      expenses[index] = { ...expenses[index], ...updatedExpense, updatedAt: new Date().toISOString() };
      this.saveExpenses(expenses);
    }
    return expenses;
  },

  deleteExpense(id: string): Expense[] {
    const expenses = this.getExpenses();
    const filteredExpenses = expenses.filter(e => e.id !== id);
    this.saveExpenses(filteredExpenses);
    return filteredExpenses;
  },

  exportToCSV(): string {
    const expenses = this.getExpenses();
    const headers = ['Date', 'Amount', 'Category', 'Sub Category', 'Description'];
    const rows = expenses.map(expense => [
      expense.date,
      expense.amount.toString(),
      expense.category,
      expense.subCategory || '',
      expense.description
    ]);
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    return csvContent;
  }
};