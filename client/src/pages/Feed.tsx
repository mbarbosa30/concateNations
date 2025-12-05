import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import LiveFeedItem from "@/components/LiveFeedItem";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Feed() {
  const { isAuthenticated } = useAuthContext();

  const { data: concatenatios, isLoading } = useQuery<any[]>({
    queryKey: ['/api/concatenatios'],
  });

  const reactionMutation = useMutation({
    mutationFn: async ({ id, reactionType }: { id: string; reactionType: string }) => {
      const res = await apiRequest("POST", `/api/concatenatios/${id}/reactions`, { reactionType });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/concatenatios'] });
    },
  });

  const feedItems = concatenatios?.map((item: any) => ({
    id: item.id,
    username: item.user?.username || "Anonymous",
    userInitials: (item.user?.username || "A").slice(0, 2).toUpperCase(),
    concateNatioName: item.name,
    sourceAchievements: item.sourceAchievements || [],
    timestamp: formatTimestamp(item.forgedAt),
    lore: item.lore,
    reactions: item.reactions || { heart: 0, flame: 0, brain: 0, sparkles: 0, zap: 0 },
    onReact: isAuthenticated 
      ? (type: string) => reactionMutation.mutate({ id: item.id, reactionType: type })
      : undefined,
  })) || [];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-1 sm:mb-2">Live Community Feed</h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          Witness the cosmic creations of your fellow concatenators
        </p>
      </div>

      {isLoading ? (
        <div className="max-w-3xl space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 sm:h-40" />)}
        </div>
      ) : feedItems.length > 0 ? (
        <div className="max-w-3xl border rounded-lg overflow-hidden">
          {feedItems.map((item: any) => (
            <LiveFeedItem key={item.id} {...item} />
          ))}
        </div>
      ) : (
        <div className="max-w-3xl text-center py-8 sm:py-12 border rounded-lg bg-muted/20">
          <p className="text-sm sm:text-base text-muted-foreground">No concateNatios forged yet. Be the first!</p>
        </div>
      )}
    </div>
  );
}

function formatTimestamp(date: string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return then.toLocaleDateString();
}