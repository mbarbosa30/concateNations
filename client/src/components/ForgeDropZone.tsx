import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Sparkles, Scroll } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface SelectedAchievement {
  id: string;
  name: string;
}

interface ForgeDropZoneProps {
  selectedAchievements: SelectedAchievement[];
  onRemoveAchievement: (id: string) => void;
  onForge: () => void;
  generatedName: string;
  cosmicPotential: number;
  generatedLore?: string;
  isForging?: boolean;
}

export default function ForgeDropZone({
  selectedAchievements,
  onRemoveAchievement,
  onForge,
  generatedName,
  cosmicPotential,
  generatedLore,
  isForging,
}: ForgeDropZoneProps) {
  const canForge = selectedAchievements.length >= 2;
  const maxSlots = 5;

  return (
    <div className="space-y-6">
      <Card className="p-8 border-2 border-dashed border-primary/30 bg-primary/5 min-h-96 flex flex-col items-center justify-center chromatic-aberration">
        {selectedAchievements.length === 0 ? (
          <div className="text-center space-y-3">
            <Sparkles className="w-16 h-16 text-muted-foreground mx-auto opacity-50" />
            <p className="text-lg text-muted-foreground">
              Select achievements to begin forging
            </p>
            <p className="text-sm text-muted-foreground font-mono">
              Minimum 2 achievements required
            </p>
          </div>
        ) : (
          <div className="w-full space-y-6">
            <div className="grid grid-cols-5 gap-4">
              {Array.from({ length: maxSlots }).map((_, index) => {
                const achievement = selectedAchievements[index];
                return (
                  <div
                    key={index}
                    className={`aspect-square rounded-lg border-2 border-dashed flex items-center justify-center relative transition-all ${
                      achievement ? "border-primary bg-primary/10 glow-purple" : "border-muted"
                    }`}
                    data-testid={`slot-${index}`}
                  >
                    {achievement ? (
                      <>
                        <span className="text-xs font-mono text-center px-2 line-clamp-3">
                          {achievement.name}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-background border"
                          onClick={() => onRemoveAchievement(achievement.id)}
                          data-testid={`button-remove-${achievement.id}`}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </>
                    ) : (
                      <span className="text-2xl text-muted-foreground/30">{index + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {canForge && generatedName && (
              <div className="space-y-4 text-center">
                <p className="text-sm text-muted-foreground uppercase tracking-wider">
                  Entity Preview
                </p>
                <h3 className="text-2xl font-bold gradient-text glitch-text" data-testid="text-preview-name">
                  {generatedName}
                </h3>
                
                {generatedLore && (
                  <div className="mt-4 p-4 bg-background/50 rounded-lg border border-primary/20">
                    <div className="flex items-center gap-2 justify-center mb-2">
                      <Scroll className="w-4 h-4 text-primary/70" />
                      <span className="text-xs uppercase tracking-widest text-primary/70 font-mono">
                        Cosmic Origin
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground italic leading-relaxed" data-testid="text-preview-lore">
                      {generatedLore}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Card>

      {selectedAchievements.length > 0 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Cosmic Potential</span>
              <span className="font-mono font-semibold">{cosmicPotential}%</span>
            </div>
            <Progress value={cosmicPotential} className="h-2" data-testid="progress-cosmic-potential" />
          </div>

          <Button
            size="lg"
            className={`w-full glow-purple ${isForging ? 'animate-pulse' : ''}`}
            disabled={!canForge || isForging}
            onClick={onForge}
            data-testid="button-forge"
          >
            <Sparkles className={`w-4 h-4 mr-2 ${isForging ? 'animate-spin' : ''}`} />
            {isForging ? "Forging Reality..." : "Forge concateNatio"}
          </Button>
        </div>
      )}
    </div>
  );
}
