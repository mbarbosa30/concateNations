import { useQuery } from "@tanstack/react-query";
import LeaderboardTable from "@/components/LeaderboardTable";
import { Skeleton } from "@/components/ui/skeleton";

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useQuery<any[]>({
    queryKey: ['/api/leaderboard'],
  });

  const entries = leaderboard?.map((user, index) => ({
    rank: index + 1,
    username: user.username,
    userInitials: user.username.slice(0, 2).toUpperCase(),
    cosmicTier: user.cosmicTier,
    concateNatiosCount: user.concatenatiosCount ?? 0,
    absurdityScore: user.absurdityScore,
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-2">Cosmic Leaderboard</h2>
        <p className="text-muted-foreground">
          The most absurd concatenators across all dimensions
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : entries.length > 0 ? (
        <LeaderboardTable entries={entries} />
      ) : (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <p className="text-muted-foreground">No cosmic beings have emerged yet</p>
        </div>
      )}
    </div>
  );
}