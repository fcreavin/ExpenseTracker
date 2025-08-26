'use client';

import { useState } from 'react';
import { Expense } from '@/types';
import { useExpenses } from '@/contexts/ExpenseContext';
import { ExpenseForm } from './ExpenseForm';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Edit, Trash2, Calendar, Tag } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  const { deleteExpense } = useExpenses();
  const [editingExpense, setEditingExpense] = useState<string | null>(null);

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense.id);
  };

  const handleCancelEdit = () => {
    setEditingExpense(null);
  };

  const handleEditSuccess = () => {
    setEditingExpense(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      deleteExpense(id);
    }
  };

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <div className="text-gray-400 mb-4">
          <Calendar className="h-16 w-16 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses found</h3>
        <p className="text-gray-500">Start by adding your first expense or adjust your filters.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {expenses.map((expense) => (
        <div key={expense.id}>
          {editingExpense === expense.id ? (
            <ExpenseForm
              initialData={{
                amount: expense.amount.toString(),
                description: expense.description,
                category: expense.category,
                subCategory: expense.subCategory,
                date: expense.date
              }}
              isEditing={true}
              expenseId={expense.id}
              onCancel={handleCancelEdit}
              onSuccess={handleEditSuccess}
            />
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-gray-900 truncate">
                      {expense.description}
                    </h3>
                    <span className="text-lg font-semibold text-green-600">
                      {formatCurrency(expense.amount)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(expense.date)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Tag className="h-4 w-4" />
                      {expense.category}{expense.subCategory ? ` → ${expense.subCategory}` : ''}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleEdit(expense)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Edit expense"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title="Delete expense"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}