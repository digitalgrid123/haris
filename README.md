# Haris portfolio

A minimal, light-mode Next.js App Router portfolio foundation with an editorial hero portrait.

## Opening cover

After the cover scrolls completely out of view, it is removed from the document flow and the scroll position is adjusted to preserve the portfolio's position. Scrolling back upward therefore stops at the hero instead of replaying the opening cover.

A full-viewport portfolio cover precedes the hero, with a pale-blue arch, large title, year capsule, and custom decorative SVGs in `public/icons/cover-*.svg`. Staggered CSS entrance animations reveal the title, arch, arrow, star and year. Reduced-motion users see the finished composition immediately. The scroll cue moves to the portfolio. First visits and every page refresh show the cover at the top; it stays visible until the visitor scrolls into the portfolio. Subsequent normal visits in the same tab skip it using session storage. The floating navigation stays hidden while the cover fills the viewport and appears when the portfolio enters view. The cover is a small Client Component for scroll reset and the scroll-cue interaction; the surrounding page and hero layout remain server-rendered.

## Development

Use Node.js 22.16 or newer and npm. On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`.

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm run build
npm start
```

## Configuration

Name, brand, role, and description are centralized in `src/config/site.ts`. Social profiles are intentionally empty. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to the production origin. Rebuild after changing it. Until a real origin is configured, robots metadata disables indexing, robots.txt disallows crawling, and the sitemap is empty.

## Architecture

Pages and layouts are Server Components; static content is prerendered without forcing request-time rendering. Future request-dependent routes can use Next.js server rendering independently. Inter is loaded through `next/font/google`, self-hosted at build time with a Latin subset and swap display. Build requires access to Google's font service.

Tailwind uses its CSS-first PostCSS integration. `src/app/globals.css` holds semantic colors, fluid typography, a 4px spacing base, accessible focus styles, and the responsive container utility (540px, 720px, 960px, 1140px, and 1320px maximum widths at the reference breakpoints, with fluid viewport gutters). The light theme uses a pale blue page (#F5F7FF), white surface (#FFFFFF), navy foreground (#10182B), blue-gray secondary text (#62708A), muted decorative text (#8D98AD), soft blue border (#D0D9FF), and accessible blue accent (#465DD4). The palette approximates the supplied reference screenshot. Muted text is reserved for decorative content. Change semantic root variables when introducing themes later.

Metadata, robots, sitemap, and a neutral placeholder icon use App Router conventions. The hero, selected work, and contact layouts are Server Components. The portrait, scroll-aware header, opening cover, and contact draft form are isolated Client Components. No new dependencies were added.

## Selected work and contact

`src/config/work.ts` contains eight clearly labeled temporary concept projects. The homepage shows the first two; `/work` presents the complete collection below a dedicated banner, followed by a minimal footer. Alternating cards use lightweight HTML/CSS dashboard, website, commerce, and mobile interface previews, category tags, and keyboard-accessible native disclosure controls for project details. Replace the shared project content with real case studies when available; no client results are asserted. The Work navigation and hero CTA link to `/work`, which has its own metadata, canonical URL, and sitemap entry.

`src/components/contact/ContactSection.tsx` pairs a personal invitation with an accessible draft form. It uses native required/email validation and copies a formatted message to the clipboard, with success and failure feedback. No email address or sending service is configured, so the form does not claim to send messages. Work and contact navigation now point to actual page sections and the active indicator follows the section in view.

The navigation collapses to icons after scrolling downward and expands when scrolling upward or returning near the top. A 12px direction threshold prevents jitter. Hover and keyboard focus also expose labels. CSS transitions animate the width and labels; the global reduced-motion styles disable the motion. The passive scroll listener updates React state only when the compact state changes and is removed on unmount. Short pages need enough scrollable content before scroll-driven behavior is observable.

## Portrait interaction

The header follows the supplied Aurangg navbar CSS: a bottom-fixed pale-blue translucent pill, 15px backdrop blur, blue border, 18px desktop labels, 24px SVG icons and an orange active indicator. It has no shadow. Mobile items stack their icon above their label. Bottom padding and safe-area insets keep the navigation clear of the page content. Home, Work, and Get in touch navigate to their respective sections; About, Photos, and Resume remain unavailable until their destinations exist. Selected icon paths come from the user-supplied navbar markup; styling reference: https://www.aurangg.com/.

`public/images/haris-editorial-monochrome-v2.webp` and `haris-editorial-color-v2.webp` share the same 1254 × 1254 composition. Both shoulders remain inside the frame and the lower portrait fades into white without additional cropping. The revision uses the original photograph as the reference for neck and collar proportions. Monochrome was derived directly from the finalized color asset, keeping both layers aligned. Generation details are recorded in `output/imagegen/editorial-v2-notes.md`.

The default portrait is monochrome. A feathered radial mask reveals color around a hovering pointer; pointer movement updates DOM custom properties through a short-lived animation frame loop, without React rerenders on each movement. Leaving fades the color away. Tap, click, Space, or Enter toggles the full-color image; Escape restores monochrome. The button exposes its toggle state and a visible focus indicator. Reduced motion uses an immediate full-image reveal; browsers without CSS masks use a full-image opacity fallback. Both images use Next.js optimization and an explicit aspect ratio.

The visual direction takes general inspiration from https://www.aurangg.com/resume. Framework setup follows https://nextjs.org/docs/app/getting-started/installation and https://tailwindcss.com/docs/installation/using-postcss.

## Installed versions

Next.js and eslint-config-next 16.4.5; React and React DOM 19.3.1; Tailwind CSS and its PostCSS integration 4.3.5; TypeScript 6.0.3; ESLint 9.39.5; Node types 22.20.5; React and React DOM types 19.3.0. Exact dependency versions and the npm lockfile make installations reproducible.

TypeScript 7 and ESLint 10 are newer but exceed the peer ranges of the current Next.js lint plugins. ESLint 9 is deprecated upstream, but remains necessary for this compatible plugin stack. Revisit both versions when the plugin dependencies support their successors.

## Validation

`npm run typecheck`, `npm run lint`, and `npm run build` passed. All application routes were statically prerendered. Headless Chrome checks at 320, 375, 640, 768, 1024, and 1440 CSS pixels verified loaded and aligned image layers, no horizontal overflow, and the initial monochrome state. Browser interaction checks passed for cursor tracking, feathered masking, pointer exit, keyboard toggling, Escape, reduced motion, and mobile touch toggling, with no console or hydration errors.

The installation audit reports eight moderate development dependency findings derived from minimatch in the TypeScript ESLint dependency tree. The suggested automatic fix downgrades eslint-config-next to version 15, so it was not applied. This remains an upstream tooling limitation; review before adding untrusted lint inputs.

## MongoDB contact backend

The contact form now POSTs to `/api/contact` and saves validated messages in MongoDB. It does not send email notifications or expose an admin dashboard. Existing portfolio pages remain file-based.

1. Create a MongoDB Atlas **Free** cluster and a database user with access to the `haris_portfolio` database. Select Free rather than Flex or Dedicated.
2. Under Atlas Network Access, allow the IP addresses used by your development machine and hosting provider.
3. Copy `.env.example` to `.env.local`. Set `MONGODB_URI` to the URI from Atlas Connect > Drivers, replacing its password placeholder with your URL-encoded database password. Keep `MONGODB_DB=haris_portfolio`. Never prefix database credentials with `NEXT_PUBLIC_` or commit them.
4. Set `NEXT_PUBLIC_SITE_URL` to the actual public origin of your website. Production browser submissions must match this origin.
5. Restart the app. Add the same variables to your deployment's server environment and redeploy. This endpoint requires a Next.js server or serverless Node.js runtime; static file hosting alone cannot run it.
6. Submit the contact form and inspect `haris_portfolio.contact_messages` in Atlas Data Explorer. A successful submission returns HTTP 201 only after MongoDB confirms the insert.

The app creates the collections on first use. `contact_messages` stores name, email, message, unread status and a creation date. `contact_rate_limits` stores hashed email/hour counters with a TTL cleanup index. The database user needs insert, update, and index-creation permissions.

Submissions are limited to three attempts per normalized email address per UTC hour. Counters are atomic and shared between application instances. This is basic spam protection, not a CAPTCHA or a comprehensive abuse-prevention service; senders can change addresses. Failed database writes may consume an attempt. No IP addresses are stored. There is no public endpoint for reading messages.

Without `MONGODB_URI`, the rest of the site builds and runs, but valid contact submissions return a generic 503 response. Connection failures also return a generic response without exposing credentials. The form preserves its fields when saving fails.

Validation checks: `node --experimental-strip-types --test tests/contact.test.mjs`. Also run `npm run lint`, `npm run typecheck`, and `npm run build`. A real Atlas insert and the cross-instance rate limit require a configured database and cannot be verified without credentials.

## Private admin inbox

Open `/admin` to manage contact messages. The admin area is separate from the portfolio navigation, excluded from indexing, and protected by server-side sessions.

Run `npm run admin:setup` from the project directory. Choose your username, enter a masked password, then confirm it. Use at least 8 characters and at most 72 UTF-8 bytes. Only the bcrypt hash (cost 12) and username are saved to ignored `.env.local`; your password is never printed or saved as plain text. Restart `npm run dev`, then visit `http://localhost:3000/admin` and sign in. No credentials are created automatically, and there is no default password or public registration. The existing MongoDB configuration in `.env` continues to work.

The login is stored in MongoDB (`admin_credentials`) and shared by every deployment that uses the same database, so nothing has to be copied to the hosting settings. `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` are only used until a login is saved there.

To change the password, click **Forgot password?** on the login page. A one-time link, valid for 30 minutes, is emailed through Resend to `ADMIN_EMAIL`, or `CONTACT_NOTIFICATION_EMAIL` when that is not set. No other address can receive it. Saving a new password signs out every device. `npm run admin:reset` does the same from a terminal. Production requires HTTPS because the session cookie is Secure.

The dashboard displays 20 messages per page, with all/unread/read filters and counts. Message times use Asia/Karachi. Mark messages read or unread without changing their contents. Deletion is permanent and requires the confirmation button in the message card. Email links open your own mail app.

## About, Resume, Photos, Work, and project content

The sidebar provides editors for `/admin/pages/about`, `/admin/pages/resume`, `/admin/pages/photos`, `/admin/pages/work`, and `/admin/pages/projects`. They share one schema-driven editor, image upload control, nested list/tag controls, server validation, draft/publish API, private preview route, revision checks, and SEO metadata generator. About supports biography, portrait, interests, and a validated Spotify track embed. Resume supports repeatable sections, entries, skills, and interests. Photos supports ordered gallery items with actual upload dimensions. Work edits listing copy. Projects edits the eight existing catalog items and additional images; IDs, preview types, and existing SEO-friendly slugs stay fixed. Adding entirely new project slugs is not exposed by this editor.

Content is stored under `page:about`, `page:resume`, `page:photos`, `page:work`, and `page:projects` in `site_content`. Viewing an editor does not write defaults. Published project content is reused on homepage cards, Work, and detail pages. Each page has its own title, description, keyword tags, social sharing fields/image, and index/follow settings. Sitemap output respects indexing controls. Repeatable items can be reordered, added, or removed within explicit limits. Uploaded photo dimensions populate automatically. Removing all gallery items produces an empty state rather than a rendering error.

Rendering uses classic Next.js ISR without enabling Cache Components: public About, Resume, Photos, and Work pages revalidate every 300 seconds; existing project slugs are generated at build time and use the same ISR interval. Publishing invalidates the public layout and sitemap. Homepage remains request-rendered SSR. Admin and previews remain authenticated, private SSR and noindex; draft data never enters public ISR. Request-scoped React caching deduplicates content reads between metadata/body/components. The build can use original defaults if MongoDB is unavailable; runtime ISR reads throw on failure so Next retains its last successfully generated page. New uncached failing pages use the public retry boundary. The SSR homepage retains a default-content fallback.

The `/admin/monitoring` page checks MongoDB connectivity and content/media counts and reports whether email alerts are configured without exposing credentials. `src/instrumentation.ts` records sanitized request-error events; content reads and failed writes emit structured server logs with event, component, error type, and timestamp. Logs omit request headers, query strings, messages, and credentials. This is local/server-log monitoring, not external uptime checks, client analytics, or alert delivery monitoring. Use your host's log collection in production. No external monitoring account or paid dependency is added.

Inbox, content editor, and public skeletons have no visible loading text; accessible labels remain. Page content tests: `node --experimental-strip-types --test tests/page-cms.test.mjs`. The isolated integration script `reference-audit/admin/verify-pages.mjs` verifies drafts, protected previews, publishing/ISR, SEO, responsive editing, and empty-gallery handling. Rebuild afterward to restore production prerender artifacts because integration tests temporarily regenerate ISR pages against their isolated database.

## Homepage editor details

**Shared sections** now has its own sidebar entry at `/admin/shared`. Contact and Footer are edited there, with separate drafts, revisions, and publishing from Homepage & SEO. Shared content is stored as `_id: shared` in `site_content`; public rendering merges only its contact/footer fields into published homepage content. Each API ignores fields outside its scope. Existing shared values stored in the legacy homepage document remain visible as a fallback, and legacy shared drafts are preserved when the homepage is published. The full-page private preview combines saved drafts from both editors.

SEO keywords use an array-backed tag input. Type a keyword and click **Add keyword**, or press Enter. Comma-separated pasted terms are supported. Tags appear below the input with individually labelled remove buttons. Values are trimmed, whitespace normalized, and deduplicated without regard to case, with at most 20 tags, 60 characters per tag, and 400 characters overall. Legacy comma-separated stored strings remain readable and normalize to arrays on save. Keywords are optional and are not a Google ranking signal.

Sign in at `/admin`, then open **Homepage & SEO** (`/admin/homepage`). The admin workspace has a fixed sidebar with a collapse/expand button and active navigation. On small screens, the menu opens in a keyboard-accessible drawer. Edit the opening cover, hero, featured-project order, work/contact section copy, form heading/button, and homepage copyright. Choose featured items using their existing IDs. Publishing stores one validated document in MongoDB's `site_content` collection (`_id: homepage`). The existing copy remains the default until the first publish; no seed command is required and merely opening the editor does not write to the database.

**Save draft** stores private edits without changing public content or metadata. Reopening the editor loads the saved draft. **Publish changes** promotes the current editor values to the public page and clears the draft. Both actions validate content and share a revision counter to prevent stale writes. Legacy published documents remain compatible. Status labels distinguish unsaved changes, saved drafts, and published content. Saving a draft is manual; there is no autosave.

Upload primary/color portraits or the social sharing image directly in their editor fields. The authenticated `/api/admin/media` endpoint accepts one JPEG, PNG, WebP, or AVIF under 4 MB and 20 megapixels. Sharp decodes the actual file, rejects SVG and unsupported formats, removes metadata, limits dimensions to 2000 × 2000, and converts to WebP (maximum stored size 2 MB). MongoDB `media_assets` stores the bytes; `/media/[id]` serves immutable public images. No storage-provider account or additional credentials are needed. Uploads count toward your MongoDB storage quota, with a library limit check of 100 images. Uploading alone does not update the live page; save a draft or publish the selected URL. Uploaded image URLs are public even if referenced only in a draft, so do not upload sensitive images. Unused uploads are retained; there is no media deletion screen yet. Original portrait files and project detail content remain in the repository.

The admin content area fills the available width. Section tabs show one panel at a time, keep edits when switching tabs, support arrow-key navigation, and switch to the first invalid field's tab when validation fails. Contact and Footer tabs are marked **Shared**. Contact text and form placeholders apply on Home and About; footer brand, copyright, and optional X/LinkedIn links apply on every public page. These reusable server components read the same published document at request time, preventing stale footer/contact content on other routes. Publishing invalidates the public layout and sitemap. Page content and `generateMetadata` share a request-scoped read. Other page-specific content stays in its existing configuration.

Image fields provide upload/replace, a large preview, a full-size preview dialog, and **Remove image**. Missing or invalid images have a placeholder. Optional manual URLs are tucked into expandable controls. Removing an image only clears the selection; the stored asset stays available. Cleared hero images render a placeholder, and a single remaining portrait renders without the two-image reveal. Existing uploaded images and original portrait files are preserved.

After saving a draft, **Preview page** opens `/admin/homepage/preview` in a new tab. This authenticated, noindex page renders the complete saved draft with the same components as the public homepage. Unsaved browser edits are not included; save first. Public pages always use published values. If MongoDB is unavailable, public shared components fall back to original content. The editor instead shows a retry screen so a database outage cannot silently replace saved content. Publish errors preserve local edits, and revision checks reject stale saves from another tab. Browser reload/close warns about unsaved changes; navigate between admin sections only after saving.

SEO fields include a complete page title, meta description, optional keywords, same-site homepage canonical URL, Open Graph/X sharing title and description, social image and alternative text, optional X creator handle, and index/follow switches. Social fields fall back to the main title/description. ProfilePage/Person JSON-LD uses the saved identity and is escaped before embedding. The homepage has one main H1. Noindex homepages are excluded from the generated sitemap. Localhost/loopback and unconfigured sites remain noindex; set `NEXT_PUBLIC_SITE_URL` to the real public origin before deployment. Search previews are illustrative; search engines control their actual snippets.

Public and editor loading screens use accessible static skeletons; no artificial delays or client-side content fetches are added. The authenticated write API validates types, required fields, lengths, featured IDs, booleans, URLs, and canonical origin. It rejects invalid request origins and enforces a 32 KB content request limit. Unrecognized fields are discarded. No HTML editor or public write endpoint is provided.

Homepage unit tests: `node --experimental-strip-types --test tests/home-content.test.mjs`. The integration check `node --experimental-strip-types reference-audit/admin/verify-homepage.mjs` uses an isolated temporary database and generated test credentials, then drops only that database.

## Gmail inquiry alert setup

Newly saved inquiries can trigger an email to your Gmail using Resend. Create a free Resend account with the same Gmail address where you want alerts, then create a sending API key. Add `RESEND_API_KEY` and `CONTACT_NOTIFICATION_EMAIL` to `.env.local`. Set `CONTACT_NOTIFICATION_FROM=Portfolio <onboarding@resend.dev>` for initial testing. Resend's test sender can only email your Resend account address; to send to another address, verify a domain in Resend and use a sender on that domain. Never use your Gmail password or expose these settings with a `NEXT_PUBLIC_` prefix. Set `NEXT_PUBLIC_SITE_URL` to your actual portfolio origin to include the admin link.

Restart the app after configuration, then submit your contact form. Check Gmail's inbox and spam folder, and Resend's email logs. Enable Gmail notifications on your phone to receive phone alerts. Copy the private email settings into your hosting environment when deploying. No setup commands or settings are shown on the public website.

Alerts contain only a generic notification and the admin link; visitors' names, emails, and message bodies are not sent to Resend. Sending runs after the response using Next.js `after`, with a 10-second timeout. Missing email settings disable alerts. Delivery failure does not change the saved inquiry or the form's success response. Alerts are best effort, without a persistent retry queue; the admin inbox remains the source of truth. Per-inquiry idempotency keys protect against repeated provider sends within the provider's idempotency window. Existing inquiries are not emailed retroactively.

Resend plan limits and sender restrictions apply; see [pricing](https://resend.com/pricing) and [test sender restrictions](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain). Notification tests use mocked HTTP requests: `node --conditions=react-server --experimental-strip-types --test tests/contact-notification.test.mjs`.

Authentication uses a single owner account, bcrypt password hashing (existing scrypt credentials remain supported), cryptographically random opaque session cookies, and hashed tokens stored in MongoDB. Sessions expire after eight hours and are revoked on logout. MongoDB TTL indexes clean expired sessions and login attempt counters. Expiry is also enforced in queries, independently of TTL cleanup. The database user needs index-creation permission. All message mutations check session authorization and request origin. Admin pages are dynamically rendered, with no shared cache.

Login attempts are limited to eight per username per 15-minute UTC window and 50 globally per window. This can temporarily prevent login after repeated failures. No IP addresses are stored. No MFA is provided. Protect your hosting account and env files, and use a dedicated identity provider if you later need multiple admins.

Authentication unit tests: `node --experimental-strip-types --test tests/admin-auth.test.mjs tests/contact.test.mjs`.

## Blog

The blog lives at `/blog`. Posts link to the portfolio, but no portfolio page links to the blog; readers and crawlers reach it through search, the sitemap, RSS (`/blog/rss.xml`), `llms.txt` and shared links. Blog pages skip the opening cover, so the article is in the HTML and readable without JavaScript.

Write posts in **Admin → Blog** and manage gallery photos in **Admin → Photos**. Both are stored in MongoDB; the artwork of the first five posts is in `public/images/blog/`, so keep that folder. The drawings are animated SVGs: they stay still for visitors who prefer reduced motion, and a button on the cover pauses them. A cover can also be an ordinary uploaded image.

**Admin → Blog** shows impressions, clicks, views, visitors, reading time and scroll depth for every post, and **Stats** opens the full report for one post. The numbers come from the site's own `analytics_events` collection: production visits only, without bots, localhost or signed-in admin visits. An impression is a post card at least half on screen for one second. Impressions in Google results are only available in Search Console.

Posts are Markdown. Raw HTML is shown as text, never run. Extras:

| Feature | Markdown |
| --- | --- |
| Code window with highlighted lines | ` ```tsx title="app/page.tsx" {2,5-7} ` |
| Several files in one window | add `tab` to each of the consecutive code blocks |
| Image, MP3 or video | `![Caption](/media/<id>.mp3)`; the editor's upload button writes this for you |
| YouTube | `![Title](https://www.youtube.com/watch?v=ID)` |
| Note, tip or warning box | `> [!NOTE]`, `> [!TIP]`, `> [!WARNING]` |

Uploads are limited to 4 MB per file and 40 audio or video files, stored in MongoDB. Host longer media elsewhere. Each post has its own metadata, social card and BlogPosting, breadcrumb and FAQ structured data. Tests: `node --experimental-strip-types --test tests/blog.test.mjs`.
