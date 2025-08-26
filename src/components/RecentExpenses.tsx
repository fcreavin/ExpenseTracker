'use client';

import Link from 'next/link';
import { useExpenses } from '@/contexts/ExpenseContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Calendar, Tag, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ExpenseCategory } from '@/types';

export function RecentExpenses() {
  const { expenses, setFilters } = useExpenses();
  const router = useRouter();
  
  const recentExpenses = expenses
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const handleCategoryClick = (category: ExpenseCategory) => {
    setFilters({ category });
    router.push('/expenses');
  };

  if (recentExpenses.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Expenses</h3>
        <div className="text-center py-8">
          <p className="text-gray-700">No expenses yet</p>
          <Link 
            href="/add" 
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Add your first expense
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Recent Expenses</h3>
        <Link 
          href="/expenses" 
          className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      
      <div className="space-y-3">
        {recentExpenses.map((expense) => (
          <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {expense.description}
              </p>
              <div className="flex items-center space-x-3 text-xs text-gray-700 mt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(expense.date)}
                </span>
                <span 
                  className="flex items-center gap-1 cursor-pointer text-blue-600 hover:text-blue-800 hover:underline"
                  onClick={() => handleCategoryClick(expense.category)}
                >
                  <Tag className="h-3 w-3" />
                  {expense.category}
                </span>
              </div>
            </div>
            <div className="ml-4">
              <span className="text-sm font-semibold text-green-600">
                {formatCurrency(expense.amount)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}