import { Switch, Route, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import MotivationalBanner from "@/components/MotivationalBanner";
import CosmicOverheatMeter from "@/components/CosmicOverheatMeter";
import CosmicActivityFeed from "@/components/CosmicActivityFeed";
import { AuthProvider, useAuthContext } from "@/contexts/AuthContext";
import { AchievementProvider, useAchievements } from "@/contexts/AchievementContext";
import Dashboard from "@/pages/Dashboard";
import Achievements from "@/pages/Achievements";
import Forge from "@/pages/Forge";
import Leaderboard from "@/pages/Leaderboard";
import Feed from "@/pages/Feed";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Feed} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/achievements" component={Achievements} />
      <Route path="/forge" component={Forge} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/feed" component={Feed} />
    </Switch>
  );
}

function AppContent() {
  const [location] = useLocation();
  const { trackPageVisit, trackBannerRead } = useAchievements();

  useEffect(() => {
    trackPageVisit(location);
  }, [location, trackPageVisit]);

  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-mobile": "18rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties} defaultOpen={false}>
      <div className="flex h-screen w-full crt-effect reality-distort">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <header className="flex items-center justify-between gap-2 sm:gap-4 p-3 sm:p-4 border-b flex-shrink-0">
            <SidebarTrigger className="h-10 w-10 sm:h-9 sm:w-9" data-testid="button-sidebar-toggle" />
            <div className="flex-1 max-w-md hidden sm:block">
              <CosmicOverheatMeter />
            </div>
            <ThemeToggle />
          </header>
          <MotivationalBanner onPhraseChange={trackBannerRead} />
          <div className="flex-1 overflow-y-auto">
            <div className="flex min-h-full">
              <main className="flex-1 lg:flex-[2] min-w-0">
                <div className="px-3 py-4 sm:px-6 sm:py-6">
                  <Router />
                </div>
              </main>
              <aside className="hidden lg:block lg:flex-1 min-w-[280px] max-w-[360px] border-l bg-background/50">
                <div className="sticky top-0 px-3 py-4 sm:px-6 sm:py-6">
                  <CosmicActivityFeed />
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AppWithAuth() {
  return (
    <AuthProvider>
      <AchievementProvider>
        <AppContent />
      </AchievementProvider>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppWithAuth />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}