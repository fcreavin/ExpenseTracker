'use client';

import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { SummaryCards } from '@/components/SummaryCards';
import { CategoryChart } from '@/components/CategoryChart';
import { RecentExpenses } from '@/components/RecentExpenses';
import { AdvancedExportModal } from '@/components/AdvancedExportModal';
import { useExpenses } from '@/contexts/ExpenseContext';
import { FileSpreadsheet } from 'lucide-react';

export default function Home() {
  const { expenses } = useExpenses();
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome to your expense tracker</p>
          </div>
          
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            <FileSpreadsheet className="h-5 w-5" />
            Advanced Export
          </button>
        </div>

        <SummaryCards />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CategoryChart />
          <RecentExpenses />
        </div>
      </div>

      <AdvancedExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        expenses={expenses}
      />
    </Layout>
  );
}
