# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Small business owners** in South India (salons, clinics and hospitals, restaurants, shops) looking for a website or an app for their business, often comparing studios on a phone.
- **Mid-size companies** (managers or IT leads) who need custom software and judge a studio on what it can build.

Both arrive mostly through Google search, shared links (WhatsApp, LinkedIn) and word of mouth.

## Product Purpose

The DEVOCRAT website is the studio's showcase: a 3D universe of twelve design worlds, each a full themed site, plus live demos of the studio's own apps. It exists to make DEVOCRAT memorable. Success is a visitor who leaves remembering the brand, even if they do not get in touch on that visit. Enquiries (WhatsApp, phone, email, the Discuss form) and demo visits are welcome follow-ons, not the primary measure.

## Positioning

DEVOCRAT can build in **any design style**. The twelve worlds (Modern, Elegant, Hospital, Salon, Illustrative, Mandala, Interior, Architect, Funny, Kids, Automotive, Futuristic) are the proof: each one is a complete site in a different visual language, not a template swap. Every world must feel unique, with no shared signature effects between worlds.

## Operating Context

- Live at https://devocrat-tjf.github.io/devocrat/ (GitHub Pages). No custom domain yet; one is planned after the first clients, when canonical, OG, sitemap and JSON-LD URLs move to it.
- Google Search Console is verified through the `google-site-verification` meta tag in `index.html`; it must stay.
- A plain "About DEVOCRAT · text version" article (`#seoDoc`, opened by `#about-devocrat`) carries the full content for search engines and for visitors who prefer text.
- Offices in Bangalore (Karnataka) and Coimbatore (Tamil Nadu); clients anywhere in India, especially Tamil Nadu, Kerala, Karnataka, Andhra Pradesh and Maharashtra.

## Capabilities and Constraints

- Static site: plain HTML, CSS and JavaScript, no build step. three.js from a CDN import map; GSAP, ScrollTrigger and Lenis stored locally in `js/vendor/`. All copy lives in `js/content.js`.
- The 3D universe has a fallback (`js/universe-fallback.js`) for devices where WebGL cannot start, and a no-JavaScript message.
- Full 3D pages: `drive.html` (the Automotive world, a drivable town), `hospital.html` (walk-through hospital), `studio.html` (Interior Designer Studio).
- Live app demos run on built-in sample data only and never touch real client data. **No demo may ask for a password or PIN**: tapping a user or role goes straight in.
- Services: websites, web applications, mobile apps (Android, iPhone, PWA) and custom software.
- Undecided: the languages listed for contact (English, Tamil, Kannada) were a guess and still need confirming.

## Brand Commitments

- **Wordmark:** wherever "DEVOCRAT" appears, "DEV" is metallic gold (a gold gradient, never flat yellow) and "OCRAT" is black on light backgrounds or ivory cream on dark ones. Never the reverse.
- **Product family names:** every app DEVOCRAT builds is named after what it does + "crat", prefix in capitals: SALONcrat, HMScrat, RESTOcrat, E-COMcrat, CRMcrat. Sahakārya keeps its own name.
- Company name in full: DEVOCRAT – The Joint Family.
- The family: Manoj (Lucky), Design Director; Venkatesh Kumar (Venky), Code Crafter.
- Screens shown inside 3D worlds use the DEVOCRAT OS theme (black with metallic gold and ivory cream, gold Art Deco lines, Cinzel for titles, Lexend for UI text); a screen that shows a prototype keeps that app's own theme.

## Evidence on Hand

- Live demos in `apps/`: HMScrat (`apps/hospital`), SALONcrat (`apps/salonpro`), RESTOcrat (`apps/restaurant`), CRMcrat (`apps/crmcrat`), E-COMcrat (`apps/apparel`), Security guard app (`apps/guard.html`), Sahakārya (`apps/sahakarya`), 3D interior design studio (`apps/interior.html`).
- Team photos per world in `images/team/`; planet art in `images/planets/`; logo in `images/logo.png`.
- No client testimonials, case studies, client logos, pricing or awards exist yet. Do not invent them.

## Product Principles

1. **Memorable first.** Every surface should leave a distinct impression of DEVOCRAT; a forgettable but tidy page is a failure here.
2. **Each world is its own site.** Prove range by making every world fully committed to its own style, never a recolour of another.
3. **Show, don't claim.** Working demos and built worlds are the evidence; avoid claims the site cannot show.
4. **Speak to both audiences.** A small business owner and a company IT lead should each find what DEVOCRAT can do for them within seconds.
5. **Always reachable.** Even when the 3D cannot run, the content, demos and contact details stay available (fallback, text version, no-JS message).
