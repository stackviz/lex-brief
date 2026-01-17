# CLAUDE.md - AI Assistant Guide for Lex Brief

## Project Overview

**Lex Brief** is a premium landing page for a Kenyan legal briefing service that delivers daily email summaries of legal developments. This is a **static frontend-only project** with no backend, authentication, or payment processing included.

**Purpose:** Attract subscribers to a daily legal briefing service covering Kenyan cases, legislation, gazette notices, and regulatory updates.

**Tech Stack:**
- Pure HTML5, CSS3, and Vanilla JavaScript
- No frameworks or build tools
- Single npm dependency: `jsonwebtoken` (v9.0.3)
- Designed for static hosting (Netlify, Vercel, GitHub Pages, Cloudflare Pages)

---

## Repository Structure

```
lex-brief/
├── index.html          # Main landing page (24KB)
├── styles.css          # Complete design system (30KB)
├── script.js           # Interactive features (9KB)
├── privacy.html        # Privacy policy page
├── terms.html          # Terms of service page
├── logo.svg            # Brand logo (1.3KB SVG)
├── favicon.ico         # Site favicon (empty placeholder)
├── README.md           # Project overview
├── SETUP.md            # Deployment and configuration guide
├── LICENSE             # License file
├── package.json        # NPM dependencies
├── package-lock.json   # NPM lock file
└── node_modules/       # Dependencies (jsonwebtoken)
```

---

## Codebase Architecture

### 1. HTML Structure (index.html)

**Key Sections:**
- **Header** (`lines 17-29`): Fixed navigation with logo, nav links, and CTA button
- **Hero** (`lines 32-102`): Centered title, subtitle, CTAs, and 3D glass mockup
- **Trust Sources** (`lines 104-159`): Verification badges linking to Kenya Law, Judiciary, Parliament, Gazette, CBK, CMA
- **Features** (`lines 162-261`): Bento grid layout with 6 feature cards
- **Demo** (`lines 264-362`): Interactive tabbed interface showing sample content (Case Law, Legislation, Gazette, Regulatory)
- **Pricing** (`lines 366-429`): Two-column layout with toggle and single pricing card
- **Subscribe** (`lines 432-448`): Email capture form
- **Footer** (`lines 451-470`): Logo, copyright, legal links

**Important Patterns:**
- Uses semantic HTML5 elements (`<header>`, `<section>`, `<article>`, `<nav>`, `<footer>`)
- Accessibility features: ARIA labels, `visually-hidden` class, keyboard navigation support
- Data attributes for JS targeting: `data-tab`, `data-panel`, `data-reveal-delay`, `data-period`

### 2. CSS Design System (styles.css)

**Design Philosophy:** "Dark Cosmic" - Deep navy background with violet/blue neon accents

**CSS Variables (lines 15-64):**
```css
--bg-body: #020617          /* Very deep navy/black */
--bg-surface: #0f172a       /* Lighter navy for cards */
--accent-primary: #8b5cf6   /* Violet/Purple neon */
--accent-secondary: #0ea5e9 /* Electric Blue */
--accent-warm: #f97316      /* Soft Orange */
--text-primary: #f8fafc     /* White */
--text-secondary: #94a3b8   /* Light gray */
--text-muted: #475569       /* Muted gray */
```

**Key CSS Sections:**
1. **Reset & Base** (lines 7-100): Box model reset, background gradients, noise overlay
2. **Components** (lines 103-149): Buttons (primary, secondary, sizes)
3. **Header** (lines 161-221): Fixed header with scroll effect
4. **Hero** (lines 227-490): Center layout, 3D glass mockup, floating animations
5. **Features** (lines 568-713): Bento grid system with glass cards
6. **Demo** (lines 718-851): Tabbed interface with panels
7. **Pricing** (lines 853-1125): Two-column layout, toggle switch
8. **Subscribe** (lines 1129-1207): Email form
9. **Footer** (lines 1212-1266): Simple footer layout
10. **Animations** (lines 1269-1287): Reveal animations with delays
11. **Accessibility** (lines 1361-1399): Reduced motion preferences, custom scrollbar

**Responsive Breakpoints:**
- `max-width: 768px`: Hide main navigation
- `max-width: 968px`: Adjust bento grid to 2 columns
- `max-width: 640px`: Single column layout
- `max-width: 900px`: Stack pricing layout vertically

### 3. JavaScript (script.js)

**Architecture:** IIFE (Immediately Invoked Function Expression) pattern for encapsulation

**Key Functions:**

1. **`initHeaderScroll()`** (lines 24-50)
   - Adds `.scrolled` class to header after 10px scroll
   - Uses `requestAnimationFrame` for performance
   - Creates glass blur effect on scroll

2. **`initScrollReveal()`** (lines 55-96)
   - Observes sections with `.reveal` elements
   - Uses `IntersectionObserver` API
   - Respects `prefers-reduced-motion` setting
   - Supports staggered delays via `data-reveal-delay` attributes

3. **`initDemoInterface()`** (lines 109-166)
   - Manages tab switching for demo section
   - Keyboard navigation (Arrow Left/Right)
   - Updates both tab and panel states
   - Tracks events via `trackEvent()`

4. **`initSubscribeForm()`** (lines 182-206)
   - Email validation with regex
   - Form submission handling (currently shows alert)
   - Tracks submissions with email domain
   - Ready for backend integration

5. **`initCTATracking()`** (lines 211-225)
   - Tracks all CTA button clicks
   - Records button location and text
   - Excludes form submit buttons

6. **`initSmoothScroll()`** (lines 230-258)
   - Handles anchor link navigation
   - Accounts for fixed header height
   - Respects reduced motion preference

**Analytics Integration:**
- Supports both Google Analytics (`gtag`) and Plausible (`plausible`)
- Events tracked: `cta_clicked`, `demo_view_changed`, `email_submitted`
- Console logs for debugging (line 18)

---

## Design Patterns & Conventions

### Code Style

**HTML:**
- 4-space indentation
- Lowercase attributes
- Semantic class names (BEM-inspired): `.section-title`, `.hero-subtitle`, `.btn-primary`
- Comments for major sections

**CSS:**
- Mobile-first responsive design
- CSS custom properties for theming
- Utility classes avoided (component-based instead)
- Animation keyframes at point of use

**JavaScript:**
- Strict mode enabled
- camelCase naming
- Event listeners use passive flag for scroll performance
- Progressive enhancement (site works without JS for static content)

### Naming Conventions

**Classes:**
- Components: `.feature-card`, `.pricing-card`, `.demo-panel`
- Modifiers: `.active`, `.scrolled`, `.revealed`
- Layout: `.container`, `.section`, `.grid`
- State: `.btn-primary`, `.bento-wide`, `.bento-tall`

**Data Attributes:**
- `data-tab="caselaw"` - Tab identifier
- `data-panel="caselaw"` - Panel identifier
- `data-reveal-delay="1"` - Stagger animation delay
- `data-period="annual"` - Pricing toggle state

---

## Development Workflows

### Making Changes

#### 1. Modifying Content
**Hero Section:**
```html
<!-- index.html lines 35-42 -->
<h1 class="hero-title">
    Kenyan legal updates.<br>
    <span class="text-gradient">In one daily brief.</span>
</h1>
```

**Features:**
```html
<!-- Add/edit feature cards in lines 170-260 -->
<div class="feature-card bento-wide reveal">
    <div class="feature-icon"><!-- SVG icon --></div>
    <div class="feature-content">
        <h3 class="feature-title">Title</h3>
        <p class="feature-desc">Description</p>
    </div>
</div>
```

#### 2. Styling Changes
**Color Scheme:**
- Edit CSS variables in `styles.css` lines 15-64
- All colors reference these variables

**Spacing:**
- Use spacing scale: `var(--space-1)` through `var(--space-7)`

**Animations:**
- Disable for reduced motion: automatically handled
- Adjust timing in keyframes (lines 455-489)

#### 3. Adding Interactivity
**Pattern:**
```javascript
function initNewFeature() {
    const element = document.querySelector('.target');
    if (!element) return;

    element.addEventListener('click', function() {
        trackEvent('feature_used', { info: 'value' });
        // functionality
    });
}

// Add to init() function
init() {
    // existing calls
    initNewFeature();
}
```

### Testing Checklist

Before committing changes:
- [ ] Test on mobile viewport (375px, 768px)
- [ ] Test on desktop (1024px, 1440px)
- [ ] Verify accessibility (keyboard navigation, screen reader)
- [ ] Check browser compatibility (Chrome, Firefox, Safari)
- [ ] Test with reduced motion enabled
- [ ] Validate HTML (https://validator.w3.org)
- [ ] Check console for errors
- [ ] Test all interactive elements (tabs, form, buttons)

---

## Integration Points

### Analytics Setup

**Google Analytics** (index.html lines 11-18):
```html
<!-- Uncomment and replace GA_MEASUREMENT_ID -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
```

**Plausible** (index.html lines 20-21):
```html
<!-- Uncomment and replace yourdomain.com -->
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/script.js"></script>
```

### Email Backend Integration

**Current State:** Form shows alert (script.js line 203)

**Integration Options:**

**Option A - Buttondown API:**
```javascript
// In initSubscribeForm(), replace alert with:
fetch('https://api.buttondown.email/v1/subscribers', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Token YOUR_API_KEY'
    },
    body: JSON.stringify({ email: email })
})
.then(response => response.json())
.then(data => {
    alert(`Thank you! Check your inbox at ${email} for next steps.`);
    form.reset();
})
.catch(error => {
    alert('Subscription failed. Please try again.');
});
```

**Option B - ConvertKit, Mailchimp, etc:**
- See SETUP.md lines 36-89 for detailed integration guides

---

## Key Conventions for AI Assistants

### When Editing This Codebase

**DO:**
- ✅ Maintain vanilla JavaScript (no frameworks)
- ✅ Use semantic HTML5 elements
- ✅ Reference existing CSS variables
- ✅ Follow mobile-first responsive patterns
- ✅ Include accessibility attributes (ARIA, alt text)
- ✅ Test changes on multiple viewport sizes
- ✅ Preserve existing animation patterns
- ✅ Keep file structure flat (no build process)
- ✅ Use `.reveal` class for scroll animations
- ✅ Add analytics events for new interactions

**DON'T:**
- ❌ Add build tools or bundlers
- ❌ Install heavy dependencies
- ❌ Create backend functionality (this is frontend-only)
- ❌ Inline styles (use classes)
- ❌ Add jQuery or other libraries
- ❌ Break mobile responsiveness
- ❌ Remove accessibility features
- ❌ Add auto-playing media
- ❌ Use aggressive animations (respect reduced motion)
- ❌ Hardcode colors (use CSS variables)

### Common Tasks

#### Adding a New Section
1. Copy an existing `<section>` structure from index.html
2. Update section ID and content
3. Add corresponding styles in styles.css
4. Add scroll reveal: include `.reveal` class
5. Link from navigation if needed
6. Test responsive behavior

#### Changing Colors
1. Edit CSS variables in styles.css lines 15-64
2. All instances update automatically
3. Ensure sufficient contrast for accessibility

#### Adding a Form Field
1. Maintain the `.form-group` wrapper pattern
2. Add validation in script.js
3. Update analytics tracking
4. Test keyboard accessibility

#### Optimizing Performance
- Images: Use modern formats (WebP with fallback)
- Icons: Inline SVG for HTTP/2 efficiency
- CSS: Already optimized (no unused rules)
- JS: Already lazy-loaded and minimal
- Fonts: Uses Google Fonts with preconnect

---

## Deployment

### Static Hosting Options

**Netlify (Recommended):**
```bash
npm install -g netlify-cli
netlify deploy
netlify deploy --prod
```

**Vercel:**
```bash
npm install -g vercel
vercel
vercel --prod
```

**Cloudflare Pages:**
- Drag and drop folder to https://pages.cloudflare.com
- Or connect Git repository

**GitHub Pages:**
```bash
# Ensure files are in root or /docs folder
# Enable in repository Settings > Pages
```

### Pre-Deployment Checklist
- [ ] Update analytics IDs (if using)
- [ ] Configure email backend
- [ ] Replace placeholder email addresses
- [ ] Test all links (especially external sources)
- [ ] Verify favicon displays correctly
- [ ] Set up custom domain
- [ ] Enable SSL certificate (automatic on most platforms)
- [ ] Test contact/support email
- [ ] Add sitemap.xml (optional)
- [ ] Submit to search engines (optional)

---

## File Reference

### Critical Files (Don't Delete)
- `index.html` - Main page
- `styles.css` - All styling
- `script.js` - All interactivity
- `logo.svg` - Brand identity

### Configurable Files
- `privacy.html` - Update with real privacy policy
- `terms.html` - Update with real terms
- `SETUP.md` - Deployment instructions
- `README.md` - Project documentation

### Generated Files (Can Regenerate)
- `node_modules/` - Run `npm install`
- `package-lock.json` - Auto-generated

### Optional Additions
- `sitemap.xml` - For SEO
- `robots.txt` - For crawler control
- `.env` - For API keys (don't commit)
- `netlify.toml` - For Netlify config
- `vercel.json` - For Vercel config

---

## Troubleshooting

### Common Issues

**Issue: Header not showing scroll effect**
- Verify `initHeaderScroll()` is called in `init()`
- Check console for JS errors
- Ensure header has `id="header"`

**Issue: Animations not working**
- Check if user has reduced motion enabled
- Verify `.reveal` class is on elements
- Ensure `initScrollReveal()` is initialized

**Issue: Form not submitting**
- Check browser console for errors
- Verify email regex pattern
- Ensure form has `id="subscribeForm"`

**Issue: Tabs not switching**
- Verify `data-tab` matches `data-panel` values
- Check that `initDemoInterface()` is called
- Look for JS console errors

**Issue: Mobile layout broken**
- Test at actual breakpoints (768px, 640px)
- Check for fixed widths in custom styles
- Verify viewport meta tag is present

---

## Performance Metrics

**Expected Lighthouse Scores:**
- Performance: 95+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 95+

**Current Bundle Size:**
- HTML: ~25KB
- CSS: ~30KB
- JS: ~9KB
- Total (uncompressed): ~65KB
- Total (gzipped): ~15KB

**Performance Features:**
- No external dependencies (except fonts)
- Inline SVG icons
- Lazy scroll animations
- Passive event listeners
- RequestAnimationFrame for smooth scroll
- CSS containment where applicable

---

## Git Workflow

**Branch:** `claude/claude-md-mkipwa6olhcvnmai-xPfQt` (current development branch)

**Commit Message Conventions:**
- feat: New feature
- fix: Bug fix
- style: CSS/visual changes
- docs: Documentation updates
- refactor: Code restructuring
- perf: Performance improvements

**Example:**
```bash
git add CLAUDE.md
git commit -m "docs: Add comprehensive AI assistant guide"
git push -u origin claude/claude-md-mkipwa6olhcvnmai-xPfQt
```

---

## Additional Resources

**External Documentation:**
- Kenya Law: http://kenyalaw.org
- Judiciary Kenya: https://www.judiciary.go.ke
- Netlify Docs: https://docs.netlify.com
- Vercel Docs: https://vercel.com/docs
- MDN Web Docs: https://developer.mozilla.org

**Internal Documentation:**
- `README.md` - High-level overview
- `SETUP.md` - Detailed setup guide
- This file (`CLAUDE.md`) - AI assistant guide

---

## Quick Reference

### Most Common Edits

**Change Hero Title:**
```html
<!-- index.html line 35 -->
<h1 class="hero-title">Your New Title</h1>
```

**Change Primary Color:**
```css
/* styles.css line 24 */
--accent-primary: #YOUR_COLOR;
```

**Add Analytics Event:**
```javascript
// script.js - in any event handler
trackEvent('event_name', { property: 'value' });
```

**Update Pricing:**
```html
<!-- index.html line 392 -->
<span class="amount">3,000</span>
```

**Change Email Placeholder:**
```html
<!-- index.html line 441 -->
<input type="email" placeholder="your.email@example.com">
```

---

## Questions?

For technical issues or questions:
- Check the browser console for errors
- Review SETUP.md for configuration help
- Verify all file paths are correct
- Test in incognito mode to rule out caching
- Compare against this documentation

**Last Updated:** January 2026
**Version:** 1.0
**Maintained for:** Lex Brief - Kenyan Legal Briefing Service
