import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Flame, Brain, Sparkles, Zap } from "lucide-react";

interface LiveFeedItemProps {
  id: string;
  username: string;
  userInitials: string;
  concateNatioName: string;
  sourceAchievements: string[];
  timestamp: string;
  reactions: {
    heart: number;
    flame: number;
    brain: number;
    sparkles: number;
    zap: number;
  };
}

const reactionIcons = {
  heart: Heart,
  flame: Flame,
  brain: Brain,
  sparkles: Sparkles,
  zap: Zap,
};

export default function LiveFeedItem({
  id,
  username,
  userInitials,
  concateNatioName,
  sourceAchievements,
  timestamp,
  reactions,
}: LiveFeedItemProps) {
  return (
    <div className="p-4 border-b last:border-b-0 hover-elevate" data-testid={`feed-item-${id}`}>
      <div className="flex gap-3">
        <Avatar className="w-10 h-10 border-2 border-primary/30 glow-purple" data-testid={`avatar-${id}`}>
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {userInitials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap mb-2">
            <span className="font-semibold" data-testid={`text-username-${id}`}>{username}</span>
            <span className="text-sm text-muted-foreground">just forged:</span>
            <span className="text-sm text-muted-foreground font-mono">{timestamp}</span>
          </div>

          <h3 className="text-lg font-bold gradient-text mb-2 glitch-text" data-testid={`text-concatenatio-name-${id}`}>
            {concateNatioName}
          </h3>

          <div className="flex flex-wrap gap-2 mb-3">
            {sourceAchievements.map((achievement, index) => (
              <Badge key={index} variant="outline" className="text-xs font-mono">
                {achievement}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            {Object.entries(reactions).map(([type, count]) => {
              const Icon = reactionIcons[type as keyof typeof reactionIcons];
              return (
                <Button
                  key={type}
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2 gap-1"
                  onClick={() => console.log(`Reacted with ${type}`)}
                  data-testid={`button-react-${type}-${id}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-xs font-mono">{count}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}