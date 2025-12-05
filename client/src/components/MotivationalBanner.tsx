import { useEffect, useState } from "react";

const phrases = [
  "Concatenate your destiny",
  "In the void, we forge meaning",
  "Achievement is a social construct, but make it cosmic",
  "Your reputation precedes your existence",
  "Absurdity is the highest form of wisdom",
  "Forge the impossible, achieve the meaningless",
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
    <div className="bg-primary/5 border-y py-3 overflow-hidden">
      <div
        className={`text-center text-lg font-light italic transition-opacity duration-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        data-testid="text-motivational-phrase"
      >
        {phrases[currentPhrase]}
      </div>
    </div>
  );
}