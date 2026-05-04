# ROADMAP

## 1) Multi-product e-commerce migration
- Move from single landing-offer model to catalog model.
- Add product listing/search/filter pages and product detail pages.
- Support active/inactive products and inventory visibility.

## 2) Product database schema direction
- Add `Product` model (slug, title, description, status, base price, media).
- Add `ProductVariant` model (size/color/etc, sku, price override, stock).
- Add `Category` and product-category relation.
- Add soft-delete/archive fields for operational safety.

## 3) Cart + order item model direction
- Introduce `Cart`, `CartItem`, `OrderItem` tables.
- Keep snapshot fields in `OrderItem` (name, sku, unit price) for historical accuracy.
- Add tax/shipping/discount fields at order level and item level.
- Preserve server-side amount calculation as source of truth.

## 4) Admin product management
- Product CRUD (title, variant, media, status).
- Stock management and low-stock alerts.
- Pricing rules and campaign toggles.
- Admin audit logs for destructive actions.

## 5) SEO roadmap
- Product/category metadata strategy (title, description, canonical).
- Structured data (Product, Offer, FAQ, Breadcrumb schema).
- Sitemap and robots hardening.
- Indexation monitoring with Search Console.

## 6) GEO roadmap (Generative Engine Optimization)
- Build clean entity pages (brand, product, category, policy) with factual consistency.
- Publish machine-readable structured data and trustworthy citations.
- Improve content freshness and versioning signals.

## 7) AEO roadmap (Answer Engine Optimization)
- Add concise Q&A blocks for user intents (delivery, pricing, return, quality).
- Standardize answer snippets near conversion sections.
- Create high-confidence policy pages that support direct-answer retrieval.

## 8) Local SEO roadmap
- Dedicated Bangladesh geo signals (location/service areas in structured content).
- Google Business Profile consistency (NAP alignment).
- Location-oriented landing/support content for major cities.

## 9) CRO roadmap
- Funnel instrumentation (view product -> add to cart -> checkout submit -> paid).
- A/B tests for CTA hierarchy, trust blocks, and checkout friction.
- Recovery loops (abandon flow nudges, WhatsApp fallback, urgency honesty checks).

## 10) EEAT and trust improvements
- Real business identity pages (about, contact, policy transparency).
- Clear refund/replacement policy with SLA.
- Verified testimonials/media proof workflows.
- Operational trust marks with verifiable details.

## 11) Production hardening
- Move from in-memory rate limit to Redis/distributed limiter.
- Add centralized structured logging and monitoring.
- Add DB backup automation and restore drills.
- Evaluate migration from SQLite to Postgres for scale.
- Add CI gates for lint/build/typecheck + smoke tests.
