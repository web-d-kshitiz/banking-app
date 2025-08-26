import { storage } from "./storage.js";
import { 
  insertAccountSchema, 
  depositWithdrawSchema, 
  transferSchema, 
  searchSchema 
} from "../shared/schema.js";

export function registerRoutes(app) {
  app.get("/api/accounts", async (req, res) => {
    const accounts = await storage.getAllAccounts();
    res.json(accounts);
  });

  app.get("/api/accounts/:accNo", async (req, res) => {
    const accNo = parseInt(req.params.accNo);
    const account = await storage.getAccount(accNo);
    if (!account) return res.status(404).json({ message: "Account not found" });
    res.json(account);
  });

  app.post("/api/accounts", async (req, res) => {
    try {
      const validatedData = insertAccountSchema.parse(req.body);
      const existingAccount = await storage.getAccount(validatedData.accNo);
      if (existingAccount) {
        return res.status(400).json({ message: "Account number already exists" });
      }
      const account = await storage.createAccount(validatedData);
      res.status(201).json(account);
    } catch (error) {
      res.status(400).json({ message: "Invalid data", errors: error.errors });
    }
  });

  app.post("/api/deposit", async (req, res) => {
    try {
      const { accNo, amount } = depositWithdrawSchema.parse(req.body);
      const account = await storage.getAccount(accNo);
      if (!account) return res.status(404).json({ message: "Account not found" });

      const newBalance = parseFloat(account.balance) + amount;
      await storage.updateAccountBalance(accNo, newBalance);
      await storage.createTransaction({ accNo, type: "Deposit", amount: amount.toString(), balanceAfter: newBalance.toString() });
      res.json({ message: "Deposit successful", newBalance: newBalance.toFixed(2) });
    } catch (error) {
      res.status(400).json({ message: "Invalid data", errors: error.errors });
    }
  });

  app.post("/api/withdraw", async (req, res) => {
    try {
      const { accNo, amount } = depositWithdrawSchema.parse(req.body);
      const account = await storage.getAccount(accNo);
      if (!account) return res.status(404).json({ message: "Account not found" });

      const currentBalance = parseFloat(account.balance);
      if (amount > currentBalance) return res.status(400).json({ message: "Insufficient balance" });

      const newBalance = currentBalance - amount;
      await storage.updateAccountBalance(accNo, newBalance);
      await storage.createTransaction({ accNo, type: "Withdraw", amount: amount.toString(), balanceAfter: newBalance.toString() });
      res.json({ message: "Withdrawal successful", newBalance: newBalance.toFixed(2) });
    } catch (error) {
      res.status(400).json({ message: "Invalid data", errors: error.errors });
    }
  });
  
  app.post("/api/transfer", async (req, res) => {
    try {
        const { fromAccNo, toAccNo, amount } = transferSchema.parse(req.body);

        if (fromAccNo === toAccNo) return res.status(400).json({ message: "Cannot transfer to the same account" });

        const fromAccount = await storage.getAccount(fromAccNo);
        const toAccount = await storage.getAccount(toAccNo);

        if (!fromAccount || !toAccount) return res.status(404).json({ message: "One or both accounts not found" });
        if (amount > parseFloat(fromAccount.balance)) return res.status(400).json({ message: "Insufficient balance" });

        const newFromBalance = parseFloat(fromAccount.balance) - amount;
        const newToBalance = parseFloat(toAccount.balance) + amount;

        await storage.updateAccountBalance(fromAccNo, newFromBalance);
        await storage.updateAccountBalance(toAccNo, newToBalance);

        await storage.createTransaction({ accNo: fromAccNo, type: "Transfer Out", amount: amount.toString(), balanceAfter: newFromBalance.toString() });
        await storage.createTransaction({ accNo: toAccNo, type: "Transfer In", amount: amount.toString(), balanceAfter: newToBalance.toString() });

        res.json({ message: "Transfer successful" });
    } catch (error) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
    }
  });

  app.post("/api/search", async (req, res) => {
    const { searchName } = searchSchema.parse(req.body);
    const accounts = await storage.searchAccountsByName(searchName);
    res.json(accounts);
  });

  app.delete("/api/accounts/:accNo", async (req, res) => {
    const accNo = parseInt(req.params.accNo);
    const deleted = await storage.deleteAccount(accNo);
    if (deleted) return res.json({ message: "Account deleted successfully" });
    res.status(404).json({ message: "Account not found" });
  });

  app.get("/api/transactions/recent", async (req, res) => {
    const transactions = await storage.getRecentTransactions(5);
    res.json(transactions);
  });

  app.get("/api/transactions/:accNo", async (req, res) => {
    const accNo = parseInt(req.params.accNo);
    const transactions = await storage.getTransactionsByAccount(accNo);
    res.json(transactions);
  });

  app.get("/api/stats", async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });
}