# Duster — Open Source Next.js E-commerce Storefront

![Duster Theme Banner](duster-theme-banner.png)

**Build a fully custom online store with Next.js, TypeScript and Tailwind CSS — powered by the Tip4Serv API.**

Duster is a free and open-source **Next.js e-commerce storefront starter** that demonstrates how to build a completely custom frontend while using **Tip4Serv as the commerce backend**.

Products, categories, currencies and store information are retrieved from the Tip4Serv API, while checkout and payments are handled securely by Tip4Serv.

**Fork it. Customize it. Connect your Tip4Serv API key. Start selling.**

🔗 **[Live Demo → duster-theme.vercel.app](https://duster-theme.vercel.app/)**
🚀 **[Create a Tip4Serv Store](https://tip4serv.com/register)**
📚 **[Tip4Serv API Documentation](https://tip4serv.gitbook.io/tip4serv-api)**
🔑 **[Get your API Key](https://tip4serv.com/dashboard/api-keys)**

---

## Why Duster?

Most e-commerce platforms limit how much you can customize your storefront.

With the **Tip4Serv API**, your frontend is completely yours.

Duster provides a production-ready starting point that lets you build the design and user experience you want while Tip4Serv handles the commerce infrastructure behind it.

You can use Duster as a starting point for:

* 🎮 Game server webstores
* 📦 Digital product stores
* 💬 Discord membership stores
* 👑 VIP & subscription stores
* 🛒 Custom e-commerce storefronts
* 🎨 Fully custom Tip4Serv stores
* 🤖 AI-generated storefronts

You are not limited to the Duster design.

**Keep the Tip4Serv integration and replace the entire frontend with your own.**

---

## You Build the Frontend. Tip4Serv Handles the Commerce.

Duster demonstrates how developers can use Tip4Serv as a **headless commerce backend**.

Your application controls:

* Design
* Pages
* Navigation
* Product presentation
* User experience
* Branding
* Animations
* Custom frontend logic

Tip4Serv provides the commerce layer, including:

* Products & categories
* Product pricing
* Multi-currency support
* Shopping checkout
* Payment processing integrations
* Subscriptions
* Customer identification
* Game server purchase delivery
* Discord reward delivery
* Custom product fields
* Server selection
* Coupons & promotions
* Store configuration
* API integration

This means you can focus on building the storefront instead of rebuilding an entire commerce backend.

👉 **[Explore the Tip4Serv API](https://tip4serv.gitbook.io/tip4serv-api)**

---

## Build Your Store with AI

Duster is particularly useful as a starting point for **AI-assisted development**.

Clone the repository, connect your Tip4Serv API key and use your favorite AI coding assistant to transform the storefront.

For example:

> "Turn this storefront into a modern Minecraft server shop with a dark green design while keeping the Tip4Serv API integration."

Or:

> "Redesign this storefront for selling digital downloads. Keep the existing product, cart and checkout logic."

Or:

> "Create a futuristic Palworld server store using the existing Tip4Serv API integration."

You can use tools such as ChatGPT, Claude, Cursor, GitHub Copilot or other AI coding assistants to modify the frontend while keeping the commerce integration intact.

This makes Duster a useful **AI-ready e-commerce starter** for developers and non-designers who want complete control over their storefront.

---

## Features

### 🛒 Complete Storefront

Duster includes:

* Homepage
* Product catalog
* Categories
* Product pages
* Shopping cart
* Dynamic checkout
* Success page
* Canceled payment page
* Pending payment page

### 🔐 Secure API Integration

Your `TIP4SERV_API_KEY` stays on the server.

The browser never communicates directly with authenticated Tip4Serv API endpoints.

Next.js Route Handlers act as a secure proxy between the storefront and Tip4Serv.

### 🧩 Dynamic Checkout

Duster automatically retrieves the identifiers required for the products in the customer's cart.

For example:

* Email
* Discord ID
* Minecraft username
* Game identifiers
* Custom fields
* Server selection

The checkout form automatically adapts to the products being purchased.

### 🛍️ Persistent Shopping Cart

Cart state is handled with Zustand and stored locally so customers don't lose their cart when navigating between pages.

### ⚡ Modern Stack

Built using:

* **Next.js 15+**
* **TypeScript**
* **Tailwind CSS v4**
* **TanStack Query**
* **Zustand**
* **Framer Motion**
* **Zod**
* **Lucide React**

---

## Live Demo

See the storefront in action:

### 👉 https://duster-theme.vercel.app/

The demo shows how a completely custom frontend can retrieve products and store information from Tip4Serv while using the Tip4Serv checkout infrastructure.

---

## Architecture

### Tech Stack

* **Framework**: Next.js 15+ with App Router
* **Language**: TypeScript
* **Styling**: Tailwind CSS v4
* **State Management**: Zustand (cart) + TanStack Query (server data)
* **Animations**: Framer Motion
* **Validation**: Zod
* **Icons**: Lucide React

### Key Design Decisions

1. **Server-Only API Keys**
   The Tip4Serv API key is only accessible in the Node.js environment through Route Handlers and server components. It is never exposed to the browser.

2. **Lightweight Caching**
   In-memory cache with a 5-minute TTL for store information, theme, categories and products. No external cache is required.

3. **Dynamic Checkout Form**
   Identifiers are fetched dynamically from the checkout endpoint, allowing the checkout form to adapt to product requirements without hardcoding fields.

4. **Client-Side Cart**
   Zustand with localStorage persistence provides fast cart interactions without server requests until checkout.

5. **Minimal Backend Logic**
   Route handlers proxy requests, validate responses with Zod and apply caching while Tip4Serv handles the commerce infrastructure.

---

## Project Structure

```text
.
├── app/
│   ├── api/tip4serv/
│   │   ├── store/
│   │   │   ├── whoami/
│   │   │   ├── theme/
│   │   │   ├── categories/
│   │   │   └── product/[id]/
│   │   └── checkout/
│   │       ├── identifiers/
│   │       └── route.ts
│   ├── checkout/
│   │   ├── page.tsx
│   │   ├── success/
│   │   ├── canceled/
│   │   └── pending/
│   ├── product/[id]/
│   ├── shop/
│   ├── cart/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── layout/
│   │   ├── header.tsx
│   │   └── footer.tsx
│   ├── product/
│   │   └── product-card.tsx
│   └── providers/
│       └── query-provider.tsx
├── hooks/
│   ├── use-api.ts
│   └── use-cart.ts
├── lib/
│   ├── config.ts
│   ├── schemas.ts
│   └── api-client.ts
├── public/
├── .env.example
└── package.json
```

---

# Quick Start

## Prerequisites

You need:

* Node.js 18+
* npm or yarn
* A Tip4Serv account
* A Tip4Serv API key

Don't have a Tip4Serv store yet?

👉 **[Create your Tip4Serv account](https://tip4serv.com/register)**

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Tip4Serv/tip4serv-nextjs-storefront.git
cd tip4serv-nextjs-storefront
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create your environment file

```bash
cp .env.example .env.local
```

### 4. Add your Tip4Serv API key

```env
TIP4SERV_API_KEY=your_jwt_token_here
TIP4SERV_API_BASE=https://api.tip4serv.com/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Generate or retrieve your API key here:

👉 **https://tip4serv.com/dashboard/api-keys**

### 5. Start the storefront

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Your Tip4Serv products should now appear automatically in your custom storefront.

---

## Environment Variables

| Variable               | Purpose                          | Required | Example                       |
| ---------------------- | -------------------------------- | -------- | ----------------------------- |
| `TIP4SERV_API_KEY`     | JWT token for API authentication | Yes      | `eyJ0eXAi...`                 |
| `TIP4SERV_API_BASE`    | API base URL                     | Yes      | `https://api.tip4serv.com/v1` |
| `NEXT_PUBLIC_SITE_URL` | Application URL for redirects    | Yes      | `http://localhost:3000`       |

> **Security:** Never expose your Tip4Serv API key in client-side code or commit `.env.local` to GitHub.

The implementation included in Duster keeps authenticated API requests server-side.

---

# How It Works

The basic architecture is:

```text
Customer
   │
   ▼
Your Next.js Storefront
   │
   ▼
Next.js Server API Routes
   │
   ▼
Tip4Serv API
   │
   ├── Products
   ├── Categories
   ├── Store Information
   └── Checkout
            │
            ▼
       Payment Gateway
            │
            ▼
     Purchase Completed
            │
            ▼
 Game / Discord / Digital Delivery
```

Your frontend remains completely customizable while Tip4Serv provides the underlying commerce infrastructure.

---

# API Integration

## Authenticated Endpoints

These endpoints require `TIP4SERV_API_KEY` and are called through `/api/tip4serv/*`:

```text
GET /api/tip4serv/store/whoami
GET /api/tip4serv/store/theme
GET /api/tip4serv/store/categories
GET /api/tip4serv/store/products
GET /api/tip4serv/store/product/[id]
```

## Checkout Endpoints

```text
GET /api/tip4serv/checkout/identifiers
POST /api/tip4serv/checkout
```

See the complete API documentation:

### 👉 [Tip4Serv API Documentation](https://tip4serv.gitbook.io/tip4serv-api)

---

# Checkout Flow

## 1. Build the Cart

```typescript
const cart = useCart();
cart.addItem(product, quantity);
```

Cart state is stored in localStorage and persists across sessions.

---

## 2. Retrieve Required Customer Identifiers

Before checkout, Duster asks Tip4Serv which customer identifiers are required for the products being purchased.

```typescript
const { data: identifiers } = useCheckoutIdentifiers(storeId, productIds);
```

Example:

```typescript
{
  identifiers: [
    'email',
    'minecraft_username',
    'discord_id'
  ]
}
```

---

## 3. Generate the Checkout Form

The required fields are rendered dynamically:

```typescript
const requiredIdentifiers = identifiersData?.identifiers || [];

{requiredIdentifiers.map(identifier => (
  <input
    key={identifier}
    name={identifier}
    placeholder={IDENTIFIER_LABELS[identifier]}
    required
  />
))}
```

This allows the same storefront to work with different Tip4Serv stores and product configurations.

---

## 4. Create the Checkout

Example:

```typescript
const checkoutData = {
  products: [
    {
      product_id: 87,
      type: 'addtocart',
      quantity: 1,
      custom_fields: {},
      server_selection: 1,
      donation_amount: 0.00,
    }
  ],
  user: {
    email: 'user@example.com',
    minecraft_username: 'PlayerName',
    discord_id: '123456789',
  },
  redirect_success_checkout: 'https://yourdomain.com/checkout/success',
  redirect_canceled_checkout: 'https://yourdomain.com/checkout/canceled',
  redirect_pending_checkout: 'https://yourdomain.com/checkout/pending',
};
```

---

## 5. Redirect to Payment

The Tip4Serv checkout endpoint returns the checkout URL:

```typescript
POST /api/tip4serv/checkout?store=762&redirect=true
```

Example response:

```json
{
  "url": "https://checkout.tip4serv.com/..."
}
```

The customer is redirected to the Tip4Serv checkout to complete payment.

After payment, they return to the appropriate success, canceled or pending page configured by your storefront.

---

# Data Fetching

## Using Hooks

```typescript
import { useProducts, useProduct } from '@/hooks/use-api';

export function MyComponent() {
  const { data: products, isLoading } = useProducts({ maxPage: 20 });
  const { data: product } = useProduct(87);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return <div>{products?.products.length} products</div>;
}
```

---

## Caching

Duster uses two caching layers:

* Server-side cache: 5-minute TTL
* TanStack Query client cache: 1-minute TTL

Queries can be invalidated manually:

```typescript
queryClient.invalidateQueries({
  queryKey: ['store', 'products']
});
```

---

# Cart Management

```typescript
const cart = useCart();

cart.addItem(product, quantity);

cart.updateQuantity(productId, newQuantity);

cart.removeItem(productId);

cart.clearCart();

const total = cart.getTotal();

const count = cart.getItemCount();
```

Changes are automatically persisted to localStorage.

---

# Customize Duster

Duster is intended to be modified.

You can change:

* Colors
* Typography
* Homepage
* Navigation
* Product cards
* Product pages
* Animations
* Store layout
* Category presentation
* Branding
* Checkout presentation

The Tip4Serv API integration can remain unchanged while you completely rebuild the visual layer.

This is the main advantage of using Tip4Serv as a **headless e-commerce backend**.

---

# UI / UX

## Default Duster Design

The included Duster design uses a dark gaming-oriented interface with neon accents.

Default palette:

* **Primary:** Lime green `#d4ff00`
* **Secondary:** Cyan `#00e5ff`
* **Accent:** Purple `#9945ff`
* **Background:** Charcoal `#0a0a0f`

Available utilities include:

```css
.glow-primary
.gradient-primary
.grid-pattern
```

Duster is mobile-first and responsive:

* Mobile: 1 column
* Tablet: 2 columns
* Desktop: 3–4 columns

---

# Performance

Duster uses:

1. Next.js automatic code splitting
2. Next.js image optimization
3. Server-side API caching
4. Client-side TanStack Query caching
5. Lazy loading
6. Stale-while-revalidate patterns

---

# Security

When building your own storefront, follow these principles:

1. Never expose `TIP4SERV_API_KEY` to the browser.
2. Never commit `.env.local`.
3. Proxy authenticated API requests through your backend.
4. Validate user input before checkout.
5. Validate API responses.
6. Keep dependencies updated.

Duster provides a reference implementation of this architecture.

---

# Troubleshooting

## "API Key is required"

Check `.env.local`:

```env
TIP4SERV_API_KEY=eyJ0eXAi...
```

Generate an API key:

👉 https://tip4serv.com/dashboard/api-keys

---

## Products Are Not Showing

Verify:

* Your API key is valid
* The API key belongs to the correct Tip4Serv store
* Products are configured in your Tip4Serv dashboard

---

## Checkout Fields Are Incorrect

Required identifiers are dynamically retrieved from Tip4Serv according to the products in the cart.

Check the checkout identifiers request in your browser DevTools and verify the product configuration inside Tip4Serv.

---

## Cart Is Not Persisting

Check whether localStorage is available:

```javascript
console.log(localStorage.getItem('duster-theme-cart'));
```

---

# Production

Run type checking:

```bash
npm run type-check
```

Build:

```bash
npm run build
```

Start:

```bash
npm start
```

Duster can be deployed to platforms supporting Next.js applications, including Vercel and other Node.js hosting providers.

---

# Build Something Different

Duster is only one example of what can be built with the Tip4Serv API.

You could use the same API to build:

* A Minecraft server store
* A Palworld server store
* A Rust server store
* A Discord membership website
* A digital download marketplace
* A creator store
* A VIP membership platform
* A completely custom gaming marketplace

The frontend technology is also your choice.

While Duster uses Next.js, the Tip4Serv API can be integrated into other frameworks and applications.

👉 **[Read the Tip4Serv API Documentation](https://tip4serv.gitbook.io/tip4serv-api)**

---

# Contributing

Contributions, improvements and new ideas are welcome.

You can:

* Fork the repository
* Open an issue
* Submit a pull request
* Build your own storefront based on Duster

If you build something interesting using the Tip4Serv API, we'd love to see it.

---

# ⭐ Support the Project

If Duster helped you build your custom storefront, consider giving the repository a **GitHub Star**.

It helps other developers discover the project and the Tip4Serv API.

---

# License

This project is provided as an open-source reference implementation for building custom storefronts with Tip4Serv.

See the repository license for details.

---

# Resources

* **Tip4Serv:** https://tip4serv.com
* **Create a Store:** https://tip4serv.com/register
* **Tip4Serv API:** https://tip4serv.gitbook.io/tip4serv-api
* **API Keys:** https://tip4serv.com/dashboard/api-keys
* **Live Duster Demo:** https://duster-theme.vercel.app/
* **Next.js Documentation:** https://nextjs.org/docs
* **Tailwind CSS:** https://tailwindcss.com/docs

---

## About Tip4Serv

**Tip4Serv is a commerce and monetization platform for gaming communities, digital products and online memberships.**

Developers can use the Tip4Serv API to build completely custom storefronts while Tip4Serv provides the underlying products, checkout, payments and delivery infrastructure.

### Build the frontend you want. Let Tip4Serv handle the commerce.

👉 **[Start building with Tip4Serv](https://tip4serv.com/register)**
👉 **[Explore the API](https://tip4serv.gitbook.io/tip4serv-api)**
