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
  lifetimeRefreshes: number;
  clickCounts: Map<string, number>;
  scrollDistance: number;
  hoverStartTime: number | null;
  hoverElement: string | null;
  idleStartTime: number;
  visitedPages: Set<string>;
  speedRunStart: number | null;
  bannerReads: number;
  konamiProgress: number;
  konamiSequence: string[];
  tabSwitchCount: number;
  tabSwitchStart: number | null;
  blurStart: number | null;
  mousePositions: { x: number; y: number; time: number }[];
  lastScrollY: number;
  scrollDirection: number;
  scrollOscillations: number;
  tripleClickCount: number;
  rapidClickTimes: number[];
  hesitationCount: number;
  lastInputLength: number;
  resizeCount: number;
  keyPressBuffer: { time: number; count: number };
  escapePresses: number;
  rightClicks: number;
  silenceStart: number;
  fullscreenToggles: number;
  lastScrollTime: number;
  scrollVelocities: number[];
}

const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

export function useAchievementTracker(isAuthenticated: boolean) {
  const { toast } = useToast();
  const stateRef = useRef<TrackerState>({
    refreshCount: parseInt(sessionStorage.getItem('refreshCount') || '0'),
    lifetimeRefreshes: parseInt(localStorage.getItem('lifetimeRefreshes') || '0'),
    clickCounts: new Map(),
    scrollDistance: 0,
    hoverStartTime: null,
    hoverElement: null,
    idleStartTime: Date.now(),
    visitedPages: new Set(),
    speedRunStart: null,
    bannerReads: parseInt(sessionStorage.getItem('bannerReads') || '0'),
    konamiProgress: 0,
    konamiSequence: [],
    tabSwitchCount: 0,
    tabSwitchStart: null,
    blurStart: null,
    mousePositions: [],
    lastScrollY: 0,
    scrollDirection: 0,
    scrollOscillations: 0,
    tripleClickCount: 0,
    rapidClickTimes: [],
    hesitationCount: 0,
    lastInputLength: 0,
    resizeCount: 0,
    keyPressBuffer: { time: 0, count: 0 },
    escapePresses: 0,
    rightClicks: 0,
    silenceStart: Date.now(),
    fullscreenToggles: 0,
    lastScrollTime: 0,
    scrollVelocities: [],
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
      
      const rarityEmoji = achievement.rarity === 'legendary' ? ' LEGENDARY' : 
                          achievement.rarity === 'rare' ? ' RARE' : '';
      
      toast({
        title: `Achievement Unlocked!${rarityEmoji}`,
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

  // Refresh tracking
  useEffect(() => {
    if (!isAuthenticated) return;

    stateRef.current.refreshCount += 1;
    stateRef.current.lifetimeRefreshes += 1;
    sessionStorage.setItem('refreshCount', stateRef.current.refreshCount.toString());
    localStorage.setItem('lifetimeRefreshes', stateRef.current.lifetimeRefreshes.toString());
    
    checkAchievement('refresh_count', stateRef.current.refreshCount);
    checkAchievement('lifetime_refreshes', stateRef.current.lifetimeRefreshes);
    
    // Nocturnal visit check (3 AM - 4 AM)
    const hour = new Date().getHours();
    if (hour === 3) {
      checkAchievement('nocturnal_visit', 1);
    }
  }, [isAuthenticated, checkAchievement]);

  // Main event listeners
  useEffect(() => {
    if (!isAuthenticated) return;

    // Scroll handler with velocity tracking
    const handleScroll = () => {
      const now = Date.now();
      const currentY = window.scrollY;
      const deltaY = Math.abs(currentY - stateRef.current.lastScrollY);
      const deltaTime = now - stateRef.current.lastScrollTime;
      
      if (deltaTime > 0 && deltaTime < 1000) {
        const velocity = (deltaY / deltaTime) * 1000;
        stateRef.current.scrollVelocities.push(velocity);
        if (stateRef.current.scrollVelocities.length > 10) {
          stateRef.current.scrollVelocities.shift();
        }
        
        // Check for exact 777 velocity
        if (Math.abs(velocity - 777) < 50) {
          checkAchievement('scroll_velocity', 777);
        }
      }
      
      // Scroll oscillation tracking
      const newDirection = currentY > stateRef.current.lastScrollY ? 1 : -1;
      if (stateRef.current.scrollDirection !== 0 && newDirection !== stateRef.current.scrollDirection) {
        stateRef.current.scrollOscillations += 1;
        checkAchievement('scroll_oscillation', stateRef.current.scrollOscillations);
      }
      stateRef.current.scrollDirection = newDirection;
      
      stateRef.current.lastScrollY = currentY;
      stateRef.current.lastScrollTime = now;
      stateRef.current.scrollDistance = Math.abs(currentY);
      
      if (stateRef.current.scrollDistance === 420) {
        checkAchievement('scroll_distance', 420);
      }
      
      stateRef.current.silenceStart = now;
    };

    // Mouse move with circle detection
    const handleMouseMove = (e: MouseEvent) => {
      stateRef.current.idleStartTime = Date.now();
      stateRef.current.silenceStart = Date.now();
      
      // Track positions for circle detection
      stateRef.current.mousePositions.push({ x: e.clientX, y: e.clientY, time: Date.now() });
      if (stateRef.current.mousePositions.length > 50) {
        stateRef.current.mousePositions.shift();
      }
      
      // Detect circular motion
      if (stateRef.current.mousePositions.length >= 30) {
        const positions = stateRef.current.mousePositions;
        const centerX = positions.reduce((sum, p) => sum + p.x, 0) / positions.length;
        const centerY = positions.reduce((sum, p) => sum + p.y, 0) / positions.length;
        const distances = positions.map(p => Math.sqrt((p.x - centerX) ** 2 + (p.y - centerY) ** 2));
        const avgDist = distances.reduce((a, b) => a + b, 0) / distances.length;
        const variance = distances.reduce((sum, d) => sum + (d - avgDist) ** 2, 0) / distances.length;
        
        // Low variance = circular motion
        if (avgDist > 50 && variance < 500) {
          checkAchievement('mouse_circle', 1);
          stateRef.current.mousePositions = []; // Reset after detection
        }
      }
    };

    // Keyboard handler for Konami, escape, leet speak, smash
    const handleKeyDown = (e: KeyboardEvent) => {
      stateRef.current.silenceStart = Date.now();
      
      // Konami code detection
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === KONAMI_CODE[stateRef.current.konamiProgress]) {
        stateRef.current.konamiProgress += 1;
        if (stateRef.current.konamiProgress === KONAMI_CODE.length) {
          checkAchievement('konami_code', 1);
          stateRef.current.konamiProgress = 0;
        }
      } else if (key === KONAMI_CODE[0]) {
        stateRef.current.konamiProgress = 1;
      } else {
        stateRef.current.konamiProgress = 0;
      }
      
      // Escape tracking
      if (e.key === 'Escape') {
        stateRef.current.escapePresses += 1;
        checkAchievement('escape_presses', stateRef.current.escapePresses);
      }
      
      // Keyboard smash detection (20 chars in 2 seconds)
      const now = Date.now();
      if (now - stateRef.current.keyPressBuffer.time < 2000) {
        stateRef.current.keyPressBuffer.count += 1;
      } else {
        stateRef.current.keyPressBuffer = { time: now, count: 1 };
      }
      if (stateRef.current.keyPressBuffer.count >= 20) {
        checkAchievement('keyboard_smash', 20);
      }
    };

    // Click handler for rapid clicks and triple clicks
    const handleClick = (e: MouseEvent) => {
      stateRef.current.silenceStart = Date.now();
      const now = Date.now();
      
      // Rapid clicks
      stateRef.current.rapidClickTimes.push(now);
      stateRef.current.rapidClickTimes = stateRef.current.rapidClickTimes.filter(t => now - t < 10000);
      if (stateRef.current.rapidClickTimes.length >= 50) {
        checkAchievement('rapid_clicks', 50);
      }
      
      // Triple click detection
      if (e.detail === 3) {
        stateRef.current.tripleClickCount += 1;
        checkAchievement('triple_click', stateRef.current.tripleClickCount);
      }
    };

    // Right click
    const handleContextMenu = () => {
      stateRef.current.rightClicks += 1;
      checkAchievement('right_clicks', stateRef.current.rightClicks);
    };

    // Tab visibility (focus/blur)
    const handleVisibilityChange = () => {
      const now = Date.now();
      
      if (document.hidden) {
        stateRef.current.blurStart = now;
        
        // Tab chaos tracking
        if (!stateRef.current.tabSwitchStart) {
          stateRef.current.tabSwitchStart = now;
          stateRef.current.tabSwitchCount = 0;
        }
      } else {
        // Returned to tab
        if (stateRef.current.blurStart) {
          const blurDuration = now - stateRef.current.blurStart;
          
          // Focus exile (exactly 5 minutes ± 30 seconds)
          if (Math.abs(blurDuration - 300000) < 30000) {
            checkAchievement('focus_exile', blurDuration);
          }
          
          stateRef.current.blurStart = null;
        }
        
        // Tab chaos counting
        stateRef.current.tabSwitchCount += 1;
        if (stateRef.current.tabSwitchStart && now - stateRef.current.tabSwitchStart < 60000) {
          checkAchievement('tab_chaos', stateRef.current.tabSwitchCount);
        } else {
          stateRef.current.tabSwitchStart = now;
          stateRef.current.tabSwitchCount = 1;
        }
      }
    };

    // Window resize
    const handleResize = () => {
      stateRef.current.resizeCount += 1;
      checkAchievement('resize_chaos', stateRef.current.resizeCount);
    };

    // Fullscreen changes
    const handleFullscreenChange = () => {
      stateRef.current.fullscreenToggles += 1;
      checkAchievement('fullscreen_toggle', stateRef.current.fullscreenToggles);
    };

    // Copy handler for void clipboard
    const handleCopy = (e: ClipboardEvent) => {
      const selection = window.getSelection();
      if (!selection || selection.toString().trim() === '') {
        checkAchievement('copy_nothing', 1);
      }
    };

    // Idle and transcendence check
    const checkIdle = setInterval(() => {
      const idleTime = Date.now() - stateRef.current.idleStartTime;
      
      if (idleTime >= 30000) {
        checkAchievement('idle_time', idleTime);
      }
      if (idleTime >= 66600) {
        checkAchievement('idle_trance', idleTime);
      }
      
      // Silence before dawn
      const silenceTime = Date.now() - stateRef.current.silenceStart;
      if (silenceTime >= 120000) {
        // Will trigger on next click
      }
    }, 5000);

    // Add listeners
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('click', handleClick);
    window.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', handleResize);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('copy', handleCopy);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('copy', handleCopy);
      clearInterval(checkIdle);
    };
  }, [isAuthenticated, checkAchievement]);

  const trackClick = useCallback((elementId: string) => {
    const count = (stateRef.current.clickCounts.get(elementId) || 0) + 1;
    stateRef.current.clickCounts.set(elementId, count);
    checkAchievement('click_count', count);
    
    // Silence break check
    const silenceTime = Date.now() - stateRef.current.silenceStart;
    if (silenceTime >= 120000) {
      checkAchievement('silence_break', silenceTime);
    }
    stateRef.current.silenceStart = Date.now();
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
    
    // Leet speak check
    if (text.includes('1337')) {
      checkAchievement('leet_speak', 1);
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

  const trackHesitation = useCallback((currentLength: number) => {
    if (stateRef.current.lastInputLength > 0 && currentLength === 0) {
      stateRef.current.hesitationCount += 1;
      checkAchievement('hesitation', stateRef.current.hesitationCount);
    }
    stateRef.current.lastInputLength = currentLength;
  }, [checkAchievement]);

  return {
    trackClick,
    trackHoverStart,
    trackHoverEnd,
    trackPalindrome,
    trackPageVisit,
    trackBannerRead,
    trackForgeEmpty,
    trackHesitation,
  };
}
