'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Expense, ExpenseFormData, ExpenseFilters, ExpenseSummary, ExpenseCategory } from '@/types';
import { storageService } from '@/lib/storage';
import { generateId } from '@/lib/utils';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

interface ExpenseContextType {
  expenses: Expense[];
  filteredExpenses: Expense[];
  filters: ExpenseFilters;
  summary: ExpenseSummary;
  isLoading: boolean;
  addExpense: (expenseData: ExpenseFormData) => void;
  updateExpense: (id: string, expenseData: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  setFilters: (filters: ExpenseFilters) => void;
  exportToCSV: () => void;
  importExpenses: (expenses: Expense[]) => void;
  refreshData: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<ExpenseFilters>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load expenses from localStorage on mount
  useEffect(() => {
    const loadedExpenses = storageService.getExpenses();
    setExpenses(loadedExpenses);
    setIsLoading(false);
  }, []);

  // Filter expenses based on current filters
  const filteredExpenses = expenses.filter(expense => {
    if (filters.category && expense.category !== filters.category) {
      return false;
    }

    if (filters.subCategory && expense.subCategory !== filters.subCategory) {
      return false;
    }

    if (filters.dateFrom && expense.date < filters.dateFrom) {
      return false;
    }

    if (filters.dateTo && expense.date > filters.dateTo) {
      return false;
    }

    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      return (
        expense.description.toLowerCase().includes(searchLower) ||
        expense.category.toLowerCase().includes(searchLower) ||
        (expense.subCategory && expense.subCategory.toLowerCase().includes(searchLower))
      );
    }

    return true;
  });

  // Calculate summary statistics
  const summary: ExpenseSummary = React.useMemo(() => {
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    const currentMonth = new Date();
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    
    const monthlyExpenses = expenses.filter(expense => {
      const expenseDate = parseISO(expense.date);
      return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
    });
    
    const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    const categoryBreakdown = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    const topCategories = Object.entries(categoryBreakdown)
      .map(([category, amount]) => ({
        category: category as ExpenseCategory,
        amount,
        percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      totalExpenses,
      monthlyTotal,
      categoryBreakdown,
      topCategories
    };
  }, [expenses]);

  const addExpense = (expenseData: ExpenseFormData) => {
    const newExpense: Expense = {
      id: generateId(),
      amount: parseFloat(expenseData.amount),
      description: expenseData.description,
      category: expenseData.category,
      subCategory: expenseData.subCategory,
      date: expenseData.date,
      createdAt: new Date().toISOString()
    };

    const updatedExpenses = storageService.addExpense(newExpense);
    setExpenses(updatedExpenses);
  };

  const updateExpense = (id: string, expenseData: ExpenseFormData) => {
    const updatedData = {
      amount: parseFloat(expenseData.amount),
      description: expenseData.description,
      category: expenseData.category,
      subCategory: expenseData.subCategory,
      date: expenseData.date
    };

    const updatedExpenses = storageService.updateExpense(id, updatedData);
    setExpenses(updatedExpenses);
  };

  const deleteExpense = (id: string) => {
    const updatedExpenses = storageService.deleteExpense(id);
    setExpenses(updatedExpenses);
  };

  const exportToCSV = () => {
    const csv = storageService.exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const importExpenses = (newExpenses: Expense[]) => {
    const existingExpenses = storageService.getExpenses();
    const updatedExpenses = [...newExpenses, ...existingExpenses];
    storageService.saveExpenses(updatedExpenses);
    setExpenses(updatedExpenses);
  };

  const refreshData = () => {
    const loadedExpenses = storageService.getExpenses();
    setExpenses(loadedExpenses);
  };

  const value: ExpenseContextType = {
    expenses,
    filteredExpenses,
    filters,
    summary,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense,
    setFilters,
    exportToCSV,
    importExpenses,
    refreshData
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}