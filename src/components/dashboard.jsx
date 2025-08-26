import { useQuery } from "@tanstack/react-query";
import { Users, DollarSign, TrendingUp } from "lucide-react";

export function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: () => fetch('http://localhost:3001/api/stats').then(res => res.json()),
  });

  const { data: recentTransactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ["recentTransactions"],
    // CORRECT
queryFn: () => fetch('http://localhost:3001/api/transactions/recent').then(res => res.json()),
  });

  const formatCurrency = (amount) => {
    if (typeof amount !== 'string' && typeof amount !== 'number') return '$0.00';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(amount));
  };

  const getTransactionTypeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'deposit': case 'transfer in': return 'bg-green-100 text-green-800';
      case 'withdraw': case 'transfer out': return 'bg-red-100 text-red-800';
      case 'account created': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimeAgo = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Banking Dashboard</h1>
        <p className="text-gray-600">Manage your banking operations efficiently.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg"><Users className="text-bank-blue text-xl" /></div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Accounts</p>
              {statsLoading ? <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" /> :
                <p className="text-2xl font-bold text-gray-900">{stats?.totalAccounts.toLocaleString() || 0}</p>}
            </div>
          </div>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg"><DollarSign className="text-green-600 text-xl" /></div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Deposits</p>
              {statsLoading ? <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" /> :
                <p className="text-2xl font-bold text-gray-900">{stats?.totalDeposits || "$0.00"}</p>}
            </div>
          </div>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg"><TrendingUp className="text-orange-600 text-xl" /></div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Daily Transactions</p>
              {statsLoading ? <div className="h-8 w-12 bg-gray-200 rounded animate-pulse" /> :
                <p className="text-2xl font-bold text-gray-900">{stats?.dailyTransactions || 0}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b"><h2 className="text-lg font-semibold">Recent Transactions</h2></div>
        <div className="p-6">
          {transactionsLoading ? <p>Loading transactions...</p> :
            recentTransactions && recentTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Balance</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">{tx.accNo}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTransactionTypeColor(tx.type)}`}>{tx.type}</span>
                        </td>
                        <td className="px-6 py-4">{formatCurrency(tx.amount)}</td>
                        <td className="px-6 py-4">{formatCurrency(tx.balanceAfter)}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{formatTimeAgo(tx.timestamp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-center text-gray-500">No recent transactions</p>}
        </div>
      </div>
    </div>
  );
}