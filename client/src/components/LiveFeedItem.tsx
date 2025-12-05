import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Heart, Flame, Brain, Sparkles, Zap, MessageCircle, Send, Waves, ChevronDown, ChevronUp } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuthContext } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Comment {
  id: string;
  content: string;
  cosmicResonance: number;
  createdAt: string;
  user: {
    id: string;
    username: string;
  };
}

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

function formatCommentTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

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
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");

  const { data: comments = [], isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ['/api/concatenatios', id, 'comments'],
    queryFn: async () => {
      const res = await fetch(`/api/concatenatios/${id}/comments`);
      return res.json();
    },
    enabled: showComments,
  });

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

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", `/api/concatenatios/${id}/comments`, { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/concatenatios', id, 'comments'] });
      setNewComment("");
      
      const cosmicResponses = [
        "Your words now echo in the cosmic void",
        "The interdimensional archives have been updated",
        "Your transmission reached 42 parallel timelines",
        "The void appreciates your contribution",
        "Your comment has been etched into the fabric of spacetime",
      ];
      
      toast({
        title: "Cosmic Transmission Sent",
        description: cosmicResponses[Math.floor(Math.random() * cosmicResponses.length)],
      });
    },
    onError: () => {
      toast({
        title: "Transmission Failed",
        description: "The cosmic mail server rejected your message",
        variant: "destructive",
      });
    },
  });

  const resonateMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const res = await apiRequest("POST", `/api/comments/${commentId}/resonate`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/concatenatios', id, 'comments'] });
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

  const handleSubmitComment = () => {
    if (!isAuthenticated) {
      toast({
        title: "Cosmic Authentication Required",
        description: "You must enter the cosmos to comment",
        variant: "destructive",
      });
      return;
    }
    if (newComment.trim()) {
      commentMutation.mutate(newComment.trim());
    }
  };

  const handleResonate = (commentId: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Cosmic Authentication Required",
        description: "You must enter the cosmos to resonate",
        variant: "destructive",
      });
      return;
    }
    resonateMutation.mutate(commentId);
  };

  const totalReactions = Object.values(reactions).reduce((a, b) => a + b, 0);

  return (
    <div className="p-3 sm:p-4 border-b last:border-b-0 hover-elevate" data-testid={`feed-item-${id}`}>
      <div className="flex gap-3">
        <Avatar className="w-10 h-10 sm:w-10 sm:h-10 border-2 border-primary/30 glow-purple shrink-0" data-testid={`avatar-${id}`}>
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {userInitials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap mb-2">
            <span className="font-semibold text-sm sm:text-base" data-testid={`text-username-${id}`}>{username}</span>
            <span className="text-xs sm:text-sm text-muted-foreground hidden sm:inline">just forged:</span>
            <span className="text-xs sm:text-sm text-muted-foreground font-mono">{timestamp}</span>
          </div>

          <h3 className="text-base sm:text-lg font-bold gradient-text mb-2 glitch-text break-words" data-testid={`text-concatenatio-name-${id}`}>
            {concateNatioName}
          </h3>

          {lore && (
            <p className="text-xs sm:text-sm text-muted-foreground italic mb-3 leading-relaxed" data-testid={`text-lore-${id}`}>
              "{lore}"
            </p>
          )}

          <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3">
            {sourceAchievements.map((achievement, index) => (
              <Badge key={index} variant="outline" className="text-xs font-mono">
                {achievement}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
            {Object.entries(reactions).map(([type, count]) => {
              const config = reactionConfig[type as keyof typeof reactionConfig];
              if (!config) return null;
              const Icon = config.icon;
              
              return (
                <Button
                  key={type}
                  size="sm"
                  variant="ghost"
                  className={`min-h-10 sm:min-h-9 px-2 sm:px-3 gap-1.5 transition-all ${config.color} ${reactionMutation.isPending ? 'opacity-50' : ''}`}
                  onClick={() => handleReaction(type)}
                  disabled={reactionMutation.isPending}
                  title={config.label}
                  data-testid={`button-react-${type}-${id}`}
                >
                  <Icon className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  <span className="text-xs font-mono">{count}</span>
                </Button>
              );
            })}

            <Button
              size="sm"
              variant="ghost"
              className="min-h-10 sm:min-h-9 px-2 sm:px-3 gap-1.5 ml-auto"
              onClick={() => setShowComments(!showComments)}
              data-testid={`button-comments-${id}`}
            >
              <MessageCircle className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="text-xs font-mono">{comments.length || "..."}</span>
              {showComments ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>

          {showComments && (
            <div className="mt-4 space-y-3 border-t pt-4">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Cosmic Transmissions ({comments.length})
              </div>

              {commentsLoading ? (
                <div className="text-sm text-muted-foreground animate-pulse">
                  Receiving signals from the void...
                </div>
              ) : comments.length === 0 ? (
                <div className="text-sm text-muted-foreground italic">
                  No transmissions yet. Be the first to breach the dimensional silence.
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-2 sm:gap-3 group" data-testid={`comment-${comment.id}`}>
                      <Avatar className="w-8 h-8 sm:w-6 sm:h-6 border border-primary/20 shrink-0">
                        <AvatarFallback className="text-xs bg-primary/5">
                          {comment.user.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-sm font-medium">{comment.user.username}</span>
                          <span className="text-xs text-muted-foreground">{formatCommentTime(comment.createdAt)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{comment.content}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="min-h-9 px-2 gap-1.5 mt-1 text-xs opacity-60 hover:opacity-100"
                          onClick={() => handleResonate(comment.id)}
                          title="Cosmic Resonance"
                          data-testid={`button-resonate-${comment.id}`}
                        >
                          <Waves className="w-4 h-4 sm:w-3 sm:h-3" />
                          <span className="font-mono">{comment.cosmicResonance}</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <Textarea
                  placeholder={isAuthenticated ? "Transmit your thoughts into the cosmic void..." : "Log in to transmit..."}
                  className="min-h-[70px] text-sm resize-none"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  disabled={!isAuthenticated || commentMutation.isPending}
                  maxLength={500}
                  data-testid={`input-comment-${id}`}
                />
                <Button
                  size="icon"
                  onClick={handleSubmitComment}
                  disabled={!isAuthenticated || !newComment.trim() || commentMutation.isPending}
                  className="shrink-0 h-10 w-10"
                  data-testid={`button-submit-comment-${id}`}
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
