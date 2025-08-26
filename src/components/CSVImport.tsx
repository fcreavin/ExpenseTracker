'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, AlertCircle, CheckCircle, FileText, X } from 'lucide-react';
import { csvImportService, CSVImportResult } from '@/lib/csvImport';
import { Expense } from '@/types';
import { useExpenses } from '@/contexts/ExpenseContext';

interface CSVImportProps {
  onImport: (expenses: Expense[]) => void;
}

export function CSVImport({ onImport }: CSVImportProps) {
  const { expenses } = useExpenses();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<CSVImportResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      alert('Please select a CSV file');
      return;
    }

    setFile(selectedFile);
    setImportResult(null);
  };

  const processCSV = async () => {
    if (!file) return;

    setIsProcessing(true);
    try {
      const text = await file.text();
      const result = csvImportService.parseCSV(text, expenses);
      setImportResult(result);
    } catch (error) {
      setImportResult({
        success: false,
        expenses: [],
        errors: [`Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`],
        skippedRows: 0,
        duplicatesSkipped: 0
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImport = () => {
    if (importResult && importResult.success && importResult.expenses.length > 0) {
      onImport(importResult.expenses);
      setFile(null);
      setImportResult(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const downloadSample = () => {
    const sampleCSV = csvImportService.generateSampleCSV();
    const blob = new Blob([sampleCSV], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expense-import-sample.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setImportResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Import Expenses from CSV</h2>
        <p className="text-sm text-gray-600 mb-4">
          Upload a CSV file with your expense data. The file should have columns: Date, Vendor, Amount, Expense Category, Expense Sub-Category
        </p>
        <button
          onClick={downloadSample}
          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          <Download className="h-4 w-4" />
          Download Sample CSV Template
        </button>
      </div>

      {!file ? (
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-600">
            <span className="font-medium">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-700">CSV files only</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-gray-500" />
              <div>
                <p className="font-medium text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-700">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <button
              onClick={reset}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!importResult && (
            <div className="flex gap-3">
              <button
                onClick={processCSV}
                disabled={isProcessing}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing...' : 'Preview Import'}
              </button>
              <button
                onClick={reset}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          )}

          {importResult && (
            <div className="space-y-4">
              {importResult.success ? (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-medium text-green-800">Import Ready</h3>
                      <p className="text-sm text-green-700 mt-1">
                        Found {importResult.expenses.length} valid expenses
                        {importResult.duplicatesSkipped > 0 && `, ${importResult.duplicatesSkipped} duplicates skipped`}
                        {importResult.skippedRows > 0 && `, ${importResult.skippedRows} invalid rows skipped`}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-medium text-red-800">Import Failed</h3>
                      <p className="text-sm text-red-700 mt-1">
                        {importResult.skippedRows} invalid rows
                        {importResult.duplicatesSkipped > 0 && `, ${importResult.duplicatesSkipped} duplicates skipped`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {importResult.errors.length > 0 && (
                <div className="max-h-40 overflow-y-auto bg-gray-50 border rounded-lg p-3">
                  <h4 className="font-medium text-gray-900 mb-2">Import Issues:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {importResult.errors.slice(0, 10).map((error, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-red-500 mt-0.5">•</span>
                        {error}
                      </li>
                    ))}
                    {importResult.errors.length > 10 && (
                      <li className="text-gray-700 italic">
                        ... and {importResult.errors.length - 10} more issues
                      </li>
                    )}
                  </ul>
                </div>
              )}

              <div className="flex gap-3">
                {importResult.success && importResult.expenses.length > 0 && (
                  <button
                    onClick={handleImport}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                  >
                    Import {importResult.expenses.length} Expenses
                  </button>
                )}
                <button
                  onClick={reset}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  {importResult.success ? 'Import Another File' : 'Try Again'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}