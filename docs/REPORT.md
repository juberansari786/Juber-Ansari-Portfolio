# Portfolio implementation report

Verified in the local Windows workspace. [Desktop screenshot](desktop.webp) · [Phone screenshot](mobile.webp) · [Historical Lighthouse measurements](lighthouse-results.json)

## Delivered

The single page ties Juber’s student profile to his projects, training and internships. The site uses the original seated, arms-crossed and desk portraits in order. The fourth headshot appears in the social preview. All four certificate scans have lossless WebP copies. The résumé passed a SHA-256 comparison with the supplied PDF.

A custom JA mark and red metal folds echo the lighting in the photographs. A single fixed Vanta NET canvas responds to touch and mouse movement. The hero folds use the original still frame and silhouette mask. The three foreground portraits each have an individual edge mask. The network falls back to a static background for reduced motion, data saving or unavailable WebGL.

The dock enters with the opening content. Motion springs move icons with the pointer. CSS drives the sliding marker and illuminated rail. Native anchor scrolling works with GSAP ScrollTrigger for framed portrait reveals, timeline progression, project perspective and contact lighting. Motion handles skill selection. The selected technology updates the highlighted nodes and explanation. Core page content remains in HTML. The animation pauses when the tab is hidden. The mobile configuration reduces connection distance and resolution. Sustained slow frames reduce the render buffer further. A small mobile frame, local fonts, responsive images and server rendering reduce initial work.

The owner selected **Open to opportunities**. All roadmap topics are interests. WasteLens uses the neutral role **Developer** and explains the rules that produce recommendations. Its screenshots came from read-only visits to the actual demo and are labeled as demonstration data. The streaming project uses original cover artwork and omits unavailable links. Fictional competition and award records appear only in an explicitly enabled development preview.

## Implementation

- Next.js 16.5.3 App Router, React 19.3.1, JavaScript, JSX, custom CSS Modules, CSS variables, Next Image and local fonts.
- Vanta 0.5.24, Three.js 0.187.0, GSAP, ScrollTrigger, Motion and Lucide. The design uses native scrolling without Lenis.
- Next.js route handlers, Resend, Zod, Upstash Redis REST and the public GitHub API. The API sends plain text, sets Reply-To to the visitor and rejects malformed, oversized, duplicate or rate-limited requests.
- ESLint, Node tests, Chrome with Playwright, axe and Lighthouse. The project source contains no TypeScript or Tailwind setup.
- Skills applied from the installed set included frontend-design, Frontend Responsive Design Standards, awwwards-motion, threejs-react-three-fiber, vercel-react-best-practices, vercel-composition-patterns, web-design-guidelines, webapp-testing, impeccable, polish immersive-3d-web, threejs-scene and site-check.

## Background and email changes

Edit [network.js](../src/config/network.js) for connection distance, density, colors, and frame caps. Vanta receives a local adapter for the old VertexColors flag and a single WebGL2 renderer. No global Three instance or CDN script is required. The original procedural hero scene source is retained for reference and is no longer imported.

The JSON error was reproducible when native form submission bypassed the client handler. The form now uses dialog submission semantics and enables Send Message after hydration. The direct option checks configuration through a GET request and posts JSON only after explicit selection. The server retains validation, rate limiting, deduplication, Reply-To and the provider ID check. See [email setup](EMAIL.md).

## Navigation audit

[More panel](more.webp) · [Configuration](../src/config/navigation.js) · [Dock regression tests](../tests/dock.spec.js)

The same links run across all layouts. The right rail starts at 70rem with at least 30rem of height. Shorter or narrower screens use the bottom dock. Below 42rem, More opens a native dialog for Experience, Credentials, Contact and the original résumé. Escape returns focus. The active section follows native fragments and scroll position, with a small boundary tolerance to avoid rapid switching.

Fixed project-row arrow hit testing, small technology targets, accordion positioning, narrow hero spacing, and footer and email tap targets. The fitted certificate supports horizontal swipe. Enlarged scans support panning. Browser tests cover each internship and scan, every listed skill category and technology detail, and all visible project links. The mobile sheet supports native dialog commands before hydration. Skill notes render as native disclosures until React takes over.

External links were activated with isolated destinations in automated tests and visited separately in Chrome. The GitHub profile, WasteLens repository and demo returned HTTP 200. LinkedIn redirected to a sign-in page and LeetCode returned a 403 challenge. Email links were checked up to dispatch to the mail application. Send Message opens the chooser. Composition tests intercept both compose links, check the encoded text and confirm that neither sends a POST. Copy and manual selection are covered. Provider acceptance tests are isolated fixtures.

## Verification

| Check | Result |
| --- | --- |
| Production build | Passed. All nine static generation tasks finished. The contact and GitHub APIs run dynamically. |
| ESLint | Passed with no reported issues. |
| Node API tests | 9 passed. Includes validation, abuse controls, missing settings, provider outcomes and GitHub fallback. |
| Playwright | 53 passed. Includes draft composition, copy fallback, disabled JavaScript, mobile network lifecycle, all seven destinations at nine widths, history, arrow keys, manual scrolling, More, links, skill selection, smooth scrolling during GitHub updates, case studies, filters, mobile touch, certificate zoom, focus return, PDF opening and downloads, form states, reduced motion, WebGL loss and missing support. |
| New project rehearsal | Passed using the actual commented template and temporary images in development. Order, featured and hidden flags, missing links, categories, search, counts, detail viewer and 320 px layout worked. Test entries and images were removed before building. |
| Private preview isolation | Built with PREVIEW_RECOGNITION set to 1. The three fictional entries and unpublished test project were absent from the production page. |
| Responsive checks | 320, 360, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 px. Rotated layouts included 568 × 320 and 844 × 390. |
| Accessibility | Automated axe checks passed on the initial page at 375 and 1280 px. Manual screenshot review and keyboard and touch automation supplemented the scan. |
| Dependencies | npm audit --omit=dev reported zero known production vulnerabilities at the time of the check. |

The pre-redesign phone and desktop Lighthouse 13.9.0 runs used the local production server and Chrome 159. These are lab measurements. Public hosting, caches, real phones and networks can produce different results. Field INP, real devices and Safari were not measured.

| Local run | Performance | Accessibility | Best practices | SEO | LCP | CLS, rounded | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 | 1.7 s | 0 | 50 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms |

## Browser and animation checks

In addition to the Chrome suite, Playwright WebKit on Windows ran the skills and email chooser at 390 and 1280 px and the mobile menu at 390 px. Both engines showed one canvas, two network draw calls and no horizontal overflow. A simulated visibility change paused and resumed the effect. A blocked WebGL2 context left the mobile navigation usable.

Headless desktop WebKit remained slower and reduced its render ratio to 0.7. A short sample recorded 28 browser animation callbacks in 1.2 seconds there, compared to 77 on mobile WebKit. These are browser callbacks, not GPU frame measurements. Physical iPhones and Android devices were not tested.

## Integration status

- The live GitHub route returned HTTP 200 and public repository data. The direct WasteLens website and repository were accessible. LinkedIn and LeetCode restricted automated access, so the page uses the supplied profile links. No unverified LeetCode statistics appear.
- The local availability endpoint returned direct=false. The form offers Gmail, the default mail app and Copy Message. Automated tests isolated external services. No email was sent, and live Upstash, Resend and Gmail delivery remain unverified. Configure the five server settings in [the email guide](EMAIL.md).
- Set NEXT_PUBLIC_SITE_URL to the final public origin and redeploy to activate the canonical, sitemap entry and absolute sharing URLs. The preview is available locally at /social-image. No public deployment or GitHub push was performed.
- Chrome passed WebGL animation, reduced motion, fallback and context loss checks. The network uses two draw calls, one for the lines and one for the instanced dots.
- Publishing the original résumé also exposes its embedded contact details. Review that file before making the repository or site public.

## Owner shortcuts

Open the project folder in VS Code. Run `npm ci` on a fresh copy, then `npm run dev`. Use [src/data/projects.js](../src/data/projects.js) for new work and [public/images/projects/](../public/images/projects/) for covers and screenshots. Add scans under [public/images/certificates/](../public/images/certificates/) and edit [certificates.js](../src/data/certificates.js). Replace the résumé at [public/resume/juber-ansari-resume.pdf](../public/resume/juber-ansari-resume.pdf). The [content guide](../CONTENT_UPDATE_GUIDE.md) includes examples and the [README](../README.md) explains testing, GitHub and Vercel.

