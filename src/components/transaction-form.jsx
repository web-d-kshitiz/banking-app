import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";

// Schema for validating the form data
const transactionSchema = z.object({
  accNo: z.coerce.number().positive("Account number is required"),
  amount: z.coerce.number().positive("Amount must be positive").optional(),
  toAccNo: z.coerce.number().positive("Recipient account is required").optional(),
});

export function TransactionForm({ mode }) {
  const queryClient = useQueryClient();
  const [balanceResult, setBalanceResult] = useState(null);

  const form = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: { accNo: "", amount: "", toAccNo: "" },
  });

  // Mutation for actions that change data (deposit, withdraw, transfer)
  const mutation = useMutation({
    mutationFn: (variables) => {
      const { endpoint, data } = variables;
      return apiRequest("POST", endpoint, data);
    },
    onSuccess: async (response) => {
      const data = await response.json();
      alert(`Success: ${data.message || "Transaction completed."}`);
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      form.reset();
    },
    onError: (error) => {
      alert(`Error: ${error.message || "Transaction failed."}`);
    },
  });

  // Query for actions that only fetch data (check balance)
  const { refetch: fetchBalance, isFetching: isBalanceFetching } = useQuery({
    queryKey: ['balance', form.getValues('accNo')],
    queryFn: async () => {
      const accNo = form.getValues('accNo');
      if (!accNo) return null;
      const res = await apiRequest("GET", `/api/accounts/${accNo}`);
      return res.json();
    },
    enabled: false, // This query will only run when we manually call `refetch`
    onSuccess: (data) => {
      setBalanceResult(data);
    },
    onError: (error) => {
      alert(`Error: ${error.message || "Failed to fetch balance."}`);
    }
  });


  // Handle form submission
  const onSubmit = (data) => {
    setBalanceResult(null); // Clear previous balance result
    const endpoints = {
      deposit: { endpoint: "/api/deposit", data: { accNo: data.accNo, amount: data.amount } },
      withdraw: { endpoint: "/api/withdraw", data: { accNo: data.accNo, amount: data.amount } },
      transfer: { endpoint: "/api/transfer", data: { fromAccNo: data.accNo, toAccNo: data.toAccNo, amount: data.amount } },
    };

    if (mode === 'balance') {
      fetchBalance();
    } else {
      mutation.mutate(endpoints[mode]);
    }
  };

  const titles = {
    deposit: "Deposit Money",
    withdraw: "Withdraw Money",
    transfer: "Transfer Money",
    balance: "Check Balance",
  };
  
  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(amount));

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-bold mb-6">{titles[mode]}</h2>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="accNo" className="block text-sm font-medium text-gray-700">
              {mode === 'transfer' ? 'From Account Number' : 'Account Number'}
            </label>
            <input 
              type="number" 
              {...form.register("accNo")} 
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" 
            />
            {form.formState.errors.accNo && <p className="text-sm text-red-600 mt-1">{form.formState.errors.accNo.message}</p>}
          </div>

          {mode === 'transfer' && (
            <div>
              <label htmlFor="toAccNo" className="block text-sm font-medium text-gray-700">To Account Number</label>
              <input 
                type="number" 
                {...form.register("toAccNo")} 
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" 
              />
               {form.formState.errors.toAccNo && <p className="text-sm text-red-600 mt-1">{form.formState.errors.toAccNo.message}</p>}
            </div>
          )}

          {['deposit', 'withdraw', 'transfer'].includes(mode) && (
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Amount</label>
              <input 
                type="number" 
                step="0.01" 
                {...form.register("amount")} 
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" 
                placeholder="0.00"
              />
               {form.formState.errors.amount && <p className="text-sm text-red-600 mt-1">{form.formState.errors.amount.message}</p>}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button 
              type="submit" 
              className="px-4 py-2 text-white bg-bank-blue hover:bg-blue-700 rounded-md" 
              disabled={mutation.isPending || isBalanceFetching}
            >
              {isBalanceFetching ? "Checking..." : "Submit"}
            </button>
          </div>
        </form>
      </div>

      {balanceResult && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-bold mb-4">Balance Result</h2>
            <div className="space-y-2 text-gray-800">
                <p><strong>Account Holder:</strong> {balanceResult.name}</p>
                <p><strong>Account Number:</strong> {balanceResult.accNo}</p>
                <p className="text-lg font-semibold">
                    <strong>Current Balance:</strong> {formatCurrency(balanceResult.balance)}
                </p>
            </div>
        </div>
      )}
    </div>
  );
}