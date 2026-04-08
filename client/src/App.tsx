import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppLayout from "@/components/AppLayout";
import Dashboard from "@/pages/Dashboard";
import BatchPlanner from "@/pages/BatchPlanner";
import Shop from "@/pages/Shop";
import Cart from "@/pages/Cart";
import Orders from "@/pages/Orders";
import OrderDetail from "@/pages/OrderDetail";
import OccasionDetail from "@/pages/OccasionDetail";
import ContactDetail from "@/pages/ContactDetail";
import AiAssistant from "@/pages/AiAssistant";
import NotFound from "@/pages/not-found";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={() => <AppLayout><Dashboard /></AppLayout>} />
      <Route path="/batch" component={() => <AppLayout><BatchPlanner /></AppLayout>} />
      <Route path="/shop" component={() => <AppLayout><Shop /></AppLayout>} />
      <Route path="/cart" component={() => <AppLayout><Cart /></AppLayout>} />
      <Route path="/orders" component={() => <AppLayout><Orders /></AppLayout>} />
      <Route path="/orders/:id" component={() => <AppLayout><OrderDetail /></AppLayout>} />
      <Route path="/occasions/:id" component={() => <AppLayout><OccasionDetail /></AppLayout>} />
      <Route path="/contacts/:id" component={() => <AppLayout><ContactDetail /></AppLayout>} />
      <Route path="/assistant/:contactId" component={() => <AppLayout><AiAssistant /></AppLayout>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router hook={useHashLocation}>
          <AppRouter />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
