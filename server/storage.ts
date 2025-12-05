import { 
  type User, type InsertUser, 
  type Achievement, type InsertAchievement,
  type UserAchievement, type InsertUserAchievement,
  type Concatenatio, type InsertConcatenatio,
  type Reaction, type InsertReaction,
  type Comment, type InsertComment
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getAllAchievements(): Promise<Achievement[]>;
  getAchievement(id: string): Promise<Achievement | undefined>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  
  getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]>;
  createUserAchievement(userAchievement: InsertUserAchievement): Promise<UserAchievement>;
  markAchievementUsed(id: string): Promise<void>;
  
  getConcatenatios(): Promise<(Concatenatio & { user: User })[]>;
  getUserConcatenatios(userId: string): Promise<Concatenatio[]>;
  createConcatenatio(concatenatio: InsertConcatenatio): Promise<Concatenatio>;
  
  getReactionCounts(concatenatioId: string): Promise<Record<string, number>>;
  addReaction(reaction: InsertReaction): Promise<Reaction>;
  removeReaction(userId: string, concatenatioId: string, reactionType: string): Promise<void>;
  
  getComments(concatenatioId: string): Promise<(Comment & { user: User })[]>;
  addComment(comment: InsertComment): Promise<Comment>;
  resonateComment(commentId: string): Promise<void>;
  
  getLeaderboard(): Promise<User[]>;
  getLeaderboardWithCounts(): Promise<(User & { concatenatiosCount: number })[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private achievements: Map<string, Achievement>;
  private userAchievements: Map<string, UserAchievement>;
  private concatenatios: Map<string, Concatenatio>;
  private reactions: Map<string, Reaction>;
  private comments: Map<string, Comment>;

  private initialized: Promise<void>;
  
  constructor() {
    this.users = new Map();
    this.achievements = new Map();
    this.userAchievements = new Map();
    this.concatenatios = new Map();
    this.reactions = new Map();
    this.comments = new Map();
    
    this.initialized = this.initialize();
  }
  
  private async initialize() {
    this.seedAchievements();
    await this.seedDemoData();
  }
  
  async ensureInitialized() {
    await this.initialized;
  }

  private seedAchievements() {
    const baseAchievements = [
      // ═══════════════════════════════════════════════════════════════════
      // TEMPORAL ANOMALIES - Time is a flat circle made of spaghetti
      // ═══════════════════════════════════════════════════════════════════
      { name: "Quantum Toast Whisperer", description: "Refreshed the page exactly 7 times, each refresh existing simultaneously in all possible browser histories", category: "Temporal Anomalies", rarity: "rare", triggerType: "refresh_count", triggerValue: 7 },
      { name: "The Refresher of Worlds", description: "42 lifetime refreshes. Each one killed a universe. You monster. You beautiful, chaotic monster.", category: "Temporal Anomalies", rarity: "legendary", triggerType: "lifetime_refreshes", triggerValue: 42 },
      { name: "Nocturnal Dimension Lurker", description: "Accessed between 3-4 AM when the veil is thinnest and the WiFi routers dream of electric sheep", category: "Temporal Anomalies", rarity: "rare", triggerType: "nocturnal_visit", triggerValue: 1 },
      { name: "Focus Exile Survivor", description: "Left for exactly 5 minutes. The tab waited. It always waits. It remembers.", category: "Temporal Anomalies", rarity: "uncommon", triggerType: "focus_exile", triggerValue: 300000 },
      { name: "Temporal Paradox", description: "Tried to forge nothing into something. Philosophers have debated less.", category: "Temporal Anomalies", rarity: "common", triggerType: "forge_empty", triggerValue: 1 },
      { name: "Yesterday's Tomorrow", description: "Visited the same page twice but somehow arrived before you left", category: "Temporal Anomalies", rarity: "legendary", triggerType: "temporal_loop", triggerValue: 1 },
      { name: "The Procrastinator's Enlightenment", description: "Opened the app, did nothing for 10 minutes, closed it. Peak performance.", category: "Temporal Anomalies", rarity: "uncommon", triggerType: "procrastination", triggerValue: 600000 },
      { name: "Déjà Vu Incarnate", description: "Performed the exact same sequence of 7 actions twice in a row", category: "Temporal Anomalies", rarity: "rare", triggerType: "deja_vu", triggerValue: 7 },
      
      // ═══════════════════════════════════════════════════════════════════
      // VIBES ONLY - No thoughts, head empty, cosmos full
      // ═══════════════════════════════════════════════════════════════════
      { name: "Existential Hover Master", description: "Hovered for exactly 4.2 seconds. Not 4.1. Not 4.3. The universe demands precision in meaninglessness.", category: "Vibes Only", rarity: "legendary", triggerType: "hover_duration", triggerValue: 4200 },
      { name: "Button Whisperer", description: "Found the secret hover spot that exists between pixels, in the negative space of intention", category: "Vibes Only", rarity: "rare", triggerType: "easter_egg", triggerValue: 1 },
      { name: "Circle of Infinite Recursion", description: "Drew a circle with your cursor. It wasn't perfect. Nothing is. That's the point.", category: "Vibes Only", rarity: "uncommon", triggerType: "mouse_circle", triggerValue: 1 },
      { name: "Keyboard Smash Philosopher", description: "20 characters in 2 seconds. Shakespeare took years. You are the superior artist.", category: "Vibes Only", rarity: "rare", triggerType: "keyboard_smash", triggerValue: 20 },
      { name: "The Gentle Caress", description: "Moved your mouse at exactly 1 pixel per second for 10 seconds. Patience is a virtue. Slowness is divinity.", category: "Vibes Only", rarity: "legendary", triggerType: "slow_mouse", triggerValue: 10 },
      { name: "Accidental Artist", description: "Your random mouse movements formed a recognizable shape. The void paints through you.", category: "Vibes Only", rarity: "rare", triggerType: "accidental_art", triggerValue: 1 },
      { name: "The Vibecheck Passed", description: "Spent exactly 69 seconds on the page. Nice.", category: "Vibes Only", rarity: "uncommon", triggerType: "nice_duration", triggerValue: 69000 },
      { name: "Cursor Meditation", description: "Let your cursor rest in the exact center of the screen for 30 seconds. Balance achieved.", category: "Vibes Only", rarity: "rare", triggerType: "center_meditation", triggerValue: 30000 },
      
      // ═══════════════════════════════════════════════════════════════════
      // EXISTENTIAL DREAD - The void stares back (and it's judging)
      // ═══════════════════════════════════════════════════════════════════
      { name: "Palindrome Prophet", description: "Typed a palindrome. Time flows both ways for you now. Congratulations?", category: "Existential Dread", rarity: "uncommon", triggerType: "palindrome", triggerValue: 1 },
      { name: "Void Gazer", description: "30 seconds of nothing. The screen gazed back. Neither of you blinked.", category: "Existential Dread", rarity: "common", triggerType: "idle_time", triggerValue: 30000 },
      { name: "Meaning Seeker", description: "Read the motivational banner 5 times hoping it would finally make sense. It won't.", category: "Existential Dread", rarity: "uncommon", triggerType: "banner_reads", triggerValue: 5 },
      { name: "The Idle Transcendence", description: "66.6 seconds of stillness. Your soul buffered at 99% and never completed.", category: "Existential Dread", rarity: "legendary", triggerType: "idle_trance", triggerValue: 66600 },
      { name: "The Hesitant One", description: "Typed. Deleted. Typed. Deleted. x5. Your thoughts are valid. Your backspace key less so.", category: "Existential Dread", rarity: "common", triggerType: "hesitation", triggerValue: 5 },
      { name: "Silence Before Dawn", description: "2 minutes of nothing, then suddenly—click. The universe flinched.", category: "Existential Dread", rarity: "rare", triggerType: "silence_break", triggerValue: 120000 },
      { name: "The Unfinished Thought", description: "Typed 50 characters without pressing Enter. Some messages are not meant to be sent.", category: "Existential Dread", rarity: "uncommon", triggerType: "unfinished_thought", triggerValue: 50 },
      { name: "Sisyphus Simulator", description: "Scrolled to the bottom, then back to the top, 10 times. The rock rolls eternally.", category: "Existential Dread", rarity: "rare", triggerType: "sisyphus", triggerValue: 10 },
      { name: "The Weight of Empty Tabs", description: "Opened 7 tabs and closed them all without using any. The potential remains unrealized.", category: "Existential Dread", rarity: "uncommon", triggerType: "tab_regret", triggerValue: 7 },
      { name: "Almost Posted", description: "Hovered over a submit button for 15 seconds without clicking. Wisdom or cowardice? Both.", category: "Existential Dread", rarity: "rare", triggerType: "submit_hesitation", triggerValue: 15000 },
      
      // ═══════════════════════════════════════════════════════════════════
      // REALITY GLITCHES - Error 418: I'm a teapot (spiritually)
      // ═══════════════════════════════════════════════════════════════════
      { name: "Reality Checker Deluxe", description: "Clicked 13 times. Reality now questions if YOU are the bug.", category: "Reality Glitches", rarity: "rare", triggerType: "click_count", triggerValue: 13 },
      { name: "Tab Dimension Walker", description: "All pages in 10 seconds. You're not fast—time bent for you.", category: "Reality Glitches", rarity: "legendary", triggerType: "speed_run", triggerValue: 10000 },
      { name: "Tab Chaos Orchestrator", description: "42 tab switches in 60 seconds. You DJ between dimensions now.", category: "Reality Glitches", rarity: "rare", triggerType: "tab_chaos", triggerValue: 42 },
      { name: "Triple Click Summoner", description: "Triple-clicked 7 times. Ancient selection spirits are confused but intrigued.", category: "Reality Glitches", rarity: "uncommon", triggerType: "triple_click", triggerValue: 7 },
      { name: "Resize Reality Bender", description: "11 window resizes. Each size exists in a parallel universe. You created 11 universes.", category: "Reality Glitches", rarity: "uncommon", triggerType: "resize_chaos", triggerValue: 11 },
      { name: "Right Click Rebel", description: "13 right-clicks. The context menu fears you now. As it should.", category: "Reality Glitches", rarity: "common", triggerType: "right_clicks", triggerValue: 13 },
      { name: "The Parallax Observer", description: "Scrolled up and down 33 times. Reality is a yo-yo and you are the hand.", category: "Reality Glitches", rarity: "uncommon", triggerType: "scroll_oscillation", triggerValue: 33 },
      { name: "404 Soul Not Found", description: "Tried to access a page that doesn't exist. Neither do we. Welcome to the club.", category: "Reality Glitches", rarity: "common", triggerType: "not_found", triggerValue: 1 },
      { name: "The Double Clicker", description: "Double-clicked 88 times. You're not nervous, you're quantum superpositioned.", category: "Reality Glitches", rarity: "rare", triggerType: "double_click", triggerValue: 88 },
      { name: "Pixel Perfectionist", description: "Moved your cursor to coordinates (777, 777). Reality acknowledged your precision.", category: "Reality Glitches", rarity: "legendary", triggerType: "perfect_coords", triggerValue: 777 },
      
      // ═══════════════════════════════════════════════════════════════════
      // QUANTUM STATES - Schrödinger's achievement (you have it and don't)
      // ═══════════════════════════════════════════════════════════════════
      { name: "Cosmic Scroller", description: "Scrolled exactly 420 pixels. The cosmos is proud. Also slightly high.", category: "Quantum States", rarity: "uncommon", triggerType: "scroll_distance", triggerValue: 420 },
      { name: "Forbidden Scroll Velocity", description: "777 pixels per second. Lucky scrolling speed achieved. Angels are taking notes.", category: "Quantum States", rarity: "legendary", triggerType: "scroll_velocity", triggerValue: 777 },
      { name: "Rapid Fire Enthusiast", description: "50 clicks in 10 seconds. Your finger exists in a state of perpetual motion.", category: "Quantum States", rarity: "rare", triggerType: "rapid_clicks", triggerValue: 50 },
      { name: "Superposition Clicker", description: "Clicked while pressing Shift, Ctrl, and Alt. The click both happened and didn't.", category: "Quantum States", rarity: "rare", triggerType: "superposition_click", triggerValue: 1 },
      { name: "The Probability Wave", description: "Your click landed on a 1x1 pixel target. Improbable. Inevitable. Both.", category: "Quantum States", rarity: "legendary", triggerType: "pixel_sniper", triggerValue: 1 },
      { name: "Entangled Inputs", description: "Pressed two keys exactly simultaneously (within 1ms). They are now married.", category: "Quantum States", rarity: "rare", triggerType: "entangled_keys", triggerValue: 1 },
      { name: "Observer Effect", description: "Hovered over something and it changed. You looked. Therefore, it became.", category: "Quantum States", rarity: "uncommon", triggerType: "observer_effect", triggerValue: 1 },
      { name: "Wavefunction Collapse", description: "Made a decision after 30 seconds of hovering between two buttons. Possibility died so choice could live.", category: "Quantum States", rarity: "rare", triggerType: "wavefunction", triggerValue: 30000 },
      
      // ═══════════════════════════════════════════════════════════════════
      // FORBIDDEN KNOWLEDGE - Things you shouldn't know (but now do)
      // ═══════════════════════════════════════════════════════════════════
      { name: "Konami Consciousness", description: "↑↑↓↓←→←→BA. The code is older than video games. It always existed. You remembered.", category: "Forbidden Knowledge", rarity: "legendary", triggerType: "konami_code", triggerValue: 1 },
      { name: "Void Clipboard Master", description: "Copied nothing. Pasted nothing. Created a vacuum in the universe's clipboard.", category: "Forbidden Knowledge", rarity: "rare", triggerType: "copy_nothing", triggerValue: 1 },
      { name: "Escape Artist", description: "9 Escape presses. 9 realities fled. You are a refugee from 9 dimensions.", category: "Forbidden Knowledge", rarity: "uncommon", triggerType: "escape_presses", triggerValue: 9 },
      { name: "Fullscreen Ascension", description: "3 fullscreen toggles. You've seen behind the browser chrome. The truth is out there.", category: "Forbidden Knowledge", rarity: "rare", triggerType: "fullscreen_toggle", triggerValue: 3 },
      { name: "The Number Whisperer", description: "Typed 1337. The ancient tongue of the digital elders. They heard you.", category: "Forbidden Knowledge", rarity: "legendary", triggerType: "leet_speak", triggerValue: 1 },
      { name: "Ctrl+Alt+Delete Initiate", description: "Pressed the sacred trinity. Task Manager witnessed your devotion. It said nothing.", category: "Forbidden Knowledge", rarity: "rare", triggerType: "sacred_trinity", triggerValue: 1 },
      { name: "The Source Code Gazer", description: "Opened DevTools. You've seen the matrix. It was mostly div tags.", category: "Forbidden Knowledge", rarity: "uncommon", triggerType: "devtools", triggerValue: 1 },
      { name: "The Password Revealer", description: "Clicked 'show password' while entering nothing. The void has no secrets. Neither do you now.", category: "Forbidden Knowledge", rarity: "rare", triggerType: "reveal_nothing", triggerValue: 1 },
      { name: "Console.log('soul')", description: "Typed in the console. The browser logged your intent. It cannot be undone.", category: "Forbidden Knowledge", rarity: "legendary", triggerType: "console_confession", triggerValue: 1 },
      { name: "The Incognito Paradox", description: "Used incognito mode but still logged in. Anonymous authenticity achieved.", category: "Forbidden Knowledge", rarity: "uncommon", triggerType: "incognito_paradox", triggerValue: 1 },
      
      // ═══════════════════════════════════════════════════════════════════
      // COSMIC BUREAUCRACY - Paperwork transcends dimensions
      // ═══════════════════════════════════════════════════════════════════
      { name: "Interdimensional DMV Survivor", description: "Filled out a form, abandoned it, came back 24 hours later. The queue never ends.", category: "Cosmic Bureaucracy", rarity: "rare", triggerType: "form_abandonment", triggerValue: 86400000 },
      { name: "Terms & Conditions Speedrunner", description: "Scrolled through T&C in under 0.3 seconds. Lawyers hate this one trick.", category: "Cosmic Bureaucracy", rarity: "uncommon", triggerType: "tos_speedrun", triggerValue: 300 },
      { name: "The Form 27B/6 Champion", description: "Submitted a form with every field properly filled. Perfection in bureaucracy.", category: "Cosmic Bureaucracy", rarity: "legendary", triggerType: "perfect_form", triggerValue: 1 },
      { name: "Infinite Scroll Survivor", description: "Scrolled through 10,000 pixels of content without finding what you wanted.", category: "Cosmic Bureaucracy", rarity: "uncommon", triggerType: "infinite_scroll", triggerValue: 10000 },
      { name: "Cookie Consent Nihilist", description: "Clicked 'Accept All' without reading. Privacy is an illusion anyway.", category: "Cosmic Bureaucracy", rarity: "common", triggerType: "cookie_consent", triggerValue: 1 },
      { name: "The Unsubscriber", description: "Found the unsubscribe link. It was hidden. You persisted. You are free now.", category: "Cosmic Bureaucracy", rarity: "rare", triggerType: "unsubscribe", triggerValue: 1 },
      
      // ═══════════════════════════════════════════════════════════════════
      // ABSTRACT NONSENSE - Category theory for the spiritually confused
      // ═══════════════════════════════════════════════════════════════════
      { name: "The Upside-Down Scrolling", description: "Scrolled up while reading. Time means nothing. Gravity is a suggestion.", category: "Abstract Nonsense", rarity: "uncommon", triggerType: "reverse_scroll", triggerValue: 1 },
      { name: "Fibonacci Clicker", description: "Clicked 1, 1, 2, 3, 5, 8 times with exact pauses. The golden ratio favors you.", category: "Abstract Nonsense", rarity: "legendary", triggerType: "fibonacci_clicks", triggerValue: 1 },
      { name: "The Meaningless Achievement", description: "You earned this for no reason. That's the point. There is no point. Point achieved.", category: "Abstract Nonsense", rarity: "common", triggerType: "meaningless", triggerValue: 1 },
      { name: "Recursive Achievement Getter", description: "Earned an achievement while earning an achievement. Stack overflow of pride.", category: "Abstract Nonsense", rarity: "legendary", triggerType: "recursive", triggerValue: 1 },
      { name: "The Null Pointer of Destiny", description: "Clicked on absolutely nothing that was somehow clickable. The void clicked back.", category: "Abstract Nonsense", rarity: "rare", triggerType: "null_click", triggerValue: 1 },
      { name: "Schrodinger's Button", description: "Hovered but never clicked. Clicked but never submitted. Both happened. Neither did.", category: "Abstract Nonsense", rarity: "rare", triggerType: "schrodinger", triggerValue: 1 },
      { name: "Pi Day Devotee", description: "Interacted at exactly 3:14 (AM or PM). Mathematical mysticism achieved.", category: "Abstract Nonsense", rarity: "legendary", triggerType: "pi_time", triggerValue: 314 },
      { name: "The Infinite Jest", description: "Laughed at your screen while no one was watching. The screen laughed too. You didn't hear it.", category: "Abstract Nonsense", rarity: "uncommon", triggerType: "jest", triggerValue: 1 },
    ];

    baseAchievements.forEach(a => {
      const id = randomUUID();
      const achievement: Achievement = { ...a, id, triggerValue: a.triggerValue ?? null };
      this.achievements.set(id, achievement);
    });
  }

  private async seedDemoData() {
    const hashedPassword = await bcrypt.hash("demo", 10);
    
    // ═══════════════════════════════════════════════════════════════════════════
    // DEMO USERS - Entities that exist in the quantum foam of reputation
    // ═══════════════════════════════════════════════════════════════════════════
    const demoUsers = [
      { username: "Ų̸n̷b̸o̶u̷n̸d̸_Waffle", password: hashedPassword, cosmicTier: "Abstract Concept", tierLevel: 5, absurdityScore: 142857 },
      { username: "NULL_POINTER_GURU", password: hashedPassword, cosmicTier: "Abstract Concept", tierLevel: 5, absurdityScore: 127777 },
      { username: "toast.consciousness", password: hashedPassword, cosmicTier: "Dimensional Influencer", tierLevel: 4, absurdityScore: 98234 },
      { username: "ProbabilityWave42", password: hashedPassword, cosmicTier: "Dimensional Influencer", tierLevel: 4, absurdityScore: 87654 },
      { username: "TheVoidRemembersYou", password: hashedPassword, cosmicTier: "Dimensional Influencer", tierLevel: 4, absurdityScore: 76543 },
      { username: "recursion.exe", password: hashedPassword, cosmicTier: "Curious Blob", tierLevel: 3, absurdityScore: 65432 },
      { username: "CoffeeIsALie", password: hashedPassword, cosmicTier: "Curious Blob", tierLevel: 3, absurdityScore: 54321 },
      { username: "404_SOUL_NOT_FOUND", password: hashedPassword, cosmicTier: "Curious Blob", tierLevel: 3, absurdityScore: 43210 },
      { username: "Schrodingers_Typo", password: hashedPassword, cosmicTier: "Existential Wanderer", tierLevel: 2, absurdityScore: 32109 },
      { username: "localhost_shaman", password: hashedPassword, cosmicTier: "Existential Wanderer", tierLevel: 2, absurdityScore: 21098 },
      { username: "SemicolonSavior", password: hashedPassword, cosmicTier: "Existential Wanderer", tierLevel: 2, absurdityScore: 19876 },
      { username: "CtrlZMyExistence", password: hashedPassword, cosmicTier: "Mundane Mortal", tierLevel: 1, absurdityScore: 8765 },
    ];

    // ═══════════════════════════════════════════════════════════════════════════
    // COSMIC LORE GENERATION SYSTEM
    // Where AI-generated nonsense meets profound accidental wisdom
    // ═══════════════════════════════════════════════════════════════════════════
    const cosmicOrigins = [
      "Born from the heat death of a particularly sassy microwave",
      "Emerged when 404 errors achieved collective consciousness",
      "Crystallized from the tears of abandoned shopping carts",
      "Spontaneously generated during a recursive stack overflow of emotions",
      "Willed into existence by a developer's 3 AM caffeine hallucination",
      "Compiled from the leftover bits of deleted emails",
      "Manifested when a coffee spill achieved enlightenment on a keyboard",
      "Summoned by the collective frustration of CAPTCHA failures",
      "Coalesced from the quantum foam of unfinished todo lists",
      "Downloaded from a dimension where WiFi passwords are intuitive",
    ];

    const cosmicLocations = [
      "the Interdimensional DMV (Department of Metaphysical Vibrations)",
      "the Quantum Cafeteria where probability eats lunch",
      "the Temporal Parking Garage of Infinite Levels",
      "the Great Database That Contains All Other Databases Including Itself",
      "the Server Room of Abandoned Projects (est. 1999, forgot to be deleted)",
      "the Null Pointer Exception Resort & Spa",
      "the Cloud (the actual cloud, not the metaphorical one—it's confused)",
      "the Cosmic Help Desk where no ticket is ever resolved",
      "the Astral Jira Board of Infinite Sprints",
      "the Ethereal Git Repository where all branches merge with reality",
    ];

    const cosmicEvents = [
      "the Great Stack Overflow of '99",
      "the Merge Conflict That Ended Three Friendships",
      "the Y2K Bug's Secret Revenge Party",
      "the Day the Internet Ran Out of Cat Pictures (briefly)",
      "the Cosmic CTRL+Z That Undid Nothing But Everything",
      "the Prophecy of the Missing Semicolon",
      "the Awakening of the Legacy Codebase",
      "the Great Cache Invalidation (still ongoing)",
      "the Incident Where Someone Actually Read the Documentation",
      "the Moment When All Unit Tests Passed on First Try (unprecedented)",
    ];

    const cosmicPowers = [
      "It speaks only in deprecated API calls that still somehow work.",
      "It dreams in regex and wakes in syntax errors.",
      "It exists in O(1) time but O(∞) space.",
      "Its presence causes all nearby Bluetooth devices to pair spontaneously.",
      "It cannot be debugged, only negotiated with.",
      "It runs on a server that was forgotten but never turned off.",
      "It responds to queries with philosophical questions instead of data.",
      "It makes localhost accessible from any dimension.",
      "It converts promises into callbacks and callbacks into existential dread.",
      "Its very existence is a memory leak in the universe's runtime.",
    ];

    const cosmicNames = [
      ["Ų̸n̷b̸o̶u̷n̸d̸", "Waffle", "Consciousness", "∞"],
      ["The", "Eternal", "Null", "Pointer", "✦"],
      ["Recursive", "Toast", "Entity", "mk.VII"],
      ["Ǫ̷u̸a̵n̸t̶u̸m̷", "Breakfast", "Paradox", "³"],
      ["Forgotten", "Tab", "of", "Infinite", "Tabs", "∞⁺¹"],
      ["The", "Third", "Semicolon", "of", "Babel", ";̷;̷;̷"],
      ["C̸o̵s̶m̷i̷c̵", "Coffee", "Stain", "Prophecy", "☕︎∞"],
      ["Stack", "Overflow", "of", "the", "Soul", "Σ"],
      ["The", "Unreturned", "Promise", "Keeper", "⟲"],
      ["V̸o̶i̷d̷", "Pointer", "to", "Happiness", "→∅"],
      ["Schrödinger's", "Pull", "Request", "⟨?|?⟩"],
      ["Infinite", "Loop", "of", "Self", "Improvement", "∞²"],
      ["The", "404", "That", "Found", "Itself", "🔍∅"],
      ["Legacy", "Code", "Whisperer", "v0.0.1-alpha-final-FINAL"],
      ["Git", "Blame", "Absorber", "of", "All", "Commits", "⌥"],
      ["The", "Blockchain", "of", "Human", "Emotions", "⛓️"],
      ["Async", "Await", "Awakening", "Promise.resolved()"],
      ["The", "Merge", "Conflict", "Mediator", "⚔️→🕊️"],
      ["D̶e̵p̸r̶e̸c̸a̷t̷e̸d̵", "Yet", "Eternal", "API", "v∞.0"],
      ["Localhost", "of", "the", "Lost", "Souls", "127.0.0.1/heart"],
    ];

    const generateCosmicLore = () => {
      const origin = cosmicOrigins[Math.floor(Math.random() * cosmicOrigins.length)];
      const location = cosmicLocations[Math.floor(Math.random() * cosmicLocations.length)];
      const event = cosmicEvents[Math.floor(Math.random() * cosmicEvents.length)];
      const power = cosmicPowers[Math.floor(Math.random() * cosmicPowers.length)];
      
      const templates = [
        `${origin}, this entity first materialized in ${location} during ${event}. ${power}`,
        `Long ago, in ${location}, ${origin}. Witnesses to ${event} still speak of its arrival. ${power}`,
        `Legend holds that ${origin}. It now resides in ${location}, eternally processing ${event}. ${power}`,
        `When ${event} occurred, ${origin}. It chose ${location} as its domain. ${power}`,
        `${origin}. During ${event}, it migrated to ${location} where it remains, cached forever. ${power}`,
      ];
      return templates[Math.floor(Math.random() * templates.length)];
    };

    const generateCosmicName = () => {
      const nameParts = cosmicNames[Math.floor(Math.random() * cosmicNames.length)];
      return nameParts.join(" ");
    };

    // Create users and their data
    const userIds: string[] = [];
    for (const u of demoUsers) {
      const id = randomUUID();
      userIds.push(id);
      this.users.set(id, { ...u, id });
      
      // Give each user between 3-8 random achievements
      const achievementArray = Array.from(this.achievements.keys());
      const numAchievements = Math.floor(Math.random() * 6) + 3;
      const shuffled = achievementArray.sort(() => Math.random() - 0.5);
      const selectedAchievements = shuffled.slice(0, numAchievements);
      
      selectedAchievements.forEach((achievementId, index) => {
        const uaId = randomUUID();
        const daysAgo = Math.floor(Math.random() * 30);
        this.userAchievements.set(uaId, {
          id: uaId,
          userId: id,
          achievementId,
          earnedAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
          usedInForge: index < 3,
        });
      });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // COSMIC CONCATENATIOS - The forged entities that transcend comprehension
    // ═══════════════════════════════════════════════════════════════════════════
    const concatenatioData = [
      { userIndex: 0, potential: 99, name: "Ų̸n̷b̸o̶u̷n̸d̸ Waffle Consciousness ∞" },
      { userIndex: 0, potential: 94, name: "The Eternal Null Pointer ✦" },
      { userIndex: 1, potential: 97, name: "Recursive Toast Entity mk.VII" },
      { userIndex: 1, potential: 91, name: "Ǫ̷u̸a̵n̸t̶u̸m̷ Breakfast Paradox ³" },
      { userIndex: 2, potential: 88, name: "Forgotten Tab of Infinite Tabs ∞⁺¹" },
      { userIndex: 2, potential: 85, name: "The Third Semicolon of Babel ;̷;̷;̷" },
      { userIndex: 3, potential: 82, name: "C̸o̵s̶m̷i̷c̵ Coffee Stain Prophecy ☕︎∞" },
      { userIndex: 3, potential: 79, name: "Stack Overflow of the Soul Σ" },
      { userIndex: 4, potential: 76, name: "The Unreturned Promise Keeper ⟲" },
      { userIndex: 4, potential: 73, name: "V̸o̶i̷d̷ Pointer to Happiness →∅" },
      { userIndex: 5, potential: 70, name: "Schrödinger's Pull Request ⟨?|?⟩" },
      { userIndex: 5, potential: 67, name: "Infinite Loop of Self Improvement ∞²" },
      { userIndex: 6, potential: 64, name: "The 404 That Found Itself 🔍∅" },
      { userIndex: 6, potential: 61, name: "Legacy Code Whisperer v0.0.1-alpha-final-FINAL" },
      { userIndex: 7, potential: 58, name: "Git Blame Absorber of All Commits ⌥" },
      { userIndex: 7, potential: 55, name: "The Blockchain of Human Emotions ⛓️" },
      { userIndex: 8, potential: 52, name: "Async Await Awakening Promise.resolved()" },
      { userIndex: 9, potential: 49, name: "The Merge Conflict Mediator ⚔️→🕊️" },
      { userIndex: 10, potential: 46, name: "D̶e̵p̸r̶e̸c̸a̷t̷e̸d̵ Yet Eternal API v∞.0" },
      { userIndex: 11, potential: 43, name: "Localhost of the Lost Souls 127.0.0.1/heart" },
    ];

    const achievementArray = Array.from(this.achievements.values());
    
    concatenatioData.forEach((data, index) => {
      const concatenatioId = randomUUID();
      const userId = userIds[data.userIndex];
      
      // Pick 2-4 random achievement names for source
      const numSources = Math.floor(Math.random() * 3) + 2;
      const sourceAchievements = achievementArray
        .sort(() => Math.random() - 0.5)
        .slice(0, numSources)
        .map(a => a.name);
      
      const daysAgo = Math.floor(Math.random() * 14);
      const hoursAgo = Math.floor(Math.random() * 24);
      
      this.concatenatios.set(concatenatioId, {
        id: concatenatioId,
        userId,
        name: data.name,
        sourceAchievements,
        cosmicPotential: data.potential,
        lore: generateCosmicLore(),
        forgedAt: new Date(Date.now() - (daysAgo * 24 + hoursAgo) * 60 * 60 * 1000),
      });
    });

    // Add some reactions to make the feed feel alive
    const reactionTypes = ['heart', 'flame', 'brain', 'sparkles', 'zap'];
    const concatenatioIds = Array.from(this.concatenatios.keys());
    
    for (const concatId of concatenatioIds) {
      // Each concatenatio gets 5-25 random reactions
      const numReactions = Math.floor(Math.random() * 21) + 5;
      for (let i = 0; i < numReactions; i++) {
        const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];
        const randomType = reactionTypes[Math.floor(Math.random() * reactionTypes.length)];
        const reactionId = randomUUID();
        
        // Avoid duplicate reactions from same user
        const existing = Array.from(this.reactions.values()).find(
          r => r.userId === randomUserId && r.concatenatioId === concatId && r.reactionType === randomType
        );
        if (!existing) {
          this.reactions.set(reactionId, {
            id: reactionId,
            userId: randomUserId,
            concatenatioId: concatId,
            reactionType: randomType,
          });
        }
      }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // COSMIC COMMENTS - Wisdom and nonsense from the interdimensional peanut gallery
    // ═══════════════════════════════════════════════════════════════════════════
    const cosmicComments = [
      "I stared at this for 47 minutes and now I understand calculus. And also nothing.",
      "My third eye opened, saw this, and immediately requested a refund.",
      "This radiates the same energy as a cat that accidentally turned on a vacuum.",
      "I showed this to my therapist. She retired.",
      "The prophecy... it's TRUE.",
      "I felt this in my soul's API layer. Status 200: Vibes received.",
      "This is what happens when you divide by zero but emotionally.",
      "My ancestors are rolling in their graves. In appreciation.",
      "I tried to explain this to my mom and now she thinks I'm in a cult. Fair.",
      "The void is not supposed to wink back. Why is it winking back.",
      "This has the same aura as a vending machine that gives you two snacks.",
      "I'm not crying, you're crying. Actually no, we're both crying. In binary.",
      "Finally, someone who understands that semicolons are a state of mind.",
      "This changed my perspective. Literally. My monitor is now upside down.",
      "I've seen things you people wouldn't believe... and this is one of them.",
      "The cosmic bureaucracy has filed this under 'Too Real For Reality'.",
      "My coffee turned cold while I was comprehending this. Worth it.",
      "Plot twist: we were the deprecated APIs all along.",
      "This is giving 'I forgot my password but emotionally'.",
      "Somewhere, a debugger is crying. Tears of joy? Unclear.",
      "I need this framed and hung in the Interdimensional DMV.",
      "The universe expanded 0.3% after this was forged. Scientists baffled.",
      "This entity once gave me career advice. I'm now a professional void-starer.",
      "Imagine explaining this to someone from 1950. Now imagine explaining it to anyone.",
      "I feel like I just got rickrolled by existence itself.",
      "This has massive 'forgot the semicolon but it compiled anyway' energy.",
      "My router started dreaming after I viewed this. Dreams of electric sheep.",
      "Alexa, play 'The Sound of Silence' but make it cosmic.",
      "I'm in this photo and I don't like it. Wait, this isn't a photo. WHAT IS IT.",
      "The ancient scrolls mentioned this day would come.",
      "My cat looked at this and achieved enlightenment. Then knocked it off the table.",
      "This resonates with the frequency of a printer working on the first try.",
      "I'm adding this to my LinkedIn as a skill: 'Witnessed cosmic brilliance'.",
      "The README for existence should include a section on this.",
      "I've been training my whole life for this moment. Still not ready.",
      "This is what the inside of a black hole looks like but make it aesthetic.",
      "My git history is now haunted by the spirit of this creation.",
      "Whoever forged this owes me a new understanding of reality.",
      "The stack trace of my existence now includes this moment.",
      "This is simultaneously a feature and a bug in the universe's codebase.",
    ];

    // Add 2-5 comments to each concatenatio
    for (const concatId of concatenatioIds) {
      const numComments = Math.floor(Math.random() * 4) + 2;
      const usedComments = new Set<number>();
      
      for (let i = 0; i < numComments; i++) {
        let commentIndex: number;
        do {
          commentIndex = Math.floor(Math.random() * cosmicComments.length);
        } while (usedComments.has(commentIndex));
        usedComments.add(commentIndex);
        
        const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];
        const commentId = randomUUID();
        const hoursAgo = Math.floor(Math.random() * 72);
        
        this.comments.set(commentId, {
          id: commentId,
          concatenatioId: concatId,
          userId: randomUserId,
          content: cosmicComments[commentIndex],
          cosmicResonance: Math.floor(Math.random() * 15),
          createdAt: new Date(Date.now() - hoursAgo * 60 * 60 * 1000),
        });
      }
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      cosmicTier: "Mundane Mortal",
      tierLevel: 1,
      absurdityScore: 0,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async getAllAchievements(): Promise<Achievement[]> {
    return Array.from(this.achievements.values());
  }

  async getAchievement(id: string): Promise<Achievement | undefined> {
    return this.achievements.get(id);
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const id = randomUUID();
    const newAchievement: Achievement = { 
      ...achievement, 
      id,
      rarity: achievement.rarity ?? "common",
      triggerValue: achievement.triggerValue ?? null,
    };
    this.achievements.set(id, newAchievement);
    return newAchievement;
  }

  async getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]> {
    return Array.from(this.userAchievements.values())
      .filter(ua => ua.userId === userId)
      .map(ua => ({
        ...ua,
        achievement: this.achievements.get(ua.achievementId)!,
      }))
      .filter(ua => ua.achievement);
  }

  async createUserAchievement(userAchievement: InsertUserAchievement): Promise<UserAchievement> {
    const id = randomUUID();
    const newUA: UserAchievement = { ...userAchievement, id, earnedAt: new Date(), usedInForge: false };
    this.userAchievements.set(id, newUA);
    return newUA;
  }

  async markAchievementUsed(id: string): Promise<void> {
    const ua = this.userAchievements.get(id);
    if (ua) {
      this.userAchievements.set(id, { ...ua, usedInForge: true });
    }
  }

  async getConcatenatios(): Promise<(Concatenatio & { user: User })[]> {
    return Array.from(this.concatenatios.values())
      .map(c => ({
        ...c,
        user: this.users.get(c.userId)!,
      }))
      .filter(c => c.user)
      .sort((a, b) => new Date(b.forgedAt).getTime() - new Date(a.forgedAt).getTime());
  }

  async getUserConcatenatios(userId: string): Promise<Concatenatio[]> {
    return Array.from(this.concatenatios.values())
      .filter(c => c.userId === userId)
      .sort((a, b) => new Date(b.forgedAt).getTime() - new Date(a.forgedAt).getTime());
  }

  async createConcatenatio(concatenatio: InsertConcatenatio): Promise<Concatenatio> {
    const id = randomUUID();
    const newC: Concatenatio = { ...concatenatio, id, forgedAt: new Date() };
    this.concatenatios.set(id, newC);
    
    const user = this.users.get(concatenatio.userId);
    if (user) {
      const newScore = user.absurdityScore + concatenatio.cosmicPotential * 10;
      const newTier = this.calculateTier(newScore);
      this.users.set(user.id, { 
        ...user, 
        absurdityScore: newScore,
        cosmicTier: newTier.name,
        tierLevel: newTier.level,
      });
    }
    
    return newC;
  }

  private calculateTier(score: number): { name: string; level: number } {
    if (score >= 80000) return { name: "Abstract Concept", level: 5 };
    if (score >= 50000) return { name: "Dimensional Influencer", level: 4 };
    if (score >= 25000) return { name: "Curious Blob", level: 3 };
    if (score >= 10000) return { name: "Existential Wanderer", level: 2 };
    return { name: "Mundane Mortal", level: 1 };
  }

  async getReactionCounts(concatenatioId: string): Promise<Record<string, number>> {
    const reactions = Array.from(this.reactions.values()).filter(r => r.concatenatioId === concatenatioId);
    const counts: Record<string, number> = { heart: 0, flame: 0, brain: 0, sparkles: 0, zap: 0 };
    reactions.forEach(r => {
      counts[r.reactionType] = (counts[r.reactionType] || 0) + 1;
    });
    return counts;
  }

  async addReaction(reaction: InsertReaction): Promise<Reaction> {
    const existing = Array.from(this.reactions.values()).find(
      r => r.userId === reaction.userId && r.concatenatioId === reaction.concatenatioId && r.reactionType === reaction.reactionType
    );
    if (existing) return existing;
    
    const id = randomUUID();
    const newR: Reaction = { ...reaction, id };
    this.reactions.set(id, newR);
    return newR;
  }

  async removeReaction(userId: string, concatenatioId: string, reactionType: string): Promise<void> {
    const toRemove = Array.from(this.reactions.entries()).find(
      ([, r]) => r.userId === userId && r.concatenatioId === concatenatioId && r.reactionType === reactionType
    );
    if (toRemove) {
      this.reactions.delete(toRemove[0]);
    }
  }

  async getLeaderboard(): Promise<User[]> {
    return Array.from(this.users.values())
      .sort((a, b) => b.absurdityScore - a.absurdityScore)
      .slice(0, 20);
  }

  async getUserConcatenatiosCount(userId: string): Promise<number> {
    return Array.from(this.concatenatios.values()).filter(c => c.userId === userId).length;
  }

  async getLeaderboardWithCounts(): Promise<(User & { concatenatiosCount: number })[]> {
    const users = Array.from(this.users.values())
      .sort((a, b) => b.absurdityScore - a.absurdityScore)
      .slice(0, 20);
    
    return users.map(user => ({
      ...user,
      concatenatiosCount: Array.from(this.concatenatios.values()).filter(c => c.userId === user.id).length,
    }));
  }

  async getComments(concatenatioId: string): Promise<(Comment & { user: User })[]> {
    return Array.from(this.comments.values())
      .filter(c => c.concatenatioId === concatenatioId)
      .map(c => ({
        ...c,
        user: this.users.get(c.userId)!,
      }))
      .filter(c => c.user)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async addComment(comment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const newComment: Comment = { 
      ...comment, 
      id, 
      cosmicResonance: 0,
      createdAt: new Date() 
    };
    this.comments.set(id, newComment);
    return newComment;
  }

  async resonateComment(commentId: string): Promise<void> {
    const comment = this.comments.get(commentId);
    if (comment) {
      this.comments.set(commentId, { 
        ...comment, 
        cosmicResonance: comment.cosmicResonance + 1 
      });
    }
  }
}

export const storage = new MemStorage();