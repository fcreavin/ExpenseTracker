'use client';

import { useState } from 'react';
import { Expense, ExpenseCategory, ExpenseSubCategory, CATEGORY_HIERARCHY } from '@/types';
import { useExpenses } from '@/contexts/ExpenseContext';
import { ExpenseForm } from './ExpenseForm';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Edit, Trash2, Calendar, Tag, Check, X } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  const { deleteExpense, updateExpense } = useExpenses();
  const [editingExpense, setEditingExpense] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [tempCategory, setTempCategory] = useState<ExpenseCategory>('Other');
  const [tempSubCategory, setTempSubCategory] = useState<ExpenseSubCategory | undefined>();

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

  const handleCategoryEdit = (expense: Expense) => {
    setEditingCategory(expense.id);
    setTempCategory(expense.category);
    setTempSubCategory(expense.subCategory);
  };

  const handleCategorySave = (expense: Expense) => {
    updateExpense(expense.id, {
      amount: expense.amount.toString(),
      description: expense.description,
      category: tempCategory,
      subCategory: tempSubCategory,
      date: expense.date
    });
    setEditingCategory(null);
  };

  const handleCategoryCancel = () => {
    setEditingCategory(null);
    setTempCategory('Other');
    setTempSubCategory(undefined);
  };

  const availableSubCategories = tempCategory ? CATEGORY_HIERARCHY[tempCategory] : [];

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <div className="text-gray-400 mb-4">
          <Calendar className="h-16 w-16 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses found</h3>
        <p className="text-gray-700">Start by adding your first expense or adjust your filters.</p>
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
            <div className="group bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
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
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-800">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(expense.date)}
                    </div>
                    {editingCategory === expense.id ? (
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4" />
                        <div className="flex items-center gap-2">
                          <select
                            value={tempCategory}
                            onChange={(e) => {
                              setTempCategory(e.target.value as ExpenseCategory);
                              setTempSubCategory(undefined);
                            }}
                            className="text-sm border border-gray-300 rounded px-2 py-1 text-gray-900"
                          >
                            {Object.keys(CATEGORY_HIERARCHY).map(category => (
                              <option key={category} value={category} className="text-gray-900">
                                {category}
                              </option>
                            ))}
                          </select>
                          {availableSubCategories.length > 0 && (
                            <select
                              value={tempSubCategory || ''}
                              onChange={(e) => setTempSubCategory(e.target.value as ExpenseSubCategory || undefined)}
                              className="text-sm border border-gray-300 rounded px-2 py-1 text-gray-900"
                            >
                              <option value="" className="text-gray-700">Optional</option>
                              {availableSubCategories.map(subCategory => (
                                <option key={subCategory} value={subCategory} className="text-gray-900">
                                  {subCategory}
                                </option>
                              ))}
                            </select>
                          )}
                          <button
                            onClick={() => handleCategorySave(expense)}
                            className="p-1 text-green-600 hover:text-green-800"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={handleCategoryCancel}
                            className="p-1 text-red-600 hover:text-red-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        className="flex items-center gap-1 cursor-pointer hover:bg-gray-100 rounded px-2 py-1"
                        onClick={() => handleCategoryEdit(expense)}
                      >
                        <Tag className="h-4 w-4" />
                        <span>
                          {expense.category}{expense.subCategory ? ` → ${expense.subCategory}` : ''}
                        </span>
                        <Edit className="h-3 w-3 opacity-0 group-hover:opacity-100 ml-1" />
                      </div>
                    )}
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