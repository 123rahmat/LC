/* Linqore static-site builder.
 * JavaScript only: reads scripts/content.json and writes the complete site to /public.
 * Run with: node scripts/build-site.js
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public");
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, "content.json"), "utf8"));
const BASE = "https://123rahmat.github.io/LC/";
const CONTACT = DATA.contact;
const PHONE = CONTACT.phone;
const TEL = PHONE.replace(/\s+/g, "");
const FORM_TO = CONTACT.email;
const WA = "https://wa.me/" + CONTACT.wa + "?text=" + encodeURIComponent("Hi Linqore, I'd like to discuss a product engineering requirement.");

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[ch]));

const read = (relativePath) => fs.readFileSync(path.join(ROOT, relativePath));
function pngDimensions(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.length < 24 || bytes.toString("ascii", 1, 4) !== "PNG") throw new Error("Portfolio image is not a valid PNG: " + file);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), bytes: bytes.length };
}
const version = (relativePath) => crypto.createHash("sha256").update(read(relativePath)).digest("hex").slice(0, 10);
const V = Object.fromEntries([
  "assets/site.css", "assets/site.js", "assets/logo.svg", "assets/brand-mark.svg",
  "assets/apple-touch-icon.png", "assets/favicon-32.png", "assets/favicon-16.png", "assets/favicon-48.png"
].map((file) => [file, version(file)]));

const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data: https://images.pexels.com",
  "connect-src 'self' https://formsubmit.co",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "manifest-src 'self'",
  "upgrade-insecure-requests"
].join("; ");

const icon = (paths, extra = "") =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
  extra + ">" + paths + "</svg>";

const ICON = {
  board: icon('<rect x="4.5" y="4.5" width="15" height="15" rx="1.8"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 12H6.5L4 14.5H1.5M15 12h2.5L20 10h2.5M12 9V6.5L14 4.5V2M12 15v2.5L10 19.5V22"/>'),
  chip: icon('<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>'),
  check: icon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  arr: icon('<path d="M5 12h14M13 6l6 6-6 6"/>', ' class="arr"'),
  down: icon('<path d="m6 9 6 6 6-6"/>'),
  call: icon('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  pin: icon('<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  layers: icon('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>')
};

const WAICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-1-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6 0-.9.4s-1.2 1.1-1.2 2.7 1.2 3.2 1.4 3.4 2.4 3.6 5.7 5c2.1.9 3 1 4 .8.7-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.3-.2-.6-.4z"/></svg>';

const MARK = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g fill="none" stroke="#245b91" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><rect x="20.5" y="20.5" width="23" height="23" rx="6.5" transform="rotate(45 32 32)"/><path d="M32 14V8.6M50 32h5.4M32 50v5.4M14 32H8.6"/></g><circle cx="32" cy="32" r="5" fill="#245b91"/><circle cx="32" cy="6.4" r="3.4" fill="#245b91"/><circle cx="57.6" cy="32" r="3.4" fill="#245b91"/><circle cx="32" cy="57.6" r="3.4" fill="#245b91"/><circle cx="6.4" cy="32" r="3.4" fill="#245b91"/></svg>';
const FAVICON = "assets/brand-mark.svg?v=" + V["assets/brand-mark.svg"];

const SERVICES = [
  {
    slug: "product-design", icon: "layers", nav: "Product design",
    short: "Concept, CAD, product architecture and prototyping",
    title: "Product Design and Development | Linqore",
    desc: "Product design support from requirements and feasibility to concepts, CAD, enclosure coordination and prototype planning.",
    h1: "Product design that turns an idea into a practical product",
    intro: "We help define and develop product concepts with attention to function, usability, mechanical constraints and the electronics that will power the final product.",
    build: [
      ["Requirements and feasibility", "Clarify what the product must do, who will use it and the constraints that shape a practical solution."],
      ["Concept and product architecture", "Explore design directions and define how the product's mechanical and electronic parts fit together."],
      ["CAD and enclosure design", "Develop product form and enclosure concepts with attention to board fit, connectors, access and assembly."],
      ["Prototype planning", "Prepare a practical prototype path and review design-for-manufacture considerations."]
    ],
    tech: ["SOLIDWORKS", "Mechanical CAD", "Product design", "Product architecture", "Enclosure concepts", "Prototype planning", "Design for manufacture (DFM)", "Mechanical engineering"],
    faq: [
      ["Can I approach you with only an idea?", "Yes. We can start with a requirements discussion and feasibility review, then define a suitable next step."],
      ["Do you manufacture products in-house?", "Manufacturing arrangements depend on the project. We can prepare design files and agree prototype support separately."],
      ["Can product design include electronics?", "Yes. Product design can be coordinated with embedded systems and PCB design as part of one product scope."]
    ]
  },
  {
    slug: "embedded-systems", icon: "chip", nav: "Embedded systems solutions",
    short: "Microcontroller firmware, sensors and control",
    title: "Embedded Systems Solutions and Firmware | Linqore",
    desc: "Embedded systems and firmware development for microcontrollers, sensors, actuators and electronic control applications.",
    h1: "Embedded systems solutions for real-world devices",
    intro: "We develop the firmware and control logic that make electronic devices work: reading sensors, controlling outputs, managing communication and handling operating conditions.",
    build: [
      ["Microcontroller firmware", "Develop C and C++ firmware for suitable microcontroller platforms, including ESP32 and STM32."],
      ["Sensor and actuator integration", "Read sensors and control relays, motors and other outputs according to the system requirements."],
      ["Communication interfaces", "Implement device communication using interfaces such as UART, SPI, I2C, CAN and RS-485 where suitable."],
      ["Testing and debugging", "Test system behaviour, troubleshoot firmware and document agreed functions and interfaces."]
    ],
    tech: ["Embedded systems", "Firmware development", "ESP32", "STM32", "C and C++", "GPIO and interrupts", "Timers and PWM", "UART · SPI · I2C", "CAN · RS-485", "IoT devices", "RTOS"],
    faq: [
      ["Which microcontrollers do you work with?", "The platform is selected according to the requirements. Common options include ESP32 and STM32."],
      ["Can you work with existing firmware?", "Yes. Existing firmware can be reviewed, debugged or extended when the source code and hardware details are available."],
      ["Can you integrate sensors and motors?", "Yes. Sensor inputs and actuator control can be included in the agreed embedded system scope."]
    ]
  },
  {
    slug: "pcb-design", icon: "board", nav: "PCB design",
    short: "Schematics, board layout and fabrication files",
    title: "PCB Design and Electronics Engineering | Linqore",
    desc: "PCB and electronics design, from circuit architecture and schematic capture to component selection, board layout and fabrication files.",
    h1: "PCB design built around the complete electronic product",
    intro: "We develop electronic hardware with the firmware, enclosure and operating environment in mind. Scope can include circuit architecture, schematic capture, component selection, PCB placement and routing, design-rule checks and manufacturing documentation.",
    build: [
      ["Circuit architecture and schematics", "Translate functional requirements into a circuit, select suitable components and document the design."],
      ["PCB placement and routing", "Lay out the board with attention to power, grounding, signal paths, thermal needs, connectors and mechanical constraints."],
      ["Design checks and review", "Run electrical and design-rule checks, review footprints and prepare the design for prototype fabrication."],
      ["Fabrication handoff", "Prepare agreed deliverables such as Gerber files, drill files, BOM and pick-and-place data where applicable."]
    ],
    tech: ["PCB design", "Electronics engineering", "Circuit design", "Altium Designer", "EasyEDA", "KiCad", "Schematic capture", "PCB layout", "Component selection", "ERC / DRC", "Gerber", "BOM", "DFM / DFA", "PCB fabrication"],
    faq: [
      ["Can you design a PCB from my existing schematic?", "Yes. We can review an existing schematic and develop the board layout and fabrication package within the agreed scope."],
      ["Can you help select components?", "Yes. Component selection considers function, availability, cost, electrical ratings and lifecycle considerations."],
      ["Do you provide assembled boards?", "Board fabrication and assembly depend on the required quantities and supplier arrangements. We can prepare design files and agree prototype support separately."]
    ]
  }
];

const contentServices = DATA.services.items;
if (contentServices.length !== 3) throw new Error("Exactly three core service definitions are required.");
const serviceLinks = new Map(contentServices.map((service, index) => [service.t, SERVICES[index].slug]));

const SERVICE_IMAGES = {
  "product-design": {
    src: "https://images.pexels.com/photos/7504746/pexels-photo-7504746.jpeg?cs=srgb&dl=pexels-cottonbro-7504746.jpg&fm=jpg",
    page: "https://www.pexels.com/photo/a-man-using-a-computer-in-designing-7504746/",
    alt: "Product designer using CAD software at a desktop workstation",
    credit: "cottonbro studio"
  },
  "embedded-systems": {
    src: "https://images.pexels.com/photos/32633641/pexels-photo-32633641.jpeg?cs=srgb&dl=pexels-alexeydemidov-32633641.jpg&fm=jpg",
    page: "https://www.pexels.com/photo/close-up-of-breadboard-and-microcontroller-on-desk-32633641/",
    alt: "Microcontroller and breadboard on an electronics workbench",
    credit: "Alexey Demidov"
  },
  "pcb-design": {
    src: "https://images.pexels.com/photos/35652412/pexels-photo-35652412.jpeg?auto=compress&cs=tinysrgb&w=1600",
    page: "https://www.pexels.com/photo/high-resolution-electronics-component-close-up-35652412/",
    alt: "Close-up of electronic circuit board components",
    credit: "Tanha Tamanna Syed"
  },
  "prototype": {
    src: "https://images.pexels.com/photos/30415869/pexels-photo-30415869.jpeg?cs=srgb&dl=pexels-jakubzerdzicki-30415869.jpg&fm=jpg",
    page: "https://www.pexels.com/photo/3d-printing-prototype-via-tablet-in-workshop-30415869/",
    alt: "Designer reviewing a 3D prototype on a tablet beside 3D printers",
    credit: "Jakub Zerdzicki"
  }
};
const HOME_SHOWCASE = [
  {title:"Mechanical design & SOLIDWORKS",eyebrow:"PRODUCT DESIGN",
   description:"Product form, enclosure modelling and mechanical fit.",
   image:SERVICE_IMAGES["product-design"].src,alt:SERVICE_IMAGES["product-design"].alt,
   credit:SERVICE_IMAGES["product-design"].credit,source:SERVICE_IMAGES["product-design"].page,mode:"photo",link:"product-design/"},
  {title:"Embedded systems development",eyebrow:"ELECTRONICS & FIRMWARE",
   description:"Microcontrollers, sensors, firmware and bench-level debugging.",
   image:SERVICE_IMAGES["embedded-systems"].src,alt:SERVICE_IMAGES["embedded-systems"].alt,
   credit:SERVICE_IMAGES["embedded-systems"].credit,source:SERVICE_IMAGES["embedded-systems"].page,mode:"photo",link:"embedded-systems/"},
  {title:"Prototyping & product development",eyebrow:"FROM MODEL TO PHYSICAL FORM",
   description:"A visual reference for prototype planning, fit and physical iteration.",
   image:SERVICE_IMAGES.prototype.src,alt:SERVICE_IMAGES.prototype.alt,
   credit:SERVICE_IMAGES.prototype.credit,source:SERVICE_IMAGES.prototype.page,mode:"photo",link:"product-design/"},
  {title:"ESP32 development board",eyebrow:"LINQORE PCB WORK",
   description:"An original PCB design visualisation from the current Linqore portfolio.",
   image:"assets/portfolio/compact-controller-3d.png",
   alt:"Original 3D visualisation of the Linqore ESP32-based development board",
   credit:"Linqore",source:"work/#esp32-development",mode:"board",link:"work/#esp32-development"}
];

function svgArt(kind) {
  const arts = {
    "product-design": '<g stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m160 35 82 45v90l-82 45-82-45V80z"/><path d="m78 80 82 47 82-47M160 127v88" class="a2"/><path d="m118 56 82 46M118 146l82 46" stroke-dasharray="5 6"/></g>',
    "pcb-design": '<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="48" y="28" width="224" height="184" rx="12"/><rect x="127" y="82" width="66" height="66" rx="7" class="a2"/><rect x="143" y="98" width="34" height="34" rx="3"/><path d="M127 94H98L82 78H68M127 112H105L91 126H68M127 136H105L91 150H68M193 94H222L238 78H252M193 112H215L229 126H252M193 136H215L229 150H252M160 82V63L145 48V42M160 148v18l15 15v16M143 82V68h-18M177 148v18h18" class="a2"/><circle cx="68" cy="78" r="5"/><circle cx="68" cy="126" r="5"/><circle cx="68" cy="150" r="5"/><circle cx="252" cy="78" r="5"/><circle cx="252" cy="126" r="5"/><circle cx="252" cy="150" r="5"/><circle cx="70" cy="50" r="4"/><circle cx="250" cy="190" r="4"/><circle cx="70" cy="190" r="4"/><circle cx="250" cy="50" r="4"/></g>',
    "embedded-systems": '<g stroke="currentColor" stroke-width="1.7"><rect x="100" y="55" width="120" height="120" rx="12"/><rect x="132" y="87" width="56" height="56" rx="5" class="a2"/><path d="M120 55V35M140 55V35M160 55V35M180 55V35M200 55V35M120 175v20M140 175v20M160 175v20M180 175v20M200 175v20M100 75H80M100 95H80M100 115H80M100 135H80M220 75h20M220 95h20M220 115h20M220 135h20" class="a2"/><circle cx="160" cy="115" r="7" class="a2f"/></g>',
    services: '<g stroke="currentColor" stroke-width="1.6"><rect x="20" y="30" width="120" height="80" rx="10"/><rect x="180" y="30" width="120" height="80" rx="10"/><rect x="100" y="140" width="120" height="80" rx="10" class="a2"/><path d="M80 110v30h40M240 110v30h-40" class="a2" stroke-dasharray="5 6"/></g>',
    about: '<g stroke="currentColor" stroke-width="1.6"><circle cx="160" cy="120" r="80"/><circle cx="160" cy="120" r="50" class="a2"/><circle cx="160" cy="120" r="8" class="a2f"/><circle cx="240" cy="120" r="6" fill="currentColor"/><circle cx="104" cy="64" r="6" fill="currentColor"/><circle cx="110" cy="166" r="6" fill="currentColor"/></g>',
    contact: '<g stroke="currentColor" stroke-width="1.6"><rect x="40" y="60" width="240" height="140" rx="14"/><path d="m44 66 116 80 116-80" class="a2"/></g>',
    legal: '<g stroke="currentColor" stroke-width="1.6"><path d="M160 30 90 58v56c0 44 30 76 70 92 40-16 70-48 70-92V58z"/><path d="m130 118 22 22 40-44" class="a2" stroke-width="2.4"/></g>'
  };
  return '<svg viewBox="0 0 320 240" fill="none" aria-hidden="true">' + (arts[kind] || arts.services) + "</svg>";
}

function schemaScript(value) {
  return '<script type="application/ld+json">' + JSON.stringify(value).replace(/<\//g, "<\\/") + "</script>";
}
const ORG = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": BASE + "#org",
  "name": "Linqore",
  "url": BASE,
  "image": BASE + "og-image.png",
  "logo": BASE + "og-image.png",
  "telephone": PHONE,
  "description": "Physical product design, embedded systems solutions and PCB design in Pakistan.",
  "address": { "@type": "PostalAddress", "addressLocality": CONTACT.city, "addressCountry": "PK" },
  "areaServed": { "@type": "Country", "name": "Pakistan" },
  "currenciesAccepted": "PKR",
  "contactPoint": {
    "@type": "ContactPoint", "telephone": PHONE,
    "contactType": "customer service", "availableLanguage": ["English", "Urdu"]
  }
};

function breadcrumbSchema(trail) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": trail.map(([name, url], index) => ({
      "@type": "ListItem", "position": index + 1, "name": name, "item": BASE + url
    }))
  };
}
function faqSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": items.map(([question, answer]) => ({
      "@type": "Question", "name": question,
      "acceptedAnswer": { "@type": "Answer", "text": answer }
    }))
  };
}
function navLink(rel, href, label, key, current) {
  return '<a href="' + rel + href + '"' + (current === key ? ' aria-current="page"' : "") + ">" + label + "</a>";
}

function renderPage(pagePath, title, description, body, schemas = [], current = "") {
  const depth = pagePath.split("/").filter(Boolean).length;
  const rel = "../".repeat(depth);
  const serviceMenu = SERVICES.map((service) =>
    '<a href="' + rel + service.slug + '/"' + (current === service.slug ? ' aria-current="page"' : "") +
    '><span class="ico">' + ICON[service.icon] + '</span><span><b>' + escapeHtml(service.nav) +
    '</b><small>' + escapeHtml(service.short) + "</small></span></a>"
  ).join("");
  const serviceCurrent = current === "services" || SERVICES.some((service) => service.slug === current);

  const header = [
    '<a class="skip" href="#main">Skip to content</a>',
    '<header class="hdr"><div class="wrap">',
    '<a class="brand" href="' + (rel || "./") + '"><img src="' + rel + 'assets/logo.svg?v=' + V["assets/logo.svg"] + '" alt="Linqore" width="122" height="32"></a>',
    '<button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menu"><span></span></button>',
    '<nav class="nav" id="nav" aria-label="Main">',
    navLink(rel, "", "Home", "home", current),
    '<div class="dd' + (serviceCurrent ? " cur" : "") + '"><button type="button" aria-expanded="false" aria-haspopup="true">Services ' + ICON.down + '</button><div class="dd-menu">' + serviceMenu + "</div></div>",
    navLink(rel, "products/", "Products", "products", current),
    navLink(rel, "services/#process", "Process", "process", current),
    navLink(rel, "work/", "Work", "work", current),
    navLink(rel, "research/", "Research", "research", current),
    navLink(rel, "about/", "About", "about", current),
    navLink(rel, "contact/", "Contact", "contact", current),
    '<a class="btn cta" href="' + rel + 'contact/">Get a quote</a>',
    "</nav></div></header>"
  ].join("");

  const footer = [
    '<footer class="ftr"><div class="wrap"><div class="cols">',
    '<div><a class="brand" href="' + (rel || "./") + '"><img src="' + rel + 'assets/logo.svg?v=' + V["assets/logo.svg"] + '" alt="Linqore" width="122" height="32"></a><p>Product design, embedded systems solutions and PCB design in Islamabad, Pakistan.</p></div>',
    '<div><h2 class="fh">Services</h2><ul>' + SERVICES.map((s) => '<li><a href="' + rel + s.slug + '/">' + escapeHtml(s.nav) + "</a></li>").join("") + "</ul></div>",
    '<div><h2 class="fh">Company</h2><ul><li><a href="' + rel + 'products/">Products &amp; systems</a></li><li><a href="' + rel + 'work/">Work / PCB portfolio</a></li><li><a href="' + rel + 'research/">Research &amp; notes</a></li><li><a href="' + rel + 'about/">About us</a></li><li><a href="' + rel + 'contact/">Contact</a></li><li><a href="' + rel + 'privacy/">Privacy policy</a></li><li><a href="' + rel + 'terms/">Terms of use</a></li></ul></div>',
    '<div><h2 class="fh">Contact</h2><ul><li><a href="tel:' + TEL + '">' + escapeHtml(PHONE) + '</a></li><li><a href="' + WA + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></li><li><a href="' + rel + 'contact/">Send a request</a></li><li>' + escapeHtml(CONTACT.city) + "</li></ul></div>",
    '</div><div class="bot"><span>&copy; 2025&ndash;<span id="yr">2026</span> Linqore. All rights reserved.</span><span>Physical product engineering &middot; ' + escapeHtml(CONTACT.city) + "</span></div></div></footer>",
    '<a class="wa-fab" href="' + WA + '" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">' + WAICON + "<span>WhatsApp</span></a>"
  ].join("");

  const canonical = BASE + pagePath;
  const head = [
    '<!doctype html><html lang="en"><head>',
    '<meta charset="utf-8">',
    '<meta http-equiv="Content-Security-Policy" content="' + CSP + '">',
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    "<title>" + escapeHtml(title) + "</title>",
    '<meta name="description" content="' + escapeHtml(description) + '">',
    '<link rel="canonical" href="' + canonical + '">',
    '<meta name="theme-color" content="#0b1d33">',
    '<meta name="format-detection" content="telephone=no">',
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Linqore"><meta property="og:locale" content="en_PK">',
    '<meta property="og:title" content="' + escapeHtml(title) + '"><meta property="og:description" content="' + escapeHtml(description) + '">',
    '<meta property="og:url" content="' + canonical + '"><meta property="og:image" content="' + BASE + 'og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + escapeHtml(title) + '"><meta name="twitter:description" content="' + escapeHtml(description) + '"><meta name="twitter:image" content="' + BASE + 'og-image.png">',
    '<link rel="icon" href="' + rel + 'assets/favicon-32.png?v=' + V["assets/favicon-32.png"] + '" sizes="32x32" type="image/png">',
    '<link rel="icon" href="' + rel + 'assets/favicon-16.png?v=' + V["assets/favicon-16.png"] + '" sizes="16x16" type="image/png">',
    '<link rel="icon" href="' + rel + 'assets/favicon-48.png?v=' + V["assets/favicon-48.png"] + '" sizes="48x48" type="image/png">',
    '<link rel="icon" href="' + rel + FAVICON + '" sizes="any" type="image/svg+xml">',
    '<link rel="manifest" href="' + rel + 'site.webmanifest">',
    '<link rel="apple-touch-icon" href="' + rel + 'assets/apple-touch-icon.png?v=' + V["assets/apple-touch-icon.png"] + '">',
    '<link rel="preload" href="' + rel + 'fonts/plex-sans-var.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="stylesheet" href="' + rel + 'assets/site.css?v=' + V["assets/site.css"] + '">',
    '<script src="' + rel + 'assets/site.js?v=' + V["assets/site.js"] + '" defer></script>',
    schemas.map(schemaScript).join(""),
    "</head><body>", header, '<main id="main">', body, "</main>", footer, "</body></html>"
  ].join("\n");
  const target = pagePath ? path.join(OUT, pagePath, "index.html") : path.join(OUT, "index.html");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, head + "\n", "utf8");
  return target;
}

function pageHero(kicker, heading, lead, trail, artKind, depth = 1) {
  const prefix = "../".repeat(depth);
  const crumbs = trail.map(([label, href], index) =>
    index < trail.length - 1
      ? '<li><a href="' + prefix + href + '">' + escapeHtml(label) + "</a></li>"
      : '<li aria-current="page">' + escapeHtml(label) + "</li>"
  ).join("");
  return '<section class="phero"><div class="grid-bg"></div><div class="wrap"><div>' +
    '<ol class="crumbs">' + crumbs + "</ol><span class=\"kick\">" + escapeHtml(kicker) + "</span>" +
    "<h1>" + escapeHtml(heading) + '</h1><p class="lead">' + escapeHtml(lead) + '</p></div><div class="art">' +
    svgArt(artKind) + "</div></div></section>";
}
function tags(items) {
  return '<ul class="tags">' + items.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") + "</ul>";
}
function faq(items) {
  return '<div class="faq">' + items.map(([q, a]) =>
    '<details data-rv><summary>' + escapeHtml(q) + "</summary><p>" + escapeHtml(a) + "</p></details>"
  ).join("") + "</div>";
}
function ctaBand(title, description, prefix = "") {
  return '<section class="sec"><div class="wrap"><div class="cta-band" data-rv><div><h2>' +
    escapeHtml(title) + "</h2><p>" + escapeHtml(description) + '</p></div><div class="btns">' +
    '<a class="btn btn-l" href="' + prefix + 'contact/">Get a quote ' + ICON.arr + "</a>" +
    '<a class="btn btn-wa" href="' + WA + '" target="_blank" rel="noopener noreferrer">' + WAICON + " WhatsApp</a>" +
    "</div></div></div></section>";
}


function portfolioPreviewCards() {
  return DATA.portfolio.projects.map((project, index) =>
    '<a class="portfolio-preview-card" href="work/#' + escapeHtml(project.id) + '">' +
    '<div class="portfolio-preview-image"><img src="' + escapeHtml(project.render) + '" width="' + project.renderWidth + '" height="' + project.renderHeight + '" alt="' + escapeHtml(project.renderAlt) + '" loading="' + (index === 0 ? "eager" : "lazy") + '" decoding="async"></div>' +
    '<div class="portfolio-preview-copy"><span>' + escapeHtml(project.category) + '</span><h3>' + escapeHtml(project.title) + '</h3>' +
    '<p>' + escapeHtml(project.summary) + '</p><b>View project <span aria-hidden="true">→</span></b></div></a>'
  ).join("");
}
function portfolioProjectCards() {
  return DATA.portfolio.projects.map((project, index) => {
    const loading = index < 2 ? "eager" : "lazy";
    const layoutShape = project.layoutHeight / project.layoutWidth > 1.12 ? "is-portrait" : "is-landscape";
    const renderShape = project.renderHeight / project.renderWidth > 1.12 ? "is-portrait" : "is-landscape";
    const priority = index === 1 ? ' fetchpriority="high"' : "";
    return '<article class="portfolio-project" id="' + escapeHtml(project.id) + '" data-rv>' +
      '<div class="portfolio-project-copy"><span class="project-kicker">' + escapeHtml(project.number) + ' / ' + escapeHtml(project.category) + '</span>' +
      '<h2>' + escapeHtml(project.title) + '</h2><p>' + escapeHtml(project.summary) + '</p>' +
      '<ul class="project-focus">' + project.focus.map((item) => '<li>' + escapeHtml(item) + '</li>').join("") + '</ul></div>' +
      '<div class="portfolio-project-media">' +
      '<figure class="project-image layout-view ' + layoutShape + '"><a class="project-image-zoom" href="../' + escapeHtml(project.layout) + '" target="_blank" rel="noopener noreferrer" aria-label="Open original full-resolution 2D PCB layout for ' + escapeHtml(project.title) + '">' +
      '<img src="../' + escapeHtml(project.layout) + '" width="' + project.layoutWidth + '" height="' + project.layoutHeight + '" alt="' + escapeHtml(project.layoutAlt) + '" loading="' + loading + '" decoding="async"></a>' +
      '<figcaption><span>2D PCB layout</span><span class="project-image-link-label">Open original ↗</span></figcaption></figure>' +
      '<figure class="project-image render-view ' + renderShape + '"><a class="project-image-zoom" href="../' + escapeHtml(project.render) + '" target="_blank" rel="noopener noreferrer" aria-label="Open original full-resolution 3D board visualisation for ' + escapeHtml(project.title) + '">' +
      '<img src="../' + escapeHtml(project.render) + '" width="' + project.renderWidth + '" height="' + project.renderHeight + '" alt="' + escapeHtml(project.renderAlt) + '" loading="' + loading + '" decoding="async"' + priority + '></a>' +
      '<figcaption><span>3D board visualisation</span><span class="project-image-link-label">Open original ↗</span></figcaption></figure>' +
      '</div></article>';
  }).join("");
}

function buildServicesOverview() {
  const cards = SERVICES.map((service) => {
    const item = contentServices.find((entry) => service.slug === serviceLinks.get(entry.t));
    const photo = SERVICE_IMAGES[service.slug] || SERVICE_IMAGES["product-design"];
    return '<article class="service-overview-card"><figure class="service-overview-photo"><img src="' + escapeHtml(photo.src) +
      '" alt="' + escapeHtml(photo.alt) + '" loading="lazy" decoding="async"><figcaption>Illustrative reference · <a href="' +
      escapeHtml(photo.page) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(photo.credit) + '</a></figcaption></figure>' +
      '<div class="service-overview-copy"><span class="ico-b">' + ICON[service.icon] + '</span><h3>' +
      escapeHtml(service.nav) + '</h3><p>' + escapeHtml(item.d) + '</p><a class="text-link" href="../' +
      service.slug + '/">View service details ' + ICON.arr + '</a></div></article>';
  }).join("");
  const process = DATA.pipeline.map((step,index) =>
    '<div class="step"><div class="n">' + [ICON.layers,ICON.chip,ICON.board][index] + '</div><small>STEP 0' +
    (index+1) + '</small><h3>' + escapeHtml(step.t) + '</h3><p>' + escapeHtml(step.d) +
    '</p><span class="m">' + escapeHtml(step.m) + '</span></div>'
  ).join("");
  const body = pageHero("Services","Engineering support for physical products",DATA.services.sub,
    [["Home",""],["Services","services/"]],"services") +
    '<section class="sec"><div class="wrap"><div class="sec-h"><span class="kick">Our services</span><h2>Choose the support your product needs.</h2>' +
    '<p>Illustrative reference images show the type of engineering activity. The Work page contains Linqore’s own current PCB designs.</p></div>' +
    '<div class="service-overview-grid">' + cards + '</div></div></section>' +
    '<section class="sec sec-soft" id="process"><div class="wrap"><div class="sec-h"><span class="kick">Our process</span><h2>A clear path from requirements to agreed handover.</h2></div>' +
    '<div class="process">' + process + '</div></div></section>' +
    ctaBand("Ready to scope your project?","Tell us what you are building and the engineering support you need. We will propose a clear path forward.","../");
  renderPage("services/","Engineering Services | Product Design, Embedded Systems and PCB Design | Linqore",
    "Product design, embedded systems and PCB design services from Linqore.",body,
    [breadcrumbSchema([["Home",""],["Services","services/"]])],"services");
}

function buildServicePages() {
  SERVICES.forEach((service) => {
    const photo = SERVICE_IMAGES[service.slug] || SERVICE_IMAGES["product-design"];
    const trail = [["Home",""],["Services","services/"],[service.nav,service.slug+"/"]];
    const details = service.build.map(([heading,text]) =>
      '<article><span class="check">' + ICON.check + '</span><div><h3>' + escapeHtml(heading) +
      '</h3><p>' + escapeHtml(text) + '</p></div></article>'
    ).join("");
    const reference = '<figure class="service-reference-image"><img src="' + escapeHtml(photo.src) + '" alt="' +
      escapeHtml(photo.alt) + '" loading="lazy" decoding="async"><figcaption><span>Illustrative reference image · not a Linqore case study</span>' +
      '<a href="' + escapeHtml(photo.page) + '" target="_blank" rel="noopener noreferrer">Image source: ' +
      escapeHtml(photo.credit) + '</a></figcaption></figure>';
    const body = pageHero(service.nav,service.h1,service.intro,trail,service.slug) +
      '<section class="sec detail-section"><div class="wrap detail-grid"><div class="detail-main"><span class="kick">What this service includes</span>' +
      '<h2>' + escapeHtml(service.nav) + ' for your product.</h2><div class="detail-list">' + details + '</div></div>' +
      '<aside class="detail-aside">' + reference + '<div class="aside-card"><span class="kick">Tools and technologies</span>' + tags(service.tech) + '</div>' +
      '<div class="aside-card aside-cta"><span class="kick">Have a requirement?</span><h3>Let’s discuss the details.</h3>' +
      '<p>Share your product requirements and we can define a suitable scope.</p>' +
      '<a class="btn btn-p" href="../contact/?service=' + encodeURIComponent(service.nav) + '">Discuss this service ' + ICON.arr + '</a></div></aside></div></section>' +
      '<section class="sec sec-soft faq-section"><div class="wrap"><div class="sec-h"><span class="kick">Project questions</span><h2>Before we begin.</h2></div>' +
      faq(service.faq) + '</div></section>' +
      ctaBand("Ready to move your project forward?","Tell us what you are building and where you are in the process. We will respond with clear next steps.","../");
    const serviceSchema = {
      "@context":"https://schema.org","@type":"Service","name":service.nav,"serviceType":service.nav,
      "description":service.desc,"provider":{"@id":BASE+"#org","@type":"ProfessionalService","name":"Linqore","url":BASE},
      "areaServed":{"@type":"Country","name":"Pakistan"},"url":BASE+service.slug+"/"
    };
    renderPage(service.slug+"/",service.title,service.desc,body,
      [serviceSchema,faqSchema(service.faq),breadcrumbSchema(trail)],service.slug);
  });
}

function buildProducts() {
  const cards = DATA.products.items.map((product) =>
    '<article class="product-card"><a class="product-card-image" href="' + escapeHtml(product.slug) + '/">' +
    '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.imageAlt) + '" loading="lazy" decoding="async">' +
    '<span class="product-card-number">' + escapeHtml(product.number) + '</span></a>' +
    '<div class="product-card-copy"><span class="product-card-category">' + escapeHtml(product.category) + '</span>' +
    '<h2><a href="' + escapeHtml(product.slug) + '/">' + escapeHtml(product.title) + '</a></h2>' +
    '<p class="product-card-tagline">' + escapeHtml(product.tagline) + '</p><p>' + escapeHtml(product.summary) + '</p>' +
    '<div class="product-card-credit">Reference image · <a href="' + escapeHtml(product.imageSource) +
    '" target="_blank" rel="noopener noreferrer">' + escapeHtml(product.imageCredit) + ' / Pexels</a></div>' +
    '<a class="product-card-link" href="' + escapeHtml(product.slug) + '/">Explore system ' + ICON.arr + '</a></div></article>'
  ).join("");
  const body = pageHero("Products and systems", "Engineering systems for specific, practical needs", DATA.products.intro,
    [["Home",""],["Products","products/"]], "services") +
    '<section class="sec products-intro"><div class="wrap"><div class="sec-h"><span class="kick">Featured systems</span>' +
    '<h2>Three different challenges. Three dedicated system areas.</h2><p>Each system has its own overview, engineering focus and implementation considerations.</p></div>' +
    '<div class="products-grid">' + cards + '</div><p class="products-reference-note">' + escapeHtml(DATA.products.note) + '</p></div></section>' +
    ctaBand("Have a system requirement in mind?", "Discuss a product, integration requirement or a similar engineering challenge with Linqore.", "../");
  renderPage("products/", "Products and Engineering Systems | Linqore",
    "Explore Linqore engineering systems for solar fault detection, attendance management and health monitoring.",
    body, [breadcrumbSchema([["Home",""],["Products","products/"]])], "products");
  DATA.products.items.forEach((product) => {
    const pagePath = "products/" + product.slug + "/";
    const trail = [["Home",""],["Products","products/"],[product.title,pagePath]];
    const focus = product.focus.map((item) => '<li>' + escapeHtml(item) + '</li>').join("");
    const considerations = product.considerations.map((item) => '<li>' + escapeHtml(item) + '</li>').join("");
    const visual = '<figure class="system-detail-image"><img src="' + escapeHtml(product.image) + '" alt="' +
      escapeHtml(product.imageAlt) + '" loading="lazy" decoding="async"><figcaption><span>Illustrative reference image · not a Linqore product photograph</span>' +
      '<a href="' + escapeHtml(product.imageSource) + '" target="_blank" rel="noopener noreferrer">Photo: ' +
      escapeHtml(product.imageCredit) + ' / Pexels</a></figcaption></figure>';
    const detailBody = pageHero("Product system", product.title, product.tagline, trail, "services", 2) +
      '<section class="sec system-overview"><div class="wrap system-overview-grid">' +
      '<div class="system-overview-copy"><span class="kick">System overview</span><h2>What the system is designed to address.</h2>' +
      '<p>' + escapeHtml(product.overview) + '</p><div class="system-boundary"><b>Image and implementation note</b><p>' +
      escapeHtml(product.boundary) + '</p></div></div><div class="system-overview-visual">' + visual + '</div></div></section>' +
      '<section class="sec sec-soft system-capabilities"><div class="wrap"><div class="system-two-col">' +
      '<article><span class="kick">System focus</span><h2>Core areas of the system</h2><ul>' + focus + '</ul></article>' +
      '<article><span class="kick">Engineering considerations</span><h2>What needs to be engineered carefully</h2><ul>' +
      considerations + '</ul></article></div></div></section>' +
      '<section class="sec system-contact"><div class="wrap"><div class="system-contact-panel"><div><span class="kick">PRODUCT ENQUIRY</span>' +
      '<h2>Discuss this system or a related requirement.</h2><p>Technical scope, integration details and delivery expectations are reviewed against the actual project revision.</p></div>' +
      '<a class="btn btn-p" href="../../contact/?product=' + encodeURIComponent(product.slug) + '">Discuss this system ' + ICON.arr + '</a></div>' +
      '<p class="system-back-link"><a href="../../products/">Back to all products ' + ICON.arr + '</a></p></div></section>';
    const schema = {"@context":"https://schema.org","@type":"CreativeWork","name":product.title,
      "description":product.summary,"url":BASE+pagePath,"creator":{"@id":BASE+"#org"}};
    renderPage(pagePath, product.title + " | Linqore Products", product.summary, detailBody,
      [schema,breadcrumbSchema(trail)], "products");
  });
}
function buildPortfolio() {
  const projects = portfolioProjectCards();
  const tools = DATA.portfolio.tools.map((group) =>
    '<article class="portfolio-tool-card"><span class="kick">' + escapeHtml(group.title) + '</span>' +
    '<p>' + escapeHtml(group.description) + '</p><ul class="tags">' +
    group.items.map((item) => '<li>' + escapeHtml(item) + '</li>').join("") + '</ul></article>'
  ).join("");
  const trail = [["Home", ""], ["Portfolio", "work/"]];
  const body = pageHero("Engineering portfolio", "PCB layouts, IoT hardware and 3D board views", DATA.portfolio.intro,
    trail, "pcb-design") +
    '<section class="sec portfolio-section"><div class="wrap"><div class="sec-h"><span class="kick">Selected PCB work</span>' +
    '<h2>From board layout to a visualised assembly.</h2><p>Each project below pairs its 2D board layout with a corresponding 3D view so component placement, interfaces and board packaging can be reviewed together.</p></div>' +
    '<div class="portfolio-project-list">' + projects + '</div>' +
    '<p class="portfolio-note">' + escapeHtml(DATA.portfolio.note) + '</p></div></section>' +
    '<section class="sec sec-soft portfolio-tools-section"><div class="wrap"><div class="sec-h"><span class="kick">Design environments</span>' +
    '<h2>Tools for electronics and product design.</h2><p>EDA and mechanical CAD tools are selected according to the project, design constraints and required handover.</p></div>' +
    '<div class="portfolio-tool-grid">' + tools + '</div></div></section>' +
    ctaBand("Have a board or product in mind?", "Share your schematic, board layout, product concept or existing prototype, and tell us the outcome you need.", "../");
  renderPage("work/", "PCB Design Portfolio | IoT Hardware and 3D Board Layouts | Linqore",
    "Explore Linqore PCB projects: a battery charging and 12 V / 3 A motor control board, an ESP32-based development board and a PIC18F development board.",
    body, [breadcrumbSchema(trail)], "work");
}

function homeProductsSection() {
  const cards = DATA.products.items.map((product) =>
    '<article class="home-product-card"><a class="home-product-image" href="products/' + escapeHtml(product.slug) + '/">' +
    '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.imageAlt) + '" loading="lazy" decoding="async">' +
    '<span>' + escapeHtml(product.number) + '</span></a><div class="home-product-copy">' +
    '<small>' + escapeHtml(product.category) + '</small><h3><a href="products/' + escapeHtml(product.slug) + '/">' +
    escapeHtml(product.title) + '</a></h3><p>' + escapeHtml(product.tagline) + '</p>' +
    '<a class="studio-card-link" href="products/' + escapeHtml(product.slug) + '/">Explore product ' + ICON.arr + '</a></div></article>'
  ).join("");
  return '<section class="studio-section studio-products"><div class="wrap"><div class="studio-section-head studio-section-head-row">' +
    '<div><span class="studio-kicker">PRODUCTS &amp; SYSTEMS</span><h2>Systems developed around real-world needs.</h2>' +
    '<p>Dedicated overviews for solar fault detection, attendance management and health monitoring. New systems can be added as they are ready.</p></div>' +
    '<a class="studio-text-link" href="products/">Explore all products ' + ICON.arr + '</a></div>' +
    '<div class="home-products-grid">' + cards + '</div></div></section>';
}
function buildHome() {
  const slides = HOME_SHOWCASE.map((slide,index) =>
    '<article class="studio-board-slide' + (index===0 ? ' is-active' : '') + '" data-project-slide aria-hidden="' + (index===0 ? 'false' : 'true') + '">' +
    '<div class="studio-board-image ' + (slide.mode==="board" ? 'is-board-render' : 'is-reference-photo') + '">' +
    '<img src="' + escapeHtml(slide.image) + '" alt="' + escapeHtml(slide.alt) + '" ' +
    (index===0 ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"') + ' decoding="async"></div>' +
    '<div class="studio-board-caption"><div><span class="studio-board-eyebrow">' + escapeHtml(slide.eyebrow) + '</span>' +
    '<h3>' + escapeHtml(slide.title) + '</h3><p>' + escapeHtml(slide.description) + '</p></div>' +
    '<div class="studio-board-links"><a href="' + escapeHtml(slide.link) + '">' +
    (slide.mode==="board" ? 'View PCB project ' : 'Explore service ') + ICON.arr + '</a>' +
    (slide.mode==="photo" ? '<small>Illustrative reference · <a href="' + escapeHtml(slide.source) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(slide.credit) + '</a></small>' : '<small>Original Linqore design</small>') +
    '</div></div></article>'
  ).join("");
  const dots = HOME_SHOWCASE.map((slide,index) =>
    '<button class="studio-view-dot" type="button" data-project-go="' + index + '" aria-label="Show showcase item ' +
    (index+1) + ': ' + escapeHtml(slide.title) + '" aria-current="' + (index===0 ? 'true' : 'false') + '"></button>'
  ).join("");
  const steps = [
    ["01","Discover","Understand the product, its users, operating conditions and design constraints."],
    ["02","Plan","Define the architecture, components, interfaces, priorities and engineering scope."],
    ["03","Develop","Coordinate CAD, electronics and firmware work with practical review points."],
    ["04","Handover","Deliver the agreed source files, design outputs and technical documentation."]
  ].map(([n,t,d]) => '<article class="studio-step"><span class="studio-step-number">'+n+'</span><h3>'+t+'</h3><p>'+d+'</p></article>').join("");
  const services = contentServices.map((service,index) => {
    const slug=["product-design","embedded-systems","pcb-design"][index];
    return '<a class="studio-service-card" href="'+slug+'/"><div class="studio-service-art">'+svgArt(slug)+'</div><span class="studio-card-index">0'+(index+1)+' / ENGINEERING</span><h3>'+escapeHtml(service.t)+'</h3><p>'+escapeHtml(service.d)+'</p><span class="studio-card-link">Explore capability '+ICON.arr+'</span></a>';
  }).join("");
  const research = DATA.research.notes.slice(0,3).map(note =>
    '<article class="studio-note-card"><span class="studio-card-index">'+escapeHtml(note.kind)+'</span><h3>'+escapeHtml(note.title)+'</h3><p>'+escapeHtml(note.summary)+'</p><a class="studio-card-link" href="research/#'+escapeHtml(note.id)+'">Read technical note '+ICON.arr+'</a></article>'
  ).join("");
  const body = [
    '<section class="studio-hero"><div class="wrap studio-hero-grid"><div class="studio-hero-copy"><span class="studio-kicker">LINQORE <i></i> PRODUCT ENGINEERING</span>',
    '<h1>Engineering products with <em>clarity at every stage.</em></h1><p class="studio-hero-lead">From mechanical concepts and embedded electronics to PCB design, we bring the key engineering decisions into one connected development process.</p>',
    '<div class="studio-actions"><a class="btn btn-p" href="contact/">Discuss a project '+ICON.arr+'</a><a class="studio-text-link" href="services/">Explore our capabilities</a></div><div class="studio-hero-tags"><span>Mechanical & CAD</span><span>Embedded systems</span><span>PCB engineering</span></div>',
    '</div><figure class="studio-hero-board" data-project-carousel role="group" aria-roledescription="carousel" aria-label="Linqore engineering showcase"><div class="studio-board-topline"><span>ENGINEERING SHOWCASE</span><span data-project-count>01 / 0'+HOME_SHOWCASE.length+'</span></div>',
    '<div class="studio-board-stage">'+slides+'</div><div class="studio-view-controls"><div class="studio-view-dots">'+dots+'</div><div class="studio-view-arrows"><button class="studio-view-arrow" type="button" data-project-prev aria-label="Previous showcase image">'+ICON.arr+'</button><button class="studio-view-arrow is-next" type="button" data-project-next aria-label="Next showcase image">'+ICON.arr+'</button></div></div>',
    '<p class="studio-showcase-note">Third-party photos are illustrative references, not Linqore client projects. Original PCB work is identified separately.</p><span class="sr" data-project-status role="status" aria-live="polite"></span></figure></div></section>',
    '<section class="studio-capabilities"><div class="wrap studio-capabilities-row"><span>ENGINEERING CAPABILITIES</span><b>Product development</b><i></i><b>Mechanical CAD</b><i></i><b>Embedded firmware</b><i></i><b>PCB design</b></div></section>',
    '<section class="studio-section studio-process" id="process"><div class="wrap"><div class="studio-section-head"><span class="studio-kicker">HOW WE WORK</span><h2>A considered process, from first brief to handover.</h2><p>Every engagement is scoped around the product requirements. The relevant disciplines, review points and final outputs are agreed before development moves ahead.</p></div><div class="studio-process-grid">'+steps+'</div></div></section>',
    '<section class="studio-section studio-services" id="services"><div class="wrap"><div class="studio-section-head"><span class="studio-kicker">OUR CAPABILITIES</span><h2>Three disciplines. One connected product.</h2><p>Bring together the design, electronics and embedded work that your product actually needs.</p></div><div class="studio-service-grid">'+services+'</div><div class="studio-section-foot"><a class="studio-text-link" href="services/">See service details and deliverables '+ICON.arr+'</a></div></div></section>',
    homeProductsSection(),
    '<section class="studio-section studio-work-link"><div class="wrap studio-work-link-inner"><div><span class="studio-kicker">CURRENT PROJECT PORTFOLIO</span><h2>See the PCB designs currently in our portfolio.</h2><p>The Work page shows the original 2D layouts and 3D visualisations for the current board projects. More project categories will be added as real work becomes available.</p></div><a class="btn btn-p" href="work/">Explore PCB portfolio '+ICON.arr+'</a></div></section>',
    '<section class="studio-section studio-research"><div class="wrap"><div class="studio-section-head studio-section-head-row"><div><span class="studio-kicker">RESEARCH & ENGINEERING NOTES</span><h2>Make the engineering decisions understandable.</h2><p>A growing technical library on microcontrollers, firmware architecture, PCB review and product development.</p></div><a class="studio-text-link" href="research/">Explore research and notes '+ICON.arr+'</a></div><div class="studio-note-grid">'+research+'</div><p class="studio-disclaimer">These are technical explanations and design considerations—not claims of completed experiments, certifications or measured product performance.</p></div></section>',
    '<section class="studio-section studio-about"><div class="wrap studio-about-panel"><div><span class="studio-kicker">ABOUT LINQORE</span><h2>Practical thinking for products that have to work.</h2></div><div><p>'+escapeHtml(DATA.about.intro)+'</p><p>Our approach connects requirements, mechanical fit, electronic architecture, embedded behaviour and clear technical documentation.</p><a class="studio-text-link" href="about/">Learn more about Linqore '+ICON.arr+'</a></div></div></section>',
    '<section class="studio-section studio-faq"><div class="wrap"><div class="studio-section-head"><span class="studio-kicker">PROJECT QUESTIONS</span><h2>Common questions before getting started.</h2></div>'+faq(DATA.faq.items.slice(0,6).map(item=>[item.q,item.a]))+'</div></section>',
    '<section class="studio-cta"><div class="wrap studio-cta-inner"><div><span class="studio-kicker">START A CONVERSATION</span><h2>Have a product idea or an engineering requirement?</h2><p>Share what you are developing, what already exists and what you need to achieve. We will help define a practical next step.</p></div><a class="btn btn-l" href="contact/">Tell us about your project '+ICON.arr+'</a></div></section>'
  ].join("\n");
  renderPage("", "Linqore | Product Design, Embedded Systems and PCB Engineering",
    "Linqore connects product design, embedded systems, and PCB design for practical hardware development.",
    body, [ORG, {"@context":"https://schema.org","@type":"WebSite","name":"Linqore","url":BASE}], "home");
}
function buildResearch() {
  const notes = DATA.research.notes.map((note,index) =>
    '<article class="research-entry" id="'+escapeHtml(note.id)+'"><div class="research-entry-meta"><span>'+escapeHtml(note.kind)+'</span><span>NOTE 0'+(index+1)+'</span></div><h2>'+escapeHtml(note.title)+'</h2><p class="research-summary">'+escapeHtml(note.summary)+'</p><div class="research-body">'+
    note.sections.map(section => '<section><h3>'+escapeHtml(section.heading)+'</h3><p>'+escapeHtml(section.copy)+'</p>'+
      (section.points&&section.points.length?'<ul>'+section.points.map(p=>'<li>'+escapeHtml(p)+'</li>').join("")+'</ul>':'')+'</section>').join("")+
    '</div></article>'
  ).join("");
  const body = pageHero("Research and engineering notes","Technical thinking behind practical hardware.",DATA.research.intro,
    [["Home",""],["Research","research/"]],"about")+
    '<section class="sec research-intro"><div class="wrap research-intro-grid"><div><span class="kick">A growing technical library</span><h2>Engineering topics, explained with practical context.</h2></div><p>These notes organise foundational concepts and design considerations that inform embedded systems, electronics and product development. They are technical explanations—not claims of completed experiments, certification or measured product performance.</p></div></section>'+
    '<section class="sec sec-soft research-library"><div class="wrap"><div class="sec-h"><span class="kick">Technical notes</span><h2>Explore the subjects.</h2><p>Use these guides as a starting point for planning, review and further investigation.</p></div><div class="research-entry-list">'+notes+'</div></div></section>'+
    ctaBand("Have a technical question or project brief?","Share the system you are developing and the engineering decisions you need to work through.","../");
  renderPage("research/","Research and Technical Notes | Linqore",
    "Engineering notes on microcontroller architecture, embedded firmware, PCB design and product development from Linqore.",
    body,[breadcrumbSchema([["Home",""],["Research","research/"]])],"research");
}
function buildAbout() {
  const story = DATA.about.story.split("\n").filter(Boolean).map((line) => "<p>" + escapeHtml(line) + "</p>").join("");
  const values = DATA.about.values.map((value, index) =>
    '<article class="value-card"><span>0' + (index + 1) + "</span><h3>" + escapeHtml(value.t) +
    "</h3><p>" + escapeHtml(value.d) + "</p></article>"
  ).join("");
  const body = pageHero("About Linqore", "A practical, product-first engineering focus", DATA.about.intro,
    [["Home", ""], ["About", "about/"]], "about") +
    '<section class="sec"><div class="wrap about-intro-grid"><div><span class="kick">Who we are</span><h2>Focused on the engineering behind useful products.</h2></div>' +
    '<div class="about-copy">' + story + "</div></div></section>" +
    '<section class="sec sec-soft"><div class="wrap"><div class="sec-h"><span class="kick">How we work</span><h2>Three principles guide each engagement.</h2></div>' +
    '<div class="values-grid">' + values + "</div></div></section>" +
    ctaBand("Have an engineering challenge?", "Describe the product and the result you need \u2014 we'll outline what it takes to get there.", "../");
  renderPage("about/", "About Linqore | Product and Electronics Engineering", DATA.about.intro,
    body, [breadcrumbSchema([["Home", ""], ["About", "about/"]])], "about");
}

function buildContact() {
  const serviceOptions = SERVICES.map((service) => '<option>' + escapeHtml(service.nav) + "</option>").join("");
  const faqItems = DATA.faq.items.map((item) => [item.q, item.a.replace("Send the request form on this page.", "Send the request form above.")]);
  const body = pageHero("Contact", "Tell us about your product", DATA.request.sub,
    [["Home", ""], ["Contact", "contact/"]], "contact") +
    '<section class="sec" aria-label="Project request"><div class="wrap contact-grid">' +
    '<form class="form" id="quote" data-endpoint="https://formsubmit.co/ajax/' + encodeURIComponent(FORM_TO) + '" novalidate><div class="fgrid">' +
    '<div class="f"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" maxlength="80" required></div>' +
    '<div class="f"><label for="f-contact">Phone or email</label><input id="f-contact" name="contact" autocomplete="email" maxlength="120" required></div>' +
    '<div class="f"><label for="f-city">City <small>(optional)</small></label><input id="f-city" name="city" autocomplete="address-level2" maxlength="80"></div>' +
    '<div class="f"><label for="f-service">Service</label><select id="f-service" name="service"><option value="">Choose a service</option>' + serviceOptions + "</select></div>" +
    '<div class="f full"><label for="f-budget">Budget <small>(optional)</small></label><input id="f-budget" name="budget" maxlength="80" placeholder="' + escapeHtml(DATA.request.budgetHint) + '"></div>' +
    '<div class="f full"><label for="f-details">Product requirements</label><textarea id="f-details" name="details" maxlength="2000" required placeholder="What should the product do? What stage is the design at? Any important requirements?"></textarea></div>' +
    '<div class="hp" aria-hidden="true"><label for="f-hp">Leave this empty</label><input id="f-hp" name="_honey" tabindex="-1" autocomplete="off"></div>' +
    '</div><div class="row"><button class="btn btn-p" type="submit">Send request</button><span class="note">No obligation. Your details are used only to reply to you.</span></div>' +
    '<div class="msg" id="form-msg" role="status" aria-live="polite" hidden></div></form>' +
    '<aside class="side"><div class="card"><a class="line" href="' + WA + '" target="_blank" rel="noopener noreferrer"><span class="ico-b">' + WAICON +
    '</span><span><small>WhatsApp</small><b>Chat with us</b></span></a></div>' +
    '<div class="card"><a class="line" href="tel:' + TEL + '"><span class="ico-b">' + ICON.call +
    '</span><span><small>Phone</small><b>' + escapeHtml(PHONE) + "</b></span></a></div>" +
    '<div class="card"><div class="line"><span class="ico-b">' + ICON.pin + '</span><span><small>Office</small><b>' +
    escapeHtml(CONTACT.city) + '</b><small>Call or message first so we can set a time.</small></span></div></div></aside>' +
    "</div></section>" +
    '<section class="sec sec-soft faq-section"><div class="wrap"><div class="sec-h" data-rv><span class="kick">FAQ</span><h2>' +
    escapeHtml(DATA.faq.title) + "</h2></div>" + faq(faqItems) + "</div></section>";
  renderPage("contact/", "Contact Linqore: Request a Quotation",
    "Contact Linqore about product design, embedded systems solutions or PCB design.",
    body, [breadcrumbSchema([["Home", ""], ["Contact", "contact/"]]), faqSchema(faqItems)], "contact");
}

function buildLegal() {
  DATA.legal.docs.forEach((document) => {
    const slug = document.id + "/";
    const sections = document.sections.map((section) =>
      "<h2>" + escapeHtml(section.t) + "</h2><p>" +
      escapeHtml(section.b.replace("in the Contact section", "on our Contact page")) + "</p>"
    ).join("");
    const body = pageHero("Legal", document.title, "How this website works and how we handle your information.",
      [["Home", ""], [document.title, slug]], "legal") +
      '<section class="sec"><div class="wrap legal"><p class="upd">Last updated ' +
      escapeHtml(DATA.legal.updated) + "</p>" + sections + "</div></section>";
    renderPage(slug, document.title + " | Linqore", document.title + " for the Linqore website.",
      body, [breadcrumbSchema([["Home", ""], [document.title, slug]])], document.id);
  });
}

function build404() {
  renderPage("404-tmp/", "Page not found | Linqore", "This page does not exist.",
    '<section class="phero"><div class="grid-bg"></div><div class="wrap"><div><h1>Page not found</h1><p class="lead">The page you are looking for does not exist or has moved.</p><p class="sec-more"><a class="btn btn-p" href="' +
    BASE + '">Back to home ' + ICON.arr + "</a></p></div></div></section>");
  const temporary = path.join(OUT, "404-tmp", "index.html");
  let html = fs.readFileSync(temporary, "utf8");
  html = html.replace(/href="\.\.\//g, 'href="' + BASE).replace(/src="\.\.\//g, 'src="' + BASE);
  html = html.replace('<link rel="canonical" href="' + BASE + '404-tmp/">', '<meta name="robots" content="noindex">');
  const origin = new URL(BASE).origin;
  html = html.replaceAll("script-src 'self'", "script-src 'self' " + origin)
    .replaceAll("style-src 'self'", "style-src 'self' " + origin)
    .replaceAll("font-src 'self'", "font-src 'self' " + origin)
    .replaceAll("img-src 'self' data:", "img-src 'self' " + origin + " data:");
  fs.writeFileSync(path.join(OUT, "404.html"), html, "utf8");
  fs.rmSync(path.join(OUT, "404-tmp"), { recursive: true, force: true });
}

function buildMetadata() {
  const manifest = {
    name: "Linqore", short_name: "Linqore",
    description: "Product design, embedded systems solutions and PCB design.",
    start_url: "./", scope: "./", display: "standalone",
    background_color: "#ffffff", theme_color: "#0b1d33",
    icons: [
      { src: "assets/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "assets/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }
    ]
  };
  fs.writeFileSync(path.join(OUT, "site.webmanifest"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  const pages = [
    "", "services/", "product-design/", "embedded-systems/", "pcb-design/",
    "products/", "products/solar-fault-detection/", "products/attendance-management/", "products/health-monitoring/",
    "work/", "research/", "about/", "contact/", "privacy/", "terms/"
  ];
  const priority = { "": "1.0", "services/": "0.9", "products/": "0.9", "products/solar-fault-detection/": "0.75", "products/attendance-management/": "0.75", "products/health-monitoring/": "0.75", "work/": "0.85", "research/": "0.8", "contact/": "0.9", "about/": "0.7", "privacy/": "0.2", "terms/": "0.2" };
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((url) => '  <url><loc>' + BASE + url + '</loc><priority>' + (priority[url] || "0.8") + "</priority></url>").join("\n") +
    "\n</urlset>\n";
  fs.writeFileSync(path.join(OUT, "sitemap.xml"), sitemap, "utf8");
  fs.writeFileSync(path.join(OUT, "robots.txt"),
    "User-agent: *\nAllow: /\nDisallow: /scripts/\nSitemap: " + BASE + "sitemap.xml\n", "utf8");
}

function copyStaticAssets() {
  fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
  fs.cpSync(path.join(ROOT, "fonts"), path.join(OUT, "fonts"), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "_headers"), path.join(OUT, "_headers"));
  fs.copyFileSync(path.join(ROOT, "og-image.png"), path.join(OUT, "og-image.png"));
}

function build() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  buildHome();
  buildProducts();
  buildServicesOverview();
  buildPortfolio();
  buildResearch();
  buildServicePages();
  buildAbout();
  buildContact();
  buildLegal();
  build404();
  buildMetadata();
  copyStaticAssets();

  const htmlFiles = [];
  function walk(folder) {
    for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
      const target = path.join(folder, item.name);
      if (item.isDirectory()) walk(target);
      else if (item.name.endsWith(".html")) htmlFiles.push(target);
    }
  }
  walk(OUT);
  if (htmlFiles.length !== 16) throw new Error("Expected 15 site pages plus 404; built " + htmlFiles.length + " HTML files.");
  for (const file of htmlFiles) {
    const document = fs.readFileSync(file, "utf8");
    if (!document.includes('http-equiv="Content-Security-Policy"')) throw new Error("Missing CSP: " + file);
    if (/<script>[^<]/.test(document)) throw new Error("Inline script found in generated page: " + file);
    if (document.includes("web-development") || document.includes("iot-solutions") || document.includes("mobile-apps") || document.includes("/projects/")) {
      throw new Error("Legacy service or portfolio reference in generated page: " + file);
    }
  }

  const required = [
    "index.html", "404.html", "robots.txt", "sitemap.xml", "site.webmanifest",
    "assets/site.css", "assets/site.js", "assets/logo.svg", "assets/brand-mark.svg",
    "product-design/index.html", "embedded-systems/index.html", "pcb-design/index.html",
    "services/index.html", "products/index.html", "products/solar-fault-detection/index.html", "products/attendance-management/index.html", "products/health-monitoring/index.html", "work/index.html", "research/index.html", "about/index.html", "contact/index.html",
    "assets/portfolio/battery-board-2d.png", "assets/portfolio/battery-board-3d.png",
    "assets/portfolio/compact-controller-2d.png", "assets/portfolio/compact-controller-3d.png",
    "assets/portfolio/expansion-board-2d.png", "assets/portfolio/expansion-board-3d.png",
    "privacy/index.html", "terms/index.html"
  ];
  for (const file of required) {
    if (!fs.existsSync(path.join(OUT, file))) throw new Error("Missing generated output: " + file);
  }
  const expectedProjectIds = ["battery-motor-control", "esp32-development", "pic18f-development"];
  const actualProjectIds = DATA.portfolio.projects.map((project) => project.id);
  if (JSON.stringify(actualProjectIds) !== JSON.stringify(expectedProjectIds)) throw new Error("Portfolio project order or IDs are incorrect.");
  const homeHtml = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  const workHtml = fs.readFileSync(path.join(OUT, "work", "index.html"), "utf8");
  for (const project of DATA.portfolio.projects) {
    for (const view of ["layout", "render"]) {
      const asset = project[view];
      if (!asset || !asset.startsWith("assets/portfolio/") || !asset.endsWith(".png")) throw new Error("Invalid original image path: " + asset);
      const sourcePath = path.join(ROOT, asset), outputPath = path.join(OUT, asset);
      if (!fs.existsSync(sourcePath) || !fs.existsSync(outputPath)) throw new Error("Missing portfolio image: " + asset);
      const dimensions = pngDimensions(sourcePath);
      if (dimensions.width < 800 || dimensions.height < 800 || dimensions.bytes < 50000) throw new Error("Portfolio image resolution is too small: " + asset);
      if (project[view + "Width"] !== dimensions.width || project[view + "Height"] !== dimensions.height) throw new Error("Incorrect declared image dimensions: " + asset);
      if (!workHtml.includes('src="../' + asset + '"')) throw new Error("Portfolio page does not use source PNG: " + asset);
      if (view === "render" && project.id === "esp32-development" && !homeHtml.includes('src="' + asset + '"')) throw new Error("Homepage showcase does not use the featured ESP32 3D PNG: " + asset);
    }
  }

  const secretPattern = /BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{30,}|github_pat_|AKIA[0-9A-Z]{16}|sk_live_/;
  const scanFiles = ["scripts/content.json", "scripts/set-domain.js", "worker/index.js", "assets/site.js", "assets/site.css"];
  for (const file of scanFiles) {
    const source = fs.readFileSync(path.join(ROOT, file), "utf8");
    if (secretPattern.test(source)) throw new Error("Possible credential/token in source: " + file);
  }
  console.log("Built and validated " + htmlFiles.length + " HTML documents in public/.");
}
build();
