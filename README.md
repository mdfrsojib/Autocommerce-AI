# AutoCommerce AI

**From Customer Conversation to Successful Delivery — Powered by AI.**

AutoCommerce AI is a bilingual (Bangla / Banglish / English) social-commerce operating system built for Bangladeshi home-based Facebook and WhatsApp sellers.

## Core Capabilities
- **8 Specialized AI Agents:** Sales, Order Extraction (with Bangla digit normalization), Validation & Duplicate Detection, Fulfillment, Finance, Marketing Content, Business Insights, and Support Escalation.
- **Zero Financial Hallucination:** Prices, stock, and delivery charges (৳80 inside Dhaka, ৳130 outside Dhaka) are calculated strictly by backend code.
- **Atomic Stock & Idempotent Courier Booking:** Prevents negative stock, double order creation, and duplicate Steadfast/Pathao parcel bookings.
- **12 Seller Modules:** Dashboard, Omnichannel Inbox, Orders, Paste-to-Order, Live Selling Assistant, Inventory, Courier, Financial & COD Reconciliation, Resellers, AI Content Studio, Customers, Automations, Knowledge Base.
- **Public Governance & Demo Routes:** `/`, `/demo-user`, `/demo-admin`, `/app`, `/track`, `/shop`, `/reseller`, `/admin`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/audit`, `/docs`, `/prompt`, `/responsible-ai`.

## Quick Start
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Verification
```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## External Integrations (Honest Sandbox vs. Live)
- **Steadfast & Pathao Couriers:** Run in Sandbox mode out of the box; set `STEADFAST_API_KEY`/`STEADFAST_SECRET_KEY` or `PATHAO_CLIENT_ID` for live API calls.
- **Meta Messenger & WhatsApp Cloud API:** Webhook `/api/webhooks/meta` is ready; requires Meta App Review tokens.
- **Google Gemini:** Set `GEMINI_API_KEY` for live LLM polishing; deterministic Bangla/Banglish NLP fallback works out of the box.
- **Supabase:** Complete PostgreSQL schema + RLS + atomic order transaction in `supabase/migrations/001_initial_schema.sql`.
