import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import { useAchievements } from "@/contexts/AchievementContext";
import ForgeDropZone from "@/components/ForgeDropZone";
import AchievementCard from "@/components/AchievementCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Clock, Sparkles, Zap, Brain, Flame, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const iconMap: Record<string, any> = {
  "Temporal Anomalies": Clock,
  "Vibes Only": Sparkles,
  "Existential Dread": Zap,
  "Reality Glitches": Brain,
  "Quantum States": Flame,
  "Forbidden Knowledge": Star,
  default: Star,
};

// TRANSCENDENTALLY ABSURD NAME GENERATOR
const prefixes = [
  "Quantum", "Hyper", "Ultra", "Mega", "Omni", "Trans", "Sub", "Meta", "Para", "Neo",
  "Astro", "Chrono", "Void", "Anti", "Pseudo", "Proto", "Retro", "Turbo", "Cyber", "Techno",
];

const adjectives = [
  "Cosmic", "Temporal", "Existential", "Dimensional", "Abstract", "Ethereal",
  "Transcendent", "Paradoxical", "Ineffable", "Sublime", "Primordial", "Infinite",
  "Recursive", "Holographic", "Crystalline", "Nebulous", "Spectral", "Liminal",
  "Eldritch", "Phantasmal", "Arcane", "Mystic", "Celestial", "Abyssal",
  "Unfathomable", "Inconceivable", "Interdimensional", "Multiversal", "Omnipresent",
];

const nouns = [
  "Toast", "Whisper", "Echo", "Void", "Dream", "Paradox", "Singularity", "Infinity",
  "Consciousness", "Entropy", "Nexus", "Vortex", "Anomaly", "Glitch", "Fragment",
  "Essence", "Phantom", "Specter", "Oracle", "Prophet", "Guardian", "Harbinger",
  "Catalyst", "Beacon", "Cipher", "Enigma", "Riddle", "Theorem", "Algorithm",
  "Protocol", "Overflow", "Buffer", "Exception", "Recursion", "Iterator", "Compiler",
  "Toaster", "Spoon", "Banana", "Pickle", "Waffle", "Llama", "Potato", "Cheese",
];

const suffixes = [
  "Whisperer", "Walker", "Bender", "Weaver", "Forger", "Master", "Lord", "King", "Emperor",
  "Architect", "Pioneer", "Voyager", "Seeker", "Hunter", "Slayer", "Champion", "Overlord",
  "Summoner", "Conjurer", "Channeler", "Manipulator", "Orchestrator", "Conductor",
  "Enlightened", "Ascended", "Transcended", "Evolved", "Awakened", "Reborn",
];

const titles = [
  "of the Seventh Dimension", "of Infinite Recursion", "of Absolute Chaos",
  "from Beyond the Void", "of the Cosmic Overflow", "of Eternal Buffering",
  "of the Quantum Realm", "of the Ethereal Plane", "of the Astral Database",
  "Who Defies Compilation", "Who Transcends Logic", "Who Escapes Garbage Collection",
  "of the 42nd Parallel", "of the Nth Degree", "of the Zeroth Index",
  "Beyond Mortal Comprehension", "Outside Normal Parameters", "Above the Stack Trace",
  "Defying the Type System", "Ignoring the Warnings", "Breaking the Build",
];

const romanNumerals = ["", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "LXIX", "CDXX", "XIII.37"];

const glitchChars = ["̸", "̵", "̶", "̷", "̴", "̢", "̡", "̧", "̛", "̃", "̈", "̊", "ͧ", "̲", "̳"];

const zalgoify = (text: string, intensity: number = 1): string => {
  return text.split('').map(char => {
    if (Math.random() < 0.3 * intensity) {
      const numGlitches = Math.floor(Math.random() * 2 * intensity) + 1;
      let glitched = char;
      for (let i = 0; i < numGlitches; i++) {
        glitched += glitchChars[Math.floor(Math.random() * glitchChars.length)];
      }
      return glitched;
    }
    return char;
  }).join('');
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// PROCEDURAL LORE GENERATOR - TRANSCENDENTALLY ABSURD BACKSTORIES
const loreTemplates = [
  "Born from the collision of {adj1} thoughts and {adj2} intent, this entity first manifested in the {location} during the {event}.",
  "Legend speaks of a {noun1} who once {verb} the {noun2}, but the truth is far more {adj1}.",
  "In the {adj1} depths of the {location}, where {noun1} meets {noun2}, this concateNatio emerged fully formed.",
  "The ancient {noun1} of {location} foretold this being's arrival, though they could not comprehend its {adj1} nature.",
  "When the {noun1} finally {verb} the {adj1} {noun2}, reality itself {reaction}.",
  "This entity exists simultaneously in {number} dimensions, experiencing {adj1} eternity as a single {adj2} moment.",
  "The {noun1} of {location} speak of it only in {adj1} whispers, for to name it is to {verb} one's own {noun2}.",
  "Once merely a {adj1} {noun1}, it transcended through the act of {verb}ing the cosmic {noun2}.",
];

const loreLocations = [
  "the Ninth Void", "the Ethereal Overflow", "the Quantum Basement",
  "the Recursive Abyss", "the Temporal Cafeteria", "the Interdimensional DMV",
  "the Cosmic Stack Trace", "the Infinite Loop Gardens", "the Null Pointer Valley",
  "the Abstract Concept Factory", "the Memory Leak Marshes", "the Segfault Sanctuary",
];

const loreNouns = [
  "Toast Entity", "Consciousness Fragment", "Algorithm Spirit", "Buffer Guardian",
  "Exception Handler", "Null Reference", "Infinite Iterator", "Cosmic Debug Log",
  "Reality Compiler", "Dimensional Toaster", "Existential Cache", "Void Pointer",
  "Quantum Spoon", "Abstract Pickle", "Recursive Dream", "Cosmic Lint Error",
];

const loreVerbs = [
  "transcended", "concatenated", "compiled", "buffered", "dereferenced",
  "serialized", "instantiated", "refactored", "deprecated", "overloaded",
  "polymorphed", "encapsulated", "garbage-collected", "stack-overflowed",
];

const loreEvents = [
  "Great Overflow of '99", "First Compilation", "Eternal Coffee Break",
  "Recursive Awakening", "Memory Leak of Ages", "Cosmic Refactoring",
  "Universal Type Error", "Infinite Loop Crisis", "The Big Parse",
  "Segfault Singularity", "The Great Debugging", "Runtime Exception of Eternity",
];

const loreReactions = [
  "briefly ceased to compile", "experienced a temporal segfault",
  "questioned its own existence", "entered an infinite appreciation loop",
  "performed an unexpected garbage collection", "threw an existential exception",
  "momentarily forgot how to iterate", "achieved unexpected transcendence",
];

const generateCosmicLore = (): string => {
  const template = pick(loreTemplates);
  const adj1 = pick(adjectives).toLowerCase();
  const adj2 = pick(adjectives).toLowerCase();
  const noun1 = pick(loreNouns);
  const noun2 = pick(loreNouns);
  const verb = pick(loreVerbs);
  const location = pick(loreLocations);
  const event = pick(loreEvents);
  const reaction = pick(loreReactions);
  const number = Math.floor(Math.random() * 42) + 3;
  
  return template
    .replace("{adj1}", adj1)
    .replace("{adj2}", adj2)
    .replace("{noun1}", noun1)
    .replace("{noun2}", noun2)
    .replace("{verb}", verb)
    .replace("{location}", location)
    .replace("{event}", event)
    .replace("{reaction}", reaction)
    .replace("{number}", number.toString());
};

const generateProceduralName = (selectedAchievements: any[], includeZalgo: boolean = false): string => {
  const templates = [
    () => `${pick(prefixes)}${pick(nouns)} ${pick(suffixes)} ${pick(romanNumerals)}`,
    () => `The ${pick(adjectives)} ${pick(nouns)} ${pick(titles)}`,
    () => `${pick(adjectives)} ${pick(prefixes)}${pick(nouns).toLowerCase()} ${pick(suffixes)}`,
    () => `${pick(nouns)} of ${pick(adjectives)} ${pick(nouns)}s`,
    () => `The Great ${pick(prefixes)}${pick(nouns)} ${pick(romanNumerals)}`,
    () => `${pick(adjectives)} ${pick(nouns)}-${pick(nouns)} Hybrid ${pick(romanNumerals)}`,
    () => `${pick(suffixes)} of the ${pick(adjectives)} ${pick(nouns)}`,
    () => `${pick(prefixes)}${pick(adjectives).toLowerCase()} ${pick(nouns)} ${pick(titles)}`,
    () => `The ${pick(nouns)} That ${pick(adjectives).toLowerCase()}ly ${pick(suffixes).toLowerCase()}s`,
    () => `${pick(adjectives)} ${pick(adjectives)} ${pick(nouns)} ${pick(romanNumerals)}`,
    () => `[REDACTED] ${pick(nouns)} of ${pick(titles).split(' ').slice(1).join(' ')}`,
    () => `ERROR_${Math.floor(Math.random() * 1000)}: ${pick(nouns)} ${pick(suffixes)}`,
    () => `${pick(nouns)}${pick(nouns)}${pick(nouns)} ${pick(romanNumerals)}`,
    () => `The ${selectedAchievements[0]?.name?.split(' ')[0] || pick(nouns)}'s ${pick(adjectives)} ${pick(nouns)}`,
  ];

  const template = templates[Math.floor(Math.random() * templates.length)];
  let name = template();
  
  // Rare: add cosmic potential indicator
  if (Math.random() < 0.15) {
    name = name + " [Cosmic Tier]";
  }
  
  // Legendary: zalgoify for legendary combinations
  if (includeZalgo && selectedAchievements.some(a => a.rarity === 'legendary')) {
    name = zalgoify(name, 0.5);
  }
  
  return name.trim().replace(/\s+/g, ' ');
};

export default function Forge() {
  const { isAuthenticated, openAuthModal } = useAuthContext();
  const { trackForgeEmpty } = useAchievements();
  const { toast } = useToast();
  const [selectedAchievements, setSelectedAchievements] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: userAchievements, isLoading } = useQuery<any[]>({
    queryKey: ['/api/user/achievements'],
    enabled: isAuthenticated,
  });

  const forgeMutation = useMutation({
    mutationFn: async (data: { name: string; sourceAchievements: string[]; cosmicPotential: number; lore: string }) => {
      const res = await apiRequest("POST", "/api/concatenatios", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/concatenatios'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      toast({
        title: "concateNatio Forged!",
        description: `You created: ${data.concatenatio.name}`,
      });
      setSelectedAchievements([]);
    },
    onError: () => {
      toast({
        title: "Forge Failed",
        description: "The cosmic energies were not aligned",
        variant: "destructive",
      });
    },
  });

  const handleSelectAchievement = useCallback((achievement: any) => {
    if (selectedAchievements.length >= 5) {
      toast({
        title: "Maximum reached",
        description: "You can only forge with 5 achievements at once",
        variant: "destructive",
      });
      return;
    }
    
    if (selectedAchievements.find(a => a.id === achievement.id)) {
      return;
    }

    setSelectedAchievements(prev => [...prev, achievement]);
  }, [selectedAchievements, toast]);

  const handleRemoveAchievement = useCallback((id: string) => {
    setSelectedAchievements(prev => prev.filter(a => a.id !== id));
  }, []);

  const generateName = useCallback(() => {
    if (selectedAchievements.length < 2) return "";
    return generateProceduralName(selectedAchievements, true);
  }, [selectedAchievements]);

  const generateLore = useCallback(() => {
    if (selectedAchievements.length < 2) return "";
    return generateCosmicLore();
  }, [selectedAchievements]);

  const calculatePotential = useCallback(() => {
    const base = selectedAchievements.length * 15;
    const rarityBonus = selectedAchievements.reduce((acc, a) => {
      return acc + (a.rarity === "legendary" ? 20 : a.rarity === "rare" ? 10 : 5);
    }, 0);
    return Math.min(100, base + rarityBonus);
  }, [selectedAchievements]);

  const handleForge = useCallback(() => {
    if (selectedAchievements.length < 2) {
      trackForgeEmpty();
      toast({
        title: "Not Enough Achievements",
        description: "You need at least 2 achievements to forge",
        variant: "destructive",
      });
      return;
    }

    const name = generateName();
    const lore = generateLore();
    forgeMutation.mutate({
      name,
      sourceAchievements: selectedAchievements.map(a => a.name),
      cosmicPotential: calculatePotential(),
      lore,
    });
  }, [selectedAchievements, forgeMutation, generateName, generateLore, calculatePotential, trackForgeEmpty, toast]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <h2 className="text-3xl font-black">Concatenation Forge</h2>
        <p className="text-muted-foreground max-w-md">
          Login to forge your achievements into cosmic concateNatios and ascend through dimensional tiers.
        </p>
        <Button onClick={openAuthModal} data-testid="button-login-forge">
          Enter the Cosmos
        </Button>
      </div>
    );
  }

  const availableAchievements = userAchievements?.filter(
    (ua) => 
      ua.achievement.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !selectedAchievements.find(sa => sa.id === ua.achievement.id)
  ) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-2">Concatenation Forge</h2>
        <p className="text-muted-foreground">
          Combine your achievements into cosmic absurdity
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Achievement Reservoir</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-forge"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
            </div>
          ) : availableAchievements.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {availableAchievements.map((ua: any) => (
                <div 
                  key={ua.id} 
                  onClick={() => handleSelectAchievement(ua.achievement)}
                  className="cursor-pointer"
                >
                  <AchievementCard
                    id={ua.achievement.id}
                    name={ua.achievement.name}
                    description={ua.achievement.description}
                    category={ua.achievement.category}
                    earnedDate={new Date(ua.earnedAt).toLocaleDateString()}
                    rarity={ua.achievement.rarity}
                    icon={iconMap[ua.achievement.category] || iconMap.default}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 border rounded-lg bg-muted/20">
              <p className="text-muted-foreground mb-2">
                {userAchievements?.length === 0 
                  ? "No achievements yet!" 
                  : "All achievements selected"}
              </p>
              <p className="text-sm text-muted-foreground font-mono">
                Explore the app to earn some
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-semibold mb-3">Forging Chamber</h3>
          <ForgeDropZone
            selectedAchievements={selectedAchievements.map(a => ({ id: a.id, name: a.name }))}
            onRemoveAchievement={handleRemoveAchievement}
            onForge={handleForge}
            generatedName={generateName()}
            cosmicPotential={calculatePotential()}
            generatedLore={generateLore()}
            isForging={forgeMutation.isPending}
          />
        </div>
      </div>
    </div>
  );
}