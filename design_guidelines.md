# ProctoCore Design Guidelines

## Design Approach: Utility-First with Trust Signals

**System Foundation**: Clean, professional design system emphasizing reliability, clarity, and efficiency. Draw inspiration from Linear (typography/spacing), Stripe (trust/security), and Notion (data organization).

**Core Principle**: Build user confidence through clear visual hierarchy, consistent patterns, and security-focused design language.

---

## Typography

**Font Stack**: Inter (primary) via Google Fonts CDN
- Headings: 600-700 weight, tight tracking (-0.02em)
- Body: 400-500 weight, comfortable line-height (1.6)
- Monospace: JetBrains Mono for exam codes, session IDs

**Scale**: 
- Hero/Dashboard titles: text-3xl to text-4xl
- Section headers: text-xl to text-2xl
- Body/forms: text-base to text-lg
- Labels/meta: text-sm to text-xs

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4, p-6, p-8
- Section spacing: gap-8, gap-12, space-y-6
- Card margins: m-4, m-6

**Grid System**:
- Dashboard: 12-column grid (grid-cols-12)
- Responsive breakpoints: mobile-first, md: 768px, lg: 1024px, xl: 1280px
- Max container width: max-w-7xl with mx-auto

---

## Component Library

### Navigation & Structure
- **Admin Sidebar**: Fixed left sidebar (w-64), collapsible on mobile, hierarchical menu with active states
- **Student Header**: Minimal top bar showing exam name, timer, session status indicators
- **Organization Dashboard**: Top navigation with tabs for Exams, Users, Settings, Reports

### Camera & Proctoring Interface
- **Video Preview**: Large, prominent camera feed (aspect-ratio-video), rounded corners (rounded-lg)
- **Multi-Camera Grid**: 2x2 or 3x3 grid layout for monitoring multiple students
- **Status Indicators**: Pill badges showing "Recording", "Analyzing", "Alert" with appropriate visual weight
- **Permission Prompts**: Clear, centered modals explaining camera/microphone access needs

### Data Display
- **Exam Dashboard Cards**: Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-3) with hover elevation
- **Session Tables**: Striped rows, sortable headers, inline status badges, action dropdowns
- **Analytics**: Simple bar/line charts using Chart.js or Recharts, emphasis on clarity over decoration
- **Audit Logs**: Monospace timestamps, expandable event details, severity color coding

### Forms & Input
- **Exam Creation**: Multi-step wizard with progress indicator, generous field spacing
- **Settings Panels**: Grouped sections with clear labels, toggle switches for boolean options
- **Search/Filter**: Persistent filter bar with clear chips for active filters
- **Date/Time Pickers**: Native HTML5 inputs with fallback to accessible third-party library

### Feedback & States
- **Loading**: Skeleton screens for data-heavy views, spinner for actions
- **Alerts**: Toast notifications (top-right), inline validation messages below fields
- **Empty States**: Centered illustration placeholder with helpful CTA
- **Error Boundaries**: Full-page error state with recovery options

---

## Exam Student Experience

### Pre-Exam Flow
- Clean checklist interface: camera check, ID verification, environment scan
- Large, friendly icons from Heroicons
- Progressive disclosure of requirements

### Active Exam Interface
- **Minimal Chrome**: Exam content takes 80% of viewport
- **Persistent Header**: Timer, question counter, submit button always visible
- **Camera Indicator**: Small PiP showing student's feed (bottom-right corner, draggable)
- **Question Navigation**: Sidebar or bottom pagination, clear progress tracking

---

## Icons & Assets

**Icon Library**: Heroicons (outline for navigation, solid for status indicators) via CDN

**Image Strategy**:
- Marketing site: Hero image showing secure exam environment (professional student at computer)
- Dashboard: Avoid decorative imagery; use icons and data visualizations
- Empty states: Simple line illustrations conveying purpose (e.g., clipboard for no exams)

---

## Responsive Strategy

**Mobile Considerations** (critical for camera-first PWA):
- Camera preview takes priority (full-width on mobile)
- Stack navigation vertically
- Bottom-sheet modals for actions
- Touch-friendly targets (min 44px)
- Offline mode banner when network unavailable

**Desktop Layout**:
- Utilize horizontal space for monitoring dashboards
- Multi-column layouts for comparing data
- Sidebar navigation persistent

---

## Animation (Minimal)

- Page transitions: Simple fade (duration-200)
- Camera feed: Subtle pulse on "Recording" indicator
- Button feedback: Scale on press (active:scale-95)
- Avoid distracting animations during exams

---

## Accessibility Standards

- WCAG 2.1 AA compliance minimum
- Keyboard navigation for all interactive elements
- Focus indicators (ring-2 ring-offset-2)
- ARIA labels for icon-only buttons
- Screen reader announcements for status changes (exam start, time warnings)
- High contrast mode support

---

## Trust & Security Visual Language

- Use lock icons, checkmarks, and shield imagery sparingly but meaningfully
- Subtle borders and shadows to suggest containment/security
- Consistent "verified" badge styling for authenticated states
- Clear visual distinction between live monitoring vs. recorded review

---

## Key Screens to Design

1. **Organization Dashboard**: Exam list, quick stats, recent sessions
2. **Exam Creation Wizard**: Multi-step form with settings, scheduling, proctoring rules
3. **Live Monitoring View**: Grid of active exam sessions with alerts panel
4. **Student Exam Interface**: Question display + small camera preview
5. **Audit Log Viewer**: Searchable, filterable event timeline with details panel