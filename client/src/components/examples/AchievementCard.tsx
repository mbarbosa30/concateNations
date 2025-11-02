import AchievementCard from '../AchievementCard';
import { Clock, Sparkles, Zap } from 'lucide-react';

export default function AchievementCardExample() {
  return (
    <div className="grid gap-4 max-w-sm">
      <AchievementCard
        id="1"
        name="Quantum Toast Whisperer"
        description="Refreshed the page exactly 7 times in a row"
        category="Temporal Anomalies"
        earnedDate="2 days ago"
        rarity="rare"
        icon={Clock}
        onUseInForge={() => console.log('Using in forge')}
      />
      <AchievementCard
        id="2"
        name="Existential Hover Master"
        description="Hovered over a button for precisely 4.2 seconds"
        category="Vibes Only"
        earnedDate="5 hours ago"
        rarity="legendary"
        icon={Sparkles}
        onUseInForge={() => console.log('Using in forge')}
      />
      <AchievementCard
        id="3"
        name="Palindrome Prophet"
        description="Typed 'racecar' backwards"
        category="Existential Dread"
        earnedDate="Just now"
        rarity="uncommon"
        icon={Zap}
        onUseInForge={() => console.log('Using in forge')}
      />
    </div>
  );
}