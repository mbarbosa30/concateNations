import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Flame, Brain, Sparkles, Zap } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuthContext } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface LiveFeedItemProps {
  id: string;
  username: string;
  userInitials: string;
  concateNatioName: string;
  sourceAchievements: string[];
  timestamp: string;
  lore?: string | null;
  reactions: {
    heart: number;
    flame: number;
    brain: number;
    sparkles: number;
    zap: number;
  };
}

const reactionConfig = {
  heart: { icon: Heart, label: "Entropy Nudge", color: "hover:text-pink-500" },
  flame: { icon: Flame, label: "Void Acknowledgment", color: "hover:text-orange-500" },
  brain: { icon: Brain, label: "Dimensional High-Five", color: "hover:text-purple-500" },
  sparkles: { icon: Sparkles, label: "Cosmic Appreciation", color: "hover:text-yellow-500" },
  zap: { icon: Zap, label: "Reality Distortion", color: "hover:text-blue-500" },
};

export default function LiveFeedItem({
  id,
  username,
  userInitials,
  concateNatioName,
  sourceAchievements,
  timestamp,
  lore,
  reactions,
}: LiveFeedItemProps) {
  const { isAuthenticated } = useAuthContext();
  const { toast } = useToast();

  const reactionMutation = useMutation({
    mutationFn: async (reactionType: string) => {
      const res = await apiRequest("POST", `/api/concatenatios/${id}/reactions`, { reactionType });
      return res.json();
    },
    onSuccess: (_, reactionType) => {
      queryClient.invalidateQueries({ queryKey: ['/api/concatenatios'] });
      
      const cosmicMessages = [
        "The cosmos acknowledges your gesture",
        "Your reaction echoed across 7 dimensions",
        "The void has been nudged",
        "Reality briefly distorted in appreciation",
        "Your cosmic energy has been transferred",
        "The eternal ledger has been updated",
        "Somewhere, a parallel entity smiled",
      ];
      
      toast({
        title: reactionConfig[reactionType as keyof typeof reactionConfig]?.label || "Reacted!",
        description: cosmicMessages[Math.floor(Math.random() * cosmicMessages.length)],
      });
    },
    onError: () => {
      toast({
        title: "Cosmic Interference",
        description: "The dimensional barriers prevented your reaction",
        variant: "destructive",
      });
    },
  });

  const handleReaction = (type: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Cosmic Authentication Required",
        description: "You must enter the cosmos to react",
        variant: "destructive",
      });
      return;
    }
    reactionMutation.mutate(type);
  };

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

          {lore && (
            <p className="text-sm text-muted-foreground italic mb-3 leading-relaxed" data-testid={`text-lore-${id}`}>
              "{lore}"
            </p>
          )}

          <div className="flex flex-wrap gap-2 mb-3">
            {sourceAchievements.map((achievement, index) => (
              <Badge key={index} variant="outline" className="text-xs font-mono">
                {achievement}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {Object.entries(reactions).map(([type, count]) => {
              const config = reactionConfig[type as keyof typeof reactionConfig];
              if (!config) return null;
              const Icon = config.icon;
              
              return (
                <Button
                  key={type}
                  size="sm"
                  variant="ghost"
                  className={`h-8 px-2 gap-1 transition-all ${config.color} ${reactionMutation.isPending ? 'opacity-50' : ''}`}
                  onClick={() => handleReaction(type)}
                  disabled={reactionMutation.isPending}
                  title={config.label}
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
