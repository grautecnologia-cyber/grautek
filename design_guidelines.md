# Grautek E-Commerce Design Guidelines

## Design Approach
**Reference-Based E-Commerce Strategy** - Drawing inspiration from successful Brazilian e-commerce platforms (Mercado Livre, Magazine Luiza, Amazon Brazil) with emphasis on trust-building, product discovery, and mobile-first design for the Brazilian market.

## Core Design Principles
1. **Trust First** - Prominent display of physical store location, business hours, and multiple contact methods
2. **Conversion Optimized** - Clear product hierarchy, obvious CTAs, and streamlined checkout flow
3. **Mobile-Centric** - 70%+ Brazilian users shop on mobile; design mobile-first, enhance for desktop
4. **WhatsApp Native** - Integrate WhatsApp as primary conversion point (culturally appropriate for Brazil)

## Typography System

**Font Families** (Google Fonts):
- Primary: Inter (clean, modern, excellent readability for product info)
- Accent: Plus Jakarta Sans (friendly, approachable for CTAs and headings)

**Hierarchy**:
- Hero Headline: text-5xl md:text-6xl font-bold (Plus Jakarta Sans)
- Section Headers: text-3xl md:text-4xl font-bold
- Product Titles: text-xl font-semibold (Inter)
- Body Text: text-base font-normal
- Product Prices: text-2xl font-bold (highlight pricing)
- Small Print: text-sm (shipping, hours, disclaimers)

## Layout System

**Spacing Primitives**: Consistent use of Tailwind units: **2, 4, 6, 8, 12, 16**
- Tight spacing: p-2, gap-2 (within cards)
- Standard: p-4, gap-4 (card padding, grid gaps)
- Generous: p-8, py-12 (section padding)
- Large: py-16, py-20 (major section breaks)

**Container Strategy**:
- Full-width: w-full for headers/footers
- Content: max-w-7xl mx-auto px-4 (main content areas)
- Product Grid: max-w-6xl mx-auto
- Forms: max-w-md (checkout, service booking)

**Grid Layouts**:
- Product Grid: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4
- Service Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Feature Highlights: grid-cols-1 md:grid-cols-3 gap-8

## Component Library

### Navigation
- Sticky header with logo (left), search bar (center), cart icon (right)
- Mobile: Hamburger menu with slide-out drawer
- Category navigation: Horizontal scroll on mobile, dropdown on desktop
- Trust badges in header: "Loja Física em Belford Roxo" + hours + WhatsApp contact

### Hero Section
Large banner showcasing featured products/services with:
- Background: Subtle tech-themed pattern or gradient
- Headline: "Tecnologia e Assistência em Belford Roxo"
- Subheadline: Service offerings + store hours
- Dual CTAs: "Ver Produtos" + "Agendar Serviço" (WhatsApp green button)
- Trust elements: "364+ Produtos" | "Entrega em Todo Brasil" | "Loja Física"

### Product Cards
- Product image (white background, 4:3 ratio)
- Product title (2-line clamp)
- Price (bold, prominent)
- Stock indicator (subtle badge)
- Quick view icon on hover
- "Comprar via WhatsApp" button (green, WhatsApp icon)

### Shopping Cart
- Slide-out panel from right
- Item list with thumbnail, title, quantity controls, price
- Subtotal calculation
- Shipping calculator integration
- "Finalizar no WhatsApp" primary CTA (auto-generates message)

### Service Booking Section
- Service type cards with icons
- Service description + estimated time
- "Solicitar Orçamento" button → WhatsApp with pre-filled service details

### Shipping Calculator
- CEP input field
- Correios/Sedex options display
- Alternative: "Retirar na Loja" option with address map
- Clear delivery time estimates

### Footer
- Multi-column layout:
  - Column 1: Logo + mission statement
  - Column 2: Quick links (Produtos, Serviços, Contato)
  - Column 3: Contact info (WhatsApp, Instagram, Email)
  - Column 4: Store info (Address, Hours, Map link)
- Trust signals: "Loja Física Verificada" | Payment method icons
- Newsletter signup: "Receba ofertas por email"

### Admin Dashboard (Internal)
- Clean table view for products
- Inline editing for prices/stock
- Image upload with preview
- Bulk import from Google Sheets
- Simple, functional design (no need for fancy animations)

## Images Strategy

### Required Images:
1. **Hero Section**: Wide banner (1920x600px) showing tech products or store interior
2. **Product Images**: White background, centered product (600x600px minimum) - 364 items, initially placeholders, admin-replaceable
3. **Service Icons**: Simple line icons for each service category
4. **Trust Elements**: Store front photo, team photo (optional but recommended)
5. **Category Banners**: Header images for each category (Video Games, Notebooks, etc.)

**Image Treatment**: Clean, professional, consistent white backgrounds for products; warm, inviting photos for store/team

## Interaction Patterns

**Minimal Animations** (performance priority):
- Subtle hover lift on product cards (transform: translateY(-4px))
- Smooth cart slide-in/out
- Loading spinners for shipping calculator
- No scroll animations or parallax effects

**WhatsApp Integration**:
- Green accent color (#25D366) for all WhatsApp CTAs
- WhatsApp icon visible on all buttons
- Pre-formatted messages with cart contents
- Click-to-WhatsApp throughout journey

## Page Structure

### Homepage
1. Header (sticky navigation)
2. Hero banner with dual CTAs
3. Featured products grid (8-12 items)
4. Services overview (repair/assembly cards)
5. Why Grautek section (trust builders: physical store, experience, warranty)
6. Instagram feed integration (@grautecnologia)
7. Footer

### Product Listing
1. Breadcrumb navigation
2. Filter sidebar (category, price range, stock)
3. Product grid with pagination
4. Floating cart summary

### Product Detail
1. Large product image gallery
2. Product info (title, price, stock, description)
3. Quantity selector
4. Add to cart + WhatsApp direct buttons
5. Related products
6. Shipping calculator

### Services Page
1. Service categories grid
2. Pricing transparency (where applicable)
3. Turnaround time estimates
4. WhatsApp booking CTA

## Responsive Breakpoints
- Mobile: base (< 768px) - Single column, stacked
- Tablet: md (768px+) - 2-column layouts
- Desktop: lg (1024px+) - 3-4 column grids
- Large: xl (1280px+) - Maximum content width, generous spacing

## Trust & Conversion Elements
- Physical address prominently displayed
- Operating hours in header and footer
- Multiple contact methods visible
- Payment options clearly explained (PIX advance, cash/card on pickup)
- Delivery timeframes transparent
- Stock availability indicators
- WhatsApp as primary CTA (familiar to Brazilian users)

This design prioritizes **trust, clarity, and conversion** for a local Brazilian electronics retailer with strong e-commerce functionality and seamless WhatsApp integration.