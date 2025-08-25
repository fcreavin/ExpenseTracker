'use client';

import React, { useState, useEffect } from 'react';
import { X, Download, FileText, Filter, Eye, Settings, Calendar, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { Expense, ExportFormat, ExportFilters, ExportPreview, ExpenseCategory } from '@/types';
import { exportService } from '@/lib/exportService';

interface AdvancedExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'];

export function AdvancedExportModal({ isOpen, onClose, expenses }: AdvancedExportModalProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'filters' | 'preview'>('settings');
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('');
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [filters, setFilters] = useState<ExportFilters>({
    categories: [],
    dateFrom: '',
    dateTo: ''
  });
  const [preview, setPreview] = useState<ExportPreview | null>(null);

  useEffect(() => {
    const defaultFilename = `expenses-${format(new Date(), 'yyyy-MM-dd')}`;
    setFilename(defaultFilename);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const newPreview = exportService.generatePreview(expenses, filters);
      setPreview(newPreview);
    }
  }, [expenses, filters, isOpen]);

  const handleCategoryToggle = (category: ExpenseCategory) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories?.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...(prev.categories || []), category]
    }));
  };

  const handleExport = async () => {
    if (!preview || preview.filteredRecords === 0) return;
    
    setIsExporting(true);
    try {
      await exportService.exportData(expenses, {
        format: exportFormat,
        filters,
        filename,
        includeHeaders
      });
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      categories: [],
      dateFrom: '',
      dateTo: ''
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Download className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Advanced Export</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Export Settings
              </div>
            </button>
            <button
              onClick={() => setActiveTab('filters')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'filters'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </div>
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'preview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Preview ({preview?.filteredRecords || 0} records)
              </div>
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Export Format */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Export Format
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setExportFormat('csv')}
                    className={`p-4 border-2 rounded-lg text-center transition-colors ${
                      exportFormat === 'csv'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <FileText className="h-6 w-6 mx-auto mb-2" />
                    <div className="font-medium">CSV</div>
                    <div className="text-xs text-gray-500">Comma-separated values</div>
                  </button>
                  <button
                    onClick={() => setExportFormat('json')}
                    className={`p-4 border-2 rounded-lg text-center transition-colors ${
                      exportFormat === 'json'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <FileText className="h-6 w-6 mx-auto mb-2" />
                    <div className="font-medium">JSON</div>
                    <div className="text-xs text-gray-500">JavaScript Object Notation</div>
                  </button>
                  <button
                    onClick={() => setExportFormat('pdf')}
                    className={`p-4 border-2 rounded-lg text-center transition-colors ${
                      exportFormat === 'pdf'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <FileText className="h-6 w-6 mx-auto mb-2" />
                    <div className="font-medium">PDF</div>
                    <div className="text-xs text-gray-500">Portable Document Format</div>
                  </button>
                </div>
              </div>

              {/* Filename */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filename
                </label>
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter filename (without extension)"
                />
                <p className="mt-1 text-sm text-gray-500">
                  File will be saved as: {filename}.{exportFormat}
                </p>
              </div>

              {/* Options */}
              {exportFormat === 'csv' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Options
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={includeHeaders}
                      onChange={(e) => setIncludeHeaders(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Include column headers</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {activeTab === 'filters' && (
            <div className="space-y-6">
              {/* Date Range */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <label className="text-sm font-medium text-gray-700">
                    Date Range
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">From Date</label>
                    <input
                      type="date"
                      value={filters.dateFrom || ''}
                      onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">To Date</label>
                    <input
                      type="date"
                      value={filters.dateTo || ''}
                      onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="h-4 w-4 text-gray-500" />
                  <label className="text-sm font-medium text-gray-700">
                    Categories
                  </label>
                  <span className="text-xs text-gray-500">
                    ({filters.categories?.length || 0} selected)
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {EXPENSE_CATEGORIES.map(category => (
                    <label key={category} className="flex items-center p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={filters.categories?.includes(category) || false}
                        onChange={() => handleCategoryToggle(category)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Reset Filters */}
              <div>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          )}

          {activeTab === 'preview' && preview && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-2">Export Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">Total Records</div>
                    <div className="font-semibold">{preview.totalRecords}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Filtered Records</div>
                    <div className="font-semibold text-blue-600">{preview.filteredRecords}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Date Range</div>
                    <div className="font-semibold">
                      {preview.dateRange.from && preview.dateRange.to
                        ? `${preview.dateRange.from} to ${preview.dateRange.to}`
                        : 'All dates'}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">Categories</div>
                    <div className="font-semibold">
                      {filters.categories?.length ? `${filters.categories.length} selected` : 'All categories'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview Table */}
              {preview.filteredRecords > 0 ? (
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="max-h-96 overflow-y-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {preview.data.slice(0, 100).map(expense => (
                          <tr key={expense.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {format(new Date(expense.date), 'MMM dd, yyyy')}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {expense.category}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              ${expense.amount.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">
                              {expense.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {preview.filteredRecords > 100 && (
                    <div className="bg-gray-50 px-4 py-2 text-xs text-gray-500 text-center">
                      Showing first 100 records. All {preview.filteredRecords} records will be exported.
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Filter className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No records match the current filters.</p>
                  <p className="text-sm">Adjust your filters to include more data.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {preview ? `${preview.filteredRecords} records will be exported` : ''}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting || !preview || preview.filteredRecords === 0 || !filename.trim()}
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Export {exportFormat.toUpperCase()}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}