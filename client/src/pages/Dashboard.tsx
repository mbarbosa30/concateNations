import { useQuery } from "@tanstack/react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import CosmicTierCard from "@/components/CosmicTierCard";
import AchievementCard from "@/components/AchievementCard";
import LiveFeedItem from "@/components/LiveFeedItem";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Clock, Sparkles, Zap, Brain, Flame, Star } from "lucide-react";

const iconMap: Record<string, any> = {
  "Temporal Anomalies": Clock,
  "Vibes Only": Sparkles,
  "Existential Dread": Zap,
  "Reality Glitches": Brain,
  "Quantum States": Flame,
  "Forbidden Knowledge": Star,
  default: Star,
};

export default function Dashboard() {
  const { user, isAuthenticated, openAuthModal } = useAuthContext();

  const { data: userAchievements, isLoading: loadingAchievements } = useQuery<any[]>({
    queryKey: ['/api/user/achievements'],
    enabled: isAuthenticated,
  });

  const { data: concatenatios, isLoading: loadingFeed } = useQuery<any[]>({
    queryKey: ['/api/concatenatios'],
  });

  const recentAchievements = userAchievements?.slice(0, 3) || [];
  const recentFeed = concatenatios?.slice(0, 3) || [];

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] sm:min-h-[60vh] text-center space-y-4 sm:space-y-6 px-2">
        <h1 className="text-3xl sm:text-5xl font-black gradient-text">Welcome to concateNatios</h1>
        <p className="text-base sm:text-xl text-muted-foreground max-w-lg">
          The next evolution of reputation systems. Earn absurd achievements, forge cosmic concateNatios, and ascend through dimensional tiers.
        </p>
        <Button size="lg" onClick={openAuthModal} className="min-h-12" data-testid="button-get-started">
          <Sparkles className="w-4 h-4 mr-2" />
          Enter the Cosmos
        </Button>
      </div>
    );
  }

  const tierProgress = user ? Math.min(100, (user.absurdityScore % 10000) / 100) : 0;
  const concatenatiosCount = concatenatios?.filter(c => c.userId === user?.id).length || 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-4 sm:mb-6">Dashboard</h2>
        <CosmicTierCard
          currentTier={user?.cosmicTier || "Mundane Mortal"}
          tierLevel={user?.tierLevel || 1}
          progressToNext={tierProgress}
          concateNatiosCount={concatenatiosCount}
          absurdityScore={user?.absurdityScore || 0}
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <h3 className="text-lg sm:text-xl font-bold">Your Achievements</h3>
          <Link href="/achievements">
            <Button variant="outline" size="sm" className="min-h-10 sm:min-h-9" data-testid="button-view-all-achievements">
              View All
            </Button>
          </Link>
        </div>
        
        {loadingAchievements ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-40" />)}
          </div>
        ) : recentAchievements.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentAchievements.map((ua: any) => (
              <AchievementCard
                key={ua.id}
                id={ua.achievement.id}
                name={ua.achievement.name}
                description={ua.achievement.description}
                category={ua.achievement.category}
                earnedDate={new Date(ua.earnedAt).toLocaleDateString()}
                rarity={ua.achievement.rarity}
                icon={iconMap[ua.achievement.category] || iconMap.default}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 border rounded-lg bg-muted/20">
            <p className="text-muted-foreground mb-4">No achievements yet. Start exploring to earn some!</p>
            <p className="text-sm text-muted-foreground font-mono">Hint: Try refreshing 7 times...</p>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <h3 className="text-lg sm:text-xl font-bold">Community Feed</h3>
          <Link href="/feed">
            <Button variant="outline" size="sm" className="min-h-10 sm:min-h-9" data-testid="button-view-full-feed">
              View Full Feed
            </Button>
          </Link>
        </div>
        
        {loadingFeed ? (
          <Skeleton className="h-60" />
        ) : recentFeed.length > 0 ? (
          <div className="border rounded-lg overflow-hidden">
            {recentFeed.map((item: any) => (
              <LiveFeedItem
                key={item.id}
                id={item.id}
                username={item.user?.username || "Anonymous"}
                userInitials={(item.user?.username || "A").slice(0, 2).toUpperCase()}
                concateNatioName={item.name}
                sourceAchievements={item.sourceAchievements || []}
                timestamp={new Date(item.forgedAt).toLocaleDateString()}
                reactions={item.reactions || { heart: 0, flame: 0, brain: 0, sparkles: 0, zap: 0 }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 border rounded-lg bg-muted/20">
            <p className="text-muted-foreground">No concateNatios forged yet. Be the first!</p>
          </div>
        )}
      </div>
    </div>
  );
}