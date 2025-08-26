import { nanoid } from 'nanoid';

// In-memory data stores
let accounts = [];
let transactions = [];

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(parseFloat(amount));
};

export const storage = {
  // Account Methods
  getAllAccounts: async () => accounts,
  getAccount: async (accNo) => accounts.find(acc => acc.accNo === accNo),
  createAccount: async (data) => {
    const newAccount = { ...data, balance: data.balance.toString() };
    accounts.push(newAccount);
    await storage.createTransaction({
        accNo: data.accNo,
        type: 'Account Created',
        amount: data.balance.toString(),
        balanceAfter: data.balance.toString()
    });
    return newAccount;
  },
  deleteAccount: async (accNo) => {
    const initialLength = accounts.length;
    accounts = accounts.filter(acc => acc.accNo !== accNo);
    transactions = transactions.filter(tx => tx.accNo !== accNo);
    return accounts.length < initialLength;
  },
  updateAccountBalance: async (accNo, newBalance) => {
    const account = await storage.getAccount(accNo);
    if (account) {
      account.balance = newBalance.toString();
      return account;
    }
    return null;
  },
  searchAccountsByName: async (name) => {
    const searchTerm = name.toLowerCase();
    return accounts.filter(acc => acc.name.toLowerCase().includes(searchTerm));
  },

  // Transaction Methods
  createTransaction: async (data) => {
    const newTransaction = {
      ...data,
      id: nanoid(),
      timestamp: new Date().toISOString()
    };
    transactions.push(newTransaction);
    return newTransaction;
  },
  getTransactionsByAccount: async (accNo) => {
    return transactions
      .filter(tx => tx.accNo === accNo)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },
  getRecentTransactions: async (limit = 5) => {
    return transactions
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  },

  // Stats Method
  getStats: async () => {
    const totalAccounts = accounts.length;
    const totalDeposits = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
    
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dailyTransactions = transactions.filter(tx => new Date(tx.timestamp) > oneDayAgo).length;

    return {
      totalAccounts,
      totalDeposits: formatCurrency(totalDeposits),
      dailyTransactions,
    };
  }
};