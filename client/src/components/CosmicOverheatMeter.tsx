import { useEffect, useState, useCallback } from "react";
import { Flame, Thermometer, AlertTriangle, Zap } from "lucide-react";

type HeatLevel = "low" | "medium" | "high" | "critical";

const heatLabels: Record<HeatLevel, string> = {
  low: "Stable",
  medium: "Warming Up",
  high: "Overheating",
  critical: "CRITICAL MASS",
};

const heatColors: Record<HeatLevel, string> = {
  low: "text-chart-2",
  medium: "text-chart-4",
  high: "text-chart-3",
  critical: "text-destructive",
};

export default function CosmicOverheatMeter() {
  const [heat, setHeat] = useState(0);
  const [interactions, setInteractions] = useState(0);

  const addHeat = useCallback((amount: number) => {
    setInteractions(prev => prev + 1);
    setHeat(prev => Math.min(100, prev + amount));
  }, []);

  useEffect(() => {
    const cooldown = setInterval(() => {
      setHeat(prev => Math.max(0, prev - 2));
    }, 500);

    return () => clearInterval(cooldown);
  }, []);

  useEffect(() => {
    const handleClick = () => addHeat(3);
    const handleKeyPress = () => addHeat(1);
    const handleScroll = () => addHeat(0.5);
    const handleMouseMove = () => addHeat(0.1);

    window.addEventListener("click", handleClick);
    window.addEventListener("keypress", handleKeyPress);
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("click", handleClick);
      window.removeEventListener("keypress", handleKeyPress);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [addHeat]);

  const getHeatLevel = (): HeatLevel => {
    if (heat >= 80) return "critical";
    if (heat >= 50) return "high";
    if (heat >= 25) return "medium";
    return "low";
  };

  const heatLevel = getHeatLevel();

  return (
    <div 
      className={`p-3 rounded-lg border overheat-glow ${heatLevel === "critical" ? "screen-shake" : ""}`}
      data-heat={heatLevel}
      data-testid="cosmic-overheat-meter"
    >
      <div className="flex items-center gap-2 mb-2">
        {heatLevel === "critical" ? (
          <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />
        ) : heatLevel === "high" ? (
          <Flame className="w-4 h-4 text-chart-3" />
        ) : (
          <Thermometer className="w-4 h-4 text-chart-2" />
        )}
        <span className="text-xs font-mono uppercase tracking-wide">
          Cosmic Overheat
        </span>
      </div>
      
      <div className="relative h-2 bg-muted rounded-full overflow-hidden mb-2">
        <div 
          className={`absolute inset-y-0 left-0 rounded-full transition-all duration-300 ${
            heatLevel === "critical" ? "bg-destructive" :
            heatLevel === "high" ? "bg-chart-3" :
            heatLevel === "medium" ? "bg-chart-4" : "bg-chart-2"
          }`}
          style={{ width: `${heat}%` }}
        />
      </div>
      
      <div className="flex items-center justify-between text-xs">
        <span className={`font-bold ${heatColors[heatLevel]}`}>
          {heatLabels[heatLevel]}
        </span>
        <span className="text-muted-foreground font-mono">
          {Math.round(heat)}% | {interactions} interactions
        </span>
      </div>

      {heatLevel === "critical" && (
        <div className="mt-2 text-xs text-destructive font-mono animate-pulse flex items-center gap-1">
          <Zap className="w-3 h-3" />
          DIMENSIONAL BREACH IMMINENT
        </div>
      )}
    </div>
  );
}
