import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import { insertUserSchema, insertConcatenatioSchema, insertReactionSchema, insertCommentSchema } from "@shared/schema";

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

function sanitizeUser(user: any) {
  const { password, ...safeUser } = user;
  return safeUser;
}

export async function registerRoutes(app: Express): Promise<Server> {
  await storage.ensureInitialized();
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input" });
      }
      
      if (parsed.data.username.length < 3 || parsed.data.password.length < 4) {
        return res.status(400).json({ error: "Username must be 3+ chars, password 4+ chars" });
      }
      
      const existing = await storage.getUserByUsername(parsed.data.username);
      if (existing) {
        return res.status(400).json({ error: "Username already taken" });
      }
      
      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
      const user = await storage.createUser({
        ...parsed.data,
        password: hashedPassword,
      });
      req.session.userId = user.id;
      res.json(sanitizeUser(user));
    } catch (error) {
      res.status(500).json({ error: "Failed to register" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }
      
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      req.session.userId = user.id;
      res.json(sanitizeUser(user));
    } catch (error) {
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) return res.status(500).json({ error: "Failed to logout" });
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    
    res.json(sanitizeUser(user));
  });

  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAllAchievements();
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  });

  app.get("/api/user/achievements", requireAuth, async (req, res) => {
    try {
      const achievements = await storage.getUserAchievements(req.session.userId!);
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user achievements" });
    }
  });

  app.post("/api/user/achievements/:achievementId", requireAuth, async (req, res) => {
    try {
      const { achievementId } = req.params;
      const achievement = await storage.getAchievement(achievementId);
      
      if (!achievement) {
        return res.status(404).json({ error: "Achievement not found" });
      }
      
      const existing = await storage.getUserAchievements(req.session.userId!);
      if (existing.some(ua => ua.achievementId === achievementId)) {
        return res.status(400).json({ error: "Achievement already earned" });
      }
      
      const userAchievement = await storage.createUserAchievement({
        userId: req.session.userId!,
        achievementId,
        usedInForge: false,
      });
      
      const user = await storage.getUser(req.session.userId!);
      if (user) {
        const scoreBonus = achievement.rarity === "legendary" ? 500 : 
                          achievement.rarity === "rare" ? 200 : 
                          achievement.rarity === "uncommon" ? 100 : 50;
        await storage.updateUser(user.id, {
          absurdityScore: user.absurdityScore + scoreBonus
        });
      }
      
      res.json(userAchievement);
    } catch (error) {
      res.status(500).json({ error: "Failed to earn achievement" });
    }
  });

  app.get("/api/concatenatios", async (req, res) => {
    try {
      const concatenatios = await storage.getConcatenatios();
      
      const withReactions = await Promise.all(
        concatenatios.map(async (c) => ({
          ...c,
          user: sanitizeUser(c.user),
          reactions: await storage.getReactionCounts(c.id),
        }))
      );
      
      res.json(withReactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch concatenatios" });
    }
  });

  app.get("/api/user/concatenatios", requireAuth, async (req, res) => {
    try {
      const concatenatios = await storage.getUserConcatenatios(req.session.userId!);
      res.json(concatenatios);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user concatenatios" });
    }
  });

  app.post("/api/concatenatios", requireAuth, async (req, res) => {
    try {
      const { name, sourceAchievements, cosmicPotential, lore } = req.body;
      
      if (!name || !sourceAchievements || !Array.isArray(sourceAchievements) || sourceAchievements.length < 2) {
        return res.status(400).json({ error: "Must provide name and at least 2 source achievements" });
      }
      
      if (typeof cosmicPotential !== "number" || cosmicPotential < 0 || cosmicPotential > 100) {
        return res.status(400).json({ error: "Invalid cosmic potential" });
      }
      
      if (lore && typeof lore !== "string") {
        return res.status(400).json({ error: "Invalid lore format" });
      }
      
      const data = {
        name,
        sourceAchievements,
        cosmicPotential,
        lore: lore || null,
        userId: req.session.userId!,
      };
      
      const parsed = insertConcatenatioSchema.safeParse(data);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error });
      }
      
      const concatenatio = await storage.createConcatenatio(parsed.data);
      const user = await storage.getUser(req.session.userId!);
      
      res.json({ concatenatio, user: user ? sanitizeUser(user) : null });
    } catch (error) {
      res.status(500).json({ error: "Failed to forge concatenatio" });
    }
  });

  app.post("/api/concatenatios/:id/reactions", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { reactionType } = req.body;
      
      const validReactions = ["heart", "flame", "brain", "sparkles", "zap"];
      if (!reactionType || !validReactions.includes(reactionType)) {
        return res.status(400).json({ error: "Invalid reaction type" });
      }
      
      await storage.addReaction({
        concatenatioId: id,
        userId: req.session.userId!,
        reactionType,
      });
      
      const counts = await storage.getReactionCounts(id);
      res.json(counts);
    } catch (error) {
      res.status(500).json({ error: "Failed to add reaction" });
    }
  });

  app.get("/api/leaderboard", async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboardWithCounts();
      const sanitized = leaderboard.map(u => ({
        ...sanitizeUser(u),
        concatenatiosCount: u.concatenatiosCount,
      }));
      res.json(sanitized);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  app.get("/api/concatenatios/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const comments = await storage.getComments(id);
      const sanitized = comments.map(c => ({
        ...c,
        user: sanitizeUser(c.user),
      }));
      res.json(sanitized);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post("/api/concatenatios/:id/comments", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      
      if (!content || typeof content !== "string" || content.trim().length === 0) {
        return res.status(400).json({ error: "Comment content required" });
      }
      
      if (content.length > 500) {
        return res.status(400).json({ error: "Comment too long (max 500 chars)" });
      }
      
      const comment = await storage.addComment({
        concatenatioId: id,
        userId: req.session.userId!,
        content: content.trim(),
      });
      
      const user = await storage.getUser(req.session.userId!);
      res.json({ ...comment, user: user ? sanitizeUser(user) : null });
    } catch (error) {
      res.status(500).json({ error: "Failed to add comment" });
    }
  });

  app.post("/api/comments/:id/resonate", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.resonateComment(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to resonate with comment" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}