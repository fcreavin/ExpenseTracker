'use client';

import { useExpenses } from '@/contexts/ExpenseContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { ExpenseCategory } from '@/types';

const COLORS = {
  Food: '#8884d8',
  Transportation: '#82ca9d',
  Entertainment: '#ffc658',
  Shopping: '#ff7300',
  Bills: '#ff0000',
  Other: '#8dd1e1'
};

export function CategoryChart() {
  const { summary, setFilters } = useExpenses();
  const router = useRouter();

  const chartData = Object.entries(summary.categoryBreakdown)
    .filter(([, amount]) => amount > 0)
    .map(([category, amount]) => ({
      name: category,
      value: amount,
      color: COLORS[category as keyof typeof COLORS] || COLORS.Other
    }));

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Expenses by Category</h3>
        <div className="flex items-center justify-center h-64 text-gray-700">
          <div className="text-center">
            <p className="text-lg">No expenses to display</p>
            <p className="text-sm">Add some expenses to see the breakdown</p>
          </div>
        </div>
      </div>
    );
  }

  const handleCategoryClick = (category: string) => {
    setFilters({ category: category as ExpenseCategory });
    router.push('/expenses');
  };

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            {formatCurrency(data.value)} ({((data.value / summary.totalExpenses) * 100).toFixed(1)}%)
          </p>
          <p className="text-xs text-blue-600 mt-1">Click to filter expenses</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Expenses by Category</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey="value"
              label={false}
              onClick={(data) => handleCategoryClick(data.name)}
              style={{ cursor: 'pointer' }}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} style={{ cursor: 'pointer' }} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value, entry) => (
                <span 
                  style={{ color: entry.color, cursor: 'pointer' }}
                  onClick={() => handleCategoryClick(value)}
                  className="hover:underline"
                >
                  {value} ({formatCurrency(entry.payload?.value || 0)})
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}