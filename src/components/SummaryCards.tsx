'use client';

import { useExpenses } from '@/contexts/ExpenseContext';
import { formatCurrency } from '@/lib/utils';
import { DollarSign, Calendar, TrendingUp, Receipt } from 'lucide-react';

export function SummaryCards() {
  const { summary, expenses } = useExpenses();

  const cards = [
    {
      title: 'Total Expenses',
      value: formatCurrency(summary.totalExpenses),
      icon: DollarSign,
      color: 'text-blue-600 bg-blue-100',
      description: 'All time total'
    },
    {
      title: 'This Month',
      value: formatCurrency(summary.monthlyTotal),
      icon: Calendar,
      color: 'text-green-600 bg-green-100',
      description: 'Current month spending'
    },
    {
      title: 'Total Transactions',
      value: expenses.length.toString(),
      icon: Receipt,
      color: 'text-purple-600 bg-purple-100',
      description: 'Number of expenses'
    },
    {
      title: 'Average per Transaction',
      value: expenses.length > 0 ? formatCurrency(summary.totalExpenses / expenses.length) : '$0.00',
      icon: TrendingUp,
      color: 'text-orange-600 bg-orange-100',
      description: 'Average expense amount'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                <p className="text-2xl font-semibold text-gray-900 mb-1">{card.value}</p>
                <p className="text-xs text-gray-500">{card.description}</p>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}