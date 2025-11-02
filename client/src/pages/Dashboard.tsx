import CosmicTierCard from "@/components/CosmicTierCard";
import AchievementCard from "@/components/AchievementCard";
import LiveFeedItem from "@/components/LiveFeedItem";
import { Button } from "@/components/ui/button";
import { Sparkles, Clock, Zap, Brain, Flame } from "lucide-react";

export default function Dashboard() {
  const recentAchievements = [
    {
      id: "1",
      name: "Quantum Toast Whisperer",
      description: "Refreshed the page exactly 7 times in a row",
      category: "Temporal Anomalies",
      earnedDate: "2 days ago",
      rarity: "rare" as const,
      icon: Clock,
    },
    {
      id: "2",
      name: "Existential Hover Master",
      description: "Hovered over a button for precisely 4.2 seconds",
      category: "Vibes Only",
      earnedDate: "5 hours ago",
      rarity: "legendary" as const,
      icon: Sparkles,
    },
    {
      id: "3",
      name: "Palindrome Prophet",
      description: "Typed 'racecar' backwards",
      category: "Existential Dread",
      earnedDate: "Just now",
      rarity: "uncommon" as const,
      icon: Zap,
    },
  ];

  const recentFeed = [
    {
      id: "1",
      username: "CosmicNomad",
      userInitials: "CN",
      concateNatioName: "Quantum Toast Whisperer III: The Palindrome Awakening",
      sourceAchievements: ["Toast Mastery", "Time Bender", "Palindrome Prophet"],
      timestamp: "2m ago",
      reactions: { heart: 42, flame: 17, brain: 89, sparkles: 23, zap: 56 },
    },
    {
      id: "2",
      username: "VoidSeeker",
      userInitials: "VS",
      concateNatioName: "Existential Hover Master of the Third Dimension",
      sourceAchievements: ["Hover Specialist", "Reality Checker"],
      timestamp: "5m ago",
      reactions: { heart: 12, flame: 34, brain: 67, sparkles: 89, zap: 23 },
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-6">Dashboard</h2>
        <CosmicTierCard
          currentTier="Dimensional Influencer"
          tierLevel={3}
          progressToNext={67}
          concateNatiosCount={12}
          absurdityScore={8472}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Recent Achievements</h3>
          <Button variant="outline" size="sm" data-testid="button-view-all-achievements">
            View All
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentAchievements.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              {...achievement}
              onUseInForge={() => console.log(`Using ${achievement.name} in forge`)}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Community Feed</h3>
          <Button variant="outline" size="sm" data-testid="button-view-full-feed">
            View Full Feed
          </Button>
        </div>
        <div className="border rounded-lg overflow-hidden">
          {recentFeed.map((item) => (
            <LiveFeedItem key={item.id} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
}