'use client';

import { Layout } from '@/components/Layout';
import { ExpenseFilters } from '@/components/ExpenseFilters';
import { ExpenseList } from '@/components/ExpenseList';
import { useExpenses } from '@/contexts/ExpenseContext';

export default function ExpensesPage() {
  const { filteredExpenses, isLoading } = useExpenses();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-800">Loading expenses...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">All Expenses</h1>
          <p className="text-gray-800">View, search, and manage your expenses</p>
        </div>

        <ExpenseFilters />
        
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-800">
            Showing {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''}
          </p>
        </div>

        <ExpenseList expenses={filteredExpenses} />
      </div>
    </Layout>
  );
}