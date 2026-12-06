/* Linqore website generator — complete engineering-first rebuild.
 * Run with: node scripts/build-site.js
 */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public");
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, "content.json"), "utf8"));
const BASE = "https://123rahmat.github.io/LC/";
const CONTACT = DATA.contact;
const PHONE = CONTACT.phone;
const TEL = PHONE.replace(/[^\d+]/g, "");
const WA = "https://wa.me/" + CONTACT.wa + "?text=" + encodeURIComponent("Hello Linqore, I would like to discuss an engineering project.");
const SERVICE_DEFS = [
  {
    slug: "product-design",
    title: "Product design and development",
    short: "Turn a product idea into a considered mechanical design.",
    image: "assets/illustrations/product-design.svg",
    imageAlt: "Mechanical product enclosure and CAD assembly illustration",
    label: "MECHANICAL DESIGN",
    intro: "We help shape a product from its first requirements through concept development, mechanical CAD and prototype planning. The work considers how the product should function, how its parts fit together and what needs to be resolved before a prototype is made.",
    areas: [
      ["Requirements and feasibility", "Clarify function, users, operating conditions, size limits and practical constraints before settling on a design direction."],
      ["Concept and product architecture", "Explore product arrangements, interfaces, component positions and the relationship between mechanical and electronic parts."],
      ["3D CAD and assemblies", "Develop parts, assemblies and enclosure concepts in SOLIDWORKS, with attention to fit, access, clearances and assembly."],
      ["Prototype preparation", "Review the design for the next practical step, including drawings, exports and design-for-manufacture considerations where required."]
    ],
    deliverables: ["3D part and assembly files", "Product and enclosure concepts", "Engineering drawings and exports", "Board-fit and interface review", "Prototype planning notes"],
    workflow: ["Understand the product and constraints", "Explore and compare design directions", "Develop the agreed CAD definition", "Review fit, interfaces and handover files"]
  },
  {
    slug: "embedded-systems",
    title: "Embedded systems solutions",
    short: "Develop the firmware and device logic behind connected hardware.",
    image: "assets/illustrations/embedded-systems.svg",
    imageAlt: "Microcontroller board with embedded interface illustration",
    label: "FIRMWARE & DEVICE CONTROL",
    intro: "We develop embedded firmware for microcontroller-based products, bringing sensors, actuators, control logic and communication interfaces together. Platform and firmware structure are selected against the device behaviour, timing, power and interface requirements.",
    areas: [
      ["Microcontroller and architecture", "Compare platform options such as ESP32 and STM32 against processing, memory, peripherals, connectivity and power needs."],
      ["Firmware structure", "Organise initialisation, application logic, state handling, timing, interrupts and tasks so the implementation remains understandable."],
      ["Sensors and actuators", "Connect and manage inputs and outputs, including signal reading, control decisions, motor or relay interfaces and status indicators."],
      ["Communication and integration", "Implement relevant interfaces and data exchange, then review how the firmware fits the surrounding hardware and product."]
    ],
    deliverables: ["Firmware source within agreed scope", "Peripheral and interface implementation", "Device state and control logic", "Communication and integration notes", "Build and handover documentation"],
    workflow: ["Define the device behaviour and interfaces", "Select the MCU and firmware structure", "Implement and review device functions", "Integrate, verify and document the agreed work"]
  },
  {
    slug: "pcb-design",
    title: "PCB design and electronics",
    short: "Develop the circuit and board layout for practical hardware.",
    image: "assets/illustrations/pcb-design.svg",
    imageAlt: "PCB circuit traces and electronic component placement illustration",
    label: "CIRCUIT & PCB ENGINEERING",
    intro: "We develop electronic circuits and PCB layouts around the function, components and physical constraints of the device. The work can start from a requirement or an existing schematic and proceed through component selection, placement, routing and an agreed fabrication-file handover.",
    areas: [
      ["Circuit and component definition", "Translate functional needs into circuit blocks, interfaces and a component approach with electrical ratings and availability in view."],
      ["Schematic development", "Organise the circuit, power paths, controller connections and external interfaces so the design intent can be reviewed."],
      ["Board placement and routing", "Arrange footprints and route the board while considering current paths, clearances, connectors, mounting and physical fit."],
      ["Design review and release", "Run appropriate ERC and DRC checks, review the board and prepare the agreed outputs such as Gerbers, drill data and BOM."]
    ],
    deliverables: ["Schematic source files", "Native PCB layout files", "Gerber and drill outputs", "Bill of materials", "ERC / DRC review notes"],
    workflow: ["Clarify electrical and mechanical requirements", "Develop the schematic and component plan", "Place, route and review the board", "Prepare the agreed release package"]
  }
];

const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[ch]));
const slug = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const join = (parts) => parts.filter(Boolean).join("");
const hash = (file) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, file))).digest("hex").slice(0, 10);
const cssVersion = hash("assets/site.css");
const jsVersion = hash("assets/site.js");
const icon = {
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>',
  chip: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/></svg>',
  layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>',
  circuit: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 2v5m6-5v5m-6 10v5m6-5v5M2 9h5m-5 6h5m10-6h5m-5 6h5"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8-8 10-4.6-2-8-5-8-10V6l8-3Z"/><path d="m8 12 2.5 2.5L16 9"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/><path d="m19.4 13.5 1.1.9-1.5 2.6-1.4-.5a7.9 7.9 0 0 1-1.6.9l-.2 1.5h-3l-.3-1.5a7.9 7.9 0 0 1-1.6-.9l-1.4.5-1.5-2.6 1.1-.9a7.7 7.7 0 0 1 0-1.9l-1.1-.9 1.5-2.6 1.4.5a7.9 7.9 0 0 1 1.6-.9l.3-1.5h3l.2 1.5a7.9 7.9 0 0 1 1.6.9l1.4-.5 1.5 2.6-1.1.9a7.7 7.7 0 0 1 0 1.9Z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2.8 5.7 13h5.1l-.3 8.2 7.8-11h-5.1l0-7.4Z"/><path d="M3 7h2M19 17h2M18.5 4.5 20 3M4 20l1.5-1.5"/></svg>',
  integrate: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="2.3"/><circle cx="18" cy="6" r="2.3"/><circle cx="12" cy="18" r="2.3"/><path d="M8.3 6h7.4M7.6 8l3.2 7.8m5.6-7.8-3.2 7.8"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>'
};

function img(src, alt, className, priority) {
  return '<img class="' + esc(className || "") + '" src="' + BASE + esc(src) + '" alt="' + esc(alt || "") +
    '" width="1200" height="675" loading="' + (priority ? "eager" : "lazy") + '" decoding="async"' +
    (priority ? ' fetchpriority="high"' : "") + '>';
}
function crumb(label, href, current) {
  return '<li>' + (current ? '<span aria-current="page">' + esc(label) + '</span>' :
    '<a href="' + esc(href) + '">' + esc(label) + '</a>') + '</li>';
}
function pageIntro(eyebrow, title, description, trail, imageSrc, imageAlt, depth) {
  const rel = "../".repeat(depth || 0);
  const crumbs = (trail || []).map((item, index) =>
    crumb(item[0], rel + item[1], index === trail.length - 1)).join("");
  const visual = imageSrc ? '<figure class="subhero-visual">' + img(imageSrc, imageAlt, "", true) + '</figure>' : "";
  return '<section class="subhero"><div class="container subhero-grid' + (imageSrc ? "" : " subhero-grid-single") + '"><div class="subhero-copy">' +
    '<ol class="breadcrumbs">' + crumbs + '</ol><span class="eyebrow">' + esc(eyebrow) + '</span>' +
    '<h1>' + esc(title) + '</h1><p>' + esc(description) + '</p></div>' + visual + '</div></section>';
}
function serviceCard(service, rel, number) {
  return '<article class="service-card" data-reveal><a class="service-card-media" href="' + rel + service.slug + '/">' +
    img(service.image, service.imageAlt, "", false) + '<span class="media-index">0' + number + '</span></a>' +
    '<div class="service-card-body"><div class="service-label">' + esc(service.label) + '</div>' +
    '<h3><a href="' + rel + service.slug + '/">' + esc(service.title) + '</a></h3>' +
    '<p>' + esc(service.short) + '</p><a class="text-link" href="' + rel + service.slug + '/">Explore capability ' + icon.arrow + '</a></div></article>';
}
function projectCard(project, rel, index) {
  return '<article class="project-card" data-reveal><a class="project-card-media" href="' + rel + 'portfolio/' + project.id + '/">' +
    '<div class="project-thumb project-thumb-2d">' + img(project.layout, project.layoutAlt, "", false) + '<span>2D LAYOUT</span></div>' +
    '<div class="project-thumb project-thumb-3d">' + img(project.render, project.renderAlt, "", false) + '<span>3D VIEW</span></div>' +
    '<span class="project-card-number">0' + (index + 1) + '</span></a>' +
    '<div class="project-card-body"><span class="project-category">' + esc(project.category) + '</span>' +
    '<h3><a href="' + rel + 'portfolio/' + project.id + '/">' + esc(project.title) + '</a></h3>' +
    '<p>' + esc(project.summary) + '</p><a class="text-link" href="' + rel + 'portfolio/' + project.id + '/">View project record ' + icon.arrow + '</a></div></article>';
}
function faq(items) {
  return '<div class="faq-list">' + items.map((item) =>
    '<details class="faq-item"><summary>' + esc(item.q) + '<span class="faq-plus" aria-hidden="true"></span></summary><div class="faq-answer"><p>' + esc(item.a) + '</p></div></details>'
  ).join("") + '</div>';
}
function ctaBand(title, copy, rel) {
  return '<section class="cta-band"><div class="container cta-inner"><div><span class="eyebrow eyebrow-light">START A CONVERSATION</span>' +
    '<h2>' + esc(title) + '</h2><p>' + esc(copy) + '</p></div>' +
    '<a class="button button-white" href="' + rel + 'contact/">Discuss your project ' + icon.arrow + '</a></div></section>';
}
function header(depth, current) {
  const rel = "../".repeat(depth);
  const home = rel || "./";
  const links = [
    ["Home", home, "home"],
    ["Services", rel + "services/", "services"],
    ["How it works", home + "#process", "process"],
    ["Portfolio", rel + "portfolio/", "portfolio"],
    ["R&D", rel + "research/", "research"],
    ["About us", rel + "about/", "about"],
    ["Contact", rel + "contact/", "contact"]
  ];
  return '<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><div class="container header-inner">' +
    '<a class="brand" href="' + home + '" aria-label="Linqore home">' +
    '<img src="' + rel + 'assets/logo.svg" width="251" height="64" alt="Linqore"></a>' +
    '<button class="nav-toggle" type="button" aria-controls="primary-nav" aria-expanded="false" aria-label="Open navigation"><span></span><span></span></button>' +
    '<nav class="primary-nav" id="primary-nav" aria-label="Main navigation">' +
    links.map((item) => '<a href="' + item[1] + '"' + (current === item[2] ? ' aria-current="page"' : '') + '>' + item[0] + '</a>').join("") +
    '<a class="nav-contact" href="' + rel + 'contact/">Start a project ' + icon.arrow + '</a></nav></div></header>';
}
function footer(depth) {
  const rel = "../".repeat(depth);
  const home = rel || "./";
  return '<footer class="site-footer"><div class="container footer-main"><div class="footer-brand">' +
    '<a href="' + home + '"><img src="' + rel + 'assets/logo.svg" width="251" height="64" alt="Linqore"></a>' +
    '<p>Product design, embedded systems and PCB engineering for practical hardware development.</p>' +
    '<span class="footer-location">' + icon.pin + esc(CONTACT.city) + ', Pakistan</span></div>' +
    '<div><h2>Engineering</h2><a href="' + rel + 'services/">All services</a><a href="' + rel + 'product-design/">Product design</a>' +
    '<a href="' + rel + 'embedded-systems/">Embedded systems</a><a href="' + rel + 'pcb-design/">PCB design</a></div>' +
    '<div><h2>Explore</h2><a href="' + rel + 'portfolio/">Portfolio</a><a href="' + rel + 'research/">R&amp;D notes</a>' +
    '<a href="' + home + '#process">How it works</a><a href="' + rel + 'about/">About Linqore</a></div>' +
    '<div><h2>Get in touch</h2><a href="' + rel + 'contact/">Discuss a project</a><a href="mailto:' + esc(CONTACT.email) + '">' + esc(CONTACT.email) + '</a>' +
    '<a href="tel:' + esc(TEL) + '">' + esc(PHONE) + '</a><a href="' + WA + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></div></div>' +
    '<div class="container footer-bottom"><span>© <span id="year">2026</span> Linqore. All rights reserved.</span>' +
    '<div><a href="' + rel + 'privacy/">Privacy</a><a href="' + rel + 'terms/">Terms</a></div><span>Engineering ideas into practical solutions.</span></div></footer>';
}
function renderPage(pagePath, title, description, body, current, schema) {
  const depth = pagePath.split("/").filter(Boolean).length;
  const rel = "../".repeat(depth);
  const canonical = BASE + pagePath;
  const csp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://formsubmit.co; base-uri 'none'; form-action 'none'; object-src 'none'; manifest-src 'self'; upgrade-insecure-requests";
  const jsonLd = schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, "\\u003c") + '</script>' : "";
  let html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="' + esc(csp) + '">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
    '<meta name="referrer" content="strict-origin-when-cross-origin"><meta name="theme-color" content="#071b33">' +
    '<title>' + esc(title) + '</title><meta name="description" content="' + esc(description) + '">' +
    '<link rel="canonical" href="' + canonical + '">' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Linqore">' +
    '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(description) + '">' +
    '<meta property="og:url" content="' + canonical + '"><meta property="og:image" content="' + BASE + 'og-image.png">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '">' +
    '<meta name="twitter:description" content="' + esc(description) + '">' +
    '<link rel="icon" href="' + rel + 'assets/brand-mark.svg" type="image/svg+xml">' +
    '<link rel="manifest" href="' + rel + 'site.webmanifest">' +
    '<link rel="preload" href="' + rel + 'fonts/plex-sans-var.woff2" as="font" type="font/woff2" crossorigin>' +
    '<link rel="stylesheet" href="' + rel + 'assets/site.css?v=' + cssVersion + '">' +
    '<script src="' + rel + 'assets/site.js?v=' + jsVersion + '" defer></script>' + jsonLd +
    '</head><body>' + header(depth, current) + '<main id="main">' + body + '</main>' + footer(depth) + '</body></html>';
  // Relative image URLs keep every asset on the page's own host. The previous
  // absolute GitHub Pages URLs were blocked by img-src 'self' on Cloudflare.
  html = html.replaceAll('src="' + BASE, 'src="' + rel);
  html = html.replaceAll('href="' + BASE + 'assets/', 'href="' + rel + 'assets/');
  const target = pagePath ? path.join(OUT, pagePath, "index.html") : path.join(OUT, "index.html");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html + "\n", "utf8");
  return target;
}
const ORG = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": BASE + "#org",
  name: "Linqore",
  url: BASE,
  description: "Product design, embedded systems and PCB engineering.",
  email: CONTACT.email,
  telephone: CONTACT.phone,
  address: {"@type":"PostalAddress","addressLocality":CONTACT.city,"addressCountry":"PK"},
  areaServed: {"@type":"Country","name":"Pakistan"}
};
function breadcrumbSchema(items) {
  return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":items.map((item,index)=>({
    "@type":"ListItem","position":index+1,"name":item[0],"item":BASE+item[1]
  }))};
}

function buildHome() {
  const services = SERVICE_DEFS.map((item, index) => serviceCard(item, "", index + 1)).join("");
  const projects = DATA.portfolio.projects.map((item, index) => projectCard(item, "", index)).join("");
  const stages = DATA.pipeline.map((step, index) =>
    '<article class="process-step" data-reveal><div class="process-step-top"><span class="step-no">0' + (index + 1) + '</span><span class="step-mark">' + (index === 0 ? icon.search : index === 1 ? icon.layers : index === 2 ? icon.chip : index === 3 ? icon.circuit : index === 4 ? icon.shield : icon.arrowUp) + '</span></div>' +
    '<h3>' + esc(step.t) + '</h3><p>' + esc(step.d) + '</p><span class="process-meta">' + esc(step.m) + '</span></article>'
  ).join("");
  const research = DATA.research.notes.slice(0, 3).map((note, index) =>
    '<a class="research-card" href="research/#' + esc(note.id) + '" data-reveal><span class="research-index">TECHNICAL NOTE 0' + (index + 1) + '</span>' +
    '<h3>' + esc(note.title) + '</h3><p>' + esc(note.summary) + '</p><span class="text-link">Read the note ' + icon.arrow + '</span></a>'
  ).join("");
  const homeFaq = DATA.faq.items.slice(0, 5);
  const heroStages = [
    ["stage-one", "01", "Mechanical design", "Exploded enclosure and mechanical CAD structure"],
    ["stage-two", "02", "Electronics", "Electronic circuit and PCB component layout"],
    ["stage-three", "03", "Hardware integration", "Internal hardware, wiring and device assembly"],
    ["stage-four", "04", "Finished device", "Complete product form ready for engineering review"]
  ].map((stage) =>
    '<figure class="hero-stage-card ' + stage[0] + '" data-reveal><div class="hero-stage-art">' +
    img("assets/hero/engineering-stages-sprite.webp", "", "hero-stage-image", false) + '</div>' +
    '<figcaption><span>' + stage[1] + '</span><b>' + esc(stage[2]) + '</b></figcaption></figure>'
  ).join("");
  const body = [
    '<section class="home-hero"><div class="hero-glow"></div><div class="container hero-grid"><div class="hero-copy">' +
      '<span class="hero-kicker"><i></i> PRODUCT ENGINEERING / ISLAMABAD, PAKISTAN</span>' +
      '<h1>From engineering idea to <em>product-ready design.</em></h1>' +
      '<p class="hero-lead">Linqore brings mechanical product design, embedded systems and PCB engineering together to help turn a practical requirement into a considered hardware solution.</p>' +
      '<div class="hero-actions"><a class="button button-primary" href="portfolio/">Explore our work ' + icon.arrow + '</a>' +
      '<a class="button button-outline" href="#process">See how we work ' + icon.arrow + '</a></div>' +
      '<div class="hero-proof"><span>' + icon.shield + ' Clear scope</span><span>' + icon.layers + ' Defined deliverables</span><span>' + icon.circuit + ' Technical handover</span></div></div>' +
      '<div class="hero-visual-wrap"><figure class="hero-visual" data-reveal>' +
      img("assets/hero/engineering-workflow.webp","Engineering product progression from mechanical design through electronics, embedded integration and the finished device","hero-workflow-image",true) +
      '<figcaption><span>MECHANICAL DESIGN</span><i></i><span>ELECTRONICS</span><i></i><span>EMBEDDED CONTROL</span><i></i><span>INTEGRATION</span></figcaption></figure>' +
      '<div class="hero-stage-heading"><span>FROM CONCEPT TO COMPLETE HARDWARE</span><i></i></div>' +
      '<div class="hero-stage-strip" aria-label="Four stages of Linqore engineering work">' + heroStages + '</div>' +
      '<div class="hero-visual-note"><span class="note-dot"></span><span>One product. Connected engineering disciplines.</span></div></div></div></section>',
    '<section class="capability-ribbon"><div class="container capability-ribbon-inner">' +
      '<div class="capability-ribbon-heading"><span class="eyebrow">WHAT WE DEVELOP</span><p>Connected engineering disciplines for practical hardware.</p></div>' +
      '<div class="capability-items">' +
      '<a class="capability-item" href="product-design/"><span class="capability-icon">' + icon.gear + '</span><span><b>Mechanical CAD</b><small>Product form · fit · assembly</small></span></a>' +
      '<a class="capability-item" href="embedded-systems/"><span class="capability-icon">' + icon.chip + '</span><span><b>Embedded firmware</b><small>MCU · logic · device control</small></span></a>' +
      '<a class="capability-item" href="pcb-design/"><span class="capability-icon">' + icon.bolt + '</span><span><b>Electronic circuits</b><small>Components · schematic · signals</small></span></a>' +
      '<a class="capability-item" href="pcb-design/"><span class="capability-icon">' + icon.layers + '</span><span><b>PCB layouts</b><small>Placement · routing · release</small></span></a>' +
      '<a class="capability-item" href="services/"><span class="capability-icon">' + icon.integrate + '</span><span><b>Product integration</b><small>Hardware · firmware · interfaces</small></span></a>' +
      '</div></div></section>',
    '<section class="section process-section" id="process"><div class="container"><div class="section-heading section-heading-split">' +
      '<div><span class="eyebrow">HOW WE WORK</span><h2>A clear path from <em>first idea to handover.</em></h2></div>' +
      '<p>Each project starts with the requirement, not a preselected product. We agree the engineering scope and outputs, then move through the design and review stages that the work actually needs.</p></div>' +
      '<div class="process-grid">' + stages + '</div>' +
      '<div class="process-foot"><span class="process-line"></span><b>Start at the stage your project needs.</b><span>Bring an early idea, an existing design or a specific engineering task.</span></div></div></section>',
    '<section class="section services-section"><div class="container"><div class="section-heading">' +
      '<span class="eyebrow">ENGINEERING CAPABILITIES</span><h2>Three disciplines. <em>One considered approach.</em></h2>' +
      '<p>Engage one service independently or coordinate the disciplines when a product needs the mechanical, electronic and firmware elements to work together.</p></div>' +
      '<div class="services-grid">' + services + '</div><div class="section-link-row"><a class="text-link" href="services/">See all engineering services ' + icon.arrow + '</a></div></div></section>',
    '<section class="section work-section"><div class="container"><div class="section-heading section-heading-split">' +
      '<div><span class="eyebrow">SELECTED ENGINEERING WORK</span><h2>Real design records. <em>Clear technical context.</em></h2></div>' +
      '<p>Review the supplied PCB projects through their original 2D layouts and corresponding 3D views. Each record explains the visible design focus and the checks still needed before a prototype decision.</p></div>' +
      '<div class="projects-grid">' + projects + '</div><div class="section-link-row"><a class="text-link" href="portfolio/">View the complete portfolio ' + icon.arrow + '</a></div></div></section>',
    '<section class="integration-section"><div class="container integration-grid"><div class="integration-copy"><span class="eyebrow eyebrow-light">WHEN DISCIPLINES CONNECT</span>' +
      '<h2>A product is more than a single drawing or circuit.</h2><p>Enclosure fit affects the board. The board defines interfaces. Firmware gives the hardware behaviour. We keep those relationships in view when a project needs an integrated engineering scope.</p>' +
      '<a class="button button-white" href="contact/">Discuss an integrated project ' + icon.arrow + '</a></div>' +
      '<div class="integration-map" aria-label="Relationship between mechanical design, electronics, embedded firmware and product review">' +
      '<div class="integration-center"><span>PRODUCT</span><b>INTEGRATION</b></div>' +
      '<div class="integration-node node-a"><span>01</span><b>Mechanical CAD</b><small>Form · fit · assembly</small></div>' +
      '<div class="integration-node node-b"><span>02</span><b>Electronics</b><small>Circuit · components · PCB</small></div>' +
      '<div class="integration-node node-c"><span>03</span><b>Embedded firmware</b><small>Logic · control · interfaces</small></div>' +
      '<div class="integration-node node-d"><span>04</span><b>Review &amp; handover</b><small>Checks · files · next steps</small></div></div></div></section>',
    '<section class="section research-section"><div class="container"><div class="section-heading section-heading-split">' +
      '<div><span class="eyebrow">R&amp;D / TECHNICAL NOTES</span><h2>Engineering decisions, <em>explained clearly.</em></h2></div>' +
      '<p>Short technical notes explore the choices behind microcontrollers, firmware architecture, PCB review and prototype-ready CAD.</p></div>' +
      '<div class="research-grid">' + research + '</div><div class="section-link-row"><a class="text-link" href="research/">Browse the technical library ' + icon.arrow + '</a></div></div></section>',
    '<section class="section about-teaser"><div class="container about-teaser-grid"><div class="about-emblem"><span>LINQORE</span><b>ENGINEERING<br>THOUGHT THROUGH.</b><i></i><small>REQUIREMENTS / DESIGN / REVIEW</small></div>' +
      '<div><span class="eyebrow">ABOUT LINQORE</span><h2>Practical engineering, <em>clearly scoped.</em></h2>' +
      '<p>' + esc(DATA.about.intro) + '</p><p>We clarify the work before it begins, keep the engineering disciplines distinct and agree the handover expected from each engagement.</p>' +
      '<a class="text-link" href="about/">Learn about our approach ' + icon.arrow + '</a></div></div></section>',
    '<section class="section faq-section"><div class="container faq-layout"><div class="faq-heading"><span class="eyebrow">QUESTIONS BEFORE YOU START</span><h2>Good projects begin with <em>clear answers.</em></h2>' +
      '<p>Need to discuss a particular requirement? Send us the available information and we can identify the right next step.</p><a class="text-link" href="contact/">Ask about your project ' + icon.arrow + '</a></div>' +
      faq(homeFaq) + '</div></section>',
    ctaBand("Have an engineering requirement in mind?","Tell us what the product should do, what already exists and where you need engineering support.","")
  ].join("\n");
  const schema = {"@context":"https://schema.org","@graph":[ORG,{"@type":"WebSite","name":"Linqore","url":BASE}]};
  renderPage("", "Linqore | Product Design, Embedded Systems & PCB Engineering",
    "Linqore develops practical hardware through mechanical product design, embedded systems, PCB design and coordinated engineering.", body, "home", schema);
}
function buildServices() {
  const cards = SERVICE_DEFS.map((item,index)=>serviceCard(item,"../",index+1)).join("");
  const stages = DATA.pipeline.map((step,index)=>
    '<li class="simple-step"><span>0'+(index+1)+'</span><div><h3>'+esc(step.t)+'</h3><p>'+esc(step.d)+'</p></div></li>'
  ).join("");
  const body = pageIntro("ENGINEERING SERVICES","The right engineering work for the product you are building.",
    "Choose a focused discipline or bring the mechanical, electronic and embedded requirements together under one agreed scope.",
    [["Home",""],["Services","services/"]],"assets/illustrations/engineering-cycle.svg",
    "A four-stage engineering process connecting requirements, design, integration and handover.",1) +
    '<section class="section"><div class="container"><div class="services-grid services-grid-page">'+cards+'</div></div></section>' +
    '<section class="section section-soft"><div class="container"><div class="section-heading"><span class="eyebrow">PROJECT FLOW</span><h2>How the work is organised.</h2><p>The exact sequence depends on the project, but the scope and deliverables are agreed before development begins.</p></div><ol class="simple-steps">'+stages+'</ol></div></section>' +
    ctaBand("Not sure which service you need?","Describe the product and the outcome you are working towards. We can help shape a sensible starting scope.","../");
  renderPage("services/","Engineering Services | Linqore", "Product design, embedded systems and PCB design services for hardware development.",body,"services",
    {"@context":"https://schema.org","@type":"ItemList","name":"Linqore engineering services","itemListElement":SERVICE_DEFS.map((s,i)=>({"@type":"ListItem","position":i+1,"name":s.title,"url":BASE+s.slug+"/"}))});
}
function buildServicePages() {
  SERVICE_DEFS.forEach((service) => {
    const areas = service.areas.map((item,index)=>
      '<article class="detail-area" data-reveal><span>0'+(index+1)+'</span><div><h3>'+esc(item[0])+'</h3><p>'+esc(item[1])+'</p></div></article>'
    ).join("");
    const deliverables = service.deliverables.map((item)=>'<li>'+esc(item)+'</li>').join("");
    const workflow = service.workflow.map((item,index)=>
      '<li><span>STEP 0'+(index+1)+'</span><b>'+esc(item)+'</b></li>'
    ).join("");
    const body = '<section class="service-hero"><div class="container service-hero-grid"><div><ol class="breadcrumbs">'+
      '<li><a href="../">Home</a></li><li><a href="../services/">Services</a></li><li><span aria-current="page">'+esc(service.title)+'</span></li></ol>'+
      '<span class="eyebrow">'+esc(service.label)+'</span><h1>'+esc(service.title)+'.</h1><p>'+esc(service.intro)+'</p>'+
      '<div class="hero-actions"><a class="button button-primary" href="../contact/?service='+encodeURIComponent(service.title)+'">Discuss this service '+icon.arrow+'</a>'+
      '<a class="text-link text-link-light" href="../portfolio/">Review project work '+icon.arrow+'</a></div></div>'+
      '<figure class="service-hero-visual">'+img(service.image,service.imageAlt,"",true)+'<figcaption>'+esc(service.label)+' / LINQORE ENGINEERING</figcaption></figure></div></section>'+
      '<section class="section"><div class="container"><div class="section-heading section-heading-split"><div><span class="eyebrow">SCOPE OF WORK</span><h2>What this discipline <em>covers.</em></h2></div>'+
      '<p>The exact tasks are selected against your requirement. These are the main areas we can review and develop within an agreed project scope.</p></div><div class="detail-areas">'+areas+'</div></div></section>'+
      '<section class="section section-soft"><div class="container deliverables-grid"><div><span class="eyebrow">TYPICAL OUTPUTS</span><h2>What can be included in the <em>handover.</em></h2>'+
      '<p>The final file list is agreed before work begins and depends on the selected service and project stage.</p></div><ul class="deliverable-list">'+deliverables+'</ul></div></section>'+
      '<section class="section"><div class="container"><div class="section-heading"><span class="eyebrow">HOW IT MOVES FORWARD</span><h2>A practical development sequence.</h2></div><ol class="service-flow">'+workflow+'</ol></div></section>'+
      ctaBand("Have a requirement for "+service.title.toLowerCase()+"?","Share what you have, what needs to change and the result you want to achieve.","../");
    const schema={"@context":"https://schema.org","@type":"Service","name":service.title,"description":service.intro,"provider":{"@id":BASE+"#org"},"url":BASE+service.slug+"/"};
    renderPage(service.slug+"/",service.title+" | Linqore",service.intro,body,service.slug,schema);
  });
}
function buildPortfolio() {
  const cards=DATA.portfolio.projects.map((p,i)=>projectCard(p,"../",i)).join("");
  const tools=DATA.portfolio.tools.map((group)=>
    '<article class="tool-card"><span class="eyebrow">'+esc(group.title)+'</span><p>'+esc(group.description)+'</p><ul>'+group.items.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></article>'
  ).join("");
  const body=pageIntro("ENGINEERING PORTFOLIO","A closer look at the design work.",
    "Original PCB layout files and 3D design views, presented together with the engineering context and review points that matter.",
    [["Home",""],["Portfolio","portfolio/"]],"assets/illustrations/engineering-cycle.svg",
    "A four-stage engineering process connecting requirements, design, integration and handover.",1)+
    '<section class="section"><div class="container"><div class="section-heading section-heading-split"><div><span class="eyebrow">SELECTED PROJECT RECORDS</span><h2>Two design views. <em>One technical story.</em></h2></div>'+
    '<p>Open each project to view the original 2D PCB layout alongside its 3D visualisation. The notes distinguish what the drawings show from what still needs verification.</p></div><div class="projects-grid projects-grid-page">'+cards+'</div>'+
    '<p class="evidence-note">'+esc(DATA.portfolio.note)+'</p></div></section>'+
    '<section class="section section-soft"><div class="container"><div class="section-heading"><span class="eyebrow">ENGINEERING TOOLSET</span><h2>Tools and platforms represented in the work.</h2></div><div class="tools-grid">'+tools+'</div></div></section>'+
    ctaBand("Have an existing board or product concept?","Share the schematic, PCB, CAD model or prototype and tell us what you want to achieve.","../");
  renderPage("portfolio/","Engineering Portfolio | Linqore",DATA.portfolio.intro,body,"portfolio",
    {"@context":"https://schema.org","@type":"CollectionPage","name":"Linqore Engineering Portfolio","url":BASE+"portfolio/"});
  DATA.portfolio.projects.forEach(buildProjectPage);
}
function buildProjectPage(project) {
  const detail=project.detail||{};
  const depth=2, rel="../../";
  const areas=(detail.designAreas||[]).map((item,index)=>
    '<article class="project-area"><span>0'+(index+1)+'</span><div><h3>'+esc(item.title)+'</h3><p>'+esc(item.copy)+'</p></div></article>'
  ).join("");
  const checks=(detail.reviewPoints||[]).map((item)=>'<li>'+esc(item)+'</li>').join("");
  const questions=(detail.questions||[]).map((item)=>({q:item.q,a:item.a}));
  const images='<div class="project-visual-grid"><figure class="project-visual"><a href="'+BASE+esc(project.layout)+'" data-lightbox aria-label="Open original full-size 2D PCB layout">'+
    '<img src="'+BASE+esc(project.layout)+'" alt="'+esc(project.layoutAlt)+'" width="'+project.layoutWidth+'" height="'+project.layoutHeight+'" loading="eager" decoding="async" fetchpriority="high"></a>'+
    '<figcaption><span>01 / 2D PCB LAYOUT</span><small>Original board arrangement and routing view</small></figcaption></figure>'+
    '<figure class="project-visual"><a href="'+BASE+esc(project.render)+'" data-lightbox aria-label="Open original full-size 3D PCB visualisation">'+
    '<img src="'+BASE+esc(project.render)+'" alt="'+esc(project.renderAlt)+'" width="'+project.renderWidth+'" height="'+project.renderHeight+'" loading="eager" decoding="async"></a>'+
    '<figcaption><span>02 / 3D VISUALISATION</span><small>Component positions and physical presentation</small></figcaption></figure></div>';
  const body='<section class="project-hero"><div class="container"><ol class="breadcrumbs"><li><a href="../../">Home</a></li><li><a href="../../portfolio/">Portfolio</a></li><li><span aria-current="page">'+esc(project.title)+'</span></li></ol>'+
    '<div class="project-hero-copy"><span class="eyebrow">'+esc(project.number)+' / '+esc(project.category)+'</span><h1>'+esc(project.title)+'</h1><p>'+esc(project.summary)+'</p></div>'+images+'</div></section>'+
    '<section class="section"><div class="container project-intro-grid"><div><span class="eyebrow">PROJECT OVERVIEW</span><h2>What the design <em>brings together.</em></h2></div><div><p>'+esc(detail.intro||project.summary)+'</p><p>'+esc(detail.intent||"The drawings are presented as a design record and should be reviewed against the native files and project requirements.")+'</p></div></div></section>'+
    '<section class="section section-soft"><div class="container"><div class="section-heading"><span class="eyebrow">DESIGN AREAS</span><h2>Key parts of the <em>engineering layout.</em></h2></div><div class="project-areas">'+areas+'</div></div></section>'+
    '<section class="section"><div class="container review-grid"><div><span class="eyebrow">TECHNICAL REVIEW</span><h2>Checks before the <em>next stage.</em></h2><p>These points need to be checked against the schematic, component data, operating conditions and project requirements before fabrication or use.</p></div><ul class="review-list">'+checks+'</ul></div></section>'+
    (detail.boundary?'<section class="section section-soft"><div class="container"><div class="boundary-note"><b>Scope and evidence</b><p>'+esc(detail.boundary)+'</p></div></div></section>':'')+
    (questions.length?'<section class="section"><div class="container faq-layout"><div class="faq-heading"><span class="eyebrow">PROJECT QUESTIONS</span><h2>What the project record <em>does and does not show.</em></h2></div>'+faq(questions)+'</div></section>':'')+
    ctaBand("Discuss a similar engineering requirement.","Tell us about the board, product or design problem you are working on.","../../")+
    '<section class="section"><div class="container"><a class="text-link" href="../../portfolio/">'+icon.arrow+' Back to all portfolio projects</a></div></section>';
  const schema={"@context":"https://schema.org","@type":"CreativeWork","name":project.title,"description":project.summary,"url":BASE+"portfolio/"+project.id+"/","creator":{"@id":BASE+"#org"}};
  renderPage("portfolio/"+project.id+"/",project.title+" | Linqore Portfolio",project.summary,body,"portfolio",schema);
}
function buildResearch() {
  const articles=DATA.research.notes.map((note,index)=>
    '<article class="research-entry" id="'+esc(note.id)+'" data-reveal><div class="research-entry-head"><span class="research-index">TECHNICAL NOTE 0'+(index+1)+' / '+esc(note.kind)+'</span><h2>'+esc(note.title)+'</h2><p>'+esc(note.summary)+'</p></div>'+
    '<div class="research-entry-body">'+note.sections.map((section,sub)=>
      '<section><span>SECTION 0'+(sub+1)+'</span><h3>'+esc(section.heading)+'</h3><p>'+esc(section.copy)+'</p>'+
      (section.points&&section.points.length?'<ul>'+section.points.map(point=>'<li>'+esc(point)+'</li>').join("")+'</ul>':'')+'</section>'
    ).join("")+'</div></article>'
  ).join("");
  const body=pageIntro("R&D / TECHNICAL LIBRARY","Engineering decisions, explained in context.",
    "Notes on microcontrollers, firmware architecture, PCB review and CAD preparation. Use them to frame better questions and more traceable design decisions.",
    [["Home",""],["R&D","research/"]],"assets/illustrations/research-lab.svg",
    "Electronics prototype measurement and engineering review illustration.",1)+
    '<section class="section"><div class="container research-intro-grid"><div><span class="eyebrow">WHY THESE NOTES EXIST</span><h2>Understand the choices behind <em>a practical design.</em></h2></div>'+
    '<p>Good engineering depends on the decisions made before and during implementation. These notes explain selected topics and highlight the checks worth making against real project requirements, component datasheets and prototype results.</p></div></section>'+
    '<section class="section section-soft"><div class="container"><nav class="research-index-list" aria-label="Technical notes">'+
    DATA.research.notes.map((note,index)=>'<a href="#'+esc(note.id)+'"><span>0'+(index+1)+'</span>'+esc(note.title)+icon.arrowUp+'</a>').join("")+
    '</nav><div class="research-entries">'+articles+'</div></div></section>'+
    ctaBand("Working through a design decision?","Share the schematic, firmware challenge, CAD model or product requirement and we can discuss a suitable review.","../");
  renderPage("research/","Research & Development Notes | Linqore",DATA.research.intro,body,"research",
    {"@context":"https://schema.org","@type":"CollectionPage","name":"Linqore Technical Notes","url":BASE+"research/"});
}
function buildAbout() {
  const story=DATA.about.story.split("\n").filter(Boolean).map((line)=>'<p>'+esc(line)+'</p>').join("");
  const values=DATA.about.values.map((value,index)=>
    '<article class="value-card" data-reveal><span>0'+(index+1)+'</span><h3>'+esc(value.t)+'</h3><p>'+esc(value.d)+'</p></article>'
  ).join("");
  const body=pageIntro("ABOUT LINQORE","Engineering support shaped around the product.",
    DATA.about.intro,[["Home",""],["About us","about/"]],"assets/illustrations/engineering-cycle.svg",
    "A four-stage engineering process connecting requirements, design, integration and handover.",1)+
    '<section class="section"><div class="container about-story-grid"><div><span class="eyebrow">OUR APPROACH</span><h2>Understand the need. <em>Define the work.</em></h2></div><div class="about-story">'+story+'</div></div></section>'+
    '<section class="section section-soft"><div class="container"><div class="section-heading"><span class="eyebrow">WORKING PRINCIPLES</span><h2>What guides each <em>engineering engagement.</em></h2></div><div class="values-grid">'+values+'</div></div></section>'+
    '<section class="section"><div class="container about-closing"><span class="eyebrow">CLEAR FROM THE START</span><h2>One focused task or a coordinated <em>product development scope.</em></h2><p>We agree the engineering work, review points and final outputs before the project moves ahead. Additional support is discussed as a separate scope when needed.</p><a class="text-link" href="../contact/">Start a project conversation '+icon.arrow+'</a></div></section>'+
    ctaBand("Have a product idea or engineering challenge?","Tell us what exists today and what you want to achieve. We will help clarify the next step.","../");
  renderPage("about/","About Linqore | Product and Electronics Engineering",DATA.about.intro,body,"about",
    {"@context":"https://schema.org","@type":"AboutPage","name":"About Linqore","url":BASE+"about/"});
}
function buildContact() {
  const options=SERVICE_DEFS.map((service)=>'<option value="'+esc(service.title)+'">'+esc(service.title)+'</option>').join("");
  const questions=DATA.faq.items.slice(0,5);
  const body=pageIntro("CONTACT / PROJECT ENQUIRY","Let's understand what you're building.",
    DATA.request.sub,[["Home",""],["Contact","contact/"]],"assets/illustrations/engineering-system.svg",
    "Engineering system architecture illustration.",1)+
    '<section class="section"><div class="container contact-grid"><form class="contact-form" id="project-enquiry" data-endpoint="https://formsubmit.co/ajax/'+encodeURIComponent(CONTACT.email)+'" novalidate>'+
    '<div class="form-heading"><span class="eyebrow">PROJECT BRIEF</span><h2>Tell us about the <em>requirement.</em></h2><p>Share what the product should do, the files or prototype available and where you need help.</p></div>'+
    '<div class="form-grid"><label>Your name<input name="name" autocomplete="name" maxlength="80" required placeholder="Your name"></label>'+
    '<label>Phone or email<input name="contact" autocomplete="email" maxlength="120" required placeholder="How can we reach you?"></label>'+
    '<label>City <span>(optional)</span><input name="city" autocomplete="address-level2" maxlength="80" placeholder="Your city"></label>'+
    '<label>Engineering service<select name="service"><option value="">Choose a service</option>'+options+'<option value="Integrated product development">Integrated product development</option><option value="Not sure yet">Not sure yet</option></select></label>'+
    '<label class="form-wide">Estimated budget <span>(optional)</span><input name="budget" maxlength="80" placeholder="'+esc(DATA.request.budgetHint)+'"></label>'+
    '<label class="form-wide">Project details<textarea name="details" rows="6" maxlength="3000" required placeholder="What should the product do? What already exists? What needs to be designed or improved?"></textarea></label>'+
    '<div class="form-honey" aria-hidden="true"><label>Leave this field empty<input name="_honey" tabindex="-1" autocomplete="off"></label></div></div>'+
    '<div class="form-actions"><button class="button button-primary" type="submit">Send project enquiry '+icon.arrow+'</button><p>We use these details only to respond to your enquiry and related project discussion.</p></div>'+
    '<div class="form-status" id="form-status" role="status" aria-live="polite" hidden></div></form>'+
    '<aside class="contact-aside"><div class="contact-aside-card"><span class="eyebrow">DIRECT CONTACT</span><h3>Talk through the requirement.</h3><a href="mailto:'+esc(CONTACT.email)+'">'+icon.mail+esc(CONTACT.email)+'</a><a href="tel:'+esc(TEL)+'">'+icon.arrow+esc(PHONE)+'</a><a href="'+WA+'" target="_blank" rel="noopener noreferrer">WhatsApp conversation '+icon.arrowUp+'</a><span class="contact-location">'+icon.pin+esc(CONTACT.city)+', Pakistan</span></div>'+
    '<div class="contact-aside-note"><b>A useful first brief</b><p>Function, power, size, operating environment, expected interfaces and any existing sketches or files are helpful. You do not need every detail decided before contacting us.</p></div></aside></div></section>'+
    '<section class="section section-soft"><div class="container faq-layout"><div class="faq-heading"><span class="eyebrow">BEFORE YOU SEND</span><h2>Common project <em>questions.</em></h2></div>'+faq(questions)+'</div></section>';
  renderPage("contact/","Contact Linqore | Discuss an Engineering Project",DATA.request.sub,body,"contact",
    {"@context":"https://schema.org","@type":"ContactPage","name":"Contact Linqore","url":BASE+"contact/"});
}
function buildLegal() {
  DATA.legal.docs.forEach((doc)=>{
    const sections=doc.sections.map((section)=>'<section><h2>'+esc(section.t)+'</h2><p>'+esc(section.b)+'</p></section>').join("");
    const body=pageIntro("WEBSITE INFORMATION",doc.title,"Information about using the Linqore website and contacting the engineering team.",
      [["Home",""],[doc.title,doc.id+"/"]],null,null,1)+
      '<section class="section"><div class="container legal-document"><p class="legal-updated">Last updated: '+esc(DATA.legal.updated)+'</p>'+sections+'</div></section>';
    renderPage(doc.id+"/",doc.title+" | Linqore",doc.title+" for the Linqore website.",body,doc.id,
      {"@context":"https://schema.org","@type":"WebPage","name":doc.title,"url":BASE+doc.id+"/"});
  });
}
function build404() {
  const body='<section class="not-found"><div class="container"><span class="eyebrow">404 / PAGE NOT FOUND</span><h1>This page is not part of the <em>engineering route.</em></h1><p>The address may have changed or the page may no longer exist.</p><a class="button button-primary" href="'+BASE+'">Return to Linqore '+icon.arrow+'</a></div></section>';
  renderPage("404-temp/","Page not found | Linqore","The requested Linqore page could not be found.",body,"",null);
  const temp=path.join(OUT,"404-temp","index.html");
  let html=fs.readFileSync(temp,"utf8");
  html=html.replace(/href="\.\.\//g,'href="').replace(/src="\.\.\//g,'src="');
  html=html.replace('<link rel="canonical" href="'+BASE+'404-temp/">','<meta name="robots" content="noindex">');
  fs.writeFileSync(path.join(OUT,"404.html"),html,"utf8");
  fs.rmSync(path.join(OUT,"404-temp"),{recursive:true,force:true});
}
function buildMetadata() {
  const pages=["","services/","product-design/","embedded-systems/","pcb-design/","portfolio/",
    ...DATA.portfolio.projects.map((p)=>"portfolio/"+p.id+"/"),"research/","about/","contact/","privacy/","terms/"];
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    pages.map((p)=>'  <url><loc>'+BASE+p+'</loc><changefreq>monthly</changefreq><priority>'+(p===""?"1.0":"0.8")+'</priority></url>').join("\n")+
    '\n</urlset>\n';
  fs.writeFileSync(path.join(OUT,"sitemap.xml"),xml,"utf8");
  fs.writeFileSync(path.join(OUT,"robots.txt"),"User-agent: *\nAllow: /\nDisallow: /scripts/\nSitemap: "+BASE+"sitemap.xml\n","utf8");
  const manifest={name:"Linqore Engineering",short_name:"Linqore",description:"Product design, embedded systems and PCB engineering.",start_url:"./",scope:"./",display:"standalone",background_color:"#f4f7fb",theme_color:"#071b33",icons:[
    {src:"assets/icon-192.png",sizes:"192x192",type:"image/png"},{src:"assets/icon-512.png",sizes:"512x512",type:"image/png"}
  ]};
  fs.writeFileSync(path.join(OUT,"site.webmanifest"),JSON.stringify(manifest,null,2)+"\n","utf8");
}
function copyStatic() {
  fs.cpSync(path.join(ROOT,"assets"),path.join(OUT,"assets"),{recursive:true});
  fs.cpSync(path.join(ROOT,"fonts"),path.join(OUT,"fonts"),{recursive:true});
  for(const file of ["_headers","og-image.png",".nojekyll"]) {
    const source=path.join(ROOT,file);
    if(fs.existsSync(source)) fs.copyFileSync(source,path.join(OUT,file));
  }
}
function validate() {
  const htmlFiles=[];
  function walk(folder) {
    for(const item of fs.readdirSync(folder,{withFileTypes:true})) {
      const target=path.join(folder,item.name);
      if(item.isDirectory()) walk(target);
      else if(item.name.endsWith(".html")) htmlFiles.push(target);
    }
  }
  walk(OUT);
  if(htmlFiles.length!==15) throw new Error("Expected 14 site pages plus 404; generated "+htmlFiles.length+".");
  const titles=new Set();
  const full=htmlFiles.map((file)=>{
    const html=fs.readFileSync(file,"utf8");
    if(!html.includes("Content-Security-Policy")) throw new Error("Missing CSP: "+file);
    if(/<script>[^<]/.test(html)) throw new Error("Unexpected inline JavaScript: "+file);
    const title=(html.match(/<title>([^<]+)<\/title>/)||[])[1];
    if(!title||titles.has(title)) throw new Error("Missing or duplicate title: "+file);
    titles.add(title);
    if(/solar-fault-detection|attendance-management|health-monitoring|Solar Fault Detection System|Smart Attendance Management System|Health Monitoring System|href="[^"]*products\//i.test(html)) {
      throw new Error("A retired product page or reference remains: "+file);
    }
    return html;
  }).join("\n");
  if(!full.includes("engineering-workflow.webp") || !full.includes("engineering-stages-sprite.webp") || !full.includes("hero-stage-strip")) throw new Error("Homepage engineering image sequence is missing.");
  if(!full.includes('id="process"')) throw new Error("Engineering process section is missing.");
  if(!full.includes("Battery Charging &amp; 12 V / 3 A Motor Control Board")) throw new Error("Portfolio content is missing.");
  if(full.includes("id=\"f-product\"")||full.includes('name="product"')) throw new Error("Retired product selection remains in a form.");
  for(const project of DATA.portfolio.projects) {
    for(const file of [project.layout,project.render]) {
      const asset=path.join(ROOT,file);
      if(!fs.existsSync(asset)) throw new Error("Missing original portfolio image: "+file);
      const html=fs.readFileSync(path.join(OUT,"portfolio",project.id,"index.html"),"utf8");
      if(!html.includes(file)) throw new Error("Project image not used on its case study: "+file);
    }
  }
  const requiredVisuals = [
    "assets/logo.svg", "assets/brand-mark.svg",
    "assets/illustrations/engineering-cycle.svg",
    "assets/illustrations/engineering-system.svg",
    "assets/illustrations/product-design.svg",
    "assets/illustrations/embedded-systems.svg",
    "assets/illustrations/pcb-design.svg",
    "assets/illustrations/research-lab.svg",
    "assets/hero/engineering-workflow.webp",
    "assets/hero/engineering-stages-sprite.webp",
    "assets/portfolio/battery-board-2d.png", "assets/portfolio/battery-board-3d.png",
    "assets/portfolio/compact-controller-2d.png", "assets/portfolio/compact-controller-3d.png",
    "assets/portfolio/expansion-board-2d.png", "assets/portfolio/expansion-board-3d.png"
  ];
  for (const visual of requiredVisuals) {
    if (!fs.existsSync(path.join(ROOT, visual))) throw new Error("Required website visual is missing: " + visual);
  }
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    for (const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
      const source = match[1];
      if (source.startsWith("data:")) continue;
      const localPath = source.startsWith(BASE)
        ? path.join(ROOT, source.slice(BASE.length))
        : path.resolve(path.dirname(file), source);
      if (!fs.existsSync(localPath)) throw new Error("Generated image points to a missing local asset: " + source + " in " + file);
    }
  }
  const css=fs.readFileSync(path.join(ROOT,"assets/site.css"),"utf8");
  if(css.split("{").length!==css.split("}").length) throw new Error("Unbalanced CSS rules.");
  for(const term of ["--navy-950:","--blue:","@media(max-width:860px)","@media(max-width:600px)","prefers-reduced-motion"]) {
    if(!css.includes(term)) throw new Error("Missing required responsive/style token: "+term);
  }
  const js=fs.readFileSync(path.join(ROOT,"assets/site.js"),"utf8");
  new vm.Script(js,{filename:"assets/site.js"});
  if(!js.includes("formsubmit.co/ajax")) throw new Error("Contact form handler is missing.");
  const hero=path.join(OUT,"assets/hero/engineering-workflow.webp");
  const stages=path.join(OUT,"assets/hero/engineering-stages-sprite.webp");
  if(!fs.existsSync(hero)||fs.statSync(hero).size<5000) throw new Error("Homepage engineering hero image is missing or too small.");
  if(!fs.existsSync(stages)||fs.statSync(stages).size<5000) throw new Error("Homepage engineering stage images are missing or too small.");
  if(!css.includes("hero-stage-art") || !css.includes("stagePulse")) throw new Error("Homepage stage image animation styles are missing.");
  if(!css.includes(".hero-stage-image")) throw new Error("The individual hero stage images are not styled.");
  console.log("Built and validated "+htmlFiles.length+" HTML documents. Product catalogue removed; original PCB case studies retained.");
}
function build() {
  fs.rmSync(OUT,{recursive:true,force:true});
  fs.mkdirSync(OUT,{recursive:true});
  buildHome();
  buildServices();
  buildServicePages();
  buildPortfolio();
  buildResearch();
  buildAbout();
  buildContact();
  buildLegal();
  build404();
  buildMetadata();
  copyStatic();
  validate();
}
build();
