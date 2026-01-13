# Grautek - E-Commerce Website

## Overview
Grautek is a comprehensive e-commerce website for a technology and electronics store located in Belford Roxo, Rio de Janeiro, Brazil. The store specializes in selling and repairing video games, notebooks, smartphones, tablets, and other electronic devices.

## Recent Changes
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
- **Storage**: In-memory storage (MemStorage)
- **API**: RESTful endpoints for products, services, and shipping

### Key Features
1. **Product Catalog**: 50+ products across categories (video games, controls, notebooks, PCs, parts, printers, phones, tablets)
2. **Shopping Cart**: Persistent cart with localStorage, quantity management
3. **WhatsApp Checkout**: Generates pre-formatted messages for order completion
4. **Service Booking**: Technical assistance request system
5. **Shipping Calculator**: Simulated Correios/SEDEX pricing
6. **Admin Dashboard**: Product CRUD management

## File Structure
```
client/
  src/
    components/         # Reusable UI components
      Header.tsx        # Navigation with search and cart
      CartDrawer.tsx    # Shopping cart slide-out panel
      ProductCard.tsx   # Product display card
      HeroSection.tsx   # Homepage hero banner
      ServiceSection.tsx # Services showcase
      Footer.tsx        # Site footer with contacts
    contexts/
      CartContext.tsx   # Cart state management
      ThemeContext.tsx  # Dark/light theme toggle
    pages/
      Home.tsx          # Landing page
      Products.tsx      # Product catalog with filters
      Services.tsx      # Repair services page
      Contact.tsx       # Contact information
      Admin.tsx         # Admin product management
server/
  routes.ts            # API endpoints
  storage.ts           # In-memory data storage
shared/
  schema.ts            # TypeScript types and Zod schemas
```

## API Endpoints
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PATCH /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)
- `GET /api/service-bookings` - List service bookings
- `POST /api/service-bookings` - Create booking
- `POST /api/shipping/calculate` - Calculate shipping costs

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
