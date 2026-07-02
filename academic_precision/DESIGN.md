---
name: Academic Precision
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#3d4947'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#545f73'
  on-secondary: '#ffffff'
  secondary-container: '#d5e0f8'
  on-secondary-container: '#586377'
  tertiary: '#00628d'
  on-tertiary: '#ffffff'
  tertiary-container: '#007cb1'
  on-tertiary-container: '#fcfcff'
  error: '#EF4444'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#d8e3fb'
  secondary-fixed-dim: '#bcc7de'
  on-secondary-fixed: '#111c2d'
  on-secondary-fixed-variant: '#3c475a'
  tertiary-fixed: '#c9e6ff'
  tertiary-fixed-dim: '#89ceff'
  on-tertiary-fixed: '#001e2f'
  on-tertiary-fixed-variant: '#004c6e'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
  success: '#10B981'
  warning: '#F59E0B'
  background-light: '#F8FAFC'
  background-dark: '#0F172A'
  surface-dark: '#1E293B'
  student-accent: '#8B5CF6'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 60px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  code-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is built for a high-performance Learning Management System, targeting three distinct user personas: Administrators, Teachers, and Students. The brand personality is **authoritative, structured, and dependable**, designed to reduce cognitive load in high-stakes educational environments.

The chosen style is **Corporate / Modern** with a focus on **Tonal Minimalism**. It prioritizes clarity through generous whitespace and a systematic 8px grid. The interface avoids unnecessary decorative elements, instead using subtle elevation and purposeful color accents to guide user attention. The visual language conveys enterprise-grade reliability while remaining approachable for students through soft geometry and clear status signaling.

Key attributes:
- **Functional Clarity:** Information is grouped logically with clear visual hierarchies.
- **Role-Specific Context:** While the base system is unified, subtle shifts in layout density cater to the power-user needs of Admins vs. the progress-focused needs of Students.
- **Trustworthy Professionalism:** A palette dominated by deep blues and teals evokes stability and academic excellence.

## Colors

The color strategy uses a **Professional Teal** (`primary`) as the core action color, representing growth and precision. **Slate Blue** (`secondary`) provides the structural foundation for navigation and headers, grounding the interface in a traditional academic aesthetic.

**Color Application:**
- **Primary:** Primary buttons, active states, and critical progress indicators.
- **Secondary:** Sidebar backgrounds, headings, and primary navigation elements.
- **Tertiary:** Secondary actions, informational badges, and link highlights.
- **Semantic Accents:** Standardized Success (Green), Warning (Amber), and Error (Red) for system feedback and grading states.
- **Role Distinction:** Students may see increased use of the `student-accent` (Violet) to distinguish their learning path from administrative functions.

**Light & Dark Modes:**
- **Light Mode:** Uses `background-light` with subtle gray borders (`#E2E8F0`) for card definition.
- **Dark Mode:** Transitions to `background-dark` with `surface-dark` containers, utilizing high-contrast text and luminous teal accents to maintain WCAG AA compliance.

## Typography

This design system utilizes **Inter** exclusively to ensure maximum legibility and a systematic, utilitarian feel. The typeface’s tall x-height and neutral character make it ideal for data-heavy tables and long-form educational content.

**Usage Guidelines:**
- **Headlines:** Use `headline-lg` for dashboard section headers. On mobile, swap to `headline-lg-mobile`.
- **Body:** `body-md` is the standard for most interface text. `body-lg` is reserved for introductory text or lesson content.
- **Labels:** Use `label-md` in all caps for table headers and small metadata tags.
- **IDs:** Student IDs (e.g., STU-XXXXX) should be rendered in `code-sm` or a monospaced variant if available, ensuring easy character differentiation.

## Layout & Spacing

The layout is based on an **8px base grid system**, ensuring consistent vertical and horizontal rhythm. 

**Grid Strategy:**
- **Desktop:** A 12-column fluid grid with 24px gutters. Content is typically housed in a central container with a max-width of 1440px, flanked by a fixed 280px sidebar.
- **Tablet:** A 6-column grid. The sidebar collapses into a hamburger menu. Margins reduce to 24px.
- **Mobile:** A 2-column grid. Margins reduce to 16px. Tables reflow into stacked cards.

**Spacing Rhythm:**
Use `md` (16px) for internal padding within cards and `lg` (24px) for spacing between major layout sections. The `2xl` (48px) unit is reserved for top-level page margins and hero section spacing.

## Elevation & Depth

Visual hierarchy is achieved through **Tonal Layers** supplemented by **Ambient Shadows**.

1.  **Level 0 (Background):** `background-light` (#F8FAFC). Deepest layer.
2.  **Level 1 (Cards/Surface):** White (#FFFFFF) with a 1px border (#E2E8F0). No shadow. Used for standard content sections.
3.  **Level 2 (Interactive/Floating):** White with a soft, diffused shadow (`y: 4, blur: 12, opacity: 0.05`). Used for hovered cards and dropdown menus.
4.  **Level 3 (Modals/Dialogs):** White with a more prominent shadow (`y: 8, blur: 24, opacity: 0.1`). Used for system-critical overlays.

In **Dark Mode**, depth is conveyed solely through tonal shifts. Level 0 is the darkest blue, and each subsequent level becomes progressively lighter/more desaturated to simulate "rising" toward the light source.

## Shapes

The shape language is **Rounded**, striking a balance between professional rigor and modern accessibility.

- **Standard Elements:** Buttons, input fields, and small cards use a 0.5rem (8px) radius.
- **Large Containers:** Dashboard cards and modals use a 1rem (16px) radius to create a soft, contained feel.
- **Status Tags/Chips:** These utilize a full pill-shape (999px) to distinguish them from interactive buttons.
- **Data Tables:** Maintain sharp interior corners for cell borders, but the outer container should follow the 0.5rem radius rule.

## Components

### Buttons
- **Primary:** Solid `primary` color, white text, 8px radius.
- **Secondary:** Ghost style with `primary` border and text.
- **Tertiary/Ghost:** No border, `neutral` text, turns to `background-light` on hover.

### Cards
Cards are the primary unit of the LMS. They must include a 1px border in light mode. Student "Course Cards" should feature a 4px height progress bar at the bottom edge.

### Data Tables
- **Header:** `label-md` typography, background color `#F1F5F9`.
- **Rows:** Minimum height 56px, subtle 1px bottom border. 
- **Actions:** Use icon buttons (24x24px) for Edit/Delete/View to keep tables clean.

### Input Fields
- **Default State:** 1px border `#CBD5E1`, 8px radius.
- **Focus State:** 2px border `primary`, with a soft glow (3px spread).
- **Password Strength:** Located directly beneath the password field; a 4-segment bar that transitions from Red -> Orange -> Yellow -> Teal.

### Sidebar Navigation
- **Active State:** A 4px vertical "primary color" stripe on the left edge, with the background becoming a 10% opacity version of the primary color.
- **Icons:** Use 20px stroke-based icons for high clarity.

### Feedback States
- **Empty States:** Use a centered illustration, a `headline-sm` title, and a single primary CTA.
- **Skeleton Screens:** Use a pulsing `#E2E8F0` animation for data-heavy charts and tables during initial load.