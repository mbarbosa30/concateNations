import { useState } from "react";
import ForgeDropZone from "@/components/ForgeDropZone";
import AchievementCard from "@/components/AchievementCard";
import { Input } from "@/components/ui/input";
import { Search, Clock, Sparkles, Zap, Brain, Flame, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: string;
  earnedDate: string;
  rarity: "common" | "uncommon" | "rare" | "legendary";
  icon: any;
}

const achievements: Achievement[] = [
  {
    id: "1",
    name: "Quantum Toast Whisperer",
    description: "Refreshed the page exactly 7 times",
    category: "Temporal",
    earnedDate: "2d ago",
    rarity: "rare",
    icon: Clock,
  },
  {
    id: "2",
    name: "Existential Hover Master",
    description: "Hovered for 4.2 seconds",
    category: "Vibes",
    earnedDate: "5h ago",
    rarity: "legendary",
    icon: Sparkles,
  },
  {
    id: "3",
    name: "Palindrome Prophet",
    description: "Typed 'racecar' backwards",
    category: "Existential",
    earnedDate: "Now",
    rarity: "uncommon",
    icon: Zap,
  },
  {
    id: "4",
    name: "Reality Checker",
    description: "Refreshed while refreshing",
    category: "Glitches",
    earnedDate: "1h ago",
    rarity: "rare",
    icon: Brain,
  },
  {
    id: "5",
    name: "Cosmic Scroller",
    description: "Scrolled exactly 420px",
    category: "Quantum",
    earnedDate: "3d ago",
    rarity: "uncommon",
    icon: Flame,
  },
  {
    id: "6",
    name: "Tab Walker",
    description: "Opened 13 tabs at once",
    category: "Glitches",
    earnedDate: "1w ago",
    rarity: "legendary",
    icon: Star,
  },
];

const nameTemplates = [
  "{0} of the {1} Dimension",
  "The Great {0}: {1} Edition",
  "{0} Master {1}",
  "Quantum {0} Whisperer: {1} Awakening",
  "{0} {1} Supreme",
];

const adjectives = [
  "Cosmic", "Temporal", "Quantum", "Existential", "Dimensional",
  "Abstract", "Ethereal", "Void-born", "Reality-defying", "Paradoxical",
];

export default function Forge() {
  const [selectedAchievements, setSelectedAchievements] = useState<Achievement[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const handleSelectAchievement = (achievement: Achievement) => {
    if (selectedAchievements.length >= 5) {
      toast({
        title: "Maximum reached",
        description: "You can only forge with 5 achievements at once",
        variant: "destructive",
      });
      return;
    }
    
    if (selectedAchievements.find(a => a.id === achievement.id)) {
      return;
    }

    setSelectedAchievements([...selectedAchievements, achievement]);
  };

  const handleRemoveAchievement = (id: string) => {
    setSelectedAchievements(selectedAchievements.filter(a => a.id !== id));
  };

  const generateName = () => {
    if (selectedAchievements.length < 2) return "";
    
    const template = nameTemplates[Math.floor(Math.random() * nameTemplates.length)];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const name = selectedAchievements[0].name.split(" ")[0];
    
    return template.replace("{0}", name).replace("{1}", adj);
  };

  const calculatePotential = () => {
    const base = selectedAchievements.length * 15;
    const rarityBonus = selectedAchievements.reduce((acc, a) => {
      return acc + (a.rarity === "legendary" ? 20 : a.rarity === "rare" ? 10 : 5);
    }, 0);
    return Math.min(100, base + rarityBonus);
  };

  const handleForge = () => {
    toast({
      title: "concateNatio Forged!",
      description: `You created: ${generateName()}`,
    });
    setSelectedAchievements([]);
  };

  const filteredAchievements = achievements.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    !selectedAchievements.find(sa => sa.id === a.id)
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-2">Concatenation Forge</h2>
        <p className="text-muted-foreground">
          Combine your achievements into cosmic absurdity
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Achievement Reservoir</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-forge"
              />
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {filteredAchievements.map((achievement) => (
              <div key={achievement.id} onClick={() => handleSelectAchievement(achievement)}>
                <AchievementCard {...achievement} />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-semibold mb-3">Forging Chamber</h3>
          <ForgeDropZone
            selectedAchievements={selectedAchievements.map(a => ({ id: a.id, name: a.name }))}
            onRemoveAchievement={handleRemoveAchievement}
            onForge={handleForge}
            generatedName={generateName()}
            cosmicPotential={calculatePotential()}
          />
        </div>
      </div>
    </div>
  );
}