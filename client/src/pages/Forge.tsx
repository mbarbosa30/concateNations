import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import { useAchievements } from "@/contexts/AchievementContext";
import ForgeDropZone from "@/components/ForgeDropZone";
import AchievementCard from "@/components/AchievementCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Clock, Sparkles, Zap, Brain, Flame, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const iconMap: Record<string, any> = {
  "Temporal Anomalies": Clock,
  "Vibes Only": Sparkles,
  "Existential Dread": Zap,
  "Reality Glitches": Brain,
  "Quantum States": Flame,
  default: Star,
};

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
  const { isAuthenticated, openAuthModal } = useAuthContext();
  const { trackForgeEmpty } = useAchievements();
  const { toast } = useToast();
  const [selectedAchievements, setSelectedAchievements] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: userAchievements, isLoading } = useQuery<any[]>({
    queryKey: ['/api/user/achievements'],
    enabled: isAuthenticated,
  });

  const forgeMutation = useMutation({
    mutationFn: async (data: { name: string; sourceAchievements: string[]; cosmicPotential: number }) => {
      const res = await apiRequest("POST", "/api/concatenatios", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/concatenatios'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      toast({
        title: "concateNatio Forged!",
        description: `You created: ${data.concatenatio.name}`,
      });
      setSelectedAchievements([]);
    },
    onError: () => {
      toast({
        title: "Forge Failed",
        description: "The cosmic energies were not aligned",
        variant: "destructive",
      });
    },
  });

  const handleSelectAchievement = useCallback((achievement: any) => {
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

    setSelectedAchievements(prev => [...prev, achievement]);
  }, [selectedAchievements, toast]);

  const handleRemoveAchievement = useCallback((id: string) => {
    setSelectedAchievements(prev => prev.filter(a => a.id !== id));
  }, []);

  const generateName = useCallback(() => {
    if (selectedAchievements.length < 2) return "";
    
    const template = nameTemplates[Math.floor(Math.random() * nameTemplates.length)];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const name = selectedAchievements[0].name.split(" ")[0];
    
    return template.replace("{0}", name).replace("{1}", adj);
  }, [selectedAchievements]);

  const calculatePotential = useCallback(() => {
    const base = selectedAchievements.length * 15;
    const rarityBonus = selectedAchievements.reduce((acc, a) => {
      return acc + (a.rarity === "legendary" ? 20 : a.rarity === "rare" ? 10 : 5);
    }, 0);
    return Math.min(100, base + rarityBonus);
  }, [selectedAchievements]);

  const handleForge = useCallback(() => {
    if (selectedAchievements.length < 2) {
      trackForgeEmpty();
      toast({
        title: "Not Enough Achievements",
        description: "You need at least 2 achievements to forge",
        variant: "destructive",
      });
      return;
    }

    const name = generateName();
    forgeMutation.mutate({
      name,
      sourceAchievements: selectedAchievements.map(a => a.name),
      cosmicPotential: calculatePotential(),
    });
  }, [selectedAchievements, forgeMutation, generateName, calculatePotential, trackForgeEmpty, toast]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <h2 className="text-3xl font-black">Concatenation Forge</h2>
        <p className="text-muted-foreground max-w-md">
          Login to forge your achievements into cosmic concateNatios and ascend through dimensional tiers.
        </p>
        <Button onClick={openAuthModal} data-testid="button-login-forge">
          Enter the Cosmos
        </Button>
      </div>
    );
  }

  const availableAchievements = userAchievements?.filter(
    (ua) => 
      ua.achievement.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !selectedAchievements.find(sa => sa.id === ua.achievement.id)
  ) || [];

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

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
            </div>
          ) : availableAchievements.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {availableAchievements.map((ua: any) => (
                <div 
                  key={ua.id} 
                  onClick={() => handleSelectAchievement(ua.achievement)}
                  className="cursor-pointer"
                >
                  <AchievementCard
                    id={ua.achievement.id}
                    name={ua.achievement.name}
                    description={ua.achievement.description}
                    category={ua.achievement.category}
                    earnedDate={new Date(ua.earnedAt).toLocaleDateString()}
                    rarity={ua.achievement.rarity}
                    icon={iconMap[ua.achievement.category] || iconMap.default}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 border rounded-lg bg-muted/20">
              <p className="text-muted-foreground mb-2">
                {userAchievements?.length === 0 
                  ? "No achievements yet!" 
                  : "All achievements selected"}
              </p>
              <p className="text-sm text-muted-foreground font-mono">
                Explore the app to earn some
              </p>
            </div>
          )}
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