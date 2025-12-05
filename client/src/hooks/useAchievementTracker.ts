import { useEffect, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: string;
  rarity: string;
  triggerType: string;
  triggerValue: number | null;
}

interface TrackerState {
  refreshCount: number;
  clickCounts: Map<string, number>;
  scrollDistance: number;
  hoverStartTime: number | null;
  hoverElement: string | null;
  idleStartTime: number;
  visitedPages: Set<string>;
  speedRunStart: number | null;
  bannerReads: number;
}

export function useAchievementTracker(isAuthenticated: boolean) {
  const { toast } = useToast();
  const stateRef = useRef<TrackerState>({
    refreshCount: parseInt(sessionStorage.getItem('refreshCount') || '0'),
    clickCounts: new Map(),
    scrollDistance: 0,
    hoverStartTime: null,
    hoverElement: null,
    idleStartTime: Date.now(),
    visitedPages: new Set(),
    speedRunStart: null,
    bannerReads: parseInt(sessionStorage.getItem('bannerReads') || '0'),
  });
  const earnedRef = useRef<Set<string>>(new Set());

  const { data: achievements } = useQuery<Achievement[]>({
    queryKey: ['/api/achievements'],
    enabled: isAuthenticated,
  });

  const { data: userAchievements } = useQuery<{ achievementId: string }[]>({
    queryKey: ['/api/user/achievements'],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (userAchievements) {
      userAchievements.forEach(ua => earnedRef.current.add(ua.achievementId));
    }
  }, [userAchievements]);

  const earnAchievement = useCallback(async (achievement: Achievement) => {
    if (!isAuthenticated || earnedRef.current.has(achievement.id)) return;
    
    earnedRef.current.add(achievement.id);
    
    try {
      await apiRequest("POST", `/api/user/achievements/${achievement.id}`);
      queryClient.invalidateQueries({ queryKey: ['/api/user/achievements'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      toast({
        title: `Achievement Unlocked!`,
        description: `${achievement.name} - ${achievement.description}`,
      });
    } catch (error) {
      earnedRef.current.delete(achievement.id);
    }
  }, [isAuthenticated, toast]);

  const checkAchievement = useCallback((triggerType: string, value: number) => {
    if (!achievements) return;
    
    const matching = achievements.find(
      a => a.triggerType === triggerType && 
           a.triggerValue !== null && 
           value >= a.triggerValue &&
           !earnedRef.current.has(a.id)
    );
    
    if (matching) {
      earnAchievement(matching);
    }
  }, [achievements, earnAchievement]);

  useEffect(() => {
    if (!isAuthenticated) return;

    stateRef.current.refreshCount += 1;
    sessionStorage.setItem('refreshCount', stateRef.current.refreshCount.toString());
    checkAchievement('refresh_count', stateRef.current.refreshCount);
  }, [isAuthenticated, checkAchievement]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handleScroll = () => {
      stateRef.current.scrollDistance = Math.abs(window.scrollY);
      if (stateRef.current.scrollDistance === 420) {
        checkAchievement('scroll_distance', 420);
      }
    };

    const handleMouseMove = () => {
      stateRef.current.idleStartTime = Date.now();
    };

    const checkIdle = setInterval(() => {
      const idleTime = Date.now() - stateRef.current.idleStartTime;
      if (idleTime >= 30000) {
        checkAchievement('idle_time', idleTime);
      }
    }, 5000);

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(checkIdle);
    };
  }, [isAuthenticated, checkAchievement]);

  const trackClick = useCallback((elementId: string) => {
    const count = (stateRef.current.clickCounts.get(elementId) || 0) + 1;
    stateRef.current.clickCounts.set(elementId, count);
    checkAchievement('click_count', count);
  }, [checkAchievement]);

  const trackHoverStart = useCallback((elementId: string) => {
    stateRef.current.hoverStartTime = Date.now();
    stateRef.current.hoverElement = elementId;
  }, []);

  const trackHoverEnd = useCallback(() => {
    if (stateRef.current.hoverStartTime) {
      const duration = Date.now() - stateRef.current.hoverStartTime;
      if (duration >= 4200 && duration <= 4400) {
        checkAchievement('hover_duration', duration);
      }
      stateRef.current.hoverStartTime = null;
      stateRef.current.hoverElement = null;
    }
  }, [checkAchievement]);

  const trackPalindrome = useCallback((text: string) => {
    const clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (clean.length >= 3 && clean === clean.split('').reverse().join('')) {
      checkAchievement('palindrome', 1);
    }
  }, [checkAchievement]);

  const trackPageVisit = useCallback((page: string) => {
    if (!stateRef.current.speedRunStart) {
      stateRef.current.speedRunStart = Date.now();
    }
    stateRef.current.visitedPages.add(page);
    
    if (stateRef.current.visitedPages.size >= 5) {
      const elapsed = Date.now() - stateRef.current.speedRunStart;
      if (elapsed <= 10000) {
        checkAchievement('speed_run', elapsed);
      }
    }
  }, [checkAchievement]);

  const trackBannerRead = useCallback(() => {
    stateRef.current.bannerReads += 1;
    sessionStorage.setItem('bannerReads', stateRef.current.bannerReads.toString());
    checkAchievement('banner_reads', stateRef.current.bannerReads);
  }, [checkAchievement]);

  const trackForgeEmpty = useCallback(() => {
    checkAchievement('forge_empty', 1);
  }, [checkAchievement]);

  return {
    trackClick,
    trackHoverStart,
    trackHoverEnd,
    trackPalindrome,
    trackPageVisit,
    trackBannerRead,
    trackForgeEmpty,
  };
}