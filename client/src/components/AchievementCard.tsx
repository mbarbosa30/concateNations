import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface AchievementCardProps {
  id: string;
  name: string;
  description: string;
  category: string;
  earnedDate: string;
  rarity: "common" | "uncommon" | "rare" | "legendary";
  icon: LucideIcon;
  onUseInForge?: () => void;
}

const rarityStyles = {
  common: "border-border",
  uncommon: "border-chart-2/50 glow-cyan",
  rare: "border-chart-1/50 glow-purple",
  legendary: "border-chart-3/50 glow-pink",
};

export default function AchievementCard({
  id,
  name,
  description,
  category,
  earnedDate,
  rarity,
  icon: Icon,
  onUseInForge,
}: AchievementCardProps) {
  return (
    <Card 
      className={`p-4 hover-elevate cursor-pointer transition-all ${rarityStyles[rarity]}`}
      data-testid={`card-achievement-${id}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm line-clamp-2 glitch-text mb-1" data-testid={`text-achievement-name-${id}`}>
            {name}
          </h3>
          <p className="text-xs text-muted-foreground font-mono mb-2 line-clamp-1">
            {description}
          </p>
          
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs font-mono uppercase" data-testid={`badge-category-${id}`}>
              {category}
            </Badge>
            <span className="text-xs text-muted-foreground">{earnedDate}</span>
          </div>
        </div>
      </div>

      {onUseInForge && (
        <Button
          size="sm"
          variant="outline"
          className="w-full mt-3"
          onClick={onUseInForge}
          data-testid={`button-use-forge-${id}`}
        >
          Use in Forge
        </Button>
      )}
    </Card>
  );
}