import { useState } from "react";
import AchievementCard from "@/components/AchievementCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Clock, Sparkles, Zap, Brain, Flame, Star } from "lucide-react";

const categories = [
  "All",
  "Temporal Anomalies",
  "Vibes Only",
  "Existential Dread",
  "Quantum States",
  "Reality Glitches",
];

const allAchievements = [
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
  {
    id: "4",
    name: "Reality Checker Deluxe",
    description: "Clicked refresh while already refreshing",
    category: "Reality Glitches",
    earnedDate: "1 hour ago",
    rarity: "rare" as const,
    icon: Brain,
  },
  {
    id: "5",
    name: "Cosmic Scroller",
    description: "Scrolled exactly 420 pixels",
    category: "Quantum States",
    earnedDate: "3 days ago",
    rarity: "uncommon" as const,
    icon: Flame,
  },
  {
    id: "6",
    name: "Tab Dimension Walker",
    description: "Opened 13 tabs simultaneously",
    category: "Reality Glitches",
    earnedDate: "1 week ago",
    rarity: "legendary" as const,
    icon: Star,
  },
];

export default function Achievements() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAchievements = allAchievements.filter((achievement) => {
    const matchesCategory =
      selectedCategory === "All" || achievement.category === selectedCategory;
    const matchesSearch =
      achievement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      achievement.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-2">Achievement Library</h2>
        <p className="text-muted-foreground">
          Your collection of absurd accomplishments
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAchievements.map((achievement) => (
          <AchievementCard
            key={achievement.id}
            {...achievement}
            onUseInForge={() => console.log(`Using ${achievement.name} in forge`)}
          />
        ))}
      </div>

      {filteredAchievements.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No achievements found</p>
        </div>
      )}
    </div>
  );
}