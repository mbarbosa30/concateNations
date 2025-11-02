import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Zap } from "lucide-react";

interface CosmicTierCardProps {
  currentTier: string;
  tierLevel: number;
  progressToNext: number;
  concateNatiosCount: number;
  absurdityScore: number;
}

export default function CosmicTierCard({
  currentTier,
  tierLevel,
  progressToNext,
  concateNatiosCount,
  absurdityScore,
}: CosmicTierCardProps) {
  return (
    <Card className="relative overflow-hidden p-8 border-2 glow-purple">
      <div className="scanline pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-2">
              Current Cosmic Status
            </p>
            <h1 className="text-5xl font-black tracking-tight gradient-text mb-2">
              {currentTier}
            </h1>
            <p className="text-sm text-muted-foreground font-mono">
              Tier {tierLevel} • {progressToNext}% to next evolution
            </p>
          </div>
          
          <div className="flex gap-3">
            <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1.5 pulse-badge" data-testid="badge-concatenatios-count">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="font-mono">{concateNatiosCount}</span>
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1.5" data-testid="badge-absurdity-score">
              <Zap className="w-3.5 h-3.5" />
              <span className="font-mono">{absurdityScore}</span>
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Evolution Progress</span>
            <span className="font-mono font-semibold">{progressToNext}%</span>
          </div>
          <Progress value={progressToNext} className="h-2" data-testid="progress-tier" />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">concateNatios</p>
            <p className="text-2xl font-bold font-mono" data-testid="text-concatenatios-count">{concateNatiosCount}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Absurdity</p>
            <p className="text-2xl font-bold font-mono" data-testid="text-absurdity-score">{absurdityScore}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Tier Level</p>
            <p className="text-2xl font-bold font-mono" data-testid="text-tier-level">{tierLevel}</p>
          </div>
        </div>
      </div>

      <svg className="absolute top-0 right-0 w-64 h-64 opacity-10" viewBox="0 0 200 200">
        <circle cx="100" cy="50" r="3" fill="currentColor">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="3s" repeatCount="indefinite" />
        </circle>
        <circle cx="150" cy="80" r="2" fill="currentColor">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2.5s" repeatCount="indefinite" />
        </circle>
        <circle cx="120" cy="100" r="2.5" fill="currentColor">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
        </circle>
        <line x1="100" y1="50" x2="150" y2="80" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line x1="150" y1="80" x2="120" y2="100" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
      </svg>
    </Card>
  );
}