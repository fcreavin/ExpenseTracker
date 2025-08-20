import { Layout } from '@/components/Layout';
import { SummaryCards } from '@/components/SummaryCards';
import { CategoryChart } from '@/components/CategoryChart';
import { RecentExpenses } from '@/components/RecentExpenses';

export default function Home() {
  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Welcome to your expense tracker</p>
        </div>

        <SummaryCards />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CategoryChart />
          <RecentExpenses />
        </div>
      </div>
    </Layout>
  );
}
