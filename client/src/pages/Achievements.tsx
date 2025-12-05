import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import AchievementCard from "@/components/AchievementCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Clock, Sparkles, Zap, Brain, Flame, Star } from "lucide-react";
import { Link } from "wouter";

const iconMap: Record<string, any> = {
  "Temporal Anomalies": Clock,
  "Vibes Only": Sparkles,
  "Existential Dread": Zap,
  "Reality Glitches": Brain,
  "Quantum States": Flame,
  "Forbidden Knowledge": Star,
  default: Star,
};

const categories = [
  "All",
  "Temporal Anomalies",
  "Vibes Only",
  "Existential Dread",
  "Quantum States",
  "Reality Glitches",
  "Forbidden Knowledge",
];

export default function Achievements() {
  const { isAuthenticated, openAuthModal } = useAuthContext();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: userAchievements, isLoading } = useQuery<any[]>({
    queryKey: ['/api/user/achievements'],
    enabled: isAuthenticated,
  });

  const { data: allAchievements } = useQuery<any[]>({
    queryKey: ['/api/achievements'],
  });

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <h2 className="text-3xl font-black">Achievement Library</h2>
        <p className="text-muted-foreground max-w-md">
          Login to view your earned achievements and see what absurd tasks await you.
        </p>
        <Button onClick={openAuthModal} data-testid="button-login-achievements">
          Enter the Cosmos
        </Button>
      </div>
    );
  }

  const earnedIds = new Set(userAchievements?.map(ua => ua.achievementId) || []);
  
  const filteredAchievements = userAchievements?.filter((ua) => {
    const matchesCategory = selectedCategory === "All" || ua.achievement.category === selectedCategory;
    const matchesSearch =
      ua.achievement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ua.achievement.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }) || [];

  const unearnedAchievements = allAchievements?.filter(a => !earnedIds.has(a.id)) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-2">Achievement Library</h2>
        <p className="text-muted-foreground">
          {userAchievements?.length || 0} earned • {unearnedAchievements.length} remaining
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search achievements..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-achievements"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className="flex-shrink-0 font-mono text-xs uppercase"
            data-testid={`button-filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {category}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : (
        <>
          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Earned Achievements ({filteredAchievements.length})
            </h3>
            {filteredAchievements.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAchievements.map((ua: any) => (
                  <Link key={ua.id} href="/forge">
                    <AchievementCard
                      id={ua.achievement.id}
                      name={ua.achievement.name}
                      description={ua.achievement.description}
                      category={ua.achievement.category}
                      earnedDate={new Date(ua.earnedAt).toLocaleDateString()}
                      rarity={ua.achievement.rarity}
                      icon={iconMap[ua.achievement.category] || iconMap.default}
                      onUseInForge={() => {}}
                    />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border rounded-lg bg-muted/20">
                <p className="text-muted-foreground">No achievements match your search</p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Star className="w-4 h-4 text-muted-foreground" />
              Locked Achievements ({unearnedAchievements.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
              {unearnedAchievements.map((achievement: any) => (
                <AchievementCard
                  key={achievement.id}
                  id={achievement.id}
                  name="???"
                  description={achievement.description}
                  category={achievement.category}
                  earnedDate="Not earned"
                  rarity={achievement.rarity}
                  icon={iconMap[achievement.category] || iconMap.default}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}