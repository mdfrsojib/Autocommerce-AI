Build "AutoCommerce AI — From Conversation to Delivery, Fully Automated by AI": a production-grade, AI-native, Bangla-English bilingual social commerce operating system for Bangladeshi home-based Facebook/WhatsApp sellers. Build the COMPLETE app in one pass, with no placeholders, no lorem ipsum, and no dead buttons. Every page must work with seeded demo data and every route listed below must be publicly reachable WITHOUT login.

## 1. PROBLEM & VISION
Real case study: a university student runs a Facebook clothing business. Flow today: Facebook Ads → customer messages → 20 human moderators → manual confirmation → WhatsApp group → owner retypes every order into the courier website → COD collected → finances tracked by hand. Result: high moderator cost, duplicate/lost orders, typing errors, no financial visibility, and an owner with no time to study.
Vision: AI agents replace repetitive moderator work. Customer chats in Bangla/Banglish/English → AI answers from the real catalog → extracts the order → asks for missing info → customer confirms → order auto-created with a unique ID → courier auto-booked → tracking sent → COD reconciled → profit dashboard. Humans handle only exceptions.
Users: Seller/Owner (admin), Moderator (exception handler), Reseller (sells for commission), Customer (orders and tracks).

## 2. TECH STACK
React + Vite + TypeScript + Tailwind + shadcn/ui + lucide icons + Recharts + React Router. Supabase (Postgres, Auth, Storage, Edge Functions, Row Level Security). AI: the built-in Lovable AI Gateway with Google Gemini (gemini-2.5-flash), called ONLY from Supabase Edge Functions, never from the browser. Fonts: Inter + Hind Siliguri (Bangla). Mobile-first, because sellers work from phones. Currency is BDT (৳), timezone Asia/Dhaka, Bangladeshi phone validation /^01[3-9]\d{8}$/.
Global language toggle (বাংলা / English) in the header via an i18n dictionary covering all UI strings; default English UI, with full Bangla support in the AI chat.

## 3. DATA MODEL (Supabase, with RLS on every table)
- shops(id, name, owner_id, default_courier, delivery_charge_inside_dhaka=80, outside_dhaka=130, settings jsonb)
- profiles(id, shop_id, full_name, role enum: owner|moderator|reseller|customer)
- products(id, shop_id, sku, name_en, name_bn, description, category, cost_price, sell_price, image_url, active)
- product_variants(id, product_id, color, size, stock_qty, low_stock_threshold=5)
- customers(id, shop_id, name, phone, address, district, area, channel, total_orders, total_returns, risk_score 0-100, memory jsonb, created_at)
- conversations(id, shop_id, customer_id, channel enum: messenger|whatsapp|web|live, status enum: ai_active|needs_human|closed, language, last_message_at)
- messages(id, conversation_id, sender enum: customer|ai|human, content, extracted jsonb, created_at)
- orders(id, order_code text unique "AC-1001" from a sequence, shop_id, customer_id, conversation_id, reseller_id nullable, channel, status enum: draft|awaiting_confirmation|confirmed|booked|picked|in_transit|delivered|returned|cancelled, payment_method enum: cod|bkash|nagad, payment_status enum: unpaid|cod_pending|collected|settled|refunded, subtotal, delivery_charge, discount, total, cogs, courier, tracking_id, courier_consignment_id, idempotency_key unique, duplicate_of nullable, ai_confidence, created_at, confirmed_at)
- order_items(id, order_id, variant_id, qty, unit_price, unit_cost)
- courier_bookings(id, order_id, courier, request jsonb, response jsonb, status, attempts, last_error, idempotency_key unique)
- payments_ledger(id, order_id, type enum: expected|cod_collected|courier_fee|settled|refund|expense|reseller_commission, amount, reference, created_at)
- resellers(id, shop_id, name, phone, commission_pct, referral_code, balance)
- live_sessions(id, shop_id, title, status, started_at) and live_comments(id, session_id, commenter, comment, parsed jsonb, order_id)
- knowledge_base(id, shop_id, type enum: faq|policy|delivery_zone|tone, title, content)
- automation_rules(id, shop_id, name, trigger, condition jsonb, action, enabled)
- ai_agent_runs(id, agent_name, input, output, tool_calls jsonb, confidence, latency_ms, tokens, status, human_override, created_at)
- audit_logs(id, actor_type enum: user|ai_agent|system, actor_name, action, entity, entity_id, before jsonb, after jsonb, created_at). Make it append-only: no update or delete policies.
- consents(id, customer_id, type, granted, created_at)

## 4. MULTI-AGENT AI ARCHITECTURE (Edge Functions + tool calling)
Implement an orchestrator edge function `agent-router` that routes each event to specialized agents. Every agent run is logged to ai_agent_runs and audit_logs. Agents use strict JSON schemas (Gemini tool/function calling) and NEVER invent prices, stock, or delivery charges: these come only from database tools.
1. Sales Agent: converses in the customer's language (Bangla, Banglish, or English), answers product questions using tools `search_products`, `check_stock`, `get_delivery_charge(district)`, `get_kb(topic)`, recommends alternatives when out of stock, and keeps a polite Bangladeshi tone ("জি ভাইয়া/আপু").
2. Order Extraction Agent: turns unstructured text such as "ভাই কালো ২টা টিশার্ট L সাইজ, নাম রাকিব, সাভার ঢাকা, 017XXXXXXXX" into JSON {customer_name, phone, product, color, size, qty, address, district, payment_method, confidence per field}. It detects missing fields and generates the follow-up question in the same language. Bangla digits (০-৯) are normalized to Latin.
3. Validation & Fraud Agent: validates phone and address, checks stock, detects duplicates (same phone + same variant within 24h, or fuzzy name/address match) and sets duplicate_of, then computes customer risk_score from return history, and flags high-risk COD orders for human review.
4. Fulfillment Agent: after the customer replies "Confirm/কনফার্ম/হ্যাঁ", creates the order transactionally (decrements stock, generates the order_code, writes ledger "expected"), then books the courier through the courier adapter using the idempotency_key (no double booking), retries with exponential backoff up to 3 times, saves tracking_id, and sends the confirmation and tracking link to the customer.
5. Finance Agent: on status changes writes ledger entries (cod_collected, courier_fee, settled, refund, reseller_commission) and computes Expected Revenue vs Collected COD vs Settled vs Pending-with-courier, plus net profit = revenue − COGS − courier fees − returns − commissions − expenses.
6. Content Agent: from a product (and an optional uploaded image) generates Facebook/Instagram posts in Bangla + English with hashtags, price, CTA, and 3 variants (casual, premium, offer), plus live-selling scripts.
7. Insights Agent: produces a daily Bangla/English business summary covering best sellers, low stock, return-prone areas, best posting hours, and the reorder suggestion with reasoning.
8. Support Escalation: if confidence < 0.7, the customer is angry, a refund/dispute comes up, or the customer types "human/মানুষ", set the conversation to needs_human, notify moderators, and stop AI auto-replies.

MEMORY: short-term memory is the last 20 messages of the conversation; long-term memory is customers.memory jsonb (preferred size, color, address, language, past orders, notes), summarized by the AI after each order and reused so returning customers are greeted by name and asked "আগের ঠিকানায় পাঠাবো?" ("Send to your previous address?").
KNOWLEDGE BASE: seeded FAQs (return policy, delivery time 1-2 days inside Dhaka and 3-5 days outside, payment options, size chart), delivery zones, and brand tone. The Sales Agent retrieves from it, and the seller edits it in /admin/knowledge.

## 5. INTEGRATIONS (adapter pattern, honest "Sandbox / Live-ready" labels)
- Courier adapter interface `CourierProvider {createOrder, bulkCreate, getStatus, cancel}` with SteadfastProvider (real endpoint format: POST /create_order with invoice, recipient_name, recipient_phone, recipient_address, cod_amount, note; Api-Key/Secret-Key headers) and PathaoProvider (OAuth token + create order). If no credentials are set in Settings, use MockCourierProvider, which returns realistic consignment IDs and tracking codes and simulates status progression (booked→picked→in_transit→delivered, 10% returned) through a "Simulate courier webhook" button. Show a "SANDBOX" badge clearly. Provide a webhook endpoint `courier-webhook` for status updates.
- Messenger & WhatsApp: build edge functions `meta-webhook` (with GET verify token + POST receive) that pass messages to the agent-router, documented as Live-ready pending Meta App Review. For the demo, build a realistic **Omnichannel Inbox Simulator** where judges can type as a customer on a Messenger-styled or WhatsApp-styled chat and watch the agents respond live.
- Google Sheets: one-click "Export to Excel/CSV" (all orders with order_code, customer, phone, items, total, courier, tracking, status, payment status) works immediately, plus a "Google Sheets Sync" settings card (service-account JSON + sheet ID) that appends rows through an edge function when configured; show "Not connected" otherwise.
- bKash/Nagad: manual transaction-ID entry with verification status (simulated), clearly labeled.

## 6. PAGES & ROUTES (all must exist; public routes need no login)
Public marketing + demo:
- `/` Landing: hero (Bangla + English), the problem (20 moderators story), a workflow animation, features, before/after metrics, CTA buttons "Try Seller Demo" → /demo-admin and "Try Customer Demo" → /demo-user.
- `/demo-user` Customer experience without login: a chat with the AI Sales Agent (Messenger/WhatsApp skin toggle), product catalog, cart, guided order with confirmation summary card (items, delivery charge, total, COD), then an order success screen with the order_code and tracking link.
- `/track` and `/track/:orderCode` public tracking: status timeline, courier, tracking ID, ETA, masked phone.
- `/shop` public storefront with product grid and reseller referral support (?ref=CODE).
- `/demo-admin` auto-signs into a seeded demo seller account (or uses a read-write demo session) and lands on the dashboard. Show a banner: "Demo mode, data resets daily".
Seller app (`/app/...`, also reachable through demo-admin):
- Dashboard: KPIs (today's orders, revenue, AI-handled %, moderator hours saved, pending COD, return rate), charts (orders by channel, 14-day revenue, top products), and the AI Insights card.
- Inbox: all conversations, filters (AI active / needs human), takeover button, and AI-extracted order panel beside each chat.
- Orders: table with search, filters, bulk select → "Send to Courier", duplicate warnings, status badges, order detail drawer with full timeline and audit trail.
- Paste-to-Order: paste any WhatsApp group message (or several) → AI extracts multiple orders at once → review grid → create. This replaces the moderator WhatsApp group workflow.
- Live Selling: start a session, paste or simulate live comments (e.g. "AC12 L 2ta", "দাম কত?"), AI parses intent and creates draft orders, and auto-reply suggestions appear.
- Inventory: products, variants, stock, low-stock alerts, AI reorder suggestions, CSV import.
- Courier: bookings, failed/retry queue, bulk booking, status sync, courier comparison.
- Finance: Expected vs Collected vs Settled vs Pending-with-courier cards, per-order P&L, expenses entry, COD reconciliation table (upload courier settlement CSV → auto-match by tracking ID → mismatches flagged), and monthly profit chart.
- Resellers: list, commission %, referral link, orders, earnings, payouts. There is also a `/reseller` portal view for a demo reseller.
- AI Content Studio: generate posts and live scripts, with copy buttons.
- Customers: profiles, memory, risk score, order history.
- Automations: toggleable rules (e.g. "Auto-book courier when confirmed", "Notify on low stock", "Flag COD orders over ৳5000 from new customers", "Daily summary at 9 PM").
- AI Agents: list of agents with status, run count, average confidence, latency, last runs, and the prompt/system instructions of each (transparent).
- Knowledge Base editor, Settings (shop, delivery charges, couriers, API keys stored in Supabase secrets, team & roles).
Governance (PUBLIC, no login, beautifully designed, using live or seeded data):
- `/admin` Admin console overview: tenants/shops, users and roles (RBAC matrix), system health, agent status, feature flags, and a link into the demo admin.
- `/data` Data governance: full schema diagram (table list with fields), data dictionary, data flow diagram, retention policy (messages 180 days, orders 7 years for accounting), PII classification, export/delete-my-data request form, and data sovereignty statement: seller owns all data, data stored in a chosen Supabase region, no customer data used to train models, one-click full export (JSON/CSV).
- `/security` Security: RLS policies per role, auth model, secrets handling (keys only in edge functions), phone/address masking for moderators, rate limiting, prompt-injection defenses (customer text treated as data, tools allow-listed, price/stock never from the LLM), idempotency for courier calls, OWASP checklist, and incident response.
- `/architecture` Interactive system architecture: diagrams (channels → agent-router → agents → tools → Supabase → courier/sheets adapters), sequence diagram for conversation→delivery, agent catalog, and tech stack.
- `/audit` Live audit log viewer from audit_logs (filter by actor: AI agent / human / system), AI decision log from ai_agent_runs with inputs, outputs, confidence, and human overrides, plus CSV export.
- `/presentation` 10-slide web presentation (keyboard arrows): problem, user story, solution, live demo flow, AI agents, impact, governance, roadmap.
- `/pitchdeck` investor pitch deck: problem, market (millions of F-commerce sellers in Bangladesh), solution, product, business model (Free / ৳999 Pro / ৳2,999 Business monthly + per-order fee), competition, traction plan, go-to-market, team, ask.
- `/docs` Documentation: quick start, user guide per role, API/webhook reference, integration setup (Steadfast, Pathao, Meta, Google Sheets), FAQ.
- `/prompt` shows this full master prompt verbatim with a copy button.
- `/responsible-ai` Responsible AI: principles, human-in-the-loop rules, bias & language fairness (Bangla/Banglish parity), transparency (AI-generated label on every AI message), consent, limitations.
A persistent footer on every public page links to all governance routes.

## 7. RESPONSIBLE AI & SAFETY RULES (enforce in code)
- Every AI message is labeled "🤖 AI Assistant", and customers can request a human at any time.
- An order is only created after explicit customer confirmation; record consent with a timestamp.
- The LLM never sets prices, stock, discounts, or charges. The backend calculates all money.
- Low-confidence extractions (< 0.7) or high-risk orders go to a human queue instead of auto-booking.
- PII is masked for moderator and reseller roles (01712***789) and full PII is visible to the owner only.
- Prompt-injection guard: system prompts state that customer text is untrusted, and tool outputs are validated with zod.
- All AI and human actions are written to the append-only audit_logs.

## 8. SEED DATA (realistic, Bangladeshi)
Shop "Rakib Fashion House" (Dhaka). 12 products (T-shirts, polo, panjabi, hoodie, joggers, caps, three-piece) with BN/EN names, cost and sell prices, sizes S-XXL, colors, and stock (a few low). 40 customers with Bangladeshi names across Dhaka, Savar, Gazipur, Chattogram, Sylhet, Rajshahi, Khulna. 60 orders across all statuses and channels over the last 14 days, with tracking IDs, ledger entries, 3 duplicates flagged, 5 returns. 8 conversations (Bangla, Banglish, English), 2 needing a human. 3 resellers. 1 live session with 15 comments. 10 KB entries, 5 automation rules, 100+ audit logs, 50 agent runs. Demo accounts: owner@demo.com, moderator@demo.com, reseller@demo.com (password demo1234), shown on /demo-admin.

## 9. IMPACT METRICS (computed and shown on dashboard & pitch)
Moderator hours saved = AI-handled conversations × 6 min. Cost saved vs 20 moderators (৳12,000/month each). Average order processing time (manual ~8 min vs AI ~30 sec). Duplicate orders prevented. Courier entry time saved.

## 10. UX & QUALITY BAR
Modern, clean, trustworthy design (primary emerald/green + deep navy, with subtle Bangladeshi accents), dark mode, skeleton loaders, empty states, toast notifications, responsive tables that become cards on mobile, accessible (ARIA, contrast, keyboard). Sidebar navigation in the app with grouped sections, plus breadcrumbs. Error boundaries; every edge function has try/catch and user-friendly Bangla/English errors. TypeScript strict and zod validation on all forms. Realtime updates (Supabase Realtime) for inbox and orders.

## 11. ACCEPTANCE TEST (the app must pass this end to end)
In /demo-user type: "ভাই কালো টিশার্ট আছে? XL ২টা লাগবে" → AI confirms stock and price from the database → asks for name, phone, address → user replies "Rahim, 01712345678, Savar Dhaka" → AI shows summary (2 × ৳600 = ৳1,200 + ৳80 delivery = ৳1,280, COD) → user types "Confirm" → order AC-10xx created, stock decremented, courier (sandbox) booked, tracking ID shown, ledger entries written, audit logs written → the order appears instantly in /demo-admin Orders and Dashboard → /track/AC-10xx shows the timeline → /audit shows each agent step. Typing the same order again triggers a duplicate warning.

Build everything now, seed the database, deploy, and make sure all routes work publicly: /, /demo-user, /demo-admin, /app, /admin, /data, /security, /architecture, /presentation, /pitchdeck, /audit, /docs, /prompt, /responsible-ai, /track, /shop, /reseller.
