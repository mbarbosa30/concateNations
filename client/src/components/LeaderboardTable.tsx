import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  username: string;
  userInitials: string;
  cosmicTier: string;
  concateNatiosCount: number;
  absurdityScore: number;
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
}

export default function LeaderboardTable({ entries }: LeaderboardTableProps) {
  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-chart-4" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-muted-foreground" />;
    if (rank === 3) return <Award className="w-5 h-5 text-chart-5" />;
    return null;
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50 border-b sticky top-0 z-10">
            <tr>
              <th className="text-left p-4 font-semibold text-sm uppercase tracking-wider w-20">Rank</th>
              <th className="text-left p-4 font-semibold text-sm uppercase tracking-wider">User</th>
              <th className="text-left p-4 font-semibold text-sm uppercase tracking-wider">Cosmic Tier</th>
              <th className="text-right p-4 font-semibold text-sm uppercase tracking-wider">concateNatios</th>
              <th className="text-right p-4 font-semibold text-sm uppercase tracking-wider">Absurdity</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr 
                key={entry.rank} 
                className="border-b last:border-b-0 hover-elevate"
                data-testid={`row-leaderboard-${entry.rank}`}
              >
                <td className="p-4">
                  <div className="flex items-center justify-center w-12">
                    {getRankIcon(entry.rank) || (
                      <span className="font-mono font-semibold text-muted-foreground">
                        {entry.rank}
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-8 h-8 border border-primary/30">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                        {entry.userInitials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold" data-testid={`text-username-${entry.rank}`}>
                      {entry.username}
                    </span>
                  </div>
                </td>
                <td className="p-4">
                  <Badge variant="outline" className="font-mono" data-testid={`badge-tier-${entry.rank}`}>
                    {entry.cosmicTier}
                  </Badge>
                </td>
                <td className="p-4 text-right">
                  <span className="font-mono font-semibold" data-testid={`text-concatenatios-${entry.rank}`}>
                    {entry.concateNatiosCount}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <span className="font-mono font-semibold" data-testid={`text-absurdity-${entry.rank}`}>
                    {entry.absurdityScore.toLocaleString()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}