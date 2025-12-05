import { useEffect, useState, useCallback } from "react";
import { Activity, Zap, Radio, Eye, Clock, Sparkles, AlertTriangle, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const demoUsers = [
  "Ų̸n̷b̸o̶u̷n̸d̸_Waffle",
  "NULL_POINTER_GURU", 
  "toast.consciousness",
  "404_SOUL_NOT_FOUND",
  "Schrodingers_Typo",
  "localhost_shaman",
  "void_returner_42",
  "async_dreams",
  "undefined_being",
  "quantum_toast",
  "eternal_loading",
  "cosmic_debugger",
];

const userActions = [
  "just blinked {n} times in 3 seconds",
  "achieved cursor enlightenment",
  "is typing... cosmically",
  "entered a state of quantum focus",
  "completed a form with unusual conviction",
  "scrolled past the event horizon",
  "right-clicked with existential purpose",
  "tabbed into another dimension",
  "achieved terminal velocity of clicks",
  "is contemplating the void",
  "just sneezed in a parallel universe",
  "hovered with metaphysical intent",
  "pressed Enter with the force of 1000 semicolons",
  "began a journey through the DOM tree",
  "achieved vibrational alignment with the server",
];

const systemGlitches = [
  "Reality buffer overflow detected in Sector 7G",
  "The cosmic server briefly questioned its existence",
  "Achievement particles materialized nearby",
  "A deprecated API call echoed through 12 dimensions",
  "Someone's Tab key has become self-aware",
  "Temporal anomaly: User clicked before the button rendered",
  "The algorithm experienced a moment of clarity",
  "Void pointer successfully dereferenced (impossible)",
  "A callback from 2019 finally resolved",
  "Session cookie achieved sentience, promptly expired",
  "Memory leak discovered to be tears of a lost function",
  "The database hummed a frequency only dogs can hear",
  "Garbage collector found meaning, immediately disposed of it",
  "A promise was both fulfilled and rejected simultaneously",
  "Stack trace revealed the meaning of life (redacted)",
];

const cosmicWhispers = [
  "The void approves of your recent activity",
  "A parallel you just made the opposite choice",
  "Your cursor trails persist in dimensions unknown",
  "The eternal ledger has been updated",
  "Something ancient noticed your idle time",
  "Your keystrokes echo in the cosmic registry",
  "A forgotten localStorage item dreams of you",
  "The simulation thanks you for participating",
  "Probability waves collapsed in your favor",
  "Your session ID was spoken by a distant star",
];

interface CosmicMetric {
  name: string;
  value: string;
  trend: "up" | "down" | "stable";
}

interface ActivityEvent {
  id: string;
  type: "user" | "glitch" | "whisper" | "achievement";
  message: string;
  timestamp: Date;
  icon: typeof Activity;
}

function generateCosmicMetrics(): CosmicMetric[] {
  return [
    { 
      name: "Void Density", 
      value: `${Math.floor(Math.random() * 30 + 60)}%`,
      trend: Math.random() > 0.5 ? "up" : "down"
    },
    { 
      name: "Reality Stability", 
      value: `${(Math.random() * 2 + 0.1).toFixed(2)}σ`,
      trend: Math.random() > 0.7 ? "down" : "stable"
    },
    { 
      name: "Users Transcending", 
      value: `${Math.floor(Math.random() * 20 + 3)}`,
      trend: "up"
    },
    { 
      name: "Cosmic Latency", 
      value: `${Math.floor(Math.random() * 100 + 20)} eternities`,
      trend: "stable"
    },
  ];
}

function generateRandomEvent(): ActivityEvent {
  const rand = Math.random();
  const id = Math.random().toString(36).substring(7);
  
  if (rand < 0.5) {
    const user = demoUsers[Math.floor(Math.random() * demoUsers.length)];
    let action = userActions[Math.floor(Math.random() * userActions.length)];
    action = action.replace("{n}", String(Math.floor(Math.random() * 50 + 10)));
    return {
      id,
      type: "user",
      message: `${user} ${action}`,
      timestamp: new Date(),
      icon: Activity,
    };
  } else if (rand < 0.8) {
    return {
      id,
      type: "glitch",
      message: systemGlitches[Math.floor(Math.random() * systemGlitches.length)],
      timestamp: new Date(),
      icon: AlertTriangle,
    };
  } else {
    return {
      id,
      type: "whisper",
      message: cosmicWhispers[Math.floor(Math.random() * cosmicWhispers.length)],
      timestamp: new Date(),
      icon: Radio,
    };
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function CosmicActivityFeed() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [metrics, setMetrics] = useState<CosmicMetric[]>(generateCosmicMetrics());

  const addEvent = useCallback(() => {
    const newEvent = generateRandomEvent();
    setEvents(prev => [newEvent, ...prev].slice(0, 50));
  }, []);

  useEffect(() => {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => addEvent(), i * 200);
    }
    
    const eventInterval = setInterval(() => {
      addEvent();
    }, Math.random() * 4000 + 2000);

    const metricsInterval = setInterval(() => {
      setMetrics(generateCosmicMetrics());
    }, 5000);

    return () => {
      clearInterval(eventInterval);
      clearInterval(metricsInterval);
    };
  }, [addEvent]);

  const getEventStyle = (type: string) => {
    switch (type) {
      case "user":
        return "text-primary/80";
      case "glitch":
        return "text-orange-500/80";
      case "whisper":
        return "text-purple-400/80";
      case "achievement":
        return "text-yellow-500/80";
      default:
        return "text-muted-foreground";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-3 h-3 text-green-500" />;
      case "down":
        return <TrendingDown className="w-3 h-3 text-red-500" />;
      default:
        return <Minus className="w-3 h-3 text-muted-foreground" />;
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-background/50 border-l">
      <div className="p-3 border-b shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <Eye className="w-4 h-4 text-primary animate-pulse" />
          <h3 className="font-bold text-sm">Cosmic Activity</h3>
        </div>
        <p className="text-xs text-muted-foreground font-mono">Live interdimensional feed</p>
      </div>

      <div className="p-3 border-b space-y-2 shrink-0">
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" />
          Cosmic Metrics
        </div>
        <div className="grid grid-cols-2 gap-2">
          {metrics.map((metric, i) => (
            <div key={i} className="bg-muted/30 rounded px-2 py-1.5">
              <div className="text-[10px] text-muted-foreground truncate">{metric.name}</div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-mono font-semibold">{metric.value}</span>
                {getTrendIcon(metric.trend)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-3 pb-1 shrink-0">
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Zap className="w-3 h-3" />
          Live Events
        </div>
      </div>

      <ScrollArea className="flex-1 px-3">
        <div className="space-y-2 pb-3">
          {events.map((event) => {
            const Icon = event.icon;
            return (
              <div
                key={event.id}
                className="text-xs leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300"
              >
                <div className="flex items-start gap-1.5">
                  <Icon className={`w-3 h-3 mt-0.5 shrink-0 ${getEventStyle(event.type)}`} />
                  <div className="flex-1 min-w-0">
                    <span className={getEventStyle(event.type)}>{event.message}</span>
                    <div className="text-[10px] text-muted-foreground/60 font-mono mt-0.5">
                      {formatTime(event.timestamp)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-3 border-t text-center shrink-0">
        <div className="text-[10px] text-muted-foreground font-mono animate-pulse">
          Monitoring {Math.floor(Math.random() * 500 + 100)} dimensional threads...
        </div>
      </div>
    </div>
  );
}
