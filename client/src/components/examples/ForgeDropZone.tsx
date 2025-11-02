import { useState } from 'react';
import ForgeDropZone from '../ForgeDropZone';

export default function ForgeDropZoneExample() {
  const [selected, setSelected] = useState([
    { id: '1', name: 'Quantum Toast Whisperer' },
    { id: '2', name: 'Palindrome Prophet' },
    { id: '3', name: 'Existential Hover Master' },
  ]);

  return (
    <ForgeDropZone
      selectedAchievements={selected}
      onRemoveAchievement={(id) => setSelected(selected.filter(a => a.id !== id))}
      onForge={() => console.log('Forging!')}
      generatedName="Quantum Toast Whisperer III: The Palindrome Awakening"
      cosmicPotential={87}
    />
  );
}