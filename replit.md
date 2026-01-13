# Grautek - E-Commerce Website

## Overview
Grautek is a comprehensive e-commerce website for a technology and electronics store located in Belford Roxo, Rio de Janeiro, Brazil. The store specializes in selling and repairing video games, notebooks, smartphones, tablets, and other electronic devices.

## Recent Changes
- **January 2026**: Migrated from Neon Postgres to SQLite for production deployment (VM mode)
- **January 2026**: Exported all 380 products and 83 PC components from Postgres to SQLite
- **December 2024**: Initial MVP implementation with complete frontend and backend

## Project Architecture

### Frontend (React + TypeScript)
- **Framework**: React 18 with Vite
- **Routing**: Wouter
- **State Management**: TanStack Query + React Context
- **Styling**: Tailwind CSS + Shadcn/UI components
- **Icons**: Lucide React + React Icons

### Backend (Express + TypeScript)
- **Framework**: Express.js
- **Database**: SQLite (better-sqlite3) - stored at `data/grautek.db`
- **ORM**: Drizzle ORM with SQLite adapter
- **API**: RESTful endpoints for products, services, PC components, and shipping

### Database
- **Development**: SQLite local file (`data/grautek.db`)
- **Production**: SQLite (requires VM deployment for persistence)
- **Migration**: Use `server/export-postgres-to-sqlite.ts` to sync from Neon Postgres

### Key Features
1. **Product Catalog**: 380 products across categories (video games, controls, notebooks, PCs, parts, phones, tablets)
2. **PC Builder (Monte seu PC)**: 83 components with compatibility checking (Intel, AMD, Xeon platforms)
3. **Shopping Cart**: Persistent cart with localStorage, quantity management
4. **WhatsApp Checkout**: Generates pre-formatted messages for order completion
5. **Service Booking**: Technical assistance request system
6. **Shipping Calculator**: Simulated Correios/SEDEX pricing
7. **Admin Dashboard**: Product and PC component CRUD management

## File Structure
```
client/
  src/
    components/         # Reusable UI components
    contexts/           # React contexts (Cart, Theme)
    pages/              # Page components
    lib/                # Utility functions
server/
  db.ts                 # SQLite database connection
  storage.ts            # SQLiteStorage class (data access layer)
  routes.ts             # API endpoints
  export-postgres-to-sqlite.ts  # Migration script
data/
  grautek.db            # SQLite database file
shared/
  schema.ts             # TypeScript types and Zod schemas
  schema-sqlite.ts      # Drizzle SQLite table definitions
```

## API Endpoints
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PATCH /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)
- `GET /api/pc-components` - List all PC components
- `GET /api/pc-components/:id` - Get single component
- `POST /api/pc-components` - Create component (admin)
- `PATCH /api/pc-components/:id` - Update component (admin)
- `DELETE /api/pc-components/:id` - Delete component (admin)
- `GET /api/service-bookings` - List service bookings
- `POST /api/service-bookings` - Create booking
- `POST /api/shipping/calculate` - Calculate shipping costs

## Deployment
- **Mode**: VM (required for SQLite file persistence)
- **Build**: `npm run build`
- **Run**: `node dist/index.cjs`

## Business Information
- **Store**: Loja Grautek
- **Address**: Rua Itaboraí, 195 - Heliópolis, Belford Roxo - RJ
- **WhatsApp**: (21) 97376-6522
- **Instagram**: @grautecnologia
- **Email**: grautecnologia@gmail.com
- **Hours**: Mon-Fri 10h-18h, Sat 9h-13h

## User Preferences
- Brazilian Portuguese interface
- Mobile-first responsive design
- WhatsApp as primary communication channel
- PIX payment for deliveries, multiple options for pickup
