'use client';

import { useRouter } from 'next/navigation';
import { CSVImport } from '@/components/CSVImport';
import { useExpenses } from '@/contexts/ExpenseContext';
import { Expense } from '@/types';

export default function ImportPage() {
  const router = useRouter();
  const { importExpenses } = useExpenses();

  const handleImport = (expenses: Expense[]) => {
    importExpenses(expenses);
    
    // Show success message and redirect
    const count = expenses.length;
    alert(`Successfully imported ${count} expense${count !== 1 ? 's' : ''}`);
    router.push('/expenses');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Import Expenses</h1>
          <p className="mt-2 text-lg text-gray-800">
            Upload a CSV file to import your expense data
          </p>
        </div>

        <CSVImport onImport={handleImport} />

        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">CSV Format Requirements</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Required Columns (in order):</h4>
              <ol className="list-decimal list-inside text-sm text-gray-800 space-y-1 ml-4">
                <li><strong>Date</strong> - Format: YYYY-MM-DD, MM/DD/YYYY, or DD/MM/YYYY</li>
                <li><strong>Vendor</strong> - Description/vendor name for the expense</li>
                <li><strong>Amount</strong> - Positive number (currency symbols optional)</li>
                <li><strong>Expense Category</strong> - Must match one of the supported categories</li>
                <li><strong>Expense Sub-Category</strong> - Optional, must be valid for the category</li>
              </ol>
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-2">Supported Categories:</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-gray-800">
                <div>• Auto</div>
                <div>• Career</div>
                <div>• Food</div>
                <div>• Entertainment</div>
                <div>• Fuel/Transport</div>
                <div>• Giving/Taxes</div>
                <div>• Health</div>
                <div>• Home</div>
                <div>• Other</div>
                <div>• Personal</div>
                <div>• Shopping</div>
                <div>• Subscriptions</div>
                <div>• Travel</div>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Tips for Best Results:</h4>
              <ul className="list-disc list-inside text-sm text-blue-800 space-y-1 ml-4">
                <li>The system will attempt to match similar category names automatically</li>
                <li>Sub-categories are optional but recommended for better organization</li>
                <li>Invalid rows will be skipped and reported in the preview</li>
                <li>Download the sample template for the exact format</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}