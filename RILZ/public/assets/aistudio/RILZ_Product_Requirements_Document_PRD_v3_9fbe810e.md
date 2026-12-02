# RILZ — Product Requirements Document (PRD)

**Product:** RILZ — The Complete AI Fashion Business Platform  
**Document type:** Product Requirements Document  
**Version:** 1.0  
**Status:** Product definition / implementation baseline  
**Language:** English  
**Product category:** Multi-tenant SaaS, women’s fashion marketplace, e-commerce, and AI fashion platform  
**Primary audiences:** Product, UX/UI, frontend, backend, AI/ML, QA, DevOps, business, and academic evaluation teams

---

## Document Purpose and Source of Truth

This PRD consolidates the complete requirements in the supplied **RILZ Graduation Project Document** and incorporates the additional product and interface requirements supplied by the project owner.

- Requirements originating in the supplied project document are retained and organized below.
- Additional requirements supplied by the project owner are integrated into the relevant product modules.
- Where implementation details were not specified, this PRD marks them as **TBD**, **proposed**, or **subject to market/provider validation** rather than presenting assumptions as approved decisions.
- The competitor review is based on publicly available company and product information. It is not a claim about competitors’ private systems or internal architecture.

This document is intended to guide product design, implementation, testing, and acceptance. It does not replace jurisdiction-specific legal review, payment-provider approval, shipping-provider selection, or detailed technical design.

## 1. Executive Summary

RILZ is a multi-tenant Software-as-a-Service (SaaS) platform focused on women’s fashion. It combines a multi-store fashion shopping experience with tools for store creation and operations, inventory and order management, customer relationship management, fashion design, AI-assisted content creation, virtual try-on, styling recommendations, smart sizing, visual search, and business intelligence.

The platform serves four broad audiences:

1. **Shoppers / Customers** who discover fashion products, browse stores, save favorites, shop, track purchases, and use AI fashion services.
2. **Store Owners and Store Staff** who create and operate independent online stores, manage products, stock, orders, customers, and marketing.
3. **Designers and Workshop Managers** who create fashion concepts, manage design projects, measurements, and tailoring workflows.
4. **Platform Owner / Super Admin** who manages tenants, plans, subscriptions, platform settings, AI consumption, commissions, and support.

The public RILZ experience will provide a unified fashion marketplace with a distinctive homepage, persistent navigation, category discovery, independent store pages, accessories discovery, customer account features, and a persistent bottom navigation bar. It will also include a configurable animated female AI assistant and an interactive 3D fashion presentation on the homepage.

The product is intended to become a commercially viable SaaS platform with recurring subscription revenue, optional AI credit packages, optional marketplace commissions, and enterprise services.

### 1.1 Product Principles

- Fashion-first, women-focused discovery and shopping.
- A coherent marketplace experience while preserving each store’s independent identity.
- Store data isolation enforced by backend and database controls, not merely by frontend visibility.
- AI features must be transparent about limitations, cost, status, consent, and data retention.
- Arabic, English, and French support, with correct RTL behavior for Arabic and LTR behavior for English and French.
- Responsive, accessible, and understandable interfaces.
- A modular foundation that can be delivered incrementally as an MVP and expanded safely.

## 2. Product Vision, Goals, and Value Proposition

### 2.1 Vision

To become a unified digital platform that helps the women’s fashion industry sell, design, market, and manage operations through e-commerce and artificial intelligence.

### 2.2 Product Goals

- Enable a fashion business to create an independent online store without building a commerce system from scratch.
- Provide store owners with product, variant, inventory, order, staff, customer, and reporting tools.
- Provide shoppers with personalized discovery, smart search, recommendations, favorites, and virtual try-on when available.
- Provide AI tools for fashion design concepts and product marketing content.
- Help designers and workshops manage design concepts, tailoring requests, and measurement information.
- Generate recurring revenue through subscriptions, AI credits, optional commissions, and enterprise services.
- Establish a scalable architecture that can support future applications, services, languages, currencies, and markets.

### 2.3 Value Proposition by Audience

| Audience | Value delivered |
|---|---|
| Store Owner | Ready-to-configure storefront, operational management, intelligent marketing, and decision-support analytics. |
| Store Staff | Role-based access to assigned operational tasks such as orders, inventory, or customer service. |
| Designer / Workshop | AI-assisted design concepts, design project management, tailoring workflows, and measurement records. |
| Customer | Fashion discovery, store choice, personalized recommendations, optional digital wardrobe, favorites, purchase history, and virtual try-on when available. |
| Platform Owner | Centralized management of stores, plans, subscriptions, AI consumption, commissions, revenue, and support. |

### 2.4 Business Model

Potential revenue streams:

- Monthly and annual store subscriptions.
- Additional AI credit packages.
- Optional commission on transactions completed through the platform marketplace.
- Enterprise plans and custom integrations.
- Optional services such as custom domains and advanced marketing tools.

Final prices, credit costs, commission rates, plan limits, and payment terms must be established after market research and provider-cost analysis.

## 3. Stakeholders, User Types, and Access

### 3.1 User Types

| User type | Description | Main capabilities |
|---|---|---|
| Platform Owner / Super Admin | Owner and global administrator of RILZ. | Manage tenants, plans, subscriptions, payments, commissions, settings, consumption, and support. |
| Store Owner | Owner of an independent online store. | Configure store, manage catalog, inventory, orders, staff, customers, marketing, and reports. |
| Store Staff | Store employee with assigned permissions. | Perform permitted operational tasks such as order handling, stock updates, or customer service. |
| Designer | Fashion designer. | Manage designs, collections, design requests, and AI-generated concepts. |
| Workshop Manager | Manager of a tailoring or fashion workshop. | Manage tailoring orders, production stages, schedules, and measurements. |
| Customer | Shopper using the marketplace or an individual store. | Browse, search, save favorites, add to cart, purchase, review, and use eligible AI features. |
| Guest | Unauthenticated visitor. | Browse and search public content; cannot perform account-dependent or transactional interactions until signing in. |
| Support Agent | Support team member. | Handle support tickets and complaints within restricted permissions. |

### 3.2 Authentication and Account Types

The product owner specifies four account types for registration/login. The supplied requirements explicitly define Guest and Store Creator, while the complete remaining account taxonomy requires confirmation.

- **Guest:** Can browse the website and search. Cannot interact with protected features or complete account-dependent actions without signing in.
- **E-commerce Store Creator / Store Owner:** Can register, create a store, configure its details, add products and variants, and operate the store according to subscription and permissions.
- **Customer:** Can maintain an account, manage favorites and cart, purchase products, view purchase history, submit reviews, and manage preferences.
- **Designer / Workshop account:** Supports design and tailoring workflows. Whether this is a separate registration type or a role assigned to an existing account is configurable and must be confirmed during detailed design.

A user may have memberships in one or more stores, with a role and permissions per store. A designer or workshop may be linked to a store or operate independently, depending on the business model.

### 3.3 Roles and Permissions

- Roles and permissions must be configurable.
- Enforce role-based access control (RBAC).
- A user must not access another tenant’s private data unless explicitly authorized by platform-level permissions.
- Store staff permissions must be limited to assigned responsibilities.
- Sensitive administrative and financial actions must be logged.
- A Super Admin can manage platform-wide resources and settings.

## 4. Product Scope and Information Architecture

### 4.1 Main Public Website Navigation

The public website must provide a consistent global navigation system.

#### 4.1.1 Top Navigation Bar

The homepage top bar must include the following items:

1. Home
2. Stores
3. Create a Store
4. Women
5. Accessories
6. About

A search field must appear on the same horizontal navigation area, close to these navigation items. A Settings button must appear to the right of the search field.

The layout must be responsive. On narrow screens, the navigation may collapse into a mobile navigation pattern, but all destinations and actions must remain accessible.

#### 4.1.2 Persistent Bottom Navigation Bar

A bottom navigation bar must be present throughout the website, including when the user navigates to another page.

It must contain:

- **Heart icon — Favorites:** Opens the user’s saved/liked products.
- **Shopping bag/cart icon — My Purchases:** Opens the shopping cart and purchase-related area, including current cart contents and recent purchases/order details.
- **Person icon — My Account:** Opens the account area when authenticated; otherwise provides sign-in and registration entry points.

The bottom navigation must remain available across public, category, store, product, and account pages, subject to responsive layout and accessibility requirements. It must not obscure page content, checkout controls, or mobile device safe areas.

### 4.2 Homepage

The homepage is the primary discovery and entry point for the RILZ marketplace.

It must include:

- The global top navigation bar.
- The persistent bottom navigation bar.
- A prominent search experience.
- Main category and store discovery entry points.
- An interactive 3D fashion/clothing presentation.
- A product feed containing a variety of products from different stores.
- Access to the AI assistant and settings.
- Responsive layouts for desktop, tablet, and mobile.

#### 4.2.1 Interactive 3D Fashion Presentation

A 3D clothing or fashion object presentation must appear below the main navigation/category area on the homepage.

- The 3D object must respond smoothly to mouse movement.
- Motion must feel soft and fluid rather than abrupt.
- Interaction must not make the page difficult to scroll or use.
- The feature must have a suitable touch interaction or graceful static/fallback presentation on devices without pointer input.
- The 3D asset must be optimized for loading and performance.
- Reduced-motion preferences must be respected.
- The product team must define the initial 3D asset, interaction limits, and fallback behavior during design.

#### 4.2.2 Marketplace Product Feed

Below the 3D presentation, the homepage must show a varied selection of products from other stores on the platform.

- Products must link to their product detail pages and identify their originating store.
- Product availability and price must be current.
- The feed may be ordered by merchandising rules, recency, relevance, popularity, or recommendations.
- Recommendations must not show unavailable products as purchasable.
- The initial MVP ranking strategy may be rule-based; AI personalization can be added when sufficient consented data exists.

### 4.3 Stores Directory

Selecting **Stores** from the top navigation opens a directory of stores created on RILZ.

Requirements:

- Display published and eligible stores.
- Provide a visually attractive store listing/card layout.
- Each store card must link to a separate store page.
- A store page must have its own storefront presentation and identity.
- Store identity may include name, logo, colors, banners, and other configured branding.
- Store pages must show the store’s products and relevant categories.
- Store visibility must respect publication status and platform moderation rules.
- The directory may support search, sorting, and filtering as the marketplace grows.

### 4.4 Independent Storefront Pages

Each store must have a distinct storefront experience.

A store storefront must support:

- Store name, logo, colors, and banners.
- Store-specific homepage and product collections.
- Store categories.
- Product detail pages.
- Search and filters.
- Store policies, shipping, returns, contact, and other configured information.
- Customer cart and checkout flows according to marketplace/tenant checkout rules.
- Store-specific reviews and customer-facing information where enabled.

Each store’s content and operational data must be isolated from other tenants.

### 4.5 Women’s Fashion Section

When the user selects **Women**, the top navigation must expose a women’s fashion navigation/sub-navigation containing:

- Women
- Dresses
- Abayas
- Everyday Clothing
- Evening Wear
- Categories / Filters

The Categories / Filters area must expose the following filter dimensions:

- Colors
- Sizes
- Materials / Fabrics
- Style
- Length
- Price range

Requirements:

- Filters must work together and update the displayed product results.
- The selected filters must be visible and removable.
- The UI must show an appropriate empty state when no products match.
- Filter values must be derived from available catalog attributes where possible.
- Size and measurement labels must be localized.
- Price filtering must respect the active currency and price representation.
- Category navigation and filters must work on desktop and mobile.

The general storefront catalog must also support filtering by product type, price, size, color, occasion, and brand where those attributes are available.

### 4.6 Accessories Section

Selecting **Accessories** opens a dedicated accessories interface/page.

The initial accessories navigation must include:

- Accessories
- Watch
- Necklace
- Earrings
- Details

The **Details** area must include the following options:

- Evening
- Outing
- Crown
- Wreath
- Color
- Specify Details

“Specify Details” must allow the shopper to narrow the accessories selection using the available product attributes or a text/detail selection pattern defined by UX design.

The product catalog must support accessory-specific attributes and categories. The exact taxonomy, including whether “Crown” and “Wreath” are separate product categories or occasion/style attributes, must be finalized during catalog modeling without removing the requested options.

### 4.7 Create a Store

Selecting **Create a Store** opens the store creation experience.

The section must include:

- A primary store creation landing page.
- A clear store setup flow.
- Store identity and configuration.
- Product/category setup.
- Product creation and merchandise selection.
- Store preview before publication.
- Store publication checks.
- Guidance for the store owner through initial setup.

The complete store onboarding journey is detailed in Section 8.

### 4.8 About Page

The About page must explain RILZ, its purpose, fashion focus, marketplace model, and AI-enabled capabilities. Content must be manageable and localized.

### 4.9 Settings

The Settings button, positioned to the right of the search field in the top navigation, must open the settings interface.

At minimum, settings must provide:

1. **Light / Dark Mode:** Allow the user to select light or dark appearance. The selected preference should persist for the user or session according to authentication state.
2. **AI Assistant Character Creator:** Allow the user to create and customize the female AI assistant described in Section 11.

Additional account, language, accessibility, and privacy settings may be exposed here or in the account area.

### 4.1 Global Visual Design Language: Rounded, Capsule-Based UI

The entire RILZ website and customer-facing digital experience must follow a consistent **rounded, capsule-based visual design language**. The interface should feel soft, friendly, modern, elegant, and fashion-oriented rather than sharp, rigid, or heavily angular.

#### 4.1.1 Brand Color Palette and Distribution

The RILZ interface must use the following approved brand palette as its primary visual color system:

| Role | Color name | HEX value | Target visual share | Primary usage |
|---|---|---|---:|---|
| Primary | Beige | `#FFEFD2` | 60% | Main page backgrounds, large surfaces, and dominant light-theme areas. |
| Secondary | Pink | `#FE9EC7` | 30% | Secondary surfaces, selected navigation states, highlights, and supporting brand elements. |
| Tertiary / Button accent | Sand | `#DED6C1` | 10% | Buttons and compact interactive accents, including button fills where appropriate. |

Color distribution requirements:

- The 60/30/10 ratio is the overall visual composition guideline for the brand experience, not a requirement to calculate exact pixel percentages on every individual page.
- Beige (`#FFEFD2`) must be the dominant brand color, pink (`#FE9EC7`) the supporting color, and sand (`#DED6C1`) the restrained accent/button color.
- Use the palette consistently across the public marketplace, store storefronts, customer account, seller dashboard, designer/workshop interfaces, AI tools, and Super Admin interface. Store owners may configure their own storefront brand identity within platform-defined design and accessibility constraints; this must not alter RILZ platform chrome or dashboards.
- Define centralized design tokens/CSS variables for the three colors and their semantic roles. Components must reference tokens rather than duplicating raw HEX values.
- Define complementary text, border, surface, hover, pressed, selected, disabled, focus, success, warning, and error colors. These supporting semantic colors must not replace or redefine the three approved brand colors.
- Ensure readable text and control contrast against beige, pink, and sand. Do not assume that white or dark text automatically passes contrast requirements; verify foreground/background combinations during design and accessibility testing.
- In the dark theme, preserve the identity and semantic roles of the approved palette while introducing tested dark surfaces and accessible foreground colors. The 60/30/10 ratio may be adapted for dark surfaces while retaining the same brand color identity.
- Button states must remain distinguishable without relying on color alone, and keyboard focus indicators must be clearly visible.

#### Design principles

- **Capsule-first shapes:** Use pill-shaped or fully rounded forms as the default treatment for buttons, chips, filters, search fields, navigation items, badges, tabs, and other compact interactive elements.
- **Rounded containers:** Cards, product tiles, image frames, panels, modal dialogs, drawers, and content sections should use generous, consistent corner radii.
- **Consistent geometry:** Establish a shared radius scale and apply it consistently across the storefront, marketplace, customer account, seller dashboard, admin interfaces, and AI tools. Avoid mixing unrelated corner styles.
- **Soft visual hierarchy:** Use spacing, subtle borders, restrained shadows, and clear typography to distinguish content and interaction states instead of relying on sharp outlines or dense decoration.
- **Fashion-led elegance:** The rounded style must support a polished fashion-commerce aesthetic. It should remain clean and premium, not childish, overly playful, or visually cluttered.
- **Responsive behavior:** Rounded components must adapt gracefully to mobile, tablet, and desktop layouts without reducing usability or content density.
- **Accessibility:** Rounded styling must not compromise readable text, sufficient contrast, visible focus states, touch target sizes, or clear disabled, selected, loading, and error states.

#### Component-level requirements

| UI element | Required visual treatment |
|---|---|
| Primary and secondary buttons | Pill-shaped / capsule form with consistent height and horizontal padding. |
| Search bars and text inputs | Rounded capsule or generously rounded rectangle, depending on field length and content. |
| Category and filter chips | Fully rounded pill chips with clear selected and unselected states. |
| Bottom navigation | Rounded active indicator and capsule-style selected state; the navigation bar itself may use a softly rounded container. |
| Product cards and store cards | Rounded card corners with consistent image clipping and spacing. |
| Product images and media previews | Rounded image frames; preserve the product's visual clarity and aspect ratio. |
| Badges, labels, and status indicators | Compact pill-shaped labels with legible text and accessible color contrast. |
| Tabs and segmented controls | Rounded capsule-style group with a clearly visible active segment. |
| Dialogs, drawers, and popovers | Softly rounded corners with consistent spacing and clear dismissal controls. |
| Floating AI assistant controls | Rounded or circular form that visually belongs to the same design system. |

#### Design-system and implementation requirements

- Define reusable design tokens for corner radii, spacing, component heights, borders, shadows, and focus states.
- Provide shared UI components so the capsule-based style remains consistent across all RILZ modules.
- Use a documented radius scale, including a full-pill radius for capsule components and larger rounded radii for cards and panels.
- Apply the same design language in both light and dark themes; theme changes may alter colors and elevation, but must not change the overall rounded visual identity.
- Support both LTR and RTL layouts. The capsule-based styling must remain visually balanced in Arabic, English, and French.
- Document component variants and interaction states in the design system before implementation.
- Avoid sharp-cornered controls or inconsistent radius values unless a specific usability or content requirement justifies the exception.

**Acceptance criteria:** All major pages and reusable components across the RILZ website use the shared rounded/capsule design system. Buttons, inputs, chips, tabs, navigation states, cards, and overlays have consistent corner treatments in light and dark themes and in both RTL and LTR layouts.

### 4.10 Language Selection and Full-Site Localization

RILZ must support three complete interface languages:

- **Arabic** — right-to-left (RTL).
- **English** — left-to-right (LTR).
- **French** — left-to-right (LTR).

French is a first-class, fully supported language across the entire product, not a partial translation or a homepage-only option.

Requirements:

- Provide a visible language selector in the global interface, accessible on desktop and mobile. The selector must allow users to switch between Arabic, English, and French.
- Apply the selected language consistently across the public marketplace, category and product pages, independent storefronts, registration and authentication, checkout, customer account, seller dashboard, designer/workshop tools, AI tools, Super Admin, settings, and support interfaces.
- Localize navigation labels, buttons, forms, field labels, validation messages, empty states, tooltips, dialogs, system errors, transactional emails, notifications, invoices/receipts where applicable, and help content.
- Translate platform-managed static content and provide localized content fields for store-managed content where translations are supplied. Do not silently machine-translate seller content without an explicit product decision.
- Support French accents and special characters throughout search, forms, storage, exports, and generated content.
- Ensure Arabic uses RTL layout and English/French use LTR layout. Direction changes must update page structure, alignment, navigation placement, and directional icons where appropriate; non-directional icons must not be unnecessarily mirrored.
- Persist the user's language preference across sessions for authenticated users and use a suitable persisted/session preference for guests. Define a documented fallback when a requested translation is unavailable.
- Format dates, numbers, and currencies according to the active locale while preserving the store's configured currency and business settings.
- Ensure language switching does not clear the user's cart, current page, filters, or other in-progress state wherever technically feasible.
- Localize SEO metadata, page titles, descriptions, and URL strategy for public pages. The exact localized URL structure is subject to technical design.
- All new features and future modules must be localization-ready and must not hard-code user-facing strings in a single language.

**Acceptance criteria:** A user can switch the complete RILZ experience among Arabic, English, and French. All core user journeys are available in French, French pages render LTR correctly, and switching language preserves the user's current context wherever feasible.

## 5. Catalog, Product, and Category Management

### 5.1 Product Management

Store owners and authorized staff must be able to:

- Create, edit, archive, and manage products.
- Add multiple product images and video.
- Write product descriptions and care information.
- Assign categories and tags.
- Define SKU and optional barcode.
- Set base prices, sale prices, and sale validity dates.
- Connect products to inventory and warehouses.
- Manage product publication status.
- Import and export products through CSV in an advanced phase.

### 5.2 Product Variants

Products must support variants such as:

- Color.
- Size.
- Material/fabric.
- Other store-defined attributes where appropriate.

Each variant must be independently identifiable and inventory-managed. Variant-level SKU and pricing must be supported where needed.

### 5.3 Product Detail Page

A product detail page must show, where available:

- Product images and video.
- Product name and description.
- Price and sale price.
- Available colors and sizes.
- Material/fabric details.
- Size information and care instructions.
- Stock/availability.
- Store identity.
- Reviews and ratings.
- Delivery/return information.
- Add-to-cart action.
- Add-to-favorites action.
- AI try-on entry point when available and enabled.
- Related or alternative products.

The system must preserve a product snapshot in order records so later catalog changes do not rewrite historical purchases.

## 6. Search, Discovery, and Recommendations

### 6.1 Search

The global search field must support product and store discovery. Search results must respect publication status, tenant visibility, and product availability.

The catalog search must support text search and structured filters. Search technology may begin with PostgreSQL search and move to a specialized engine when justified.

### 6.2 Visual Search

Customers may upload an image to search for similar products.

- Extract visual characteristics such as color, pattern, and garment type when supported by the model.
- Return similar products from the actual platform catalog.
- Respect product visibility and availability.
- Validate uploaded file type, size, and suitability.
- Apply consent, retention, and deletion rules to uploaded images.

### 6.3 Recommendations

Recommendations may use:

- Customer preferences.
- Permitted browsing and purchase behavior.
- Product attributes.
- Availability and variant stock.
- Store and category context.

Only real, available platform products may be presented as purchasable recommendations. Alternative products should be offered when a requested color or size is unavailable. The customer must be able to modify preferences, and privacy settings must be respected.

## 7. Customer Shopping Features

### 7.1 Guest Browsing

Guests can browse public pages and search. Guests cannot use protected interactions or complete account-dependent actions without signing in.

When a guest attempts a protected action, the system must explain that authentication is required and provide a clear sign-in/registration path. The intended behavior for preserving a guest cart or favorites after sign-in should be defined during implementation.

### 7.2 Favorites / Wishlist

The heart icon in the persistent bottom bar opens the customer’s favorites.

- Customers can add and remove products from favorites.
- The favorites view must show saved products and their store identity.
- Product availability and price should be refreshed.
- Unavailable products must be clearly identified and must not be presented as currently purchasable.
- Favorites require authentication. Guests may be prompted to sign in when attempting to save an item.

### 7.3 Cart and My Purchases

The shopping bag/cart icon in the persistent bottom bar opens the cart and purchase-related area.

The area must include:

- Items currently in the cart.
- Product/variant details and quantities.
- Unit price, discounts, and totals.
- Quantity update and item removal.
- Stock validation.
- Checkout entry point.
- Recent purchases / order history details.
- Order status and relevant purchase information.

The exact information architecture between “active cart” and “past purchases” may use tabs or separate views, but both must be reachable from the bottom navigation’s shopping bag/cart entry.

### 7.4 Checkout

Checkout must support:

- Product and quantity review.
- Customer contact details.
- Delivery address selection or entry.
- Shipping method selection.
- Applicable shipping fees, taxes, and discounts.
- Payment method selection.
- Final total review.
- Order confirmation.

The system must verify stock before confirming the order and apply the configured stock reservation policy.

### 7.5 Customer Account

Selecting the person icon opens **My Account**.

- If authenticated, show the customer’s account area.
- If unauthenticated, show sign-in and registration options.
- Account information includes contact details, addresses, optional measurements, and style preferences.
- Customers can view order history, favorites, reviews, and communication preferences.
- Customers can manage marketing consent and request data deletion.
- Customers can update their profile and security settings.

### 7.6 Reviews and Ratings

Customers may review eligible products according to platform rules. Reviews must be associated with the relevant customer, product, and tenant. Moderation and abuse controls must be defined.

## 8. Store Creation, Seller Experience, and Store Operations

### 8.1 Store Onboarding Journey

1. Store owner opens the registration page and creates an account.
2. Store owner enters store name, URL/slug, language, currency, and business country.
3. Store owner selects a plan or starts a trial if one is offered.
4. Store owner enters store details and shipping/return policies.
5. Store owner adds the first product, variants, images, and inventory.
6. Store owner previews the storefront.
7. The system runs required setup/publication checks.
8. The store owner publishes the store after successful checks.

### 8.2 Store Setup

Each store must support configuration of:

- Store name.
- Logo.
- Brand colors.
- Banner imagery.
- Subdomain/slug.
- Language.
- Currency.
- Tax settings.
- Shipping settings.
- Store policies.
- Contact information.
- Publication status.

Subdomain/slug availability must be checked, and duplicates must be prevented.

### 8.3 Seller Dashboard

The store owner dashboard must provide access to:

- Store profile and appearance.
- Product catalog and variants.
- Inventory and warehouses.
- Orders, returns, and refunds.
- Customer records and CRM.
- Staff and role permissions.
- Marketing and promotions.
- Sales and inventory reports.
- Subscription and AI credit usage.
- Store settings and policies.

Staff must only see and use the modules permitted by their assigned roles.

### 8.4 Inventory Management

- Track inventory quantities per product variant, not only per product.
- Support stock receipts, issues, adjustments, and warehouse transfers.
- Configure reorder thresholds and low-stock alerts.
- Reserve stock when an order is created according to the defined policy.
- Release reserved stock when an order is cancelled according to the policy.
- Maintain an audit history of each adjustment, including actor, date, and reason.

### 8.5 Orders and Sales Management

Order statuses:

- New.
- Confirmed.
- Preparing.
- Shipped.
- Completed.
- Cancelled.
- Returned.

Order management must include:

- Products and quantities.
- Discounts.
- Taxes.
- Shipping fees.
- Order total.
- Invoice/receipt generation and PDF export.
- Exchange and return handling.
- Refund management.
- Customer and store notifications when order status changes.
- Manual orders entered by authorized store staff.

### 8.6 Customer Relationship Management (CRM)

Customer profiles within a store may include:

- Contact details.
- Addresses.
- Optional measurements.
- Style preferences.
- Order history.
- Favorites.
- Reviews.
- Communication history.
- Customer groups and marketing segments where permitted.
- Internal notes that are not visible to the customer.
- Marketing-message consent and data-deletion requests.

## 9. Accessories and Fashion-Specific Catalog Requirements

The platform must accommodate the women’s fashion taxonomy and accessory details described in Sections 4.5 and 4.6.

Catalog attributes should be flexible enough to support store-specific product characteristics while maintaining standardized marketplace filters where possible.

At minimum, the platform-wide fashion catalog must support:

- Garment/product category.
- Color.
- Size.
- Material/fabric.
- Style.
- Length.
- Occasion.
- Price.
- Brand/store.
- Availability.

Accessory-specific browsing must support watches, necklaces, earrings, evening use, outings, crowns, wreaths, colors, and additional specified details.

## 10. AI Platform and Intelligent Services

AI capabilities must be implemented as independent services behind APIs. Each AI request must have a recorded status, usage, cost, and output reference. Usage limits and content review must be supported.

### 10.1 AI Virtual Try-On

**Purpose:** Allow a customer to upload an appropriate image, select a clothing product, and receive a generated image that approximates how the item may look on the customer.

Requirements:

- Obtain explicit consent before image processing.
- Explain the purpose, use, and retention period of uploaded images.
- Validate file type, size, quality, and suitability.
- Allow selection of a product and a clear reference image of the garment.
- Submit the task through an intermediary service to a suitable virtual try-on model provider.
- Display processing status.
- Display the result with a clear notice that it is a simulation, not a guarantee of fit, measurements, fabric behavior, or exact appearance.
- Delete images according to the retention policy.
- Provide an immediate deletion option for the customer.
- Do not use customer images to train models without separate, explicit consent.
- Consider making this capability available in a paid plan because of its potentially high operating cost.

### 10.2 AI Personal Stylist

- Provide a guided conversation about occasion, taste, budget, and preferred colors.
- Recommend only real products available in platform stores when giving purchase recommendations.
- Explain why each item or outfit was recommended.
- Allow the customer to adjust preferences.
- Suggest combinations of items from the customer’s digital wardrobe and new products.
- Record feedback to improve recommendations while respecting privacy settings.

### 10.3 AI Fashion Designer

- Convert a text description into preliminary fashion concepts and visual designs.
- Generate color directions, seasonal collections, and mood boards.
- Convert a sketch or authorized visual reference into a digital concept when supported.
- Generate design variations.
- Save versions and notes.
- Export a design board and its information for human review.
- Clearly state that generated images are not production-ready patterns or precise manufacturing instructions. A designer must review and convert concepts into actual production specifications.

### 10.4 AI Smart Sizing

- Manual measurement entry must remain a reliable primary option.
- Support a size chart specific to each store or brand.
- Suggest a size based on customer measurements and the product’s size chart.
- Show confidence level and factors influencing the recommendation.
- Do not present measurements inferred from images as accurate or medical measurements.
- Validate inferred sizing through testing before making accuracy claims.

### 10.5 AI Fashion Content Studio

- Generate Arabic, English, and French product descriptions from product attributes.
- Suggest product titles, captions, and marketing hashtags.
- Suggest advertising image concepts and backgrounds.
- Generate marketing images from product images where provider terms permit.
- Generate short video scripts or storyboards.
- Treat video generation as optional.
- Require store review and approval before publishing AI-generated content. Do not publish automatically without approval.

### 10.6 AI Business Intelligence

- Sales dashboard by time period, category, and product.
- Demand forecasting when sufficient historical data exists.
- Identify slow-moving products and products at risk of running out.
- Suggest stock replenishment and show assumptions.
- Analyze discount and campaign performance.
- Explain metrics in natural language and allow users to inspect the underlying figures.

### 10.7 Visual Search and AI Recommendations

- Search for similar products using a customer-uploaded image.
- Extract visual features such as color, pattern, and garment type when supported.
- Recommend products based on permitted preferences and browsing behavior and current availability.
- Show alternatives when the requested size or color is unavailable.

### 10.8 AI Job Processing and Audit

- Long-running AI operations must be asynchronous.
- The initial API response should include a `job_id` and initial status.
- Clients must be able to poll job status or receive a notification on completion.
- Store job type, requesting user, tenant, input reference, output reference, status, cost, credit usage, and timestamps.
- Handle failures, retries, provider timeouts, and credit settlement consistently.
- Review generated content before publication.

## 11. AI Female Virtual Assistant and Character Creator

### 11.1 Purpose and Placement

RILZ must provide a small, attractive, animated female AI assistant that acts as a site-wide helper.

The assistant must be available throughout the website and visually integrated into the interface. The requested signature behavior is for the character to appear as though she is sitting on the top navigation bar. She may also appear contextually from behind clothing or other page elements.

### 11.2 Character Customization

The Settings interface must allow the user to create and customize the assistant by selecting:

- Character name.
- Character color / appearance color.
- Height.
- Eye color.
- Clothing / outfit customization.

The exact meaning of “character color” (for example, hair color, outfit palette, or overall visual theme) must be clarified in UX design. The interface should make the selected attribute explicit.

### 11.3 Animation and Interaction

- The assistant must have a small, charming animated visual style.
- The assistant may sit on the top navigation bar as a signature site element.
- The assistant may emerge from behind clothing or other suitable visual elements.
- Animation should be smooth, lightweight, and non-disruptive.
- The assistant must remain usable across pages.
- It must not block search, navigation, product actions, or essential content.
- It must support keyboard and assistive-technology access through an accessible interaction control.
- Reduced-motion preferences must be respected.
- Provide a static or reduced-animation fallback when needed.
- The assistant’s visual presence must not be confused with a human customer-support agent.

### 11.4 Assistant Capabilities

The assistant is intended to help across the whole site. Its exact conversational capabilities should be configured by product scope and may include:

- Helping users navigate categories and stores.
- Explaining how to use site features.
- Helping customers discover products.
- Handing off to the AI Personal Stylist for fashion advice.
- Guiding store creators through store setup.
- Explaining AI feature availability and usage limits.

It must respect user permissions and must not expose private store, customer, or account data to unauthorized users.

## 12. Fashion Design and Workshop Workflows

### 12.1 Designer Workspace

- Provide a design workspace for designers.
- Allow selection of garment type, occasion, style, colors, and constraints.
- Accept text descriptions and authorized reference images.
- Create an AI job and record credit consumption.
- Display generated results.
- Allow selection of a version and addition of edits/notes.
- Save the design within a collection or project.
- Export a summary for human review.

### 12.2 Design Projects

Design projects must be associated with a tenant and designer according to the configured business model. They must support title, status, and relevant saved outputs.

### 12.3 Workshop / Tailoring Management

Workshop Manager capabilities must include:

- Tailoring order management.
- Production stages.
- Schedules and due dates.
- Measurement records.
- Relevant customer/design references.

Detailed workflow statuses and measurement schema must be defined during implementation.

## 13. Marketing, Promotions, and Notifications

### 13.1 Marketing and Promotions

- Create percentage-based or fixed-value discount coupons.
- Create promotions limited by date, category, or product.
- Run campaigns only for customers who have consented to receive marketing.
- Generate shareable product and collection links.
- Report campaign performance and conversion rate when sufficient data exists.

### 13.2 Notifications

The platform must notify customers and relevant store users about important events, including order status changes and relevant account or operational events.

Notification records must include tenant context where applicable, recipient, channel, status, and payload. Supported channels/providers are subject to implementation and market requirements.

## 14. Payments, Shipping, Returns, and Refunds

### 14.1 Payment Integration

Build an independent integration layer that can support multiple payment gateways. No specific provider is assumed; provider selection depends on launch country, licensing, availability, fees, and privacy/security requirements.

Payment statuses:

- Unpaid.
- Awaiting confirmation.
- Paid.
- Failed.
- Refunded.

Requirements:

- Support cash on delivery as an optional method where permitted and enabled.
- Do not store sensitive bank-card data in the platform database.
- Record provider references and payment status.
- Make payment and order operations idempotent where required to prevent duplicate transactions.

### 14.2 Shipping

- Manage shipping zones, fees, and estimated delivery periods.
- Record tracking numbers.
- Record shipment status.
- Support multiple shipping providers through an integration layer.
- Provider choice is subject to launch-market validation.

### 14.3 Returns, Exchanges, and Refunds

- Support return and exchange workflows.
- Record return reasons and relevant order items.
- Manage refund status and references.
- Notify the customer and store about status changes.
- Apply configured store/platform policies and applicable legal requirements.

## 15. SaaS Plans, Subscriptions, Billing, and AI Credits

### 15.1 Subscription Plans

The initial proposed plan structure is:

| Plan | Target segment | Example configurable limits |
|---|---|---|
| Free | New store | Limited products, one or two users, limited trial AI tools. |
| Starter | Small store | More products and orders, basic reports, monthly AI credits. |
| Professional | Growing store | Team access, advanced reports, expanded AI tools, additional integrations. |
| Enterprise | Company or multi-store chain | Multiple branches, advanced permissions, API access, dedicated support and service terms. |

Prices, numerical limits, and usage thresholds must be set after market research and provider cost calculations.

### 15.2 AI Credits

- Each AI service must have a configurable credit cost.
- Reserve credits before a task begins.
- Settle actual usage after successful completion according to the credit policy.
- Release or return reserved credits when a task fails, according to a published policy.
- Record all credit movements in an append-only ledger that cannot be directly edited.
- Enforce daily and monthly usage limits.
- Show estimated cost before high-cost operations.
- Expose consumption and balances to users and administrators according to permissions.

### 15.3 Subscription and Billing Management

- Manage plans, subscriptions, billing periods, invoices, and status.
- Support monthly and annual billing where configured.
- Provide a current subscription view for store owners.
- Provide administrative tools for subscription management.
- Maintain records required for financial reconciliation.

## 16. Super Admin and Platform Operations

The Super Admin dashboard must provide centralized control over:

- All tenants/stores.
- Store status and moderation.
- Plans and subscription configuration.
- Payments and billing references.
- Optional marketplace commissions.
- AI usage, credit costs, and consumption.
- Platform-wide settings.
- Support operations.
- Reports covering sales, inventory, subscriptions, and usage.
- Sensitive administrative audit logs.

The platform owner must be able to manage stores, plans, subscriptions, consumption, commissions, and support. Super Admin access must be protected by strong authentication and strict authorization.

## 17. Data Model and Database Requirements

The initial architecture uses a shared database with logical tenant isolation. Every tenant-owned record must carry a `tenant_id` or be securely related to a tenant-scoped parent. Tenant isolation must be enforced in service logic and database query patterns, not only by hiding UI elements.

### 17.1 Core Entities

- Platform
- Tenant
- User
- Membership
- Role
- Permission
- Subscription
- Plan
- Usage Ledger

### 17.2 Initial Database Entity Inventory

The following is the initial entity list from the project definition. Final fields, constraints, indexes, and relationships must be established during ERD and schema design.

| Table | Proposed key fields | Purpose |
|---|---|---|
| `users` | `id`, `name`, `email`, `password_hash`, `status`, `created_at` | Global user accounts. |
| `tenants` | `id`, `name`, `slug`, `owner_user_id`, `status`, `default_locale`, `currency` | Independent stores. |
| `memberships` | `id`, `tenant_id`, `user_id`, `role_id`, `status` | User-to-store membership. |
| `roles` | `id`, `tenant_id`, `name` | Configurable roles. |
| `permissions` | `id`, `code`, `description` | Permission definitions. |
| `role_permissions` | `role_id`, `permission_id` | Role-permission mapping. |
| `store_settings` | `id`, `tenant_id`, `setting_key`, `setting_value` | Store configuration. |
| `categories` | `id`, `tenant_id`, `parent_id`, `name`, `slug` | Hierarchical categories. |
| `products` | `id`, `tenant_id`, `name`, `description`, `status`, `base_price` | Product records. |
| `product_variants` | `id`, `tenant_id`, `product_id`, `sku`, `size`, `color`, `price` | Product variants. |
| `product_media` | `id`, `tenant_id`, `product_id`, `file_key`, `media_type` | Product media. |
| `warehouses` | `id`, `tenant_id`, `name`, `location` | Store warehouses. |
| `inventory_items` | `id`, `tenant_id`, `warehouse_id`, `variant_id`, `quantity` | Variant-level inventory. |
| `inventory_movements` | `id`, `tenant_id`, `variant_id`, `movement_type`, `quantity`, `reference_id` | Inventory movement history. |
| `customers` | `id`, `tenant_id`, `name`, `email`, `phone` | Store customer profiles. |
| `addresses` | `id`, `customer_id`, `city`, `address_line`, `postal_code` | Delivery addresses. |
| `carts` | `id`, `tenant_id`, `customer_id`, `status` | Shopping carts. |
| `cart_items` | `id`, `cart_id`, `variant_id`, `quantity`, `unit_price` | Cart line items. |
| `orders` | `id`, `tenant_id`, `customer_id`, `order_number`, `status`, `total` | Orders. |
| `order_items` | `id`, `order_id`, `variant_id`, `product_snapshot`, `quantity`, `price` | Historical product snapshot and order lines. |
| `payments` | `id`, `tenant_id`, `order_id`, `provider`, `status`, `amount`, `reference` | Payment references and status; no sensitive card data. |
| `shipments` | `id`, `tenant_id`, `order_id`, `carrier`, `tracking_number`, `status` | Shipment tracking. |
| `subscriptions` | `id`, `tenant_id`, `plan_id`, `status`, `period_start`, `period_end` | Store subscriptions. |
| `plans` | `id`, `name`, `price`, `billing_period`, `limits_json` | Subscription plans. |
| `ai_usage_ledger` | `id`, `tenant_id`, `user_id`, `service`, `credits`, `cost`, `status` | AI usage accounting. |
| `ai_jobs` | `id`, `tenant_id`, `user_id`, `job_type`, `status`, `input_ref`, `output_ref` | AI job tracking. |
| `design_projects` | `id`, `tenant_id`, `designer_id`, `title`, `status` | Design projects. |
| `reviews` | `id`, `tenant_id`, `customer_id`, `product_id`, `rating`, `comment` | Product reviews. |
| `notifications` | `id`, `tenant_id`, `user_id`, `channel`, `status`, `payload` | Notifications. |
| `audit_logs` | `id`, `tenant_id`, `actor_id`, `action`, `entity`, `entity_id`, `created_at` | Audit history. |

### 17.3 Data Design Rules

- Use UUIDs or non-guessable identifiers.
- Add `created_at` and `updated_at` to appropriate entities.
- Use soft deletion where appropriate.
- Enforce unique slugs and SKUs within the relevant tenant scope.
- Index `tenant_id` together with commonly queried keys.
- Preserve product and price snapshots in `order_items`.
- Ensure every tenant-scoped query is constrained by tenant context.
- Define retention and deletion behavior for uploaded images and AI outputs.
- Extend the initial schema for favorites, assistant character preferences, customer preferences, and any additional entities required by the approved UX and technical design.

## 18. API Requirements

Use versioned REST APIs, for example `/api/v1`. Every endpoint must validate identity, authorization, and tenant scope.

### 18.1 Proposed API Routes

| Domain | Proposed routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` |
| Tenants | `POST /tenants`, `GET /tenants/current`, `PATCH /tenants/current` |
| Products | `GET /products`, `POST /products`, `GET /products/:id`, `PATCH /products/:id`, `DELETE /products/:id` |
| Inventory | `GET /inventory`, `POST /inventory/movements`, `GET /inventory/alerts` |
| Orders | `GET /orders`, `POST /orders`, `GET /orders/:id`, `PATCH /orders/:id/status` |
| Customers | `GET /customers`, `GET /customers/:id`, `PATCH /customers/:id` |
| Subscriptions | `GET /plans`, `POST /subscriptions`, `GET /subscriptions/current` |
| AI | `POST /ai/try-on`, `POST /ai/stylist`, `POST /ai/design`, `POST /ai/content`, `GET /ai/jobs/:id` |
| Analytics | `GET /analytics/sales`, `GET /analytics/products`, `GET /analytics/inventory` |
| Admin | `GET /admin/tenants`, `GET /admin/subscriptions`, `GET /admin/usage` |

Additional endpoints will be required for favorites, cart, checkout, store directory, store storefronts, accessory/category filters, customer profile, assistant preferences, notifications, returns, and settings. Exact route contracts must be defined in OpenAPI/Swagger.

### 18.2 API Behavior

- Long-running AI operations return a `job_id` and initial status.
- Clients can poll status or receive completion notifications.
- Financial and order-sensitive operations must support idempotency where appropriate.
- API documentation must describe authentication, authorization, validation, error responses, pagination, and tenant scope.

## 19. Technical Architecture

### 19.1 Proposed Technology Stack

| Layer | Proposed technology | Responsibility |
|---|---|---|
| Frontend | Next.js + React + TypeScript | Marketplace, storefronts, customer experience, and dashboards. |
| UI | Tailwind CSS + Component Library | Consistent responsive UI and RTL support. |
| Backend | NestJS + TypeScript | Business logic, APIs, and authorization. |
| AI Services | Python + FastAPI | Model/provider integration and AI task processing. |
| Database | PostgreSQL | Operational and relational data. |
| ORM | Prisma | Data models, migrations, and queries. |
| Cache / Queue | Redis + Queue Worker | Caching and background jobs. |
| File Storage | S3-compatible Object Storage | Product images, user files, and AI outputs. |
| Search | PostgreSQL Search initially; specialized engine when needed | Text search and filtering. |
| Deployment | Docker + CI/CD | Development, testing, and deployment environments. |
| Monitoring | Logs + Metrics + Error Tracking | Service health, performance, and usage monitoring. |

### 19.2 Architecture Approach

Begin with a well-structured **Modular Monolith** rather than splitting every capability into a separate microservice on day one. AI services and heavy background tasks may be separated as independent services where required by scale or operational needs.

### 19.3 Application Modules

- Identity & Access
- Tenants
- Catalog
- Inventory
- Cart & Checkout
- Orders
- Payments & Shipping
- CRM
- Subscriptions & Billing
- AI Gateway
- AI Jobs
- Analytics
- Notifications
- Support
- Audit

## 20. Security, Privacy, and Compliance

- Hash passwords using a strong algorithm such as Argon2id or appropriately configured bcrypt.
- Use HTTPS for all communications.
- Never expose API secrets in browser applications.
- Apply RBAC and validate `tenant_id` for every tenant-scoped operation.
- Apply rate limiting and protect login against repeated attempts.
- Validate uploaded files, including file type and size, and store them outside executable paths.
- Encrypt sensitive data and manage secrets through a Secret Manager or secure environment variables.
- Log sensitive administrative and financial operations without logging passwords or secrets.
- Provide a privacy policy and explicit consent when images are uploaded for AI processing.
- Define retention periods for images and results and support deletion/download as legally required.
- Do not use customer images to train models without separate explicit consent.
- Perform backups and periodically test restoration.
- Review data protection and image-rights requirements in each launch market.
- Minimize collection of personal measurements, appearance preferences, and images.
- Restrict access to personal data and explain the purpose for which it is collected.
- Do not use personal data beyond the declared purpose without an appropriate legal basis and required consent.

## 21. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Security | Encrypted communication, secure secrets, password protection, precise permissions, and audit trails. |
| Tenant isolation | Every tenant-owned query must validate `tenant_id` at service and database access layers. |
| Performance | Core pages must load quickly; use caching and image optimization. Establish measurable performance budgets during implementation. |
| Scalability | Allow independent services and workers to scale without rebuilding the entire system. |
| Availability | Monitor service health, maintain backups, and define recovery procedures. |
| Usability | Clear, responsive interfaces with helpful guidance and understandable errors. |
| Accessibility | Appropriate contrast, keyboard navigation, and field labels. |
| Internationalization | Full Arabic, English, and French support, RTL/LTR, and locale-aware currency/date formatting. |
| Maintainability | Layer separation, API documentation, automated tests, and consistent code standards. |
| Motion and animation | Smooth animations that do not obstruct use; respect reduced-motion preferences. |
| Responsive design | Support desktop, tablet, and mobile form factors. |

Specific service-level targets, browser support matrix, uptime objectives, and performance thresholds must be agreed before release.

## 22. Core User Journeys

### 22.1 Guest Browsing

1. Visitor opens the RILZ homepage.
2. Visitor browses categories, stores, and product feeds.
3. Visitor uses search and available filters.
4. Visitor opens a store or product page.
5. Visitor attempts an account-dependent action.
6. System requests sign-in or registration before allowing the protected action.

### 22.2 Customer Purchase

1. Customer enters a specific store or the public marketplace if enabled.
2. Customer searches and filters products.
3. Customer opens a product detail page.
4. Customer selects color, size, and quantity.
5. Customer uses virtual try-on if available and enabled.
6. Customer adds the product to the cart.
7. Customer enters or selects delivery details.
8. Customer selects shipping and payment methods.
9. Customer reviews and confirms the order.
10. System validates inventory, records the order, and sends notifications.

### 22.3 Store Registration

1. Store owner opens registration and creates an account.
2. Store owner enters store name, slug, language, currency, and country.
3. Store owner chooses a plan or eligible trial.
4. Store owner enters store details and shipping/return policies.
5. Store owner creates the first product, variants, images, and stock.
6. Store owner previews the storefront.
7. System validates required setup information.
8. Store owner publishes the store.

### 22.4 AI-Assisted Design

1. Designer opens the design workspace.
2. Designer chooses garment type, occasion, style, colors, and constraints.
3. Designer enters a description or attaches an authorized reference.
4. System creates an AI task and records credit usage.
5. System displays generated results.
6. Designer selects a version and adds edits or notes.
7. Designer saves the design in a collection/project and exports a review summary.

### 22.5 AI Virtual Try-On

1. Customer opens a product with virtual try-on enabled.
2. Customer reviews the consent and retention information.
3. Customer uploads an appropriate image.
4. System validates the image.
5. Customer starts the try-on task.
6. System creates an asynchronous AI job and reserves credits if applicable.
7. Customer sees processing status.
8. System displays the generated simulation and limitation notice.
9. Customer may delete the uploaded image/result according to the available controls.

### 22.6 Favorites and My Account

1. Customer selects the heart icon to view saved products.
2. Customer selects the person icon to open the account.
3. If unauthenticated, the system presents registration/sign-in.
4. If authenticated, the system displays profile, addresses, favorites, and purchase history.
5. Customer can update profile data and privacy/marketing preferences.

## 23. Functional Requirements Register

The following baseline requirements preserve the original project’s functional requirements and extend them with the additional public-site experience.

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Account registration, login, and password recovery. | High |
| FR-02 | Create an independent store and associate it with one or more owners. | High |
| FR-03 | Isolate tenant data and prevent cross-tenant access. | Critical |
| FR-04 | Manage products, variants, images, and categories. | High |
| FR-05 | Manage inventory movements and alerts. | High |
| FR-06 | Manage cart, orders, payment, and shipping. | High |
| FR-07 | Manage customers, addresses, favorites, and reviews. | Medium |
| FR-08 | Manage subscriptions, plans, and invoices. | High |
| FR-09 | Manage AI credit balances and usage records. | High |
| FR-10 | Run AI services asynchronously and track their status. | High |
| FR-11 | Provide a Super Admin dashboard. | High |
| FR-12 | Provide sales, inventory, and subscription reports. | High |
| FR-13 | Support Arabic, English, and French across the full product with RTL/LTR behavior and locale-aware formatting. | High |
| FR-39 | Provide a persistent language selector and fully localized French experience across all public, commerce, seller, admin, and AI interfaces. | High |
| FR-40 | Apply the approved RILZ brand palette: beige `#FFEFD2` (60%), pink `#FE9EC7` (30%), and sand `#DED6C1` (10%, button accent), using centralized design tokens. | High |
| FR-14 | Manage consent, privacy, and data deletion. | High |
| FR-15 | Maintain audit logs for sensitive administrative and financial events. | High |
| FR-16 | Provide the specified top navigation: Home, Stores, Create a Store, Women, Accessories, About, search, and Settings. | High |
| FR-17 | Keep the bottom navigation available across all website pages. | High |
| FR-18 | Provide Favorites, My Purchases/Cart, and My Account destinations in the bottom navigation. | High |
| FR-19 | Allow guests to browse/search but require authentication for protected interactions. | High |
| FR-20 | Provide the Women sub-navigation and requested fashion categories. | High |
| FR-21 | Provide women’s filters for color, size, material, style, length, and price range. | High |
| FR-22 | Provide a dedicated Accessories experience with the specified accessory and detail options. | High |
| FR-23 | Display created stores in a directory and open each store in a separate storefront experience. | High |
| FR-24 | Provide a store creation landing page and merchandise setup journey. | High |
| FR-25 | Provide light/dark mode settings. | Medium |
| FR-26 | Provide a configurable female AI assistant character with name, color, height, eye color, and clothing customization. | Medium |
| FR-27 | Provide a site-wide animated assistant with contextual, non-obstructive behavior. | Medium |
| FR-28 | Provide an interactive 3D fashion presentation on the homepage with smooth pointer response. | Medium |
| FR-29 | Show a varied marketplace product feed below the homepage 3D presentation. | High |
| FR-30 | Show current cart contents and recent purchases/order details through the shopping-bag destination. | High |
| FR-31 | Provide product favorites through the heart destination. | High |
| FR-32 | Route authenticated users to My Account and unauthenticated users to sign-in/registration. | High |
| FR-33 | Support independent store branding and configuration. | High |
| FR-34 | Support AI try-on, stylist, designer, smart sizing, content studio, business intelligence, and visual search as scoped services. | Medium / phased |
| FR-35 | Support marketing campaigns and consent-aware promotions. | Medium |
| FR-36 | Support payment/shipping integration abstractions and return/refund workflows. | High |
| FR-37 | Support role-based designer and workshop workflows. | Medium |
| FR-38 | Support store and platform analytics. | High |

Priorities are proposed delivery priorities and may be refined during MVP planning. “Medium / phased” does not mean the capability is removed from the product vision.

## 24. Acceptance Criteria

### 24.1 Navigation and Public Experience

- The top navigation displays all specified destinations and the search field, with Settings to the right of search on the desktop layout.
- The bottom navigation is available on all required website pages and does not cover essential content or controls.
- Selecting Women reveals Women, Dresses, Abayas, Everyday Clothing, Evening Wear, and Categories/Filters.
- The Women filter area includes color, size, material, style, length, and price range.
- Selecting Accessories opens a dedicated experience with Watch, Necklace, Earrings, and Details, including Evening, Outing, Crown, Wreath, Color, and Specify Details.
- Selecting Stores displays created/published stores and each store opens its own storefront.
- Selecting Create a Store opens the store creation and merchandise setup experience.
- The homepage displays the interactive 3D fashion presentation and a varied product feed below it.
- 3D interaction is smooth and has an appropriate fallback on devices without pointer interaction.
- Light/dark mode can be selected in Settings.
- The assistant character settings can save the specified character attributes.
- The assistant can be reached across the website without blocking primary interactions.
- The heart, shopping bag, and person icons open their defined destinations.
- An unauthenticated user can browse and search but is asked to authenticate before protected actions.

### 24.2 Commerce and Data

- A user from Store A cannot read or modify Store B records, including by manually changing a record ID.
- A store owner can create a product with two colors and three sizes, each with independent inventory.
- The system prevents an order quantity from exceeding available inventory according to the stock reservation policy.
- The purchase-time product price is preserved in the order after the catalog price changes.
- A customer can follow order status and receive notifications when it changes.
- A customer can access favorites and purchase history after authentication.
- Store policies, shipping settings, and returns are available in the storefront where configured.

### 24.3 AI and Credits

- AI credits are reserved and recorded for eligible tasks.
- AI jobs expose status and results.
- Failed AI jobs follow the configured credit release/refund policy.
- Virtual try-on requires explicit consent and displays a simulation limitation notice.
- Customers can request deletion of uploaded images according to the retention policy.
- AI-generated marketing content is not published without store approval.
- AI recommendations for purchase refer only to actual platform products.

### 24.4 Internationalization, Privacy, and Administration

- Arabic RTL and English/French LTR interfaces work without layout or icon-direction conflicts.
- The language selector switches the full product among Arabic, English, and French, including all core user journeys.
- French translations cover navigation, forms, validation, commerce flows, dashboards, notifications, and system feedback.
- The approved beige/pink/sand palette is applied consistently using shared design tokens, with accessible contrast and tested light/dark theme behavior.
- Customers can request deletion of their images or personal data according to policy.
- The Super Admin dashboard reports match the underlying test data.
- Sensitive actions create audit records.
- Payment card data is not stored in the platform database.

## 25. Testing Strategy

Required testing types:

- **Unit Testing:** Individual functions and services.
- **Integration Testing:** Module and database interactions.
- **API Testing:** Inputs, permissions, tenant scope, and responses.
- **End-to-End Testing:** Registration, store creation, browsing, cart, purchase, and order management.
- **Security Testing:** Tenant isolation, SQL injection, XSS, CSRF, and session management.
- **Performance Testing:** Expected load and critical page performance.
- **AI Evaluation:** Output quality, relevance, bias, latency, and cost.
- **Usability Testing:** Testing with representative users.
- **Accessibility Testing:** Keyboard use, labels, contrast, and motion preferences.
- **Responsive Testing:** Desktop, tablet, and mobile layouts.
- **Localization Testing:** Arabic, English, and French content coverage, locale formatting, language persistence, French accents, and RTL/LTR layout behavior.
- **Visual Design-System Testing:** Approved palette token usage, 60/30/10 visual balance, button states, color contrast, and light/dark theme consistency.

## 26. KPIs and Success Metrics

| KPI | Measurement |
|---|---|
| Active Stores | Stores with activity during the selected period. |
| MRR | Monthly recurring subscription revenue. |
| Subscription Churn | Percentage of subscriptions cancelled during a period. |
| GMV | Gross merchandise value sold through the platform, if marketplace transactions are enabled. |
| Conversion Rate | Visits that result in orders. |
| Average Order Value | Average value per order. |
| Inventory Accuracy | Agreement between recorded inventory and physical count. |
| AI Success Rate | Percentage of AI tasks completed successfully. |
| AI Cost per Task | Average cost by AI service/task type. |
| Response Time | API response time and AI task completion time. |
| Store Activation | Share of registered stores that complete setup and publish. |
| Search-to-Product Engagement | Search sessions that lead to product detail views or product actions. |
| Favorites Engagement | Use of favorites and subsequent product engagement. |
| Checkout Completion | Share of checkout starts that become confirmed orders. |
| Assistant Engagement | Usage of the assistant and successful completion of supported help journeys. |

Targets and measurement windows must be agreed after baseline instrumentation and MVP testing.

## 27. Risks, Constraints, and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| High image/video model costs | Increased operating costs. | Usage limits, credits, paid plans, and cost monitoring. |
| Weak virtual try-on output | Poor experience and unrealistic expectations. | Test multiple models and clearly label results as approximate. |
| Cross-tenant data leakage | Critical security risk. | Multi-layer isolation and tenant-isolation testing. |
| Inaccurate size recommendations | Returns and loss of trust. | Reliable size charts, manual measurements, and confidence disclosure. |
| Image/design rights disputes | Legal exposure. | Licensed assets, clear consent, and takedown procedures. |
| Excessive project scope | Delivery delays. | Define an MVP and defer advanced features in phases. |
| External provider outage | AI/payment feature disruption. | Independent integration layer, timeouts, retries, and alternative providers where possible. |
| Heavy 3D assets or animation | Slow pages and poor mobile experience. | Asset optimization, lazy loading, reduced-motion mode, and fallbacks. |
| Assistant obstructs navigation | Poor usability. | Constrain placement, provide dismissal/minimization, and test on responsive layouts. |
| Unclear marketplace/store checkout model | Operational and accounting complexity. | Define single-store versus multi-store cart/order behavior before implementation. |

## 28. Competitor Analysis: SHEIN and Trendyol

### 28.1 Scope and Method

This section compares RILZ with two requested competitors using publicly available company information, public shopping pages, and seller-facing materials reviewed for this document. It focuses on observable positioning, public shopping/category experience, and disclosed seller/marketplace capabilities.

It does **not** claim access to proprietary ranking algorithms, private seller dashboards, internal architecture, or non-public operating metrics. Competitor features and market availability change by country and over time; validate the target launch market before using this section for commercial decisions.

### 28.2 SHEIN — Public Positioning and Observable Strengths

SHEIN describes itself as a global online fashion and lifestyle business focused on broad selection, value, and responding to customer demand. Its public materials describe a technology-enabled, demand-driven/on-demand operating model and a broad fashion and lifestyle offering. Its marketplace also includes third-party sellers alongside SHEIN-related products in selected markets.

Public seller-facing materials promote seller onboarding, customizable storefronts, exposure through SHEIN channels, promotional tools, and seller support. These are relevant reference points for RILZ’s seller acquisition and enablement strategy.

**Observable/reference areas for RILZ:**

- Broad and frequently refreshed product discovery.
- Fashion-led category browsing.
- Product variety and value positioning.
- Customer-demand signals informing assortment and replenishment.
- Marketplace participation by third-party sellers in supported markets.
- Seller onboarding and promotional support.
- Regional/localized shopping experiences.

**Potential lessons:**

1. Make product discovery engaging and continuously refreshed.
2. Help stores understand demand and stock movement through clear analytics.
3. Reduce friction in store onboarding and product listing.
4. Provide sellers with practical promotional tools.
5. Make the experience relevant to local markets, language, and category preferences.

### 28.3 Trendyol — Public Positioning and Observable Strengths

Trendyol describes a broad marketplace spanning fashion and beauty as well as home, electronics, and other categories. Its public shopping navigation exposes extensive category hierarchies, including women’s clothing, dresses, accessories, watches, jewelry, and other fashion-related items.

Trendyol’s public company and sustainability information describes a marketplace ecosystem with a large number of business partners and seller tools, including an interface managed by sellers and campaign/advertising tools. Its public materials also describe logistics-related services in certain markets. Availability and operating terms vary by country.

**Observable/reference areas for RILZ:**

- Broad category taxonomy and deep subcategory navigation.
- Large marketplace and seller ecosystem.
- Seller-controlled product management.
- Campaign and advertising support for sellers.
- Integrated shopping journey across multiple categories.
- Logistics and delivery services in supported markets.
- Seller and partner enablement.

**Potential lessons:**

1. Design category navigation that scales without overwhelming the shopper.
2. Give sellers a clear operational workspace.
3. Treat seller growth tools and campaign management as important platform capabilities.
4. Make delivery, returns, and tracking understandable during shopping.
5. Build a consistent marketplace experience across stores and product categories.

### 28.4 Comparative Feature Matrix

| Dimension | SHEIN | Trendyol | RILZ product direction |
|---|---|---|---|
| Core positioning | Global fashion/lifestyle shopping with value and demand-responsive assortment. | Broad multi-category marketplace. | Women’s fashion-first AI-enabled multi-store platform. |
| Category discovery | Fashion-led, broad and frequently refreshed assortment. | Extensive category and subcategory navigation. | Dedicated Women and Accessories experiences with explicit fashion filters. |
| Marketplace | Third-party marketplace participation in supported markets alongside core business. | Established third-party seller marketplace. | Multi-tenant stores with independent storefronts and shared discovery. |
| Seller enablement | Public seller onboarding, exposure, promotional support, and seller assistance. | Seller tools, seller-managed interface, campaigns/advertising support. | Store creation, catalog, inventory, orders, CRM, marketing, subscriptions, AI tools. |
| Store identity | Seller/brand presence within the platform experience. | Seller listings and seller marketplace presence. | Dedicated, separately presented storefront for each store. |
| Fashion-specific AI | Public company materials describe technology and AI in operating processes; exact customer AI feature availability varies. | Public information reviewed here does not establish an equivalent complete AI fashion toolkit. | Virtual try-on, stylist, designer, smart sizing, content studio, visual search, and business intelligence. |
| AI character assistant | No equivalent configurable site-wide character is asserted in this review. | No equivalent configurable site-wide character is asserted in this review. | Configurable animated female assistant available across the website. |
| 3D homepage interaction | Not asserted as a defining capability in this review. | Not asserted as a defining capability in this review. | Interactive 3D fashion presentation with smooth pointer response. |
| Store operations | Seller/marketplace capabilities vary by program and region. | Seller-facing marketplace tools. | Full SaaS store operations, tenant isolation, inventory, staff roles, subscriptions, and analytics. |
| Monetization | Retail and marketplace business models; seller terms vary. | Marketplace commercial model; seller terms vary. | Store subscriptions, AI credits, optional commissions, and enterprise services. |

### 28.5 RILZ Differentiation Strategy

RILZ should not attempt to compete only on catalog size or discount depth. Its strongest proposed differentiation is the combination of:

1. **Fashion-first multi-store SaaS:** Independent stores with their own identity, operations, catalog, and storefront.
2. **AI tools for the fashion workflow:** Styling, design ideation, virtual try-on, smart sizing, content generation, visual search, and business intelligence.
3. **AI-enabled seller operations:** Product content generation, demand insights, stock alerts, and campaign analysis.
4. **Distinctive customer experience:** Persistent navigation, dedicated Women and Accessories journeys, interactive 3D fashion presentation, and a configurable animated female assistant.
5. **Store-owner empowerment:** Product, variant, inventory, order, CRM, staff, subscription, and analytics capabilities in one platform.
6. **Arabic/English/French and RTL/LTR:** Full localization as a core product requirement rather than a later cosmetic addition.

### 28.6 Competitive Risks and Strategic Recommendations

- Established marketplaces benefit from scale, customer awareness, assortment breadth, and logistics capabilities. RILZ should begin with a focused women’s fashion proposition and a strong seller experience.
- AI features can be expensive and may produce imperfect results. Launch them incrementally, measure quality and cost, and disclose limitations.
- A multi-store marketplace creates complex cart, checkout, returns, shipping, and settlement rules. Define whether a cart can contain items from multiple stores and how orders, shipping fees, refunds, and seller settlements are split.
- A visually distinctive homepage should not compromise performance, accessibility, or conversion.
- Seller acquisition requires a clear value proposition, low-friction onboarding, useful analytics, and transparent subscription/credit terms.
- Benchmark competitor pricing, delivery promises, returns, seller fees, and local availability again immediately before launch; these details are market- and time-dependent.

### 28.7 Public Reference Sources

- SHEIN Investor Relations: https://ir.sheingroup.com/
- SHEIN Group — Our Group / On-Demand Fashion: https://www.sheingroup.com/our-group
- SHEIN Marketplace seller information (EU): https://seller-eu.shein.com/
- Trendyol — Meet Us: https://www.trendyol.com/en/s/meet-us
- Trendyol — Public shopping categories: https://www.trendyol.com/en
- Trendyol Developer FAQ: https://developers.trendyol.com/v3.0/docs/4-frequently-asked-questions
- Trendyol Sustainability Report: https://cdn.dsmcdn.com/corpcomm/2025%20Sustainability%20Report.pdf

These sources are references for public positioning and capabilities, not a guarantee that every feature or commercial term is available in every country.

## 29. Delivery Roadmap and Phasing

The following sequence preserves the original project’s implementation logic while accounting for the new user-facing requirements.

| Phase | Scope / deliverables | Exit criteria |
|---|---|---|
| 0 — Discovery | Confirm users, journeys, scope, MVP, launch market, providers, and detailed requirements. | Requirements and MVP scope approved. |
| 1 — Foundation | Repository, database, authentication, tenants, permissions, localization, global navigation, and design system. | Login tests and tenant-isolation tests pass; core navigation is implemented. |
| 2 — Commerce | Catalog, variants, categories, filters, inventory, store pages, cart, orders, and test payment/shipping flows. | Complete test purchase journey works. |
| 3 — SaaS Operations | Store onboarding, subscriptions, plans, AI credits, seller dashboard, and Super Admin. | Store creation, subscription, and limit management are testable. |
| 4 — Customer Experience | Favorites, My Account, purchase history, Women and Accessories experiences, homepage feed, and responsive navigation. | Core customer journeys and acceptance criteria pass. |
| 5 — AI MVP | AI Stylist, content generation, initial design service, and virtual try-on through a suitable provider. | AI jobs, usage records, errors, cost, and quality can be measured. |
| 6 — Distinctive Experience | Configurable female assistant, assistant animation, and interactive 3D homepage presentation. | Performance, accessibility, and interaction tests pass. |
| 7 — Analytics | Sales, inventory, subscriptions, and initial business intelligence. | Reports reconcile with test data. |
| 8 — QA & Launch | Security, functional, performance, accessibility, documentation, deployment, and backup validation. | Final acceptance and launch checklist completed. |

**Implementation dependency:** Do not start with virtual try-on before establishing identity, products, media storage, background jobs, and usage accounting. The original project identifies virtual try-on as attractive but relatively costly and technically complex.

## 30. Team Workstreams and Responsibilities

| Team | Responsibilities | Deliverables |
|---|---|---|
| Team 1 — Frontend | Marketplace, customer pages, store dashboards, admin pages, responsive UI, RTL/LTR. | Integrated responsive frontend connected to APIs. |
| Team 2 — Backend Core | Authentication, tenants, permissions, products, orders, and inventory. | Documented backend services and unit tests. |
| Team 3 — AI Try-On & Vision | Virtual try-on, visual search, and image handling. | AI service integration, user workflow, and quality metrics. |
| Team 4 — AI Stylist & Design | Stylist, design generation, and content tools. | AI interfaces, conversation history, and saved outputs. |
| Team 5 — SaaS & Billing | Plans, subscriptions, credits, and Super Admin. | Testable subscription, billing, and usage workflows. |
| Team 6 — QA & DevOps | Testing, security, deployment, monitoring, and backups. | Test plan, test reports, and documented deployment. |

If the project team is smaller, workstreams may be combined, but each module must have a clear owner, measurable tasks, documented outputs, and an assessable contribution.

## 31. Final Project Deliverables

- This Product Requirements Document (PRD) and detailed Software Requirements Specification (SRS).
- Use Case, Activity, and Sequence diagrams.
- Entity Relationship Diagram (ERD) and documented database.
- System Architecture Diagram.
- Integrated, responsive frontend.
- Backend API with OpenAPI/Swagger documentation.
- At least one practically integrated AI module, with a plan for the remaining modules.
- Super Admin dashboard and SaaS subscription system.
- Automated tests and test reports.
- Docker deployment files and an example environment configuration without secrets.
- User guide and technical guide.
- Presentation for project evaluation.
- Demo video showing the core user journeys.

### 31.1 Suggested Academic Evaluation

| Evaluation area | Suggested weight |
|---|---:|
| Requirements analysis and engineering design | 15% |
| Implementation quality and core functionality | 25% |
| AI integration and quality measurement | 20% |
| Security, testing, and reliability | 15% |
| User experience and bilingual support | 10% |
| Documentation, presentation, and defense | 10% |
| Teamwork and project management | 5% |
| **Total** | **100%** |

## 32. Future Enhancements

- Dedicated iOS and Android applications.
- Multiple branches and warehouses for larger brands.
- Public marketplace expansion with multi-store commissions.
- Broader consent-based personalization.
- ERP and external accounting integrations.
- AR or advanced 3D clothing experiences when suitable 3D assets are available.
- Automated marketing campaigns and multi-channel content management.
- Additional languages, currencies, and markets.
- More advanced predictive analytics after sufficient data has accumulated.

## 33. Decisions and Open Questions

The following items require explicit product-owner or implementation-team decisions. They are intentionally not silently assumed.

1. **Four account types:** Confirm the fourth account type. The current source clearly defines Guest, Store Owner, Customer, Designer, Workshop Manager, Store Staff, Support Agent, and Super Admin as roles/user types, but does not define exactly four registration types.
2. **Marketplace checkout:** Can one cart contain products from multiple stores, or must checkout be store-specific?
3. **My Purchases destination:** Should the shopping-bag page use tabs for active cart and previous orders, or separate subpages?
4. **Assistant character color:** Does “color” mean hair color, clothing color, skin/overall palette, or another appearance property?
5. **Assistant behavior:** Which tasks must the assistant perform in the MVP, and which are later integrations with the AI Stylist or support?
6. **3D asset:** Who supplies or creates the initial 3D clothing asset, and which interaction controls are required on touch devices?
7. **Accessories taxonomy:** Are Crown and Wreath product categories, style filters, or occasion/detail values?
8. **Store approval:** Can stores publish immediately after setup, or must they be reviewed by Super Admin?
9. **Payments and shipping:** Which country is the first launch market, and which providers are approved there?
10. **Subscriptions and commissions:** What are the final plan prices, limits, trial rules, AI credit costs, and commission policy?
11. **Designer/workshop accounts:** Are these standalone registration types, store roles, or both?
12. **Localization:** Arabic, English, and French are required. Confirm whether any additional languages are needed after the first release.
13. **Returns policy:** Are returns governed by each store, the platform, or a combined policy?
14. **Guest cart/favorites:** Should guest selections be retained locally and merged after sign-in?

## 34. Technical Glossary

| Term | Definition |
|---|---|
| SaaS | Software as a Service. |
| Multi-Tenant | Architecture allowing multiple stores to use one system while keeping their data isolated. |
| Tenant | An independent store or workspace in the platform. |
| RBAC | Role-Based Access Control. |
| API | Application Programming Interface. |
| AI Credits | Accounting units used to measure AI service consumption. |
| Virtual Try-On | AI-generated simulation of clothing on a customer image. |
| ERP | Enterprise Resource Planning. |
| CRM | Customer Relationship Management. |
| MRR | Monthly Recurring Revenue. |
| ERD | Entity Relationship Diagram. |
| MVP | Minimum Viable Product. |
| SKU | Stock Keeping Unit, a product/variant identifier. |
| RTL / LTR | Right-to-Left / Left-to-Right text and layout direction. |
| GMV | Gross Merchandise Value. |
| CI/CD | Continuous Integration / Continuous Deployment. |

## 35. Executive Recommendation

RILZ is a broad graduation and commercial product concept combining web engineering, software architecture, databases, e-commerce, and artificial intelligence.

To deliver it successfully, the MVP should first establish:

- Multi-tenant foundations and tenant isolation.
- User identity, roles, and permissions.
- Store creation and independent storefronts.
- Product catalog, variants, and inventory.
- Cart, orders, and a testable checkout flow.
- Subscription foundations and Super Admin.
- Arabic/English/French support and the required navigation.
- Core customer account, favorites, and purchase history.

AI services should then be integrated incrementally, prioritizing the AI Personal Stylist and product content generation, followed by design assistance and virtual try-on. The animated assistant and 3D homepage experience should be delivered with explicit performance and accessibility budgets.

The success criterion is not the number of features listed in a specification. It is a working system with connected data, correct permissions, complete user journeys, measurable AI quality and cost, and a reliable operational foundation.

---

**End of PRD — RILZ**
