import LeaderboardTable from '../LeaderboardTable';

export default function LeaderboardTableExample() {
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
  ];

  return <LeaderboardTable entries={mockEntries} />;
}