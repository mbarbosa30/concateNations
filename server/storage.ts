import { 
  type User, type InsertUser, 
  type Achievement, type InsertAchievement,
  type UserAchievement, type InsertUserAchievement,
  type Concatenatio, type InsertConcatenatio,
  type Reaction, type InsertReaction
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
  
  getLeaderboard(): Promise<User[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private achievements: Map<string, Achievement>;
  private userAchievements: Map<string, UserAchievement>;
  private concatenatios: Map<string, Concatenatio>;
  private reactions: Map<string, Reaction>;

  private initialized: Promise<void>;
  
  constructor() {
    this.users = new Map();
    this.achievements = new Map();
    this.userAchievements = new Map();
    this.concatenatios = new Map();
    this.reactions = new Map();
    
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
      { name: "Quantum Toast Whisperer", description: "Refreshed the page exactly 7 times in a row", category: "Temporal Anomalies", rarity: "rare", triggerType: "refresh_count", triggerValue: 7 },
      { name: "Existential Hover Master", description: "Hovered over a button for precisely 4.2 seconds", category: "Vibes Only", rarity: "legendary", triggerType: "hover_duration", triggerValue: 4200 },
      { name: "Palindrome Prophet", description: "Typed a palindrome in search", category: "Existential Dread", rarity: "uncommon", triggerType: "palindrome", triggerValue: 1 },
      { name: "Reality Checker Deluxe", description: "Clicked the same button 13 times", category: "Reality Glitches", rarity: "rare", triggerType: "click_count", triggerValue: 13 },
      { name: "Cosmic Scroller", description: "Scrolled exactly 420 pixels", category: "Quantum States", rarity: "uncommon", triggerType: "scroll_distance", triggerValue: 420 },
      { name: "Tab Dimension Walker", description: "Visited all pages in under 10 seconds", category: "Reality Glitches", rarity: "legendary", triggerType: "speed_run", triggerValue: 10000 },
      { name: "Void Gazer", description: "Stared at the screen for 30 seconds without moving", category: "Existential Dread", rarity: "common", triggerType: "idle_time", triggerValue: 30000 },
      { name: "Button Whisperer", description: "Found the secret hover spot", category: "Vibes Only", rarity: "rare", triggerType: "easter_egg", triggerValue: 1 },
      { name: "Temporal Paradox", description: "Tried to forge before earning achievements", category: "Temporal Anomalies", rarity: "common", triggerType: "forge_empty", triggerValue: 1 },
      { name: "Meaning Seeker", description: "Read the motivational banner 5 times", category: "Existential Dread", rarity: "uncommon", triggerType: "banner_reads", triggerValue: 5 },
    ];

    baseAchievements.forEach(a => {
      const id = randomUUID();
      const achievement: Achievement = { ...a, id, triggerValue: a.triggerValue ?? null };
      this.achievements.set(id, achievement);
    });
  }

  private async seedDemoData() {
    const hashedPassword = await bcrypt.hash("demo", 10);
    
    const demoUsers = [
      { username: "CosmicOverlord", password: hashedPassword, cosmicTier: "Abstract Concept", tierLevel: 5, absurdityScore: 92847 },
      { username: "VoidMaster", password: hashedPassword, cosmicTier: "Dimensional Influencer", tierLevel: 4, absurdityScore: 78234 },
      { username: "QuantumDreamer", password: hashedPassword, cosmicTier: "Dimensional Influencer", tierLevel: 4, absurdityScore: 67891 },
      { username: "TemporalNomad", password: hashedPassword, cosmicTier: "Curious Blob", tierLevel: 3, absurdityScore: 54123 },
      { username: "ExistentialSeeker", password: hashedPassword, cosmicTier: "Curious Blob", tierLevel: 3, absurdityScore: 41789 },
    ];

    demoUsers.forEach(u => {
      const id = randomUUID();
      this.users.set(id, { ...u, id });
      
      const achievementIds = Array.from(this.achievements.keys()).slice(0, 3);
      achievementIds.forEach(achievementId => {
        const uaId = randomUUID();
        this.userAchievements.set(uaId, {
          id: uaId,
          userId: id,
          achievementId,
          earnedAt: new Date(),
          usedInForge: false,
        });
      });

      const concatenatioId = randomUUID();
      this.concatenatios.set(concatenatioId, {
        id: concatenatioId,
        userId: id,
        name: `${u.username}'s Cosmic Creation`,
        sourceAchievements: achievementIds.map(aid => this.achievements.get(aid)?.name || ""),
        cosmicPotential: Math.floor(Math.random() * 50) + 50,
        forgedAt: new Date(),
      });
    });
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
}

export const storage = new MemStorage();