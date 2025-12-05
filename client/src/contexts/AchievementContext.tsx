import { createContext, useContext, ReactNode } from "react";
import { useAchievementTracker } from "@/hooks/useAchievementTracker";
import { useAuthContext } from "./AuthContext";

interface AchievementContextType {
  trackClick: (elementId: string) => void;
  trackHoverStart: (elementId: string) => void;
  trackHoverEnd: () => void;
  trackPalindrome: (text: string) => void;
  trackPageVisit: (page: string) => void;
  trackBannerRead: () => void;
  trackForgeEmpty: () => void;
  trackHesitation: (currentLength: number) => void;
}

const AchievementContext = createContext<AchievementContextType | null>(null);

export function AchievementProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthContext();
  const tracker = useAchievementTracker(isAuthenticated);

  return (
    <AchievementContext.Provider value={tracker}>
      {children}
    </AchievementContext.Provider>
  );
}

export function useAchievements() {
  const context = useContext(AchievementContext);
  if (!context) {
    throw new Error("useAchievements must be used within AchievementProvider");
  }
  return context;
}