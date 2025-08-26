import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Dashboard } from "@/components/dashboard";
import { AccountForm } from "@/components/account-form";
import { TransactionForm } from "@/components/transaction-form";
import { AccountList } from "@/components/account-list";
import { TransactionHistory } from "@/components/transaction-history";
import { Building2, User } from "lucide-react";

export default function BankingPage() {
  const [activeSection, setActiveSection] = useState("dashboard");

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard />;
      case "create-account":
        return <AccountForm mode="create" />;
      case "deposit":
        return <TransactionForm mode="deposit" />;
      case "withdraw":
        return <TransactionForm mode="withdraw" />;
      case "transfer":
        return <TransactionForm mode="transfer" />;
      case "balance":
        return <TransactionForm mode="balance" />;
      case "accounts":
        return <AccountList />;
      case "search":
        return <AccountForm mode="search" />;
      case "transactions":
        return <TransactionHistory />;
      case "delete":
        return <AccountForm mode="delete" />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Building2 className="text-bank-blue text-2xl mr-3" />
                <span className="text-xl font-bold text-gray-900" data-testid="app-title">SecureBank</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600" data-testid="app-subtitle">Banking Management System</span>
              <div className="w-8 h-8 bg-bank-blue rounded-full flex items-center justify-center">
                <User className="text-white text-sm" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
          </div>
          <div className="lg:col-span-3">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}