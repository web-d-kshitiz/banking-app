import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest } from "@/lib/queryClient";

// Schema to validate the account number input
const searchSchema = z.object({
  accNo: z.coerce.number().positive("A valid account number is required"),
});

export function TransactionHistory() {
  const [searchedAccNo, setSearchedAccNo] = useState(null);

  const form = useForm({
    resolver: zodResolver(searchSchema),
    defaultValues: { accNo: "" },
  });

  // Query to fetch transactions for the searched account number
  const { data: transactions, isLoading, isError, error } = useQuery({
    queryKey: ["/api/transactions", searchedAccNo],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/transactions/${searchedAccNo}`);
      return res.json();
    },
    enabled: !!searchedAccNo, // Only run the query if `searchedAccNo` has a value
  });

  // This function is called when the user submits the form
  const handleSearch = (data) => {
    setSearchedAccNo(data.accNo);
  };

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(amount));
  const formatDate = (dateString) => new Date(dateString).toLocaleString();

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-bold mb-4">View Transaction History</h2>
        <form onSubmit={form.handleSubmit(handleSearch)} className="flex items-end space-x-4">
          <div className="flex-grow">
            <label htmlFor="accNo" className="block text-sm font-medium text-gray-700">Account Number</label>
            <input 
              type="number"
              {...form.register("accNo")}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2"
              placeholder="Enter account number"
            />
            {form.formState.errors.accNo && <p className="text-sm text-red-600 mt-1">{form.formState.errors.accNo.message}</p>}
          </div>
          <button type="submit" className="px-4 py-2 text-white bg-bank-blue hover:bg-blue-700 rounded-md h-11">Search</button>
        </form>
      </div>

      {/* This section only appears after a search has been made */}
      {searchedAccNo && (
        <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b">
                <h2 className="text-lg font-semibold">History for Account #{searchedAccNo}</h2>
            </div>
            <div className="p-6">
                {isLoading && <p>Loading history...</p>}
                {isError && <p className="text-red-600">Error: {error.message}</p>}
                
                {transactions && transactions.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Balance After</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                        {transactions.map((tx) => (
                            <tr key={tx.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(tx.timestamp)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{tx.type}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(tx.amount)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">{formatCurrency(tx.balanceAfter)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
                )}
                {transactions && transactions.length === 0 && (
                <p className="text-center text-gray-500">No transaction history found for this account.</p>
                )}
          </div>
        </div>
      )}
    </div>
  );
}