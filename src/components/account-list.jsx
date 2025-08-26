import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { RefreshCw, Trash2 } from "lucide-react";

export function AccountList() {
  const queryClient = useQueryClient();

  const { data: accounts, isLoading, refetch } = useQuery({
    queryKey: ["/api/accounts"],
    queryFn: () => apiRequest("GET", "/api/accounts").then(res => res.json()),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: (accNo) => apiRequest("DELETE", `/api/accounts/${accNo}`),
    onSuccess: () => {
      alert("Account deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error) => alert(`Error: ${error.message || "Failed to delete account"}`),
  });

  const handleDeleteClick = (accNo) => {
    if (window.confirm(`Are you sure you want to delete account #${accNo}? This cannot be undone.`)) {
      deleteAccountMutation.mutate(accNo);
    }
  };

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(amount));

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="p-6 border-b flex justify-between items-center">
        <h2 className="text-xl font-bold">All Accounts</h2>
        <button onClick={() => refetch()} className="px-4 py-2 text-white bg-bank-blue hover:bg-blue-700 rounded-md flex items-center">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </button>
      </div>
      <div className="p-6">
        {isLoading ? <p>Loading accounts...</p> :
          accounts && accounts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account No</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Balance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {accounts.map((account) => (
                    <tr key={account.accNo}>
                      <td className="px-6 py-4">{account.accNo}</td>
                      <td className="px-6 py-4">{account.name}</td>
                      <td className="px-6 py-4">{account.accType}</td>
                      <td className="px-6 py-4">{formatCurrency(account.balance)}</td>
                      <td className="px-6 py-4">
                        <button onClick={() => handleDeleteClick(account.accNo)} className="text-red-600 hover:text-red-900">
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-center text-gray-500">No accounts found.</p>}
      </div>
    </div>
  );
}