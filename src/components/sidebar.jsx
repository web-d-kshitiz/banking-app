import { 
  BarChart3, UserPlus, PlusCircle, MinusCircle, ArrowRightLeft, 
  Wallet, List, Search, History, UserMinus 
} from "lucide-react";

export function Sidebar({ activeSection, onSectionChange }) {
  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "accounts", label: "All Accounts", icon: List },
    { id: "create-account", label: "Create Account", icon: UserPlus },
    { id: "deposit", label: "Deposit", icon: PlusCircle },
    { id: "withdraw", label: "Withdraw", icon: MinusCircle },
    { id: "transfer", label: "Transfer", icon: ArrowRightLeft },
    { id: "search", label: "Search Accounts", icon: Search },
    { id: "transactions", label: "Transaction History", icon: History },
    { id: "delete", label: "Delete Account", icon: UserMinus },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Operations</h2>
      <nav className="space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const isDelete = item.id === "delete";
          
          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`
                w-full text-left px-4 py-3 text-sm font-medium rounded-lg flex items-center transition-colors
                ${isActive 
                  ? "bg-bank-blue text-white" 
                  : isDelete 
                    ? "text-red-600 hover:bg-red-50" 
                    : "text-gray-700 hover:bg-gray-50"
                }
              `}
            >
              <Icon className="mr-3 h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}