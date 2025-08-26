import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertAccountSchema, searchSchema, deleteAccountSchema } from "../../shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { AlertTriangle } from "lucide-react";

export function AccountForm({ mode }) {
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const queryClient = useQueryClient();

  const getFormSchema = () => {
    switch (mode) {
      case "create": return insertAccountSchema;
      case "search": return searchSchema;
      case "delete": return deleteAccountSchema;
      default: return insertAccountSchema;
    }
  };

  const form = useForm({
    resolver: zodResolver(getFormSchema()),
    defaultValues: mode === "create" ? { accNo: 0, name: "", accType: "", balance: "0" } :
                   mode === "search" ? { searchName: "" } :
                   { accNo: 0 },
  });

  const createAccountMutation = useMutation({
    mutationFn: (data) => apiRequest("POST", "/api/accounts", data).then(res => res.json()),
    onSuccess: () => {
      alert("Account created successfully!");
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error) => alert(`Error: ${error.message || "Failed to create account"}`),
  });

  const searchMutation = useMutation({
    mutationFn: (data) => apiRequest("POST", "/api/search", data).then(res => res.json()),
    onSuccess: (data) => {
      setSearchResults(data);
      setShowResults(true);
      alert(`Search completed. Found ${data.length} account(s)`);
    },
    onError: (error) => alert(`Error: ${error.message || "Failed to search accounts"}`),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: (accNo) => apiRequest("DELETE", `/api/accounts/${accNo}`).then(res => res.json()),
    onSuccess: () => {
      alert("Account deleted successfully!");
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error) => alert(`Error: ${error.message || "Failed to delete account"}`),
  });

  const onSubmit = (data) => {
    const parsedData = { ...data, accNo: parseInt(data.accNo, 10) || 0 };
    switch (mode) {
      case "create": createAccountMutation.mutate(parsedData); break;
      case "search": searchMutation.mutate(data); break;
      case "delete": deleteAccountMutation.mutate(parsedData.accNo); break;
    }
  };

  const getTitle = () => ({
    create: "Create New Account", search: "Search Accounts", delete: "Delete Account",
  }[mode] || "Account Form");

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(amount));

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className={`text-xl font-bold ${mode === 'delete' ? 'text-red-600' : ''}`}>{getTitle()}</h2>
        {mode === 'delete' && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
            <AlertTriangle className="h-5 w-5 mr-3" />
            <strong>Warning:</strong> This action cannot be undone.
          </div>
        )}
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
          {mode === 'create' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="accNo" className="block text-sm font-medium text-gray-700">Account Number</label>
                  <input type="number" {...form.register("accNo")} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
                </div>
                <div>
                  <label htmlFor="accType" className="block text-sm font-medium text-gray-700">Account Type</label>
                  <select {...form.register("accType")} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2">
                    <option value="">Select type...</option>
                    <option value="Savings">Savings</option>
                    <option value="Current">Current</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Account Holder Name</label>
                <input {...form.register("name")} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label htmlFor="balance" className="block text-sm font-medium text-gray-700">Initial Balance</label>
                <input type="number" step="0.01" {...form.register("balance")} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
              </div>
            </>
          )}
          {mode === 'search' && (
            <div>
              <label htmlFor="searchName" className="block text-sm font-medium text-gray-700">Search by Name</label>
              <input {...form.register("searchName")} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
            </div>
          )}
          {mode === 'delete' && (
            <div>
              <label htmlFor="accNo" className="block text-sm font-medium text-gray-700">Account Number to Delete</label>
              <input type="number" {...form.register("accNo")} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
            </div>
          )}
          <div className="flex justify-end">
            <button type="submit" className={`px-4 py-2 text-white rounded-md ${mode === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-bank-blue hover:bg-blue-700'}`}>Submit</button>
          </div>
        </form>
      </div>
      {mode === 'search' && showResults && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-bold mb-4">Search Results</h2>
          {searchResults.length > 0 ? (
            <div className="space-y-4">
              {searchResults.map(account => (
                <div key={account.accNo} className="p-4 bg-gray-50 rounded-lg border">
                  <h4 className="font-medium">{account.name} (No: {account.accNo})</h4>
                  <p className="text-gray-600">{account.accType} - <span className="font-semibold">{formatCurrency(account.balance)}</span></p>
                </div>
              ))}
            </div>
          ) : <p>No accounts found.</p>}
        </div>
      )}
    </div>
  );
}