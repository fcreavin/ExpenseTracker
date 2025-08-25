'use client';

import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { SummaryCards } from '@/components/SummaryCards';
import { CategoryChart } from '@/components/CategoryChart';
import { RecentExpenses } from '@/components/RecentExpenses';
import { CloudExportDashboard } from '@/components/CloudExportDashboard';
import { useExpenses } from '@/contexts/ExpenseContext';
import { Cloud, Zap, CheckCircle, Wifi } from 'lucide-react';

export default function Home() {
  const { expenses } = useExpenses();
  const [isCloudDashboardOpen, setIsCloudDashboardOpen] = useState(false);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome to your expense tracker</p>
          </div>
          
          {/* Cloud Export Button with Status Indicators */}
          <div className="flex items-center gap-4">
            {/* Sync Status Indicator */}
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <Wifi className="h-3 w-3 text-green-600" />
              </div>
              <span>All services connected</span>
            </div>

            {/* Main Export Button */}
            <button
              onClick={() => setIsCloudDashboardOpen(true)}
              className="group relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white px-8 py-4 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Cloud className="h-6 w-6" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">Cloud Export Hub</div>
                  <div className="text-xs text-blue-100 opacity-90">Connect • Share • Automate</div>
                </div>
                <Zap className="h-5 w-5 text-yellow-300" />
              </div>
              
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Ready to Export</div>
                <div className="font-semibold text-gray-900">{expenses.length} Records</div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Cloud className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Connected Services</div>
                <div className="font-semibold text-gray-900">3 Active</div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Auto Exports</div>
                <div className="font-semibold text-gray-900">2 Scheduled</div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <div className="w-5 h-5 text-orange-600 font-bold text-lg">📊</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Last Export</div>
                <div className="font-semibold text-gray-900">2 hours ago</div>
              </div>
            </div>
          </div>
        </div>

        <SummaryCards />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CategoryChart />
          <RecentExpenses />
        </div>
      </div>

      <CloudExportDashboard
        isOpen={isCloudDashboardOpen}
        onClose={() => setIsCloudDashboardOpen(false)}
        expenses={expenses}
      />
    </Layout>
  );
}
