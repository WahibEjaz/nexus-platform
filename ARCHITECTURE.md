# Nexus Platform — Architecture Documentation
## M1: Setup & UI Theme System

---

## Project Structure

```
nexus/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx                    # App entry point — imports global CSS
│   ├── App.jsx                     # Router, auth guards, layout shell
│   │
│   ├── styles/
│   │   ├── tokens.css              # ★ Design tokens — ALL CSS variables live here
│   │   └── global.css              # Reset, base typography, layout utilities
│   │
│   ├── context/
│   │   ├── ThemeContext.jsx        # dark/light theme — persisted in localStorage
│   │   └── AuthContext.jsx         # user session, role, mock login/logout
│   │
│   ├── components/
│   │   ├── ui/                     # Reusable, stateless UI primitives
│   │   │   ├── Button.jsx          # Primary / Secondary / Ghost / Danger, sizes, loading
│   │   │   ├── Input.jsx           # Label, hint, error, icon slots, password toggle
│   │   │   ├── Card.jsx            # Elevated card with optional title/action/accent
│   │   │   ├── Badge.jsx           # Status/role labels — brand/success/warning/danger
│   │   │   ├── Avatar.jsx          # Initials circle, role-aware colour, image fallback
│   │   │   └── StatCard.jsx        # Metric cards with trend indicators
│   │   │
│   │   └── layout/                 # App-level structural components
│   │       ├── Sidebar.jsx         # Collapsible nav, role badge, footer actions
│   │       ├── Topbar.jsx          # Page title, theme toggle, notifications, user chip
│   │       └── AppLayout.jsx       # Wires sidebar + topbar + content area together
│   │
│   └── pages/
│       ├── Login/
│       │   ├── Login.jsx           # Split layout: form left, branding right
│       │   └── Login.module.css
│       ├── Dashboard/
│       │   ├── Dashboard.jsx       # Role-aware stats, activity, meetings, quick actions
│       │   └── Dashboard.module.css
│       └── Placeholder.jsx         # Stub for M2–M7 pages (routing ready)
│
├── index.html
├── vite.config.js
├── package.json
└── ARCHITECTURE.md                 # This file
```

---

## Design Token System

All visual values are defined in `src/styles/tokens.css` as CSS custom properties.
**Never hardcode colours, font sizes, or spacing in components.**

### Theme switching
- `[data-theme="light"]` and `[data-theme="dark"]` selectors override semantic tokens.
- `ThemeContext` sets `document.documentElement.setAttribute('data-theme', ...)`.
- Components only reference semantic tokens (`--text-primary`, `--bg-elevated`, etc.).

### Token categories
| Category       | Examples |
|----------------|---------|
| Brand colours  | `--color-brand-primary`, `--color-brand-gradient` |
| Neutral scale  | `--color-gray-50` → `--color-gray-950` |
| Semantic       | `--color-success/warning/danger/info` |
| Role colours   | `--color-investor`, `--color-entrepreneur` |
| Typography     | `--font-display/body/mono`, `--text-xs` → `--text-4xl` |
| Spacing        | `--space-1` (4px) → `--space-16` (64px) |
| Radius         | `--radius-sm` (4px) → `--radius-full` |
| Shadows        | `--shadow-sm/md/lg`, `--shadow-glow-brand` |
| Layout         | `--sidebar-width`, `--topbar-height`, `--content-max-width` |
| Z-index        | `--z-base` → `--z-toast` |

---

## Authentication Flow

```
/login  →  PublicLogin
             └─ if already authenticated → redirect /dashboard
             └─ Login form → AuthContext.login()
                  └─ success → navigate('/dashboard')
                  └─ fail    → show error banner

/* → ProtectedRoute
       └─ if NOT authenticated → redirect /login
       └─ if authenticated → AuthenticatedApp (AppLayout + Routes)
```

Mock credentials (development only):
- Investor:     `investor@nexus.com` / `password123`
- Entrepreneur: `founder@nexus.com`  / `password123`

---

## Role System

Two roles: `investor` and `entrepreneur`.
- Stored in `AuthContext` user object.
- Dashboard shows role-specific stats.
- Sidebar role badge and colour scheme adjust per role.
- Use `user.role` in any component to conditionally render role-specific UI.

---

## Adding a New Page (Milestone guide)

1. Create `src/pages/YourPage/YourPage.jsx` and `YourPage.module.css`
2. Replace the matching `<Placeholder>` in `src/App.jsx` with your new component
3. The route and navigation are already wired — your page just needs to render

---

## Responsive Breakpoints

| Breakpoint | Width      | Behaviour |
|------------|------------|-----------|
| Desktop    | > 1024px   | Full sidebar (240px) |
| Tablet     | 641–1024px | Collapsed sidebar (64px) |
| Mobile     | ≤ 640px    | Sidebar hidden, hamburger in topbar |

---

## CSS Module Convention

Each component has a co-located `.module.css` file.
- Class names are camelCase in CSS, referenced as `styles.className` in JSX.
- No global class pollution.
- Theme variables from `tokens.css` are available everywhere via the cascade.
