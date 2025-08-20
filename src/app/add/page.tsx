import { Layout } from '@/components/Layout';
import { ExpenseForm } from '@/components/ExpenseForm';

export default function AddExpense() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Add New Expense</h1>
          <p className="text-gray-600">Record a new expense to track your spending</p>
        </div>

        <ExpenseForm />
      </div>
    </Layout>
  );
}