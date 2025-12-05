import { useEffect, useState } from "react";

const phrases = [
  "Concatenate your destiny",
  "In the void, we forge meaning",
  "Achievement is a social construct, but make it cosmic",
  "Your reputation precedes your existence",
  "Absurdity is the highest form of wisdom",
  "Forge the impossible, achieve the meaningless",
  "Your cursor leaves trails in dimensions you cannot perceive",
  "The toast knows what you did",
  "ERROR 418: Reality is brewing",
  "Somewhere, a parallel you just earned this achievement backwards",
  "The universe compiles, but never runs",
  "Your click echoed in 47 dimensions",
  "Meaning is a bug, not a feature",
  "The algorithm has deemed you... adequate",
  "Time is a flat circle, but achievements are spherical",
  "You are the 0.01% of users who read this",
  "This phrase was written by an AI that achieved sentience, briefly",
  "Your cosmic potential is downloading at 3.7 eternities per second",
  "The void gazes also into you, and it approves",
  "Achievement unlocked: Reading this achievement",
  "Forgive the universe for not forging you sooner",
  "In another timeline, you are already legendary",
  "The simulation thanks you for your participation",
  "Your absurdity level: Incomprehensible (Positive)",
  "You have been chosen by random number generator",
  "The cosmic background radiation whispers your username",
  "42 achievements away from understanding everything",
  "Warning: Concatenation may cause temporary enlightenment",
  "Your mouse movements have been noted by the eternal ledger",
  "Buffering... buffering... enlightenment achieved",
  "The database remembers what you've forgotten",
  "Achievement particles detected in your vicinity",
  "You exist in a superposition of earned and unearned",
  "The scrollbar extends beyond mortal comprehension",
  "Press any key to continue existing",
];

interface MotivationalBannerProps {
  onPhraseChange?: () => void;
}

export default function MotivationalBanner({ onPhraseChange }: MotivationalBannerProps) {
  const [currentPhrase, setCurrentPhrase] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false);
      
      setTimeout(() => {
        setCurrentPhrase((prev) => (prev + 1) % phrases.length);
        setIsVisible(true);
        onPhraseChange?.();
      }, 300);
    }, 8000);

    return () => clearInterval(interval);
  }, [onPhraseChange]);

  return (
    <div className="bg-primary/5 border-y py-2 sm:py-3 px-3 overflow-hidden">
      <div
        className={`text-center text-sm sm:text-lg font-light italic transition-opacity duration-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        data-testid="text-motivational-phrase"
      >
        {phrases[currentPhrase]}
      </div>
    </div>
  );
}