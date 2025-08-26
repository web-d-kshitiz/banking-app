import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import BankingPage from "@/pages/banking";

// The imports for Toaster and TooltipProvider have been removed.

function Router() {
  return (
    <Switch>
      <Route path="/" component={BankingPage} />
      <Route path="/banking" component={BankingPage} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* The TooltipProvider and Toaster have been removed from around the Router */}
      <Router />
    </QueryClientProvider>
  );
}

export default App;