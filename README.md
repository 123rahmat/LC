# Linqore website

A focused engineering-company website for physical products.

## The three service lines

1. **Product design and development** — requirements, feasibility, product concepts, CAD, enclosure design and prototype planning.
2. **Embedded systems solutions** — microcontrollers, firmware, sensors, actuators, device control and hardware integration.
3. **PCB design and electronics** — circuit architecture, schematics, component selection, PCB layout, design checks and fabrication files.

The website is not presented as a general IT or software agency. It does not advertise web development, mobile apps, cloud dashboards or unrelated software services.

Production deployment: Cloudflare Worker `nx` (see [DEPLOYMENT.md](DEPLOYMENT.md)). GitHub Pages is a separate preview deployment.

## One source of truth

| File | Responsibility |
|---|---|
| `scripts/content.json` | Service descriptions, page copy, FAQs, company details and legal text |
| `scripts/build-site.js` | Generates all pages, the 404 page, manifest, sitemap and robots file using Node.js |
| `assets/site.css` | One responsive design system shared across every page and component |
| `assets/site.js` | Shared navigation, accessible reveal effects and contact form |
| `worker/index.js` | Cloudflare contact-form endpoint |
| `wrangler.jsonc` | Cloudflare Worker and static-assets configuration |

The JavaScript builder creates the complete publishable website in the ignored `public/` directory, including shared assets and fonts. Generated HTML is not maintained as a second copy in the repository root. Root-level legacy builders and stylesheets have been removed so there is one active source path.

## Build with Node.js

From the repository root:

```bash
node scripts/build-site.js
```

The output is written to `public/`. The same Node.js build is used for both hosts:

- **GitHub Pages:** `.github/workflows/pages.yml` runs `node scripts/build-site.js`, checks the generated pages and security policy, then publishes `public/`.
- **Cloudflare:** `wrangler.jsonc` runs the same JavaScript builder; the Worker serves the generated `public/` assets.

The website uses semantic HTML, one shared responsive CSS system and one shared JavaScript file. The homepage uses one large engineering-workflow hero image; miniature stage thumbnails and floating hero overlays are intentionally removed. The five-item “What we develop” row links to the engineering disciplines. The large homepage image is `assets/hero/engineering-workflow.webp`; service-page image selection is kept in `SERVICE_DEFS` inside `scripts/build-site.js`. The mechanical and electronics views use distinct regions of the engineering render sheet, while the PCB service uses the original compact-controller 3D render. Service pages use rendered mechanical and electronics visuals, plus an original 3D PCB project render rather than cartoon SVG illustrations. Original high-resolution PCB exports remain in the Portfolio, where each case study pairs the 2D layout with its corresponding 3D view. The build checks local image paths, page counts, retired product references, one-image hero layout, service-image placement, metadata, CSS structure and JavaScript syntax. No front-end framework or dependency installation is required.

## Contact form

On Cloudflare, `worker/index.js` sends the contact form to Gmail over SMTP. Configure the `GMAIL_USER` and `GMAIL_APP_PASSWORD` secrets as described in [DEPLOYMENT.md](DEPLOYMENT.md). GitHub Pages has no server, so that copy uses the FormSubmit fallback.

## Custom domain

Run:

```bash
node scripts/set-domain.js https://yourdomain.com/
```

Then commit the generated domain updates and configure the same domain in the hosting provider.

## Security and publishing

Every generated HTML page includes a Content Security Policy. Cloudflare also applies the rules in `_headers`. GitHub Actions are pinned to exact commits, deployment permissions are limited, and Dependabot checks workflow actions monthly.
## Visual system

The public website uses a restrained navy-and-white engineering identity: navy navigation and feature bands, white content surfaces, light blue-grey section backgrounds, dark readable body text, and one accessible engineering-blue accent. The shared stylesheet in `assets/site.css` owns all responsive layouts and component styling. It is checked during the build for balanced rules, defined custom properties, the required desktop/tablet/mobile breakpoints, and WCAG AA contrast for core text colours on the light surfaces.

The homepage presents the engineering process and core service capabilities without a product catalogue or a mockup of a finished computer. Its process visual explains how requirements, product design, embedded firmware, electronics and review connect. Original PCB layouts and their matching 3D visualisations appear only in the dedicated `/portfolio/` section, where they are identified as project records.
