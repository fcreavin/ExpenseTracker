'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Plus, List, Download, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useExpenses } from '@/contexts/ExpenseContext';

const navItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/add', label: 'Add Expense', icon: Plus },
  { href: '/expenses', label: 'All Expenses', icon: List },
  { href: '/import', label: 'Import CSV', icon: Upload },
];

export function Navigation() {
  const pathname = usePathname();
  const { exportToCSV } = useExpenses();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-gray-900">Expense Tracker</h1>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors',
                        isActive
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={exportToCSV}
              className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <div className="md:hidden">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-50">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium transition-colors',
                  isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={exportToCSV}
            className="w-full flex items-center gap-3 px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 transition-colors rounded-md"
          >
            <Download className="h-5 w-5" />
            Export CSV
          </button>
        </div>
      </div>
    </nav>
  );
}