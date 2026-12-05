# Linqore website

A focused engineering-company website for physical products.

## Services

The company presents three connected engineering disciplines:

1. **Product design and development** — requirements, feasibility, product concepts, CAD, enclosure design and prototype planning.
2. **Embedded systems solutions** — microcontrollers, firmware, sensors, actuators, device control and hardware integration.
3. **PCB design and electronics** — circuit architecture, schematics, component selection, PCB layout, design checks and fabrication files.

The site is not presented as a general IT or software agency. It does not advertise web development, mobile apps, cloud dashboards or unrelated software services.

Live: https://123rahmat.github.io/NX/ (GitHub Pages). Cloudflare Worker: `nx`.

## One source of truth

| File | Responsibility |
|---|---|
| `scripts/content.json` | All service descriptions, page copy, FAQs, company details and legal text |
| `scripts/build_site.py` | Generates all site pages, 404 page, manifest, sitemap and robots file |
| `assets/site.css` | One responsive design system shared across every page and component |
| `assets/site.js` | Shared navigation, accessible reveal effects and contact form |
| `worker/index.js` | Cloudflare contact-form endpoint |
| `wrangler.jsonc` | Cloudflare Worker and static-assets configuration |

Generated HTML is not maintained as a second source in the repository root. The builder creates the complete publishable website in the ignored `public/` directory, including shared assets and fonts.

## Build

From the repository root:

```bash
python3 scripts/build_site.py
```

The output is written to `public/`. The same build is used for both hosts:

- **GitHub Pages:** `.github/workflows/pages.yml` runs `scripts/cf-build.sh`, checks the generated pages and security policy, then publishes `public/`.
- **Cloudflare:** `wrangler.jsonc` runs `scripts/cf-build.sh`; the Worker serves the generated `public/` assets.

The site uses self-hosted IBM Plex fonts, a shared CSS file, a shared JavaScript file and consistent deep-navy branding. No framework or front-end dependency installation is required for the static-site build.

## Contact form

On Cloudflare, `worker/index.js` sends the contact form to Gmail over SMTP. Configure the `GMAIL_USER` and `GMAIL_APP_PASSWORD` secrets as described in [DEPLOYMENT.md](DEPLOYMENT.md). GitHub Pages has no server, so that copy uses the FormSubmit fallback.

## Custom domain

Run:

```bash
python3 scripts/set_domain.py https://yourdomain.com/
```

Then commit the generated domain updates and configure the same domain in the hosting provider.

## Security and publishing

Every generated HTML page includes a Content Security Policy. Cloudflare also applies the rules in `_headers`. GitHub Actions are pinned to exact commits, deployment permissions are limited, and Dependabot checks workflow actions monthly.
