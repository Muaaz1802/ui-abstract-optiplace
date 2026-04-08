# Revenue Navigator — Design System Abstract

## Overview

Revenue Navigator is a **SaaS analytics dashboard** for B2B revenue teams, built with React + TypeScript + Vite. The design language is a **neo-brutalist / retro-modern hybrid** — clean geometric surfaces with hard drop shadows, thick borders, bold typography, and high-contrast color pairings. It balances the playfulness of brutalism with the polish of a professional data platform.

---

## 1. Design Philosophy

| Principle | Implementation |
|---|---|
| **Bold & Opinionated** | Hard pixel-perfect shadows (no blur), thick black borders, uppercase labels with extreme letter-spacing |
| **High Information Density** | 5-column metric grids, compact tables, inline status badges |
| **Motion with Purpose** | Staggered entrance animations, spring-physics sidebar, spring-based number counters |
| **Theme Duality** | Full light/dark mode via HSL CSS variables; primary & accent colors stay constant across modes |
| **Accessibility First** | Radix primitives, visible focus rings, `prefers-reduced-motion` media query, semantic HTML |

---

## 2. Visual Identity

### 2.1 Color Palette

| Token | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| **Background** | Warm off-white `hsl(40 20% 97%)` | Deep blue-gray `hsl(220 15% 8%)` | Page canvas |
| **Card** | Pure white `hsl(0 0% 100%)` | Dark slate `hsl(220 15% 11%)` | Elevated surfaces |
| **Primary** | Vivid blue-violet `hsl(238 84% 67%)` | Same | Buttons, active nav, focus rings, chart accents |
| **Accent** | Warm orange `hsl(24 80% 55%)` | Same | Table headers, highlight badges, secondary CTAs |
| **Destructive** | Crimson `hsl(0 72% 51%)` | Muted red `hsl(0 62% 50%)` | Error states, high-risk scores |
| **Success** | Emerald `#10b981` | Same | Positive trends, healthy accounts, status dots |
| **Warning** | Amber `hsl(38 92% 50%)` | Same | Medium-risk indicators |
| **Foreground** | Charcoal `hsl(220 15% 16%)` | Off-white `hsl(40 10% 95%)` | Body text, borders |
| **Muted** | Light gray `hsl(40 10% 92%)` | Dark gray `hsl(220 12% 16%)` | Secondary backgrounds, disabled states |

### 2.2 Typography

| Role | Font | Weight | Extras |
|---|---|---|---|
| **Headings** | Plus Jakarta Sans | 700–900 (bold to black) | `letter-spacing: -0.02em` (tight) |
| **Body** | DM Sans | 400–500 | Variable optical sizing 9–40 |
| **Labels / Badges** | DM Sans | 600–700, uppercase | `letter-spacing: 0.05em–0.35em` (wide to extreme) |
| **Handwritten accents** | Caveat | 500–700 | Used sparingly on landing page |
| **Monospace** | Geist Mono | — | Code/data values |

### 2.3 Spacing & Layout

- **Base radius**: `0.75rem` (12px) — most cards use `rounded-xl`
- **Page padding**: `p-6` (24px)
- **Section gap**: `gap-6` (24px)
- **Card gap**: `gap-4` (16px)
- **Max content width**: `1600px`
- **Custom spacing tokens**: xs(8px), sm(16px), md(24px), lg(32px), xl(48px), 2xl(64px)

### 2.4 Signature Visual Elements

**Hard Drop Shadows** (the defining trait):
- Small: `2px 2px 0px 0px rgba(0,0,0,1)` — buttons, nav items, badges
- Large: `4px 4px 0px 0px rgba(0,0,0,1)` — cards, charts, hero elements
- Hero: `8px 8px 0px 0px rgba(0,0,0,1)` — landing page preview
- Dark mode variant: `rgba(255,255,255,0.3)` instead of black

**Thick Borders**:
- Cards: `border-[0.5px] border-black`
- Buttons & Tables: `border-2 border-black` (or `border-foreground` for theme-awareness)
- Landing nav: `border-2 border-black`

**Background Textures**:
- `bg-grid`: 48px grid lines at 30% opacity
- `bg-dots`: 24px dot grid
- Hero: 40px grid lines at 4% opacity

---

## 3. Layout Architecture

```
┌─────────────────────────────────────────────────┐
│  AppLayout                                       │
│ ┌──────────┬───────────────────────────────────┐ │
│ │ Sidebar  │  TopBar (sticky, blur backdrop)   │ │
│ │ w-60     │  ┌──────────────────────────────┐ │ │
│ │          │  │ Search │ ARR/MRR │ 🔔 │ 🌙 │👤│ │ │
│ │ Logo     │  └──────────────────────────────┘ │ │
│ │ ──────── │                                   │ │
│ │ Nav Items│  Page Content (max-w-1600px)      │ │
│ │ (8 items)│  ┌──────────────────────────────┐ │ │
│ │          │  │ PageHeader (title + actions)  │ │ │
│ │          │  │ ────────────────────────────  │ │ │
│ │          │  │ MetricCards (grid 5-col)      │ │ │
│ │          │  │ Charts / Tables / Content     │ │ │
│ │          │  └──────────────────────────────┘ │ │
│ │ Status ● │                                   │ │
│ └──────────┴───────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

- **Sidebar**: 240px fixed, collapsible to 68px (icon-only), hidden on mobile (replaced by spring-animated drawer)
- **TopBar**: 56px height, `bg-card/90 backdrop-blur-sm`, sticky with z-30
- **Responsive breakpoint**: `lg (1024px)` — sidebar appears; below that, mobile drawer
- **Mobile**: Sidebar becomes a `Sheet` drawer with spring animation (stiffness 300, damping 30)

---

## 4. Component System

### 4.1 Foundation (shadcn/ui + Radix)
33+ headless components customized with the neo-brutalist treatment: Accordion, Alert Dialog, Avatar, Badge, Button, Card, Checkbox, Collapsible, Command, Context Menu, Dialog, Drawer, Dropdown Menu, Form, Hover Card, Input, Label, Menubar, Navigation Menu, Popover, Progress, Radio Group, Scroll Area, Select, Separator, Sheet, Sidebar, Skeleton, Slider, Tabs, Toast (Sonner), Tooltip, Toggle.

### 4.2 Button System (CVA Variants)
All buttons share: `font-black uppercase tracking-wider border-2 border-foreground rounded-lg shadow-[2px_2px_0px_0px_hsl(var(--foreground))]`

| Variant | Style |
|---|---|
| `default` | Primary bg, white text |
| `destructive` | Red bg, white text |
| `outline` | Transparent bg, border only |
| `secondary` | Muted bg, foreground text |
| `ghost` | No border/shadow, hover fill |
| `link` | Underline, no border/shadow |

Sizes: `default (h-10)`, `sm (h-9)`, `lg (h-11)`, `icon (h-10 w-10)`

### 4.3 Data Table
- Header: `bg-accent` (orange) with white uppercase text, `text-[10px] font-black tracking-widest`
- Rows: `divide-y-2 divide-foreground` (thick dividers)
- Sortable columns with click-to-toggle
- Hover: `bg-primary/10`

### 4.4 Metric Cards
- Staggered entrance animation (0.05s delay per card)
- Icon in colored 9x9 circle, value in `text-2xl font-bold`, label in `text-xs uppercase`
- Color variants: default, primary, success, warning, danger
- Hover: subtle shadow-md lift

### 4.5 Charts (Recharts)
All charts wrapped in cards with consistent `border-[0.5px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`:
- **Line/Area charts**: RelationshipScoreChart, SentimentTrendChart, MetricsHistoryChart
- **Bar charts**: RelationshipBarChart (horizontal)
- Custom tooltip components with border + shadow matching the theme
- Color-coded data series: emerald (health), red (risk), purple (relationship), orange (churn), blue (utilization)

---

## 5. Animation System

| Pattern | Tech | Details |
|---|---|---|
| **Page transitions** | Framer Motion `AnimatePresence` | Slide x: -20→0→20, opacity fade, 0.3s, cubic ease |
| **Card entrance** | Framer Motion | y: 12–20→0, opacity 0→1, staggered 0.05s delay, 0.35–0.4s |
| **Sidebar drawer** | Framer Motion spring | x: -280→0, damping 30, stiffness 300 |
| **Theme toggle** | Framer Motion | rotate ±90°→0, opacity swap, 0.15s |
| **Number counters** | Spring-based CountUp | Smooth easing, 1.5s duration, supports prefix/suffix |
| **Hover lift** | Framer `whileHover` | y: -4px translation |
| **Ticker marquee** | Framer Motion | x: 100%→-100%, 22s linear infinite loop |
| **Landing hero** | Framer stagger containers | Parent orchestrates children with 0.1s stagger + 0.2s delay |
| **Custom cursor** | Framer spring | damping 30, stiffness 500, scale 0.9 on interactive hover |
| **Reduced motion** | CSS media query | All animations collapse to 0.01ms |

---

## 6. Pages & Patterns

| Page | Key UI Patterns |
|---|---|
| **Landing** | Floating pill nav, marquee ticker, grid-background hero, feature card grid, stats row, FAQ accordion |
| **Dashboard** | 5-col metric grid, live badge with pulse, full-width area chart |
| **Accounts** | Searchable/filterable data table, CSV export, inline risk badges, modal detail view |
| **Account Detail** | Tabbed modal (Overview / Timeline / Analytics), score gauges, activity timeline |
| **Pipeline** | Kanban columns (Q1–Q4 + Not Renewed), drag-and-drop cards, color-coded risk bars |
| **Opportunities** | Expansion pipeline, upsell metrics |
| **Analytics** | Multi-chart dashboard, line/area/bar visualizations |
| **Calls** | Voice bot interface integration |
| **Settings** | Form-based configuration |

---

## 7. Responsive Strategy

- **Mobile-first** Tailwind utilities
- **Key breakpoint**: `lg (1024px)` — sidebar appears/hides
- **Grid adaptation**: `grid-cols-2 lg:grid-cols-5` for metric cards
- **Touch targets**: Minimum h-9/h-10 for all interactive elements
- **Mobile nav**: Spring-animated drawer replacing fixed sidebar

---

## 8. Tech Stack Summary

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| Build | Vite 7 |
| Styling | Tailwind CSS 3 + CSS custom properties (HSL) |
| Components | shadcn/ui (Radix primitives) + CVA |
| Animations | Framer Motion 12 |
| Charts | Recharts 2 |
| State | React Query (TanStack) + React Context |
| Forms | React Hook Form + Zod |
| Routing | React Router 6 |
| Theming | next-themes |
| Icons | Lucide React |
| Backend | Supabase |

---

## 9. Design DNA — In One Sentence

> A **warm-toned, neo-brutalist SaaS dashboard** that pairs hard drop shadows and thick black borders with smooth spring animations, high-density data layouts, and a dual light/dark HSL color system — bold enough to feel opinionated, polished enough to be enterprise-grade.
