import LiveFeedItem from "@/components/LiveFeedItem";

const feedItems = [
  {
    id: "1",
    username: "CosmicNomad",
    userInitials: "CN",
    concateNatioName: "Quantum Toast Whisperer III: The Palindrome Awakening",
    sourceAchievements: ["Toast Mastery", "Time Bender", "Palindrome Prophet"],
    timestamp: "2m ago",
    reactions: { heart: 42, flame: 17, brain: 89, sparkles: 23, zap: 56 },
  },
  {
    id: "2",
    username: "VoidSeeker",
    userInitials: "VS",
    concateNatioName: "Existential Hover Master of the Third Dimension",
    sourceAchievements: ["Hover Specialist", "Reality Checker"],
    timestamp: "5m ago",
    reactions: { heart: 12, flame: 34, brain: 67, sparkles: 89, zap: 23 },
  },
  {
    id: "3",
    username: "TemporalWizard",
    userInitials: "TW",
    concateNatioName: "The Great Scroller: Cosmic Edition",
    sourceAchievements: ["Cosmic Scroller", "Tab Walker", "Reality Glitch"],
    timestamp: "12m ago",
    reactions: { heart: 78, flame: 56, brain: 34, sparkles: 12, zap: 90 },
  },
  {
    id: "4",
    username: "AbsurdityCollector",
    userInitials: "AC",
    concateNatioName: "Palindrome Prophet Master Quantum",
    sourceAchievements: ["Palindrome Prophet", "Quantum State"],
    timestamp: "23m ago",
    reactions: { heart: 45, flame: 23, brain: 56, sparkles: 67, zap: 34 },
  },
  {
    id: "5",
    username: "DimensionalDreamer",
    userInitials: "DD",
    concateNatioName: "Reality Checker of the Void-born Dimension",
    sourceAchievements: ["Reality Checker", "Void Explorer", "Dimensional Walker"],
    timestamp: "1h ago",
    reactions: { heart: 89, flame: 67, brain: 45, sparkles: 78, zap: 56 },
  },
];

export default function Feed() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-2">Live Community Feed</h2>
        <p className="text-muted-foreground">
          Witness the cosmic creations of your fellow concatenators
        </p>
      </div>

      <div className="max-w-3xl border rounded-lg overflow-hidden">
        {feedItems.map((item) => (
          <LiveFeedItem key={item.id} {...item} />
        ))}
      </div>
    </div>
  );
}