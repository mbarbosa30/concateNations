# concateNatios Design Guidelines

## Design Approach

**Selected Approach:** Hybrid - Reference-Based with Custom Cyberpunk Aesthetic

Drawing inspiration from:
- **Stripe's Dashboard** for clean data visualization
- **Dribbble's Creative UI** for experimental interactions
- **Cyberpunk 2077 UI** for futuristic glitch aesthetics
- **Discord** for live feed and community engagement patterns

**Core Principle:** Create an intentionally over-the-top, visually maximal experience that celebrates absurdity while maintaining usability. The interface should feel like stepping into a satirical future where reputation systems have evolved into cosmic performance art.

---

## Typography System

**Primary Font:** Space Grotesk (Google Fonts) - Geometric, futuristic
**Secondary Font:** JetBrains Mono (Google Fonts) - Technical, code-like for achievement IDs

**Hierarchy:**
- Hero Headlines: 5xl to 7xl, font-black, tracking-tight
- Section Headers: 3xl to 4xl, font-bold, uppercase with letter-spacing
- Achievement Names: xl to 2xl, font-semibold with glitch text effect class
- Body Text: base to lg, font-normal, increased line-height (1.7)
- Micro-achievements: sm, font-mono, technical aesthetic
- Motivational Phrases: 2xl to 3xl, italic, font-light

**Special Typography Treatments:**
- Procedurally generated concateNatio names use gradient text masks
- Cosmic tier labels have animated scanline overlay
- Achievement counts use tabular numbers

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24, 32

**Grid Structure:**
- Dashboard: 12-column grid system with sidebars
- Achievement Library: Masonry grid (3-4 columns desktop, 2 tablet, 1 mobile)
- Live Feed: Single column max-w-2xl centered stream
- Concatenation Engine: Split-screen design (40% achievement pool / 60% forge area)

**Container Strategy:**
- Full-width dashboard with max-w-screen-2xl inner container
- Content sections: px-6 lg:px-12 for breathing room
- Cards and panels: p-6 to p-8 standard padding

**Viewport Management:**
- Dashboard sections use natural height, no forced vh
- Concatenation engine is full-height app (h-screen) with scrollable panels
- Achievement cards: Fixed aspect ratio (3:4) for consistent grid

---

## Component Library

### Navigation & Header
**Cosmic Status Bar:** Fixed top navigation (h-16) displaying:
- User's current cosmic tier with animated progression bar
- Active concateNatios count (pulsing badge)
- "Forge New concateNatio" primary CTA (floating, glowing)
- Profile dropdown with holographic avatar
- Nonsensical motivational phrase rotating every 10 seconds

**Sidebar Navigation:** (w-64 desktop, hidden mobile with drawer)
- Achievement Library
- Concatenation Forge
- Cosmic Leaderboard
- Your concateNatios
- Live Community Feed
Each item with icon (Heroicons) and achievement count badge

### Dashboard Components

**Cosmic Tier Card:** Large hero card (full-width, h-64) displaying:
- Current tier name in massive typography
- Abstract visual representation (SVG constellation)
- Progress to next tier with percentage
- "Tier Benefits" expandable section
- Scanline animation overlay

**Achievement Pool:** Masonry grid of achievement cards:
- Card size: Variable heights based on achievement "rarity"
- Each card contains:
  - Absurd icon (Heroicons modified)
  - Achievement name (2 lines max)
  - Micro-description in mono font
  - Earned timestamp
  - "Use in Forge" micro-interaction button
  - Rarity indicator (border glow intensity)

**Live Feed Panel:** Infinite scroll feed (max-w-2xl):
- User avatar (w-10 h-10 rounded-full with glow)
- "just forged: [concateNatio name]" with timestamp
- Component breakdown chips showing source achievements
- Reaction buttons (5 nonsensical emoji options)
- "Forge Similar" quick action link

**Leaderboard Table:** Data-dense table with:
- Rank (w-12 with medal icons for top 3)
- User (avatar + name)
- Cosmic Tier (badge)
- concateNatios Count
- Absurdity Score (made-up metric)
- Sticky header on scroll

### Concatenation Forge (Primary Interface)

**Split-Screen Layout:**

Left Panel (40%): "Achievement Reservoir"
- Search/filter bar at top
- Grid of draggable achievement cards (smaller, condensed version)
- Category filters as pill buttons
- Scroll independently from forge area

Right Panel (60%): "Forging Chamber"
- Drop zone (h-96, dashed border, pulsing when draggable detected)
- Shows up to 5 achievement slots in a circular arrangement
- Center "Forge" button (large, primary, disabled until min 2 achievements)
- Live preview of generated concateNatio name above forge button
- "Cosmic Potential" meter animating based on combination
- Previous forge attempts history below (collapsed accordion)

**Drag Interaction States:**
- Dragging: Card scales to 0.95, drops shadow, follows cursor
- Drop zone highlight: Border animates, background shifts
- Successful drop: Card animates into circular position
- Remove achievement: Click to return to reservoir with bounce animation

### Achievement Cards (Detailed)

**Standard Card:** (p-4, rounded-xl, border with glow effect)
- Icon container (w-12 h-12, rounded-lg, centered icon)
- Achievement name (font-bold, line-clamp-2)
- Category tag (text-xs, uppercase, mono font)
- Earned date (text-sm, opacity-70)
- Hover state: Slight lift, increased glow, reveal "View Details" overlay

**Expanded Modal:** Click for full achievement details
- Full description of the absurd action required
- Rarity percentage (how many users have it)
- Times earned across platform
- Related achievements suggestions
- "Share this absurdity" social buttons

### Result Components

**Forged concateNatio Display:** Modal/card showing:
- Massive generated name (text-4xl, gradient text)
- "You are now a [name]" proclamation
- Combination breakdown showing source achievements
- New cosmic tier if achieved
- Share functionality (Twitter/Discord-style compose)
- "Forge Another" and "View in Profile" CTAs

**Profile concateNatio Gallery:** User's created concateNatios:
- Grid layout (3 columns desktop)
- Each showing concateNatio name, date forged, reaction count
- Hover reveals component achievements
- Click for full details and delete option

---

## Special UI Elements

**Glitch Effects:**
- Randomly triggered on achievement names (5% chance on hover)
- Scanline overlays on cosmic tier progression
- RGB split effect on primary CTAs

**Particle Systems:**
- Floating particles in background of forge area (subtle, low opacity)
- Burst effect when successfully forging concateNatio
- Trailing particles on drag interactions

**Holographic Borders:**
- Use multi-layer borders with varying opacities
- Inner glow + outer glow combination
- Animated gradient borders on active/focused states

**Motivational Phrases:** Rotating top banner or floating elements:
- "Concatenate your destiny"
- "In the void, we forge meaning"
- "Achievement is a social construct, but make it cosmic"
- "Your reputation precedes your existence"
- Fade in/out transitions every 8 seconds

---

## Forms & Inputs

**Search Bars:** (h-12, rounded-full)
- Icon prefix (search glass)
- Placeholder in mono font
- Focus state: border glow intensifies
- Clear button appears on input

**Filter Pills:** Horizontal scrollable row
- Rounded-full buttons
- Active state: filled with glow
- Inactive: bordered, translucent
- Categories: "Temporal Anomalies," "Vibes Only," "Existential," etc.

**Settings/Profile Forms:**
- Labels in uppercase, tracked spacing
- Input fields with glowing bottom border
- Checkbox/radio with custom holographic styling
- Submit buttons use primary CTA treatment

---

## Animations & Interactions

**Minimal, Purposeful Animations:**
- Hover lift on cards: transform scale(1.02) + shadow increase
- Page transitions: Fade (300ms) only
- Success states: Single pulse/glow burst
- Loading states: Scanline sweep or spinning cosmic icon

**NO Scroll-Triggered Animations** - Keep performance high and avoid distraction

**Micro-interactions:**
- Button press: Slight scale down (0.98)
- Drag initiation: Card grows slightly larger
- Achievement unlock: Brief glow flash
- Live feed new item: Slide in from top with fade

---

## Images

**Hero Section:** NO traditional hero image. Instead:
- Abstract SVG constellation representing cosmic tier system
- Procedurally generated gradient mesh background
- No photographs or literal imagery

**Achievement Icons:** Use Heroicons library exclusively
- Modified with custom styling (glow, rotation)
- Never custom SVG illustrations

**User Avatars:** Placeholder service (DiceBear API or similar)
- Circular with holographic border effect
- Consistent size: w-10 h-10 for feed, w-16 h-16 for profiles

**Background Treatments:**
- Subtle grid patterns
- Radial gradients from edges
- Noise texture overlay (low opacity)
- No photographic backgrounds

---

## Accessibility

- Maintain 4.5:1 contrast ratios despite glitch aesthetic
- All interactive elements have clear focus indicators (glowing borders)
- Screen reader labels for all icon-only buttons
- Keyboard navigation fully supported in forge interface
- Reduced motion respects user preferences (disable glitch/particle effects)

---

## Responsive Behavior

**Desktop (lg+):** Full split-screen forge, sidebar visible, 3-4 column grids
**Tablet (md):** Sidebar collapses to drawer, 2 column grids, forge uses tabs instead of split
**Mobile (base):** Single column, bottom navigation, forge is sequential flow (select achievements → tap forge)

Maintain cosmic tier bar on all breakpoints as primary wayfinding element.