# Specification

## Summary
**Goal:** Build a mobile-first link-in-bio storefront with per-profile slug URLs, an authenticated admin panel to manage profile/products, product ordering, and basic click statistics.

**Planned changes:**
- Public storefront page with profile header (avatar/logo, display name, bio) and a product list with prominent CTA buttons opening product links in a new tab.
- Slug-based routing for storefronts (e.g., `/:slug`) with a friendly “Profile not found” state.
- Authenticated Admin Panel (Internet Identity) to edit profile settings (avatar/logo, name, bio, slug, WhatsApp/Instagram/YouTube) and manage products.
- Product CRUD with fields: name, Kiwify product link (URL), image (upload or external URL), optional price, optional tag label.
- Drag-and-drop ordering of products in admin and persisted ordering on the public storefront.
- Click stats tracking: total profile visits/clicks (with basic per-session debounce) and per-product click counts; display stats in admin.
- Storefront “extra” actions: WhatsApp, Instagram, YouTube buttons (when configured) and Share action (Web Share API with clipboard fallback + confirmation).
- Client-side QR code generation for the storefront URL with a QR view/modal and a way to save/download.
- Premium minimalist UI with dark + neon default theme and an optional light mode toggle (persisted locally); responsive, mobile-first layout with high-contrast CTAs.
- Onboarding/empty states and owner-only seeded demo data creation option for first-time setup.
- Motoko backend (single actor) with persistence for profiles (by owner and by slug), products (including order), and click metrics; enforce slug uniqueness and authorization rules (owner-only writes, public reads/click increments).

**User-visible outcome:** Visitors can open a short `/:slug` storefront to view a profile and tap big product buttons (plus social/share/QR actions), while the owner can log in to an admin panel to configure the profile, add/edit/delete/reorder products, and view click stats.
