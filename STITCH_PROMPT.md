# Stitch (Google UI Generator) — Reusable Design Prompt

> Copy and paste the prompt below into Stitch. Replace the `[BRACKETED PLACEHOLDERS]` with your project-specific details.

---

## PROMPT

```
Design a [TYPE OF APPLICATION — e.g. "SaaS analytics dashboard", "project management tool", "CRM platform"] called "[APP NAME]" for [TARGET USERS — e.g. "B2B revenue teams", "product managers", "sales reps"].

─── DESIGN STYLE ───

Use a NEO-BRUTALIST / RETRO-MODERN design language with these defining characteristics:

1. HARD DROP SHADOWS — no blur, no spread. All elevated elements (cards, buttons, modals, nav bars) get pixel-perfect offset shadows:
   - Small elements (buttons, badges, inputs): 2px right, 2px down, solid black
   - Medium elements (cards, charts, panels): 4px right, 4px down, solid black
   - Hero/featured elements: 8px right, 8px down, solid black
   - In dark mode, use white at 30% opacity instead of black

2. THICK BORDERS — visible, intentional borders on every surface:
   - Cards and inputs: 0.5px solid black
   - Buttons, table outlines, navigation bars: 2px solid black
   - No invisible/borderless floating cards

3. BOLD TYPOGRAPHY:
   - Headings: Plus Jakarta Sans (or any geometric sans-serif), weight 700–900, letter-spacing -0.02em
   - Body: DM Sans (or any humanist sans-serif), weight 400–500
   - Labels & badges: ALL UPPERCASE, font-weight 600–700, letter-spacing 0.05em to 0.35em (wide tracking)
   - Data values: large (text-2xl), bold

4. COLOR PALETTE:
   - Background: warm off-white (#f5f5f4) in light mode, deep blue-gray (#141c27) in dark mode
   - Cards: pure white / dark slate
   - Primary: vivid blue-violet (hsl 238, 84%, 67%) — for buttons, active states, focus rings
   - Accent: warm orange (hsl 24, 80%, 55%) — for table headers, highlights, secondary actions
   - Semantic: emerald for success, red for errors/risk, amber for warnings
   - Text: charcoal (#252d3a) on light, off-white (#f0efe8) on dark

5. BORDER RADIUS: 12px (rounded-xl) on most containers. Buttons use 8px (rounded-lg). Pills/badges use full rounding.

6. SPACING: 24px page padding, 24px gap between major sections, 16px gap between cards in a grid. Max content width 1600px, centered.

─── LAYOUT STRUCTURE ───

[Describe your app's layout — adapt from below or write your own]

The app has two zones:

A) PUBLIC PAGES (landing, pricing, sign-in):
   - Floating navigation bar: max-width container, white background, 2px black border, rounded-2xl, hard shadow. Logo left, nav links center, CTA button right.
   - Hero section: grid background (subtle 40px lines), large bold heading (5xl–6xl), subtext, two CTA buttons (filled dark + outlined white), optional product preview card on the right.
   - Scrolling announcement ticker bar: primary color background, 10px uppercase text with extreme letter-spacing, infinite horizontal scroll.
   - Feature cards: 4-column grid, each card with icon in colored circle, title, description, and uppercase badge.
   - Stats row: 4 key metrics in a row with large bold values and small labels.

B) APP PAGES (authenticated, dashboard area):
   - Fixed left sidebar (240px wide, collapsible to 68px icon-only):
     - Logo at top (56px height)
     - Navigation items: icon + label, active item has primary background + black border + hard shadow
     - Status indicator at bottom with pulsing green dot
     - On mobile: sidebar becomes a spring-animated slide-in drawer
   - Sticky top bar (56px, slight transparency with backdrop blur):
     - Left: global search input (⌘K shortcut)
     - Right: toggle buttons (e.g. view mode switch), notification bell, theme toggle (dark/light), user avatar
   - Main content area (flex-1, scrollable):
     - Page header: large bold title (2xl, font-black, uppercase) + subtitle (xs, muted, uppercase tracking-wider) + action buttons aligned right
     - Below header: content varies by page (see below)

─── PAGE TEMPLATES ───

[Choose which pages you need and customize the content]

1. DASHBOARD PAGE:
   - Metric card grid: [NUMBER]-column responsive grid (5 on desktop, 2 on mobile)
   - Each metric card: icon in colored circle, large bold value, small uppercase label, optional trend indicator
   - Cards animate in with staggered entrance (slight upward slide + fade)
   - Below metrics: full-width chart (area chart or line chart, 450px height)

2. LIST/TABLE PAGE (e.g. Accounts, Contacts, Orders):
   - Filter panel toggle + search bar + export button
   - Data table with:
     - Header row: accent (orange) background, white uppercase text, 10px font-black, extreme tracking
     - Body rows: alternating subtle backgrounds, thick 2px dividers between rows
     - Sortable columns (click header to toggle)
     - Color-coded status badges inline
     - Row click opens detail modal
   - Empty state: centered icon + title + message + action button

3. DETAIL MODAL/PAGE:
   - Large rounded modal (border-radius 2.5rem)
   - Top accent color bar
   - Header: entity icon + name + ID badge + industry/category badge
   - Tabbed content: Overview | Timeline | Analytics
   - Metric grids inside tabs, score visualizations, activity timelines

4. KANBAN/PIPELINE PAGE:
   - Horizontal scrollable columns (one per stage)
   - Each column: colored header, card count + total value in footer
   - Cards: entity name, key value, status badge, countdown timer, drag handle
   - Drag-and-drop between columns
   - Visual risk indicators (colored left border or bar)

5. ANALYTICS PAGE:
   - Multi-chart layout
   - Chart types: line, area, bar (horizontal), all wrapped in cards with consistent border + shadow treatment
   - Custom tooltips matching the app's border+shadow style
   - Color-coded data series with legend

─── ANIMATIONS ───

Apply smooth, purposeful animations:

- Page transitions: horizontal slide (x: -20 → 0 → 20) with opacity fade, 0.3s duration
- Card/element entrance: slide up (y: 12-20 → 0) + fade in, staggered 0.05s per item, 0.35s duration
- Sidebar: spring animation (stiffness 300, damping 30) for open/close
- Number values: spring-based count-up animation from 0 to final value over 1.5s
- Hover on cards: subtle lift (y: -4px)
- Theme toggle: icon rotation (±90° → 0°) with opacity swap
- Respect user's prefers-reduced-motion preference

─── COMPONENT LIBRARY ───

Use these component patterns:

- Buttons: uppercase text, font-black, border-2, hard shadow. Variants: primary (filled), outline (border only), ghost (no border), destructive (red), link (underline only).
- Inputs: thin 0.5px black border, rounded corners, subtle focus ring
- Badges: small uppercase text, rounded-full or rounded-md, colored background at 10% opacity with matching text color
- Cards: white/dark bg, 0.5px border, rounded-xl, optional hard shadow
- Tooltips: white bg, black border, hard shadow, small text
- Dialogs/Modals: centered, rounded-2xl, backdrop blur, scale+opacity entrance animation
- Toast notifications: bottom-right, slide in from right, auto-dismiss

─── SPECIFIC CONTENT ───

[Replace this section with YOUR app's specific pages, metrics, data fields, and terminology]

Pages needed:
- [Page 1 name and purpose]
- [Page 2 name and purpose]
- [Page 3 name and purpose]

Key metrics to display:
- [Metric 1]
- [Metric 2]
- [Metric 3]

Data entities:
- [Entity 1 — fields: name, status, value, etc.]
- [Entity 2 — fields: ...]

Navigation items:
- [Nav 1 — icon, label]
- [Nav 2 — icon, label]
- [Nav 3 — icon, label]

─── RESPONSIVE BEHAVIOR ───

- Mobile-first design
- Key breakpoint at 1024px: sidebar appears on desktop, drawer on mobile
- Grid layouts collapse: 5-col → 2-col on mobile
- Touch targets: minimum 36-40px height for all interactive elements
- Navigation adapts: horizontal nav on landing → sidebar in app → drawer on mobile

─── DARK MODE ───

Full dark mode support. All colors adapt via CSS variables. Primary (blue-violet) and accent (orange) colors stay constant across modes. Backgrounds shift from warm whites to deep blue-grays. Borders lighten. Shadows switch from black to white at 30% opacity.
```

---

## QUICK-START EXAMPLES

### Example 1: Project Management Dashboard
Replace the placeholders:
- `[TYPE OF APPLICATION]` → "project management dashboard"
- `[APP NAME]` → "TaskForge"
- `[TARGET USERS]` → "engineering teams and project managers"
- Under SPECIFIC CONTENT, list your pages (Board, Backlog, Sprints, Reports), metrics (Velocity, Burn-down, Cycle Time), and entities (Tasks, Epics, Sprints).

### Example 2: E-Commerce Admin Panel
Replace the placeholders:
- `[TYPE OF APPLICATION]` → "e-commerce admin panel"
- `[APP NAME]` → "ShopPulse"
- `[TARGET USERS]` → "online store owners and operations teams"
- Under SPECIFIC CONTENT, list your pages (Orders, Products, Customers, Analytics), metrics (Revenue, AOV, Conversion Rate), and entities (Orders, Products, Customers).

### Example 3: HR/People Platform
Replace the placeholders:
- `[TYPE OF APPLICATION]` → "HR and people management platform"
- `[APP NAME]` → "PeopleOps"
- `[TARGET USERS]` → "HR managers and team leads"
- Under SPECIFIC CONTENT, list your pages (Directory, Reviews, Time-Off, Payroll), metrics (Headcount, Attrition, eNPS), and entities (Employees, Teams, Reviews).
