import LiveFeedItem from '../LiveFeedItem';

export default function LiveFeedItemExample() {
  return (
    <div className="max-w-2xl border rounded-lg">
      <LiveFeedItem
        id="1"
        username="CosmicNomad"
        userInitials="CN"
        concateNatioName="Quantum Toast Whisperer III: The Palindrome Awakening"
        sourceAchievements={["Toast Mastery", "Time Bender", "Palindrome Prophet"]}
        timestamp="2m ago"
        reactions={{
          heart: 42,
          flame: 17,
          brain: 89,
          sparkles: 23,
          zap: 56,
        }}
      />
      <LiveFeedItem
        id="2"
        username="VoidSeeker"
        userInitials="VS"
        concateNatioName="Existential Hover Master of the Third Dimension"
        sourceAchievements={["Hover Specialist", "Reality Checker"]}
        timestamp="5m ago"
        reactions={{
          heart: 12,
          flame: 34,
          brain: 67,
          sparkles: 89,
          zap: 23,
        }}
      />
    </div>
  );
}