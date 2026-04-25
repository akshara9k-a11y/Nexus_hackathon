import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import "@/i18n/config";

import Home from "@/pages/Home";
import Chat from "@/pages/Chat";
import Results from "@/pages/Results";
import Family from "@/pages/Family";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";
import { PointsBadge } from "@/components/PointsBadge";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/chat" component={Chat} />
      <Route path="/results" component={Results} />
      <Route path="/family" component={Family} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { setProfile } = useStore();

  // Load demo profile on first visit if completely empty
  useEffect(() => {
    const isFirstVisit = !localStorage.getItem('asaan-storage');
    if (isFirstVisit) {
      setProfile({
        state: 'Maharashtra',
        income: 180000,
        age: 34,
        occupation: 'farmer',
        familySize: 4
      });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
          <PointsBadge />
        </WouterRouter>
        <Toaster position="top-center" richColors />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
