import CosmicTierCard from '../CosmicTierCard';

export default function CosmicTierCardExample() {
  return (
    <CosmicTierCard
      currentTier="Dimensional Influencer"
      tierLevel={3}
      progressToNext={67}
      concateNatiosCount={12}
      absurdityScore={8472}
    />
  );
}