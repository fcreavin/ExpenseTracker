'use client';

import { useState } from 'react';
import { ExpenseFilters as IExpenseFilters, ExpenseCategory, CATEGORY_HIERARCHY } from '@/types';
import { useExpenses } from '@/contexts/ExpenseContext';
import { Search, Filter, X } from 'lucide-react';

const categories: ExpenseCategory[] = [
  'Auto', 'Career', 'Food', 'Entertainment', 'Fuel/Transport', 'Giving/Taxes',
  'Health', 'Home', 'Other', 'Personal', 'Shopping', 'Subscriptions', 'Travel'
];

export function ExpenseFilters() {
  const { filters, setFilters } = useExpenses();
  const [showFilters, setShowFilters] = useState(false);

  const updateFilter = (key: keyof IExpenseFilters, value: string) => {
    const newFilters = {
      ...filters,
      [key]: value || undefined
    };
    // Clear sub-category when category changes or is cleared
    if (key === 'category') {
      newFilters.subCategory = undefined;
    }
    setFilters(newFilters);
  };

  const availableSubCategories = filters.category ? CATEGORY_HIERARCHY[filters.category as ExpenseCategory] : [];

  const clearFilters = () => {
    setFilters({});
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== undefined && value !== '');

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Filters</h3>
        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-gray-700 hover:text-gray-900 flex items-center gap-1"
            >
              <X className="h-4 w-4" />
              Clear all
            </button>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden flex items-center gap-2 px-3 py-1 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            <Filter className="h-4 w-4" />
            {showFilters ? 'Hide' : 'Show'} Filters
          </button>
        </div>
      </div>

      <div className={`space-y-4 md:space-y-0 md:grid md:grid-cols-1 lg:grid-cols-5 md:gap-4 ${showFilters ? 'block' : 'hidden md:block'}`}>
        {/* Search */}
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
            Search
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              id="search"
              value={filters.searchTerm || ''}
              onChange={(e) => updateFilter('searchTerm', e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search expenses..."
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            id="category-filter"
            value={filters.category || ''}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          >
            <option value="" className="text-gray-700">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category} className="text-gray-900">
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Sub Category */}
        {availableSubCategories.length > 0 && (
          <div>
            <label htmlFor="subcategory-filter" className="block text-sm font-medium text-gray-700 mb-1">
              Sub Category
            </label>
            <select
              id="subcategory-filter"
              value={filters.subCategory || ''}
              onChange={(e) => updateFilter('subCategory', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            >
              <option value="" className="text-gray-700">All Sub Categories</option>
              {availableSubCategories.map(subCategory => (
                <option key={subCategory} value={subCategory} className="text-gray-900">
                  {subCategory}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Date From */}
        <div>
          <label htmlFor="date-from" className="block text-sm font-medium text-gray-700 mb-1">
            From Date
          </label>
          <input
            type="date"
            id="date-from"
            value={filters.dateFrom || ''}
            onChange={(e) => updateFilter('dateFrom', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Date To */}
        <div>
          <label htmlFor="date-to" className="block text-sm font-medium text-gray-700 mb-1">
            To Date
          </label>
          <input
            type="date"
            id="date-to"
            value={filters.dateTo || ''}
            onChange={(e) => updateFilter('dateTo', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
}