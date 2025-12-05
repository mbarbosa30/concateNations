# concateNatios

## Overview

concateNatios is a gamified reputation system that parodies modern achievement culture by letting users earn absurd achievements through bizarre interactions, then "concatenate" them into cosmic entities called concateNatios. The application features a cyberpunk-inspired UI with intentionally over-the-top visual effects, motivational phrases, and a progression system based on "absurdity score" that elevates users through increasingly ridiculous cosmic tiers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript running on Vite for development and production builds.

**UI Component System**: Built on shadcn/ui components (Radix UI primitives) with heavy customization following a cyberpunk aesthetic defined in `design_guidelines.md`. The design system uses:
- Space Grotesk as the primary font for futuristic feel
- JetBrains Mono for technical/code-like elements
- Custom CSS variables for theming (light/dark mode support)
- Tailwind CSS for styling with custom color palettes and spacing primitives

**Routing**: Wouter for client-side routing with pages for Dashboard, Achievements, Forge, Leaderboard, and Feed.

**State Management**: 
- React Query (TanStack Query) for server state with aggressive caching (staleTime: Infinity)
- React Context API for cross-cutting concerns (Authentication, Achievement Tracking)
- Session storage for ephemeral tracking (refresh counts, banner reads)

**Key Design Patterns**:
- Context providers wrap the entire app (AuthProvider, AchievementProvider) to provide global state
- Custom hooks abstract data fetching (`useAuth`, `useAchievementTracker`)
- Component composition with shadcn/ui primitives for consistent UI patterns

### Backend Architecture

**Server Framework**: Express.js with TypeScript in ESM mode.

**Session Management**: express-session with MemoryStore for development. Sessions store userId for authentication state with httpOnly cookies.

**API Design**: RESTful endpoints organized in `server/routes.ts`:
- `/api/auth/*` - Authentication (register, login, logout, me)
- `/api/achievements` - Achievement catalog
- `/api/user/achievements` - User's earned achievements
- `/api/concatenatios` - Forge and retrieve concateNatios
- `/api/leaderboard` - Global rankings
- Middleware `requireAuth` protects authenticated routes

**Business Logic**: Achievement tracking system monitors user interactions (clicks, hovers, page visits, palindromes, idle time) and awards achievements based on trigger conditions defined in the database schema.

### Data Storage

**Database**: PostgreSQL via Neon serverless driver (@neondatabase/serverless).

**ORM**: Drizzle ORM with schema-first approach defined in `shared/schema.ts`:

**Core Tables**:
- `users` - User accounts with cosmic tier progression (cosmicTier, tierLevel, absurdityScore)
- `achievements` - Achievement catalog with rarity, category, and trigger conditions
- `userAchievements` - Join table tracking earned achievements with `usedInForge` flag
- `concatenatios` - Forged entities storing source achievements and cosmic potential
- `reactions` - User reactions to concatenatios (heart, flame, brain, sparkles, zap)

**Schema Validation**: Zod schemas generated from Drizzle tables using drizzle-zod for runtime validation.

**Migration Strategy**: Drizzle Kit with migrations output to `./migrations` directory.

### Authentication & Authorization

**Authentication Flow**:
- Username/password authentication with bcrypt password hashing (10 salt rounds)
- Session-based auth with userId stored in express-session
- Secure session cookies (httpOnly, secure in production, sameSite: lax)
- No JWT tokens, relies entirely on server-side sessions

**Security Measures**:
- All API responses sanitize user data (password hash never exposed)
- `requireAuth` middleware protects all mutation routes (forge, earn achievement, reactions)
- Input validation on all endpoints (reaction types, cosmic potential range, achievement existence)
- Duplicate achievement prevention checks
- Demo users have pre-hashed passwords for development

**Authorization**: `requireAuth` middleware returns 401 if `req.session.userId` is not present.

**User Experience**: Modal-based authentication (AuthModal component) with tabbed login/register interface. Auth state managed globally via AuthContext.

### External Dependencies

**UI Libraries**:
- Radix UI primitives for accessible components (dialogs, dropdowns, tooltips, etc.)
- Embla Carousel for carousel functionality
- cmdk for command palette patterns
- Lucide React for icons

**Fonts**: Google Fonts (Space Grotesk, JetBrains Mono) loaded via CDN in index.html.

**Development Tools**:
- Replit-specific plugins (vite-plugin-runtime-error-modal, vite-plugin-cartographer, vite-plugin-dev-banner)
- esbuild for production server bundling

**Database**: 
- Neon PostgreSQL serverless (connection via DATABASE_URL environment variable)
- connect-pg-simple for PostgreSQL-backed sessions (imported but currently using MemoryStore)

**Build & Dev**:
- Vite for frontend bundling with React plugin
- tsx for running TypeScript in development
- Node.js as runtime environment