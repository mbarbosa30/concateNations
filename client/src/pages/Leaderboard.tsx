import LeaderboardTable from "@/components/LeaderboardTable";

const mockEntries = [
  {
    rank: 1,
    username: "CosmicOverlord",
    userInitials: "CO",
    cosmicTier: "Abstract Concept",
    concateNatiosCount: 847,
    absurdityScore: 92847,
  },
  {
    rank: 2,
    username: "VoidMaster",
    userInitials: "VM",
    cosmicTier: "Dimensional Influencer",
    concateNatiosCount: 623,
    absurdityScore: 78234,
  },
  {
    rank: 3,
    username: "QuantumDreamer",
    userInitials: "QD",
    cosmicTier: "Dimensional Influencer",
    concateNatiosCount: 512,
    absurdityScore: 67891,
  },
  {
    rank: 4,
    username: "TemporalNomad",
    userInitials: "TN",
    cosmicTier: "Curious Blob",
    concateNatiosCount: 389,
    absurdityScore: 54123,
  },
  {
    rank: 5,
    username: "ExistentialSeeker",
    userInitials: "ES",
    cosmicTier: "Curious Blob",
    concateNatiosCount: 267,
    absurdityScore: 41789,
  },
  {
    rank: 6,
    username: "RealityBender",
    userInitials: "RB",
    cosmicTier: "Mundane Mortal",
    concateNatiosCount: 198,
    absurdityScore: 32456,
  },
  {
    rank: 7,
    username: "AbsurdityKing",
    userInitials: "AK",
    cosmicTier: "Mundane Mortal",
    concateNatiosCount: 156,
    absurdityScore: 28901,
  },
  {
    rank: 8,
    username: "VibeCollector",
    userInitials: "VC",
    cosmicTier: "Mundane Mortal",
    concateNatiosCount: 134,
    absurdityScore: 24567,
  },
];

export default function Leaderboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-2">Cosmic Leaderboard</h2>
        <p className="text-muted-foreground">
          The most absurd concatenators across all dimensions
        </p>
      </div>

      <LeaderboardTable entries={mockEntries} />
    </div>
  );
}