/* Linqore static-site builder.
 * JavaScript only: reads scripts/content.json and writes the complete site to /public.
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
  "img-src 'self' data:",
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
  layers: icon('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
  sensor: icon('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M9 10h6M9 14h6"/>'),
  math: icon('<path d="M18 4H7l7 8-7 8h11"/><path d="M4 4h1M4 20h1"/>'),
  wifi: icon('<path d="M3 8.5a14 14 0 0 1 18 0M6.5 12a9 9 0 0 1 11 0M10 15.5a4 4 0 0 1 4 0"/><circle cx="12" cy="19" r="1"/>'),
  users: icon('<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3"/><path d="M17 11a3 3 0 1 0-1-5.8M18 15h.5a3.5 3.5 0 0 1 3.5 3.5V20"/>'),
  "clipboard-check": icon('<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5.5V4h6v1.5M8.5 13l2.3 2.3 4.8-5"/>'),
  globe: icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  database: icon('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  "heart-pulse": icon('<path d="M20.5 8.5c0 5-8.5 11-8.5 11s-8.5-6-8.5-11A4.5 4.5 0 0 1 12 6.2a4.5 4.5 0 0 1 8.5 2.3Z"/><path d="M3 12h4l2-3 3 6 2-3h7"/>'),
  "map-pin": icon('<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  "radio-tower": icon('<path d="M5 20V9M19 20V9M2 7a14 14 0 0 1 20 0M6 11a8 8 0 0 1 12 0M9.5 15a3.5 3.5 0 0 1 5 0"/><path d="M12 20h.01"/>'),
  cpu: icon('<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10" y="10" width="4" height="4"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>'),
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
const serviceSlugByTitle = new Map([
  ["Product design and development", "product-design"],
  ["Embedded systems solutions", "embedded-systems"],
  ["PCB design and electronics", "pcb-design"]
]);
const serviceLinks = new Map(contentServices.map((service) => [service.t, serviceSlugByTitle.get(service.t)]));
if (contentServices.some((service) => !serviceLinks.get(service.t)) ||
    new Set(serviceLinks.values()).size !== SERVICES.length) {
  throw new Error("Service content titles must map one-to-one to the three engineering service pages.");
}

const SERVICE_IMAGES = {
  "product-design": {src:"assets/portfolio/battery-board-3d.png",alt:"Three-dimensional hardware board render showing component arrangement and physical form"},
  "embedded-systems": {src:"assets/portfolio/compact-controller-3d.png",alt:"Three-dimensional render of the ESP32-based embedded development board"},
  "pcb-design": {src:"assets/portfolio/expansion-board-3d.png",alt:"Three-dimensional render of the PIC18F development PCB"}
};
const SERVICE_WORKFLOWS = {
  "product-design": {
    title: "How a product concept becomes a workable design",
    intro: "The work moves from understanding the product's purpose to developing and reviewing the mechanical definition needed for the next stage.",
    steps: [
      { title: "Define the requirement", description: "Clarify the product's function, users, operating environment, dimensions and practical constraints." },
      { title: "Explore the product concept", description: "Compare design directions and define the main parts, interfaces, enclosure approach and board-fit needs." },
      { title: "Develop and review CAD", description: "Create the agreed parts and assemblies, then review clearances, access, fit and assembly considerations." },
      { title: "Prepare the design handover", description: "Provide the agreed CAD files, drawings or exports with recommendations for the next prototype step." }
    ],
    note: "Prototype manufacture, component procurement and production are separate activities unless they are explicitly included in the agreed scope."
  },
  "embedded-systems": {
    title: "How embedded firmware is developed",
    intro: "Firmware development starts with the device behaviour and its electrical interfaces, then turns those requirements into software that can be tested on the target hardware.",
    steps: [
      { title: "Define device behaviour", description: "List the inputs, outputs, operating states, timing needs, safety conditions and expected responses." },
      { title: "Select the platform and interfaces", description: "Match the microcontroller, peripherals and communication interfaces to the power, performance and connectivity requirements." },
      { title: "Develop the firmware", description: "Implement the required logic, sensor handling, actuator control, communication and task structure in the agreed codebase." },
      { title: "Test, debug and hand over", description: "Check behaviour on the available hardware, investigate faults and provide the source, build notes and documentation included in scope." }
    ],
    note: "PCB redesign, hardware procurement and physical product manufacture are not automatically included in a firmware-only engagement."
  },
  "pcb-design": {
    title: "How a circuit becomes a board design",
    intro: "The PCB process follows the electrical intent through schematic design, component selection, board layout and a checked fabrication handover.",
    steps: [
      { title: "Confirm requirements", description: "Review functions, power rails, connectors, interfaces, operating conditions and mechanical constraints." },
      { title: "Develop the schematic", description: "Create or review the circuit, select suitable components and confirm footprints and key electrical ratings." },
      { title: "Place and route the board", description: "Arrange components and route signals with attention to current paths, grounding, clearances, thermal needs and enclosure fit." },
      { title: "Check and prepare files", description: "Run the agreed ERC and DRC checks, review exceptions and prepare fabrication outputs such as Gerbers, drill data and BOM." }
    ],
    note: "Design-rule checks help identify issues but do not certify the board or replace prototype testing and engineering review."
  }
};

function svgArt(kind) {
  const arts = {
    "product-design": '<g stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m160 35 82 45v90l-82 45-82-45V80z"/><path d="m78 80 82 47 82-47M160 127v88" class="a2"/><path d="m118 56 82 46M118 146l82 46" stroke-dasharray="5 6"/></g>',
    "pcb-design": '<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="48" y="28" width="224" height="184" rx="12"/><rect x="127" y="82" width="66" height="66" rx="7" class="a2"/><rect x="143" y="98" width="34" height="34" rx="3"/><path d="M127 94H98L82 78H68M127 112H105L91 126H68M127 136H105L91 150H68M193 94H222L238 78H252M193 112H215L229 126H252M193 136H215L229 150H252M160 82V63L145 48V42M160 148v18l15 15v16M143 82V68h-18M177 148v18h18" class="a2"/><circle cx="68" cy="78" r="5"/><circle cx="68" cy="126" r="5"/><circle cx="68" cy="150" r="5"/><circle cx="252" cy="78" r="5"/><circle cx="252" cy="126" r="5"/><circle cx="252" cy="150" r="5"/><circle cx="70" cy="50" r="4"/><circle cx="250" cy="190" r="4"/><circle cx="70" cy="190" r="4"/><circle cx="250" cy="50" r="4"/></g>',
    "embedded-systems": '<g stroke="currentColor" stroke-width="1.7"><rect x="100" y="55" width="120" height="120" rx="12"/><rect x="132" y="87" width="56" height="56" rx="5" class="a2"/><path d="M120 55V35M140 55V35M160 55V35M180 55V35M200 55V35M120 175v20M140 175v20M160 175v20M180 175v20M200 175v20M100 75H80M100 95H80M100 115H80M100 135H80M220 75h20M220 95h20M220 115h20M220 135h20" class="a2"/><circle cx="160" cy="115" r="7" class="a2f"/></g>',
    services: '<g stroke="currentColor" stroke-width="1.6"><rect x="20" y="30" width="120" height="80" rx="10"/><rect x="180" y="30" width="120" height="80" rx="10"/><rect x="100" y="140" width="120" height="80" rx="10" class="a2"/><path d="M80 110v30h40M240 110v30h-40" class="a2" stroke-dasharray="5 6"/></g>',
    research: '<g stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M82 34h106l42 42v130H82z"/><path d="M188 34v44h42M108 104h96M108 128h96M108 152h65" class="a2"/><circle cx="207" cy="176" r="27" class="a2"/><path d="m226 196 22 22" class="a2"/><path d="M108 79h48"/></g>',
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
  "logo": BASE + "assets/logo.svg",
  "telephone": PHONE,
  "description": "Product research and feasibility, mechanical product design, embedded systems and PCB engineering in Pakistan.",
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

function architectureDiagram(product, compact = false) {
  const nodes = (product.architecture || []).map((node, index) =>
    '<li class="architecture-node"><span class="architecture-index">0' + (index + 1) + '</span>' +
    '<b>' + escapeHtml(node.title) + '</b><p>' + escapeHtml(node.detail) + '</p></li>'
  ).join("");
  return '<figure class="system-architecture' + (compact ? ' is-compact' : '') + '">' +
    (!compact ? '<figcaption><span class="kick">SYSTEM ARCHITECTURE</span><b>' + escapeHtml(product.title) + '</b></figcaption>' : '') +
    '<ol class="system-architecture-track" aria-label="' + escapeHtml(product.title) + ' system flow">' + nodes + '</ol></figure>';
}
function productVisual(product, prefix = "") {
  const src = prefix + product.visual;
  return '<img class="product-visual-image" src="' + escapeHtml(src) + '" alt="' +
    escapeHtml(product.visualAlt || product.title) + '" loading="lazy" decoding="async">';
}
function homeDisciplineMap() {
  return '<figure class="studio-hero-visual studio-hero-visual--product" data-rv aria-label="Linqore hardware design portfolio preview">' +
    '<div class="home-product-stage">' +
    '<div class="home-render-card home-render-card--main"><img src="' + BASE + 'assets/portfolio/battery-board-3d.png" width="2114" height="914" alt="Three-dimensional battery charging and motor control board render" fetchpriority="high" decoding="async"><span>POWER / CONTROL</span></div>' +
    '<div class="home-render-card home-render-card--secondary"><img src="' + BASE + 'assets/portfolio/compact-controller-3d.png" width="4048" height="2328" alt="Three-dimensional ESP32 development board render" decoding="async"><span>EMBEDDED / ESP32</span></div>' +
    '<div class="home-render-card home-render-card--tertiary"><img src="' + BASE + 'assets/portfolio/expansion-board-3d.png" width="2120" height="2241" alt="Three-dimensional PIC18F development board render" decoding="async"><span>PCB / PIC18F</span></div>' +
    '</div><figcaption><span>DESIGN RECORDS</span><i></i><span>2D LAYOUTS</span><i></i><span>3D HARDWARE VIEWS</span></figcaption></figure>';
}
function renderPage(pagePath, title, description, body, schemas = [], current = "") {
  const depth = pagePath.split("/").filter(Boolean).length;
  const rel = "../".repeat(depth);
  const serviceMenu = [
    '<a href="' + rel + 'services/"' + (current === "services" ? ' aria-current="page"' : "") +
    '><span class="ico">' + ICON.layers + '</span><span><b>All services</b><small>Overview and engineering process</small></span></a>',
    ...SERVICES.map((service) =>
      '<a href="' + rel + service.slug + '/"' + (current === service.slug ? ' aria-current="page"' : "") +
      '><span class="ico">' + ICON[service.icon] + '</span><span><b>' + escapeHtml(service.nav) +
      '</b><small>' + escapeHtml(service.short) + "</small></span></a>"
    )
  ].join("");
  const serviceCurrent = current === "services" || SERVICES.some((service) => service.slug === current);

  const header = [
    '<a class="skip" href="#main">Skip to content</a>',
    '<header class="hdr"><div class="wrap">',
    '<a class="brand" href="' + (rel || "./") + '"><img src="' + rel + 'assets/logo.svg?v=' + V["assets/logo.svg"] + '" alt="Linqore" width="122" height="32"></a>',
    '<button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menu"><span></span></button>',
    '<nav class="nav" id="nav" aria-label="Main">',
    navLink(rel, "", "Home", "home", current),
    '<div class="dd' + (serviceCurrent ? " cur" : "") + '"><button type="button" aria-expanded="false" aria-haspopup="true">Services ' + ICON.down + '</button><div class="dd-menu">' + serviceMenu + "</div></div>",
    navLink(rel, "portfolio/", "Portfolio", "portfolio", current),
    navLink(rel, "#process", "How it works", "home-process", current),
    navLink(rel, "about/", "About us", "about", current),
    navLink(rel, "research/", "R&amp;D", "research", current),
    navLink(rel, "contact/", "Contact", "contact", current),
    "</nav></div></header>"
  ].join("");

  const footer = [
    '<footer class="ftr"><div class="wrap"><div class="cols">',
    '<div><a class="brand" href="' + (rel || "./") + '"><img src="' + rel + 'assets/logo.svg?v=' + V["assets/logo.svg"] + '" alt="Linqore" width="122" height="32"></a><p>Product research, mechanical design, embedded systems, PCB development and post-handover support in Islamabad, Pakistan.</p></div>',
    '<div><h2 class="fh">Services</h2><ul>' + SERVICES.map((s) => '<li><a href="' + rel + s.slug + '/">' + escapeHtml(s.nav) + "</a></li>").join("") + "</ul></div>",
    '<div><h2 class="fh">Explore</h2><ul><li><a href="' + rel + 'services/">Services</a></li><li><a href="' + rel + 'portfolio/">Portfolio</a></li><li><a href="' + rel + '#process">How it works</a></li><li><a href="' + rel + 'about/">About us</a></li><li><a href="' + rel + 'research/">R&amp;D</a></li><li><a href="' + rel + 'contact/">Contact</a></li></ul></div>',
    '<div><h2 class="fh">Website information</h2><ul><li><a href="' + rel + 'privacy/">Privacy policy</a></li><li><a href="' + rel + 'terms/">Terms of use</a></li></ul></div>',
    '<div><h2 class="fh">Contact</h2><ul><li><a href="' + WA + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></li><li><a href="' + rel + 'contact/">Project enquiry</a></li><li>' + escapeHtml(CONTACT.city) + "</li></ul></div>",
    '</div><div class="bot"><span>&copy; 2025&ndash;<span id="yr">2026</span> Linqore. All rights reserved.</span><span class="bot-contact"><a href="tel:' + TEL + '">' + escapeHtml(PHONE) + '</a><span aria-hidden="true">·</span><a href="mailto:' + escapeHtml(CONTACT.email) + '">' + escapeHtml(CONTACT.email) + '</a></span></div></div></footer>',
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
    '<meta name="application-name" content="Linqore">',
    '<meta name="apple-mobile-web-app-title" content="Linqore">',
    '<meta name="format-detection" content="telephone=no">',
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Linqore"><meta property="og:locale" content="en_PK">',
    '<meta property="og:title" content="' + escapeHtml(title) + '"><meta property="og:description" content="' + escapeHtml(description) + '">',
    '<meta property="og:url" content="' + canonical + '"><meta property="og:image" content="' + BASE + 'og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + escapeHtml(title) + '"><meta name="twitter:description" content="' + escapeHtml(description) + '"><meta name="twitter:image" content="' + BASE + 'og-image.png">',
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

const HERO_PANELS = {
  services: { ariaLabel: "Linqore core engineering services", eyebrow: "CORE SERVICES", title: "Three distinct disciplines",
    items: [["01","Product design","Mechanical CAD, parts, assemblies and fit"],["02","Embedded systems solutions","Firmware, sensors, communication and control"],["03","PCB design","Circuit design, board layout and electronics"]],
    note: "Commission one service independently or coordinate the disciplines when a product needs an integrated solution." },
  "product-design": { ariaLabel: "Product design workflow overview", eyebrow: "PRODUCT DESIGN", title: "From concept to CAD",
    items: [["01","Requirements","Function, users, dimensions and constraints"],["02","Product architecture","Parts, interfaces and enclosure planning"],["03","Mechanical CAD","Models, assemblies, fit and clearances"]],
    note: "The scope can stay focused on mechanical design or be coordinated with electronics and firmware." },
  "embedded-systems": { ariaLabel: "Embedded systems workflow overview", eyebrow: "EMBEDDED SYSTEMS", title: "From signal to response",
    items: [["01","Inputs","Sensors, switches and communication data"],["02","Firmware","State, timing, processing and decisions"],["03","Outputs","Motors, relays, indicators and messages"]],
    note: "The microcontroller platform and interfaces are selected against the device requirements." },
  "pcb-design": { ariaLabel: "PCB design workflow overview", eyebrow: "PCB DESIGN", title: "From circuit to board",
    items: [["01","Circuit","Requirements, schematic and components"],["02","Layout","Placement, routing and mechanical fit"],["03","Release","Design checks and fabrication data"]],
    note: "ERC and DRC checks support engineering review; they do not replace it or guarantee product performance." },
  products: { ariaLabel: "Featured engineering system areas", eyebrow: "FEATURED SYSTEMS", title: "Three practical system areas",
    items: [["01","Solar fault detection","Measure, evaluate and publish operating data"],["02","Attendance management","Capture, transfer and store attendance events"],["03","Health monitoring","Collect readings and communicate information"]],
    note: "Each system has its own architecture, operating sequence and engineering considerations." },
  portfolio: { ariaLabel: "How to review the engineering portfolio", eyebrow: "PORTFOLIO RECORDS", title: "Two views of each board",
    items: [["01","2D PCB layout","Placement, routing and board arrangement"],["02","3D visualisation","Component positions and physical presentation"],["03","Project notes","Design focus and stated limitations"]],
    note: "The images show design views, not independent electrical test results or production approval." },
  research: { ariaLabel: "Technical research topics", eyebrow: "TECHNICAL NOTES", title: "Four focused topics",
    items: [["01","Microcontrollers","Peripherals, memory, timing and power"],["02","Firmware","Superloops, interrupts and RTOS"],["03","PCB review","Circuit intent, layout and fabrication"],["04","Product CAD","Interfaces, fit and prototype preparation"]],
    note: "Use the notes as a starting point; real design decisions must be checked against project requirements." },
  about: { ariaLabel: "Linqore engagement principles", eyebrow: "ENGAGEMENT PRINCIPLES", title: "Clear scope and handover",
    items: [["01","Understand the need","Clarify function, users and constraints"],["02","Define the work","Agree disciplines, outputs and review points"],["03","Review and hand over","Provide the files and guidance in scope"]],
    note: "Follow-up operation guidance and troubleshooting are optional and agreed separately." },
  contact: { ariaLabel: "Information that helps with a project enquiry", eyebrow: "BEFORE YOU SEND", title: "A useful first brief",
    items: [["01","What should it do?","Describe the intended function and outcome"],["02","What exists already?","Share sketches, CAD, PCB or firmware if available"],["03","What are the constraints?","Mention size, power, environment or timing"]],
    note: "You do not need a complete technical specification to start the conversation." },
  legal: { ariaLabel: "Linqore website information documents", eyebrow: "WEBSITE INFORMATION", title: "Read the relevant document",
    items: [["01","Privacy policy","How website enquiry information is handled"],["02","Terms of use","Conditions for using this website"],["03","Contact","Ask about a website or information request"]],
    note: "These documents apply to this website and do not replace a project-specific written agreement." }
};

const HERO_VISUALS = {
  services:{layout:"trio",label:"PRODUCT ENGINEERING / SELECTED BOARD WORK",images:[
    {src:"assets/portfolio/compact-controller-3d.png",alt:"ESP32 development board render",width:4048,height:2328},
    {src:"assets/portfolio/battery-board-3d.png",alt:"Battery and motor control board render",width:2114,height:914},
    {src:"assets/portfolio/expansion-board-3d.png",alt:"PIC18F development board render",width:2120,height:2241}]},
  "product-design":{layout:"single",label:"PRODUCT / HARDWARE INTEGRATION",images:[{src:"assets/portfolio/battery-board-3d.png",alt:"Hardware board render showing component arrangement",width:2114,height:914}]},
  "embedded-systems":{layout:"single",label:"EMBEDDED / ESP32 DEVELOPMENT",images:[{src:"assets/portfolio/compact-controller-3d.png",alt:"Three-dimensional ESP32 development board render",width:4048,height:2328}]},
  "pcb-design":{layout:"pair",label:"PCB / LAYOUT AND PHYSICAL VIEW",images:[
    {src:"assets/portfolio/battery-board-2d.png",alt:"Original battery motor control PCB layout",width:3054,height:1623},
    {src:"assets/portfolio/battery-board-3d.png",alt:"Three-dimensional battery motor control board render",width:2114,height:914}]},
  products:{layout:"trio",label:"SYSTEMS / EMBEDDED HARDWARE",images:[
    {src:"assets/portfolio/battery-board-3d.png",alt:"Power electronics board render",width:2114,height:914},
    {src:"assets/portfolio/compact-controller-3d.png",alt:"ESP32 board render",width:4048,height:2328},
    {src:"assets/portfolio/expansion-board-3d.png",alt:"PIC18F board render",width:2120,height:2241}]},
  portfolio:{layout:"trio",label:"SELECTED HARDWARE / THREE PROJECT RECORDS",images:[
    {src:"assets/portfolio/battery-board-3d.png",alt:"Battery motor control 3D design view",width:2114,height:914},
    {src:"assets/portfolio/compact-controller-3d.png",alt:"ESP32 3D design view",width:4048,height:2328},
    {src:"assets/portfolio/expansion-board-3d.png",alt:"PIC18F 3D design view",width:2120,height:2241}]},
  "project-battery-motor-control":{layout:"pair",label:"BATTERY / MOTOR CONTROL PCB",images:[
    {src:"assets/portfolio/battery-board-2d.png",alt:"Battery board 2D layout",width:3054,height:1623},{src:"assets/portfolio/battery-board-3d.png",alt:"Battery board 3D render",width:2114,height:914}]},
  "project-esp32-development":{layout:"pair",label:"ESP32 / DEVELOPMENT HARDWARE",images:[
    {src:"assets/portfolio/compact-controller-2d.png",alt:"ESP32 2D layout",width:1938,height:1134},{src:"assets/portfolio/compact-controller-3d.png",alt:"ESP32 3D render",width:4048,height:2328}]},
  "project-pic18f-development":{layout:"pair",label:"PIC18F / DEVELOPMENT HARDWARE",images:[
    {src:"assets/portfolio/expansion-board-2d.png",alt:"PIC18F 2D layout",width:1083,height:1677},{src:"assets/portfolio/expansion-board-3d.png",alt:"PIC18F 3D render",width:2120,height:2241}]},
  research:{layout:"pair",label:"R&D / DESIGN REVIEW",images:[
    {src:"assets/illustrations/research-lab.svg",alt:"Electronics prototyping measurement illustration",width:720,height:460},{src:"assets/portfolio/expansion-board-3d.png",alt:"PIC18F board render",width:2120,height:2241}]},
  about:{layout:"trio",label:"LINQORE / ENGINEERING DISCIPLINES",images:[
    {src:"assets/portfolio/battery-board-3d.png",alt:"Power electronics design",width:2114,height:914},{src:"assets/portfolio/compact-controller-3d.png",alt:"Embedded controller design",width:4048,height:2328},{src:"assets/portfolio/expansion-board-3d.png",alt:"Microcontroller board design",width:2120,height:2241}]},
  contact:{layout:"single",label:"START WITH A PRODUCT REQUIREMENT",images:[{src:"assets/portfolio/compact-controller-3d.png",alt:"ESP32 development board render",width:4048,height:2328}]}
};
function heroMediaMarkup(artKind,visualOverride,panel) {
  const visual=visualOverride || HERO_VISUALS[artKind];
  if(!visual) return "";
  const images=visual.images.map((item,index)=>'<figure class="phero-shot phero-shot--'+String(index+1)+'"><img src="'+BASE+escapeHtml(item.src)+'" width="'+item.width+'" height="'+item.height+'" alt="'+escapeHtml(item.alt)+'" loading="eager" decoding="async"'+(index===0?' fetchpriority="high"':'')+'></figure>').join("");
  const specs=panel&&panel.items?'<div class="phero-specs">'+panel.items.slice(0,3).map(([number,title,detail])=>'<div><span>'+escapeHtml(number)+'</span><b>'+escapeHtml(title)+'</b><small>'+escapeHtml(detail)+'</small></div>').join("")+'</div>':"";
  return '<div class="phero-stage phero-stage--'+escapeHtml(visual.layout||"single")+'"><div class="phero-media-grid">'+images+'</div><div class="phero-media-caption"><span>'+escapeHtml(visual.label||"PRODUCT ENGINEERING / DESIGN VIEW")+'</span><small>LINQORE · HARDWARE DESIGN</small></div>'+specs+'</div>';
}
function pageHero(kicker,heading,lead,trail,artKind,depth=1,panelConfig=null,visualOverride=null) {
  const prefix="../".repeat(depth);
  const crumbs=trail.map(([label,href],index)=>index<trail.length-1?'<li><a href="'+prefix+href+'">'+escapeHtml(label)+'</a></li>':'<li aria-current="page">'+escapeHtml(label)+'</li>').join("");
  const panel=panelConfig||HERO_PANELS[artKind]||null;
  const aside=panel?'<aside class="phero-panel" aria-label="'+escapeHtml(panel.ariaLabel||panel.eyebrow)+'"><div class="phero-panel-head"><span>'+escapeHtml(panel.eyebrow)+'</span><b>'+escapeHtml(panel.title)+'</b></div><ol>'+panel.items.map(([number,title,detail])=>'<li><span>'+escapeHtml(number)+'</span><div><b>'+escapeHtml(title)+'</b><small>'+escapeHtml(detail)+'</small></div></li>').join("")+'</ol><p>'+escapeHtml(panel.note)+'</p></aside>':"";
  const visual=heroMediaMarkup(artKind,visualOverride,panel),stage=visual||aside;
  const variant=String(artKind||"standard").replace(/[^a-z0-9-]/g,"");
  return '<section class="phero phero--'+variant+(stage?'':' phero-single')+'"><div class="grid-bg"></div><div class="wrap"><div class="phero-copy"><ol class="crumbs">'+crumbs+'</ol><span class="kick">'+escapeHtml(kicker)+'</span><h1>'+escapeHtml(heading)+'</h1><p class="lead">'+escapeHtml(lead)+'</p></div>'+stage+'</div></section>';
}
function tags(items) {
  return '<ul class="tags">' + items.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") + "</ul>";
}
function faq(items) {
  return '<div class="faq">' + items.map(([q, a]) =>
    '<details data-rv><summary>' + escapeHtml(q) + "</summary><p>" + escapeHtml(a) + "</p></details>"
  ).join("") + "</div>";
}
function howItWorksSection(eyebrow, title, intro, steps, note = "") {
  const cards = steps.map((step, index) =>
    '<li class="how-step" data-rv><span class="how-step-number">STEP ' + String(index + 1).padStart(2, "0") +
    '</span><div><h3>' + escapeHtml(step.title) + '</h3><p>' + escapeHtml(step.description) + '</p></div></li>'
  ).join("");
  return '<section class="sec sec-soft how-section"><div class="wrap how-layout">' +
    '<header class="how-heading"><span class="kick">' + escapeHtml(eyebrow) + '</span><h2>' + escapeHtml(title) +
    '</h2><p>' + escapeHtml(intro) + '</p></header><ol class="how-steps">' + cards + '</ol>' +
    (note ? '<p class="how-note">' + escapeHtml(note) + '</p>' : '') + '</div></section>';
}

function ctaBand(title, description, prefix = "") {
  return '<section class="sec"><div class="wrap"><div class="cta-band" data-rv><div><h2>' +
    escapeHtml(title) + "</h2><p>" + escapeHtml(description) + '</p></div><div class="btns">' +
    '<a class="btn btn-l" href="' + prefix + 'contact/">Get a quote ' + ICON.arr + "</a>" +
    '<a class="btn btn-wa" href="' + WA + '" target="_blank" rel="noopener noreferrer">' + WAICON + " WhatsApp</a>" +
    "</div></div></div></section>";
}


function portfolioProjectCards() {
  return DATA.portfolio.projects.map((project, index) => {
    const loading = index === 0 ? "eager" : "lazy";
    const layoutShape = project.layoutHeight / project.layoutWidth > 1.12 ? "is-portrait" : "is-landscape";
    const renderShape = project.renderHeight / project.renderWidth > 1.12 ? "is-portrait" : "is-landscape";
    const priority = index === 0 ? ' fetchpriority="high"' : "";
    const detailHref = escapeHtml(project.id) + "/";
    return '<article class="portfolio-project" id="' + escapeHtml(project.id) + '" data-rv>' +
      '<div class="portfolio-project-copy"><span class="project-kicker">' + escapeHtml(project.number) + ' / ' + escapeHtml(project.category) + '</span>' +
      '<h2><a class="portfolio-project-title" href="' + detailHref + '">' + escapeHtml(project.title) + '</a></h2><p>' + escapeHtml(project.summary) + '</p>' +
      '<ul class="project-focus">' + project.focus.map((item) => '<li>' + escapeHtml(item) + '</li>').join("") + '</ul>' +
      '<a class="portfolio-case-link" href="' + detailHref + '">Open project record ' + ICON.arr + '</a></div>' +
      '<div class="portfolio-project-media">' +
      '<figure class="project-image layout-view ' + layoutShape + '"><a class="project-image-zoom" data-lightbox href="' + BASE + escapeHtml(project.layout) + '" aria-label="Enlarge original full-resolution 2D PCB layout for ' + escapeHtml(project.title) + '">' +
      '<img src="' + BASE + escapeHtml(project.layout) + '" width="' + project.layoutWidth + '" height="' + project.layoutHeight + '" alt="' + escapeHtml(project.layoutAlt) + '" loading="' + loading + '" decoding="async"' + priority + '></a>' +
      '<figcaption><span>2D / PCB layout</span><span class="project-image-link-label">Enlarge image ↗</span></figcaption></figure>' +
      '<figure class="project-image render-view ' + renderShape + '"><a class="project-image-zoom" data-lightbox href="' + BASE + escapeHtml(project.render) + '" aria-label="Enlarge original full-resolution 3D board visualisation for ' + escapeHtml(project.title) + '">' +
      '<img src="' + BASE + escapeHtml(project.render) + '" width="' + project.renderWidth + '" height="' + project.renderHeight + '" alt="' + escapeHtml(project.renderAlt) + '" loading="' + loading + '" decoding="async"></a>' +
      '<figcaption><span>3D / board visualisation</span><span class="project-image-link-label">Enlarge image ↗</span></figcaption></figure></div></article>';
  }).join("");
}
function portfolioProjectDetailPage(project) {
  const prefix = "../../", detail = project.detail;
  if (!detail || !Array.isArray(detail.designAreas) || !Array.isArray(detail.reviewPoints) || !Array.isArray(detail.questions)) throw new Error("Portfolio case-study copy is incomplete: " + project.id);
  const trail = [["Home", ""], ["Portfolio", "portfolio/"], [project.title, "portfolio/" + project.id + "/"]];
  const focus = project.focus.map((item) => '<li>' + escapeHtml(item) + '</li>').join("");
  const areas = detail.designAreas.map((item, index) => '<article class="case-study-point"><span>0' + (index + 1) + '</span><div><h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.copy) + '</p></div></article>').join("");
  const checks = detail.reviewPoints.map((item) => '<li>' + escapeHtml(item) + '</li>').join("");
  const questions = detail.questions.map((item) => [item.q, item.a]);
  const view = (asset, alt, label, shapeClass, width, height) =>
    '<figure class="case-study-image ' + shapeClass + '"><a data-lightbox href="' + BASE + escapeHtml(asset) + '" aria-label="Enlarge ' + escapeHtml(label) + ' for ' + escapeHtml(project.title) + '">' +
    '<img src="' + BASE + escapeHtml(asset) + '" width="' + width + '" height="' + height + '" alt="' + escapeHtml(alt) + '" loading="lazy" decoding="async"></a>' +
    '<figcaption><span>' + escapeHtml(label) + '</span><span>Open full view ↗</span></figcaption></figure>';
  const layoutClass = project.layoutHeight / project.layoutWidth > 1.12 ? "layout-view is-portrait" : "layout-view";
  const renderClass = project.renderHeight / project.renderWidth > 1.12 ? "render-view is-portrait" : "render-view";
  const panel = {ariaLabel:"Project record summary",eyebrow:"PROJECT RECORD / "+project.number,title:"Design overview",
    items:[["01","Project area",project.category],["02","Views provided","Original 2D layout and matching 3D visualisation"],["03","Record focus","Visible board features and design considerations"]],
    note:"This project record describes the supplied design views. It does not imply unrecorded testing or production status."};
  const body = pageHero(project.category,project.title,detail.intro,trail,"project-"+project.id,2,panel) +
    '<section class="sec case-study-overview"><div class="wrap case-study-overview-grid"><div><span class="kick">PROJECT INTENT</span><h2>What this board is designed to bring together.</h2><p>' + escapeHtml(detail.intent) + '</p><ul class="project-focus case-study-focus">' + focus + '</ul></div>' +
    '<aside class="case-study-facts"><span class="kick">DESIGN RECORD</span><dl><div><dt>Project</dt><dd>' + escapeHtml(project.title) + '</dd></div><div><dt>Engineering area</dt><dd>' + escapeHtml(project.category) + '</dd></div><div><dt>Visual material</dt><dd>2D layout + 3D visualisation</dd></div><div><dt>Review status</dt><dd>Design views presented for discussion</dd></div></dl></aside></div></section>' +
    '<section class="sec sec-soft case-study-visuals"><div class="wrap"><div class="sec-h"><span class="kick">DESIGN VIEWS</span><h2>Read the layout and 3D view together.</h2><p>The 2D view communicates board arrangement and footprint placement. The 3D view helps explain component presentation and approximate physical form. Open either image to inspect the original file at full resolution.</p></div><div class="case-study-image-grid">' +
    view(project.layout,project.layoutAlt,"2D / PCB layout",layoutClass,project.layoutWidth,project.layoutHeight) +
    view(project.render,project.renderAlt,"3D / board visualisation",renderClass,project.renderWidth,project.renderHeight) + '</div></div></section>' +
    '<section class="sec"><div class="wrap case-study-details"><div><span class="kick">ENGINEERING CONTEXT</span><h2>Design areas worth reviewing.</h2><div class="case-study-point-list">' + areas + '</div></div>' +
    '<aside class="case-study-review"><span class="kick">REVIEW CHECKLIST</span><h3>Questions for the next engineering review.</h3><ul>' + checks + '</ul></aside></div></section>' +
    '<section class="sec sec-soft"><div class="wrap"><div class="case-study-boundary"><span class="kick">SCOPE AND EVIDENCE</span><h2>What this project record does—and does not—claim.</h2><p>' + escapeHtml(detail.boundary) + '</p></div></div></section>' +
    '<section class="sec faq-section"><div class="wrap"><div class="sec-h"><span class="kick">PROJECT QUESTIONS</span><h2>Questions about this design.</h2></div>' + faq(questions) + '</div></section>' +
    ctaBand("Discuss a similar board or your own requirement.","Share the circuit, board files, product constraints or development goal. We can discuss a suitable engineering scope and the deliverables to define before work begins.",prefix);
  const schema={"@context":"https://schema.org","@type":"CreativeWork","name":project.title,"description":project.summary,
    "url":BASE+"portfolio/"+project.id+"/","image":[BASE+project.layout,BASE+project.render],"creator":{"@id":BASE+"#org"}};
  renderPage("portfolio/"+project.id+"/",project.title+" | Linqore Engineering Portfolio",detail.intro,body,
    [schema,breadcrumbSchema(trail),faqSchema(questions)],"portfolio");
}
function buildServicesOverview() {
  const cards = SERVICES.map((service) => {
    const item = contentServices.find((entry) => service.slug === serviceLinks.get(entry.t));
    const photo = SERVICE_IMAGES[service.slug] || SERVICE_IMAGES["product-design"];
    return '<article class="service-overview-card"><figure class="service-overview-photo"><img src="' + escapeHtml("../" + photo.src) +
      '" alt="' + escapeHtml(photo.alt) + '" loading="lazy" decoding="async"><figcaption>ENGINEERING VISUAL</figcaption></figure>' +
      '<div class="service-overview-copy"><span class="ico-b">' + ICON[service.icon] + '</span><h3>' +
      escapeHtml(service.nav) + '</h3><p>' + escapeHtml(item.d) + '</p><a class="text-link" href="../' +
      service.slug + '/">View service details ' + ICON.arr + '</a></div></article>';
  }).join("");
  const process = [
    ["01", "DISCOVERY", "Understand the idea", "Assess the problem, operating conditions and practical direction before committing to a design.", ["Idea and product research", "Technical feasibility and risks", "Component and material research"], "Feasibility findings and a recommended direction", "studio-phase-discovery"],
    ["02", "ENGINEERING", "Develop the right solution", "Choose the discipline that fits the requirement, independently or as a coordinated product scope.", ["Mechanical CAD and product design", "Embedded firmware and control", "PCB and electronics design"], "One service or an integrated engineering scope", "studio-phase-engineering"],
    ["03", "DELIVERY", "Review and handover", "Review the agreed work, address feedback within scope and prepare the specified project outputs.", ["Design and functional review", "Agreed revisions and final files", "Documentation and next-step guidance"], "Agreed files, documentation and next steps", "studio-phase-handover"],
    ["04", "AFTER DELIVERY", "Support in real use", "Arrange further assistance when the product is being set up, operated or improved.", ["Setup and operation guidance", "Troubleshooting and fault investigation", "Follow-up changes by agreement"], "Optional support under a separate agreed scope", "studio-phase-support"]
  ].map(([number, label, title, description, items, outcome, style]) =>
    '<article class="studio-phase ' + style + '"><div class="studio-phase-top"><span class="studio-phase-number">' + number +
    '</span><span class="studio-phase-label">' + label + '</span></div><h3>' + title + '</h3><p>' + description +
    '</p><ul>' + items.map(item => '<li>' + item + '</li>').join("") + '</ul><div class="studio-phase-outcome"><small>Typical outcome</small><b>' +
    outcome + '</b></div></article>'
  ).join("");
  const body = pageHero("Services","Engineering support for physical products",DATA.services.sub,
    [["Home",""],["Services","services/"]],"services") +
    '<section class="sec"><div class="wrap"><div class="sec-h"><span class="kick">Our services</span><h2>Choose the support your product needs.</h2>' +
    '<p>Start with research and feasibility, select the engineering discipline or combination your product needs, then agree the review, handover and any follow-up support separately.</p></div>' +
    '<div class="service-overview-grid">' + cards + '</div></div></section>' +
    '<section class="studio-section studio-process" id="process"><div class="wrap"><div class="studio-section-head studio-process-head"><div class="studio-process-heading"><span class="studio-kicker">HOW WE WORK</span><h2>A clear process, shaped around your product.</h2></div><div class="studio-process-intro"><p>Start with the idea or task you have today. We will agree the engineering scope, review expectations and handover before work begins.</p><p>Each service can be commissioned on its own. Coordinated work and optional post-delivery support are arranged only where they are needed.</p></div></div><div class="studio-phase-grid">' + process + '</div></div></section>' +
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
    const serviceImage = '<figure class="service-feature-image"><img src="' + escapeHtml("../" + photo.src) + '" alt="' +
      escapeHtml(photo.alt) + '" loading="lazy" decoding="async"><figcaption>ILLUSTRATIVE REFERENCE</figcaption></figure>';
    const workflow = SERVICE_WORKFLOWS[service.slug];
    const how = workflow ? howItWorksSection("HOW IT WORKS", workflow.title, workflow.intro, workflow.steps, workflow.note) : "";
    const body = pageHero(service.nav,service.h1,service.intro,trail,service.slug) +
      '<section class="sec detail-section"><div class="wrap detail-grid"><div class="detail-main"><span class="kick">What this service includes</span>' +
      '<h2>' + escapeHtml(service.nav) + ' for your product.</h2><div class="detail-list">' + details + '</div></div>' +
      '<aside class="detail-aside">' + serviceImage + '<div class="aside-card"><span class="kick">Tools and technologies</span>' + tags(service.tech) + '</div>' +
      '<div class="aside-card aside-cta"><span class="kick">Have a requirement?</span><h3>Let’s discuss the details.</h3>' +
      '<p>Share your product requirements and we can define a suitable scope.</p>' +
      '<a class="btn btn-p" href="../contact/?service=' + encodeURIComponent(service.nav) + '">Discuss this service ' + ICON.arr + '</a></div></aside></div></section>' +
      how +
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
    productVisual(product, "../") + '<span class="product-card-number">' + escapeHtml(product.number) + '</span></a>' +
    '<div class="product-card-copy"><span class="product-card-category">' + escapeHtml(product.category) + '</span>' +
    '<h2><a href="' + escapeHtml(product.slug) + '/">' + escapeHtml(product.title) + '</a></h2>' +
    '<p class="product-card-tagline">' + escapeHtml(product.tagline) + '</p><p>' + escapeHtml(product.summary) + '</p>' +
    '<a class="product-card-link" href="' + escapeHtml(product.slug) + '/">Explore system ' + ICON.arr + '</a></div></article>'
  ).join("");
  const body = pageHero("Products and systems", "Engineering systems for specific, practical needs", DATA.products.intro,
    [["Home",""],["Products","products/"]], "products") +
    '<section class="sec products-intro"><div class="wrap"><div class="sec-h"><span class="kick">Featured systems</span>' +
    '<h2>Three different challenges. Three dedicated system areas.</h2><p>Each system has its own overview, engineering focus and implementation considerations.</p></div>' +
    '<div class="products-grid">' + cards + '</div><p class="products-reference-note">' + escapeHtml(DATA.products.note) + '</p></div></section>' +
    howItWorksSection("HOW TO REVIEW A SYSTEM", "Understand the purpose, architecture and operating sequence", "Each system page separates the problem it addresses from its technical structure and the sequence it follows. Review all three before deciding whether the system fits a particular requirement.", [
      { title: "Start with the purpose", description: "Read the overview to understand the problem the system is intended to address and the information it handles." },
      { title: "Follow the architecture", description: "Trace the main inputs, controller or processing stage, and the communication or output path." },
      { title: "Review operation and limits", description: "Read the operating steps and engineering considerations, including any safety or validation boundaries." }
    ], "The system pages describe engineering concepts and intended operation; they are not a substitute for project-specific verification.") +
    ctaBand("Have a system requirement in mind?", "Discuss a product, integration requirement or a similar engineering challenge with Linqore.", "../");
  renderPage("products/", "Products and Engineering Systems | Linqore",
    "Explore Linqore engineering systems for solar fault detection, attendance management and health monitoring.",
    body, [breadcrumbSchema([["Home",""],["Products","products/"]])], "products");
  DATA.products.items.forEach((product) => {
    const pagePath = "products/" + product.slug + "/";
    const trail = [["Home",""],["Products","products/"],[product.title,pagePath]];
    const focus = product.focus.map((item) => '<li>' + escapeHtml(item) + '</li>').join("");
    const considerations = product.considerations.map((item) => '<li>' + escapeHtml(item) + '</li>').join("");
    const visual = productVisual(product, "../../");
    const detailBody = pageHero("Product system", product.title, product.tagline, trail, "product-detail", 2, null, {layout:"single",label:"SYSTEM OVERVIEW / ILLUSTRATIVE VIEW",images:[{src:product.visual,alt:product.visualAlt,width:960,height:620}]}) +
      '<section class="sec system-overview"><div class="wrap system-overview-grid">' +
      '<div class="system-overview-copy"><span class="kick">System overview</span><h2>What the system is designed to address.</h2>' +
      '<p>' + escapeHtml(product.overview) + '</p>' +
      (product.safetyNote ? '<div class="system-boundary"><b>Safety and validation</b><p>' + escapeHtml(product.safetyNote) + '</p></div>' : '') +
      '</div><div class="system-overview-visual">' + visual + '</div></div></section>' +
      '<section class="sec system-architecture-section"><div class="wrap">' + architectureDiagram(product) + '</div></section>' +
      '<section class="sec sec-soft system-capabilities"><div class="wrap"><div class="system-two-col">' +
      '<article><span class="kick">System focus</span><h2>Core areas of the system</h2><ul>' + focus + '</ul></article>' +
      '<article><span class="kick">Engineering considerations</span><h2>What needs to be engineered carefully</h2><ul>' +
      considerations + '</ul></article></div>' +
      (product.workflow && product.workflow.length ? '<div class="system-flow"><div class="sec-h"><span class="kick">HOW IT WORKS</span><h2>How the system works</h2></div><ol class="system-flow-track">' +
      product.workflow.map((step, index) => '<li class="system-flow-step"><small>STEP 0' + (index + 1) + '</small><h3>' + escapeHtml(step.title) + '</h3><p>' + escapeHtml(step.description) + '</p></li>').join('') +
      '</ol></div>' : '') + '</div></section>' +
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
    '<article class="portfolio-tool-card"><span class="kick">' + escapeHtml(group.title) + '</span><p>' + escapeHtml(group.description) +
    '</p><ul class="tags">' + group.items.map((item) => '<li>' + escapeHtml(item) + '</li>').join("") + '</ul></article>'
  ).join("");
  const trail = [["Home", ""], ["Portfolio", "portfolio/"]];
  const questions = [
    ["What does each project record include?", "Each record pairs the supplied 2D PCB layout with its corresponding 3D visualisation, then explains the visible design focus and points to consider in a technical review."],
    ["Do the images prove that a board has been electrically tested or manufactured?", "No. A PCB layout and 3D design view are design representations. They do not establish electrical test results, fabrication approval, assembly status, safety certification or performance in use."],
    ["Can Linqore review an existing schematic or PCB?", "Yes. Share the available native design files, schematic, board revision and the outcome you need. Review, correction or redesign work is scoped separately after the material is understood."],
    ["Can a similar board be developed for my product?", "A similar engineering task can be discussed. Component choices, current and voltage requirements, interfaces, enclosure limits, operating conditions and target deliverables must be defined for the actual application."]
  ];
  const body = pageHero("Engineering portfolio","Hardware design records, explained clearly",DATA.portfolio.intro,trail,"portfolio") +
    '<section class="sec portfolio-section"><div class="wrap"><div class="sec-h"><span class="kick">SELECTED BOARD WORK</span><h2>Original layout and 3D views. One record for each design.</h2>' +
    '<p>Explore the three supplied PCB projects. Each project page separates what can be seen in the design from the engineering questions that would need to be checked before a prototype or production decision.</p></div>' +
    '<div class="portfolio-project-list">' + projects + '</div><p class="portfolio-note">' + escapeHtml(DATA.portfolio.note) + '</p></div></section>' +
    howItWorksSection("HOW TO REVIEW A DESIGN","Read the layout and the 3D view together.","A useful review reads the electronic layout and the physical presentation together. The views are design evidence, not a substitute for electrical verification or prototype testing.",[
      {title:"Read the 2D layout",description:"Inspect the board outline, component footprints, connector positions, signal routing and the way the functional sections are arranged."},
      {title:"Compare the 3D view",description:"Check component orientation, mechanical clearance, connector access and the relationship between the board and its physical components."},
      {title:"Check the actual requirements",description:"Confirm electrical ratings, thermal limits, interfaces, assembly constraints, design-rule results and prototype test needs against the intended application."}
    ],"A visualisation is useful for communication, but electrical verification, physical inspection and prototype testing remain separate engineering activities.") +
    '<section class="sec sec-soft portfolio-tools-section"><div class="wrap"><div class="sec-h"><span class="kick">DESIGN ENVIRONMENTS</span><h2>Tools and platforms represented in the work.</h2>' +
    '<p>Tools are selected according to the project, the existing source files and the required handover. The list below identifies the environments relevant to the supplied portfolio records.</p></div><div class="portfolio-tool-grid">' + tools + '</div></div></section>' +
    '<section class="sec faq-section"><div class="wrap"><div class="sec-h"><span class="kick">PORTFOLIO FAQ</span><h2>Clear answers about the work shown.</h2><p>We separate visible design material from test, manufacturing and delivery claims so visitors can evaluate the work fairly.</p></div>' + faq(questions) + '</div></section>' +
    ctaBand("Have a board or product requirement?","Share the schematic, board layout, product concept or existing prototype, and tell us what you need the design to achieve.","../");
  renderPage("portfolio/","Engineering Portfolio | PCB Layouts and Hardware Case Studies | Linqore",
    "Explore Linqore's PCB portfolio: original 2D layouts, 3D board views and technical case-study notes for a battery charger and motor-control board, ESP32 development board and PIC18F development board.",
    body,[breadcrumbSchema(trail),faqSchema(questions)],"portfolio");
  DATA.portfolio.projects.forEach(portfolioProjectDetailPage);
}
function homeProductsSection() {
  const cards = DATA.products.items.map((product) =>
    '<article class="home-product-card"><a class="home-product-image" href="products/' + escapeHtml(product.slug) + '/">' +
    productVisual(product) + '<span>' + escapeHtml(product.number) + '</span></a><div class="home-product-copy">' +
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
  const steps =
    '<div class="studio-phase-grid">' +
      '<article class="studio-phase studio-phase-discovery">' +
        '<div class="studio-phase-top"><span class="studio-phase-number">01</span><span class="studio-phase-label">DISCOVERY</span></div>' +
        '<h3>Understand the idea</h3>' +
        '<p>We begin with your goals, the problem to solve and the conditions the product must work in. Together, we examine what is practical before committing to a design direction.</p>' +
        '<ul><li>Idea development and brainstorming</li><li>Product and market research</li><li>Technical feasibility and risk assessment</li><li>Component, material and solution research</li><li>Recommendations and a development brief</li></ul>' +
        '<div class="studio-phase-outcome"><small>Typical outcome</small><b>Feasibility findings and a recommended direction</b></div>' +
      '</article>' +
      '<article class="studio-phase studio-phase-engineering">' +
        '<div class="studio-phase-top"><span class="studio-phase-number">02</span><span class="studio-phase-label">ENGINEERING</span></div>' +
        '<h3>Develop the right solution</h3>' +
        '<p>Choose the engineering service that fits your requirement. Each discipline is available independently, or the work can be coordinated when your product needs an integrated design.</p>' +
        '<div class="studio-discipline-grid">' +
          '<a href="product-design/"><span>01</span><span><b>Product design</b><small>CAD, SOLIDWORKS, parts, assemblies and enclosures</small></span>' + ICON.arr + '</a>' +
          '<a href="embedded-systems/"><span>02</span><span><b>Embedded systems solutions</b><small>Microcontrollers, firmware, sensors and control</small></span>' + ICON.arr + '</a>' +
          '<a href="pcb-design/"><span>03</span><span><b>PCB design</b><small>Circuit design, components, board layout and routing</small></span>' + ICON.arr + '</a>' +
        '</div>' +
        '<div class="studio-phase-outcome"><small>Choose your scope</small><b>One discipline or a coordinated engineering project</b></div>' +
      '</article>' +
      '<article class="studio-phase studio-phase-handover">' +
        '<div class="studio-phase-top"><span class="studio-phase-number">03</span><span class="studio-phase-label">DELIVERY</span></div>' +
        '<h3>Review and handover</h3>' +
        '<p>We check the agreed work against the requirements, discuss findings and prepare the specified files and information for a clear handover.</p>' +
        '<ul><li>Design and functional review</li><li>Feedback and revisions within the agreed scope</li><li>Final design files and project outputs</li><li>Relevant firmware and documentation</li><li>Guidance for the next prototype or production step</li></ul>' +
        '<div class="studio-phase-outcome"><small>Handover</small><b>Agreed files, documentation and next steps</b></div>' +
      '</article>' +
      '<article class="studio-phase studio-phase-support">' +
        '<div class="studio-phase-top"><span class="studio-phase-number">04</span><span class="studio-phase-label">AFTER DELIVERY</span></div>' +
        '<h3>Support in real use</h3>' +
        '<p>Once the product is in use, we can arrange further help so your team has a point of contact for practical questions and technical issues.</p>' +
        '<ul><li>Setup and operation guidance</li><li>Help with features, settings and workflows</li><li>Troubleshooting and fault investigation</li><li>Advice on corrective changes and improvements</li><li>Follow-up assistance under an agreed support scope</li></ul>' +
        '<div class="studio-phase-outcome"><small>Follow-up</small><b>Optional support arranged to suit the project</b></div>' +
      '</article>' +
    '</div>';
  const serviceVisuals = {
    "product-design": {src:"assets/portfolio/battery-board-3d.png",width:2114,height:914,alt:"Three-dimensional power electronics board render",label:"PRODUCT / HARDWARE"},
    "embedded-systems": {src:"assets/portfolio/compact-controller-3d.png",width:4048,height:2328,alt:"Three-dimensional ESP32 development board render",label:"EMBEDDED / ESP32"},
    "pcb-design": {src:"assets/portfolio/expansion-board-3d.png",width:2120,height:2241,alt:"Three-dimensional PIC18F development PCB render",label:"PCB / 3D VIEW"}
  };
  const services = contentServices.map((service,index) => {
    const slug = serviceLinks.get(service.t);
    const definition = SERVICES.find((item) => item.slug === slug);
    const visual = serviceVisuals[slug];
    if (!definition || !visual) throw new Error("Homepage service visual is not mapped: " + service.t);
    return '<a class="studio-service-card" href="' + slug + '/" data-rv>' +
      '<figure class="studio-service-visual"><img src="' + BASE + visual.src + '" width="' + visual.width + '" height="' + visual.height + '" alt="' + escapeHtml(visual.alt) + '" loading="lazy" decoding="async"><figcaption>' + escapeHtml(visual.label) + '</figcaption></figure>' +
      '<span class="studio-card-index">0' + (index + 1) + ' / ENGINEERING</span><h3>' + escapeHtml(definition.nav) +
      '</h3><p>' + escapeHtml(service.d) + '</p><span class="studio-card-link">Explore capability ' + ICON.arr + '</span></a>';
  }).join("");
  const body = [
    '<section class="studio-hero"><div class="wrap studio-hero-grid"><div class="studio-hero-copy"><span class="studio-kicker">LINQORE <i></i> PRODUCT ENGINEERING</span>',
    '<h1>Engineering from <em>concept to clear handover.</em></h1><p class="studio-hero-lead">Linqore brings product design, embedded firmware and PCB engineering together when a physical product needs them to work as one. Start with a single engineering task or discuss a coordinated development scope.</p>',
    '<div class="studio-actions"><a class="btn btn-p" href="contact/">Discuss a project '+ICON.arr+'</a><a class="studio-text-link" href="portfolio/">Explore our work</a></div><div class="studio-hero-tags"><span>Clear project scope</span><span>Defined deliverables</span><span>Documented handover</span></div>',
    '</div>' + homeDisciplineMap() + '</div></section>',
    '<section class="studio-capabilities"><div class="wrap studio-capabilities-row"><span>HOW CLIENT WORK IS ORGANISED</span><b>Scope agreed before work</b><i></i><b>Review points defined</b><i></i><b>Deliverables listed</b><i></i><b>Handover documented</b></div></section>',
    '<section class="studio-section studio-services" id="services"><div class="wrap"><div class="studio-section-head"><span class="studio-kicker">OUR CAPABILITIES</span><h2>Three disciplines. One coordinated approach.</h2><p>Commission mechanical design, embedded development or PCB work on its own — or coordinate the disciplines when the product needs an integrated solution.</p></div><div class="studio-service-grid">'+services+'</div><div class="studio-section-foot"><a class="studio-text-link" href="services/">See service details and deliverables '+ICON.arr+'</a></div></div></section>',
    '<section class="studio-section studio-process" id="process"><div class="wrap"><div class="studio-section-head studio-process-head"><div class="studio-process-heading"><span class="studio-kicker">HOW WE WORK</span><h2>A clear process, shaped around your product.</h2></div><div class="studio-process-intro"><p>We help you assess the idea, choose the right engineering services, and take the agreed work through review and handover.</p><p>Mechanical CAD, embedded systems and PCB design are distinct services. Commission one on its own or bring them together when your product needs an integrated solution. Follow-up support can be arranged after delivery.</p></div></div>'+steps+'<div class="studio-cycle-note"><b>Start where you are.</b><span>Bring us an early idea, a specific engineering task or an existing product that needs technical support. We will discuss the requirement and agree a suitable scope before work begins.</span></div></div></section>',
    homeProductsSection(),
     '<section class="studio-cta"><div class="wrap studio-cta-inner"><div><span class="studio-kicker">START A CONVERSATION</span><h2>Have a product idea or an engineering requirement?</h2><p>Share what you are developing, what already exists and what you need to achieve. We will help define a practical next step.</p></div><a class="btn btn-l" href="contact/">Tell us about your project '+ICON.arr+'</a></div></section>'
  ].join("\n");
  renderPage("", "Linqore | Product Design, Embedded Systems and PCB Engineering",
    "Linqore connects product design, embedded systems, and PCB design for practical hardware development.",
    body, [ORG, {"@context":"https://schema.org","@type":"WebSite","name":"Linqore","url":BASE}], "home");
}
function buildResearch() {
  const toc = DATA.research.notes.map((note,index) =>
    '<a href="#' + escapeHtml(note.id) + '"><small>0' + (index + 1) + '</small><span>' +
    escapeHtml(note.kind.charAt(0) + note.kind.slice(1).toLowerCase()) + '</span></a>'
  ).join("");
  const notes = DATA.research.notes.map((note,index) =>
    '<article class="research-entry" id="' + escapeHtml(note.id) + '" aria-labelledby="research-title-' + escapeHtml(note.id) + '" data-rv>' +
      '<header class="research-entry-header">' +
        '<div class="research-entry-meta"><span class="research-entry-index">TECHNICAL NOTE 0' + (index + 1) + '</span><span class="research-entry-kind">' + escapeHtml(note.kind) + '</span></div>' +
        '<h2 id="research-title-' + escapeHtml(note.id) + '">' + escapeHtml(note.title) + '</h2>' +
        '<p class="research-summary">' + escapeHtml(note.summary) + '</p>' +
      '</header>' +
      '<div class="research-body">' +
        note.sections.map((section,sectionIndex) =>
          '<section class="research-topic"><span class="research-topic-index">SECTION 0' + (sectionIndex + 1) + '</span><h3>' + escapeHtml(section.heading) + '</h3><p>' + escapeHtml(section.copy) + '</p>' +
          (section.points && section.points.length ? '<ul>' + section.points.map(point => '<li>' + escapeHtml(point) + '</li>').join("") + '</ul>' : '') +
          '</section>'
        ).join("") +
      '</div>' +
    '</article>'
  ).join("");
  const body = pageHero("Research & engineering notes","Engineering decisions, explained in context.",DATA.research.intro,
    [["Home",""],["Research","research/"]],"research") +
    '<section class="sec research-intro"><div class="wrap research-intro-grid"><div><span class="kick">Why these notes exist</span><h2>Understand the choices behind a practical design.</h2><figure class="research-visual" data-rv><img src="../assets/illustrations/research-lab.svg" width="720" height="460" alt="Technical illustration of an electronics prototype under measurement and engineering review" loading="lazy" decoding="async"><figcaption>MEASUREMENT / REVIEW / VALIDATION</figcaption></figure></div><div class="research-intro-copy"><p>Good engineering depends on the decisions made before and during implementation. These notes explain selected topics across microcontrollers, firmware, electronics, PCB layout and mechanical design.</p><p>Use them as a starting point for discussion and review. A real project still needs checks against its own operating conditions, safety requirements, components and manufacturing constraints.</p></div></div></section>' +
    howItWorksSection("HOW TO USE THESE NOTES", "Turn a technical note into a design decision", "The notes are intended to help structure questions and reviews. They do not replace calculations, datasheets, prototype testing or project-specific engineering judgement.", [
      { title: "Identify the design question", description: "Start with the decision in front of you, such as choosing a microcontroller, structuring firmware or preparing a PCB for fabrication." },
      { title: "Compare the relevant factors", description: "Use the listed trade-offs and checks to compare options against the function, interfaces and constraints of the design." },
      { title: "Validate in the real project", description: "Check assumptions against component datasheets, electrical limits, operating conditions, manufacturing requirements and test results." }
    ]) +
    '<section class="sec sec-soft research-library"><div class="wrap"><div class="sec-h"><span class="kick">Technical library</span><h2>Browse the engineering notes.</h2><p>Each note focuses on a practical decision, the factors to compare and the checks worth making before moving to the next stage.</p></div><nav class="research-toc" aria-label="Browse technical notes">' + toc + '</nav><div class="research-entry-list">' + notes + '</div></div></section>' +
    ctaBand("Working through a design decision?","Share your schematic, CAD model, firmware challenge or product requirement. We can discuss the right scope for a review or development task.","../");
  renderPage("research/","Research & Development | Engineering Notes | Linqore",
    "Research and development notes on microcontrollers, embedded firmware, PCB design and mechanical product development.",
    body,[breadcrumbSchema([["Home",""],["R&D","research/"]])],"research");
}

function buildAbout() {
  const story = DATA.about.story.split("\n").filter(Boolean).map((line) => "<p>" + escapeHtml(line) + "</p>").join("");
  const values = DATA.about.values.map((value, index) =>
    '<article class="value-card"><span>0' + (index + 1) + "</span><h3>" + escapeHtml(value.t) +
    "</h3><p>" + escapeHtml(value.d) + "</p></article>"
  ).join("");
  const body = pageHero("About Linqore", "Engineering support shaped around the product", DATA.about.intro,
    [["Home", ""], ["About us", "about/"]], "about") +
    '<section class="sec"><div class="wrap about-intro-grid"><div><span class="kick">Who we are</span><h2>Focused on the engineering behind useful products.</h2></div>' +
    '<div class="about-copy">' + story + "</div></div></section>" +
    '<section class="sec sec-soft"><div class="wrap"><div class="sec-h"><span class="kick">How we work</span><h2>Three principles guide each engagement.</h2></div>' +
    '<div class="values-grid">' + values + "</div></div></section>" +
    howItWorksSection("HOW AN ENGAGEMENT WORKS", "A defined path from first discussion to handover", "Each project is shaped around the task and the services required. The scope and deliverables are agreed before engineering work begins.", [
      { title: "Clarify the requirement", description: "Discuss the product, intended outcome, available information and the constraints that matter." },
      { title: "Agree the scope", description: "Confirm which engineering service is needed, what will be delivered and where review points will sit." },
      { title: "Review and hand over", description: "Discuss the completed work and provide the files and guidance listed in the agreed scope." }
    ], "Any post-handover support, production assistance or additional revisions are discussed and agreed separately.") +
    ctaBand("Have an engineering challenge?", "Describe the product and the result you need \u2014 we'll outline what it takes to get there.", "../");
  renderPage("about/", "About Linqore | Product and Electronics Engineering", DATA.about.intro,
    body, [breadcrumbSchema([["Home", ""], ["About", "about/"]])], "about");
}

function buildContact() {
  const serviceOptions = SERVICES.map((service) => '<option>' + escapeHtml(service.nav) + "</option>").join("");
  const productOptions = DATA.products.items.map((product) => '<option value="' + escapeHtml(product.title) + '" data-slug="' + escapeHtml(product.slug) + '">' + escapeHtml(product.title) + "</option>").join("");
  const faqItems = DATA.faq.items.map((item) => [item.q, item.a.replace("Send the request form on this page.", "Send the request form above.")]);
  const body = pageHero("Contact", "Tell us about your product", DATA.request.sub,
    [["Home", ""], ["Contact", "contact/"]], "contact") +
    '<section class="sec" aria-label="Project request"><div class="wrap contact-grid">' +
    '<form class="form" id="quote" data-endpoint="https://formsubmit.co/ajax/' + encodeURIComponent(FORM_TO) + '" novalidate><div class="fgrid">' +
    '<div class="f"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" maxlength="80" required></div>' +
    '<div class="f"><label for="f-contact">Phone or email</label><input id="f-contact" name="contact" autocomplete="email" maxlength="120" required></div>' +
    '<div class="f"><label for="f-city">City <small>(optional)</small></label><input id="f-city" name="city" autocomplete="address-level2" maxlength="80"></div>' +
    '<div class="f"><label for="f-service">Service</label><select id="f-service" name="service"><option value="">Choose a service</option>' + serviceOptions + "</select></div>" +
    '<div class="f full"><label for="f-product">Product or system <small>(optional)</small></label><select id="f-product" name="product"><option value="">Not selected / not sure</option>' + productOptions + "</select></div>" +
    '<div class="f full"><label for="f-budget">Budget <small>(optional)</small></label><input id="f-budget" name="budget" maxlength="80" placeholder="' + escapeHtml(DATA.request.budgetHint) + '"></div>' +
    '<div class="f full"><label for="f-details">Product requirements</label><textarea id="f-details" name="details" maxlength="2000" required placeholder="What should the product do? What stage is the design at? Any important requirements?"></textarea></div>' +
    '<div class="hp" aria-hidden="true"><label for="f-hp">Leave this empty</label><input id="f-hp" name="_honey" tabindex="-1" autocomplete="off"></div>' +
    '</div><div class="row"><button class="btn btn-p" type="submit">Send request</button><span class="note">No obligation. Your details are used to respond to your enquiry and handle related project discussion.</span></div>' +
    '<div class="msg" id="form-msg" role="status" aria-live="polite" hidden></div></form>' +
    '<aside class="side"><div class="card"><a class="line" href="' + WA + '" target="_blank" rel="noopener noreferrer"><span class="ico-b">' + WAICON +
    '</span><span><small>WhatsApp</small><b>Chat with us</b></span></a></div>' +
    '<div class="card"><a class="line" href="tel:' + TEL + '"><span class="ico-b">' + ICON.call +
    '</span><span><small>Phone</small><b>' + escapeHtml(PHONE) + "</b></span></a></div>" +
    '<div class="card"><div class="line"><span class="ico-b">' + ICON.pin + '</span><span><small>Office</small><b>' +
    escapeHtml(CONTACT.city) + '</b><small>Call or message first so we can set a time.</small></span></div></div></aside>' +
    "</div></section>" +
    howItWorksSection("WHAT HAPPENS NEXT", "A clear response to your enquiry", "A first message helps us understand the requirement. The technical scope, deliverables and any estimate are discussed after the key details are clear.", [
      { title: "We review the brief", description: "We read the information you provide and identify the main engineering question or service requested." },
      { title: "We clarify open points", description: "Where needed, we ask about the operating conditions, existing files, constraints and expected outcome." },
      { title: "We discuss a suitable scope", description: "We outline possible next steps and agree the work, deliverables and quotation before a project starts." }
    ], "Sending an enquiry does not commit you to a project or create an obligation to proceed.") +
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
    '<section class="phero phero-single"><div class="grid-bg"></div><div class="wrap"><div class="phero-copy"><span class="kick">ERROR 404</span><h1>Page not found</h1><p class="lead">The page you are looking for does not exist or has moved.</p><p class="sec-more"><a class="btn btn-p" href="' +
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
    description: "Product research, mechanical design, embedded systems, PCB development and optional post-handover support.",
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
    "portfolio/", ...DATA.portfolio.projects.map((project) => "portfolio/" + project.id + "/"),
    "research/", "about/", "contact/", "privacy/", "terms/"
  ];
  const priority = { "": "1.0", "services/": "0.9", "products/": "0.9", "products/solar-fault-detection/": "0.75", "products/attendance-management/": "0.75", "products/health-monitoring/": "0.75", "portfolio/": "0.9", "research/": "0.8", "contact/": "0.9", "about/": "0.7", "privacy/": "0.2", "terms/": "0.2" };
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
  if (htmlFiles.length !== 19) throw new Error("Expected 18 site pages plus 404; built " + htmlFiles.length + " HTML files.");
  const pageTitles = new Set();
  for (const file of htmlFiles) {
    const document = fs.readFileSync(file, "utf8");
    if (!document.includes('http-equiv="Content-Security-Policy"')) throw new Error("Missing CSP: " + file);
    if (/<script>[^<]/.test(document)) throw new Error("Inline script found in generated page: " + file);
    const titleMatch = document.match(/<title>([^<]+)<\/title>/);
    if (!titleMatch || titleMatch[1].trim().length < 5 || titleMatch[1].trim() === "Linqore") throw new Error("Missing page-specific browser title: " + file);
    if (pageTitles.has(titleMatch[1])) throw new Error("Duplicate browser title: " + file);
    pageTitles.add(titleMatch[1]);
    if (/Illustrative reference|Image source:|Pexels/.test(document)) throw new Error("Unwanted image-source label in generated page: " + file);
    if (document.includes("web-development") || document.includes("iot-solutions") || document.includes("mobile-apps") || document.includes("/projects/")) {
      throw new Error("Legacy service or portfolio reference in generated page: " + file);
    }
  }

  for (const [kind, visual] of Object.entries(HERO_VISUALS)) {
    for (const image of visual.images) {
      const sourcePath = path.join(ROOT, image.src);
      if (!fs.existsSync(sourcePath)) throw new Error("Missing hero media for " + kind + ": " + image.src);
      if (image.src.startsWith("assets/portfolio/")) {
        const dimensions = pngDimensions(sourcePath);
        if (dimensions.width !== image.width || dimensions.height !== image.height) {
          throw new Error("Hero media dimensions do not match the generated layout for " + kind + ": " + image.src);
        }
      }
    }
  }

  const required = [
    "index.html", "404.html", "robots.txt", "sitemap.xml", "site.webmanifest",
    "assets/site.css", "assets/site.js", "assets/logo.svg", "assets/brand-mark.svg",
    "assets/illustrations/research-lab.svg",
    "product-design/index.html", "embedded-systems/index.html", "pcb-design/index.html",
    "services/index.html", "products/index.html", "products/solar-fault-detection/index.html", "products/attendance-management/index.html", "products/health-monitoring/index.html", "portfolio/index.html", ...DATA.portfolio.projects.map((project) => "portfolio/" + project.id + "/index.html"), "research/index.html", "about/index.html", "contact/index.html",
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
  if (pageTitles.size !== htmlFiles.length) throw new Error("Every generated page must have a unique browser title.");

  const workflowPages = [
    ["product-design/index.html", "How a product concept becomes a workable design"],
    ["embedded-systems/index.html", "How embedded firmware is developed"],
    ["pcb-design/index.html", "How a circuit becomes a board design"],
    ["products/index.html", "Understand the purpose, architecture and operating sequence"],
    ["portfolio/index.html", "Read the layout and the 3D view together"],
    ["research/index.html", "Turn a technical note into a design decision"],
    ["about/index.html", "A defined path from first discussion to handover"],
    ["contact/index.html", "A clear response to your enquiry"]
  ];
  for (const [relativePath, requiredHeading] of workflowPages) {
    const pageHtml = fs.readFileSync(path.join(OUT, relativePath), "utf8");
    if (!pageHtml.includes("how-section") || !pageHtml.includes(requiredHeading)) {
      throw new Error("Page-specific how-it-works section is missing or incorrect: " + relativePath);
    }
  }
  for (const page of ["services/index.html", "products/solar-fault-detection/index.html", "products/attendance-management/index.html", "products/health-monitoring/index.html"]) {
    const pageHtml = fs.readFileSync(path.join(OUT, page), "utf8");
    if (!pageHtml.includes("HOW WE WORK") && !pageHtml.includes("HOW IT WORKS")) {
      throw new Error("A service or system operating process is missing: " + page);
    }
  }

  const contactHtml = fs.readFileSync(path.join(OUT, "contact", "index.html"), "utf8");
  if (!contactHtml.includes('name="product"')) throw new Error("Product/system enquiry field is missing from Contact.");
  if (!contactHtml.includes('data-slug="solar-fault-detection"')) throw new Error("Product enquiry options are missing from Contact.");

  const researchHtml = fs.readFileSync(path.join(OUT, "research", "index.html"), "utf8");
  if (!researchHtml.includes('class="research-entry"') || !researchHtml.includes("Engineering decisions, explained in context.")) {
    throw new Error("Research page structure is missing or incomplete.");
  }

  for (const product of DATA.products.items) {
    const productHtml = fs.readFileSync(path.join(OUT, "products", product.slug, "index.html"), "utf8");
    if (!productHtml.includes('class="system-architecture"') || !productHtml.includes('class="system-architecture-track"')) {
      throw new Error("System architecture diagram is missing: " + product.slug);
    }
  }

  for (const visual of ["engineering-system.svg", "product-design.svg", "embedded-systems.svg", "pcb-design.svg", "research-lab.svg"]) {
    const visualPath = path.join(ROOT, "assets/illustrations", visual);
    if (!fs.existsSync(visualPath) || fs.statSync(visualPath).size < 1000) throw new Error("Engineering illustration is missing or incomplete: " + visual);
  }
  const cssSource = fs.readFileSync(path.join(ROOT, "assets/site.css"), "utf8");
  if (cssSource.split("{").length !== cssSource.split("}").length) throw new Error("Unbalanced CSS rule braces.");
  if (cssSource.includes(".studio-process-grid") || cssSource.includes(".studio-step")) throw new Error("Obsolete workflow CSS remains in the stylesheet.");
  if (!cssSource.includes(".step,.step:nth-child(even)") || !cssSource.includes(".studio-phase-grid{")) {
    throw new Error("Responsive workflow layout rules are missing.");
  }
  const cssVariables = new Set([...cssSource.matchAll(/--([\w-]+)\s*:/g)].map((match) => match[1]));
  const undefinedCssVariables = [...new Set([...cssSource.matchAll(/var\(--([\w-]+)(?:\s*,[^)]*)?\)/g)]
    .map((match) => match[1]).filter((name) => !cssVariables.has(name)))];
  if (undefinedCssVariables.length) throw new Error("Undefined CSS custom properties: " + undefinedCssVariables.join(", "));
  const requiredThemeTokens = ["color-scheme:light", "--ink:#102a43", "--text:#40566b", "--muted:#596f84", "--paper:#ffffff", "--canvas:#f4f7fb", "--blue:#245f96"];
  for (const token of requiredThemeTokens) {
    if (!cssSource.includes(token)) throw new Error("Accessible light theme token is missing: " + token);
  }
  for (const breakpoint of ["@media(max-width:1100px)", "@media(max-width:860px)", "@media(max-width:600px)"]) {
    if (!cssSource.includes(breakpoint)) throw new Error("Responsive breakpoint is missing: " + breakpoint);
  }
  if (!cssSource.includes(".studio-service-grid,.home-products-grid,.products-grid,.service-overview-grid,.portfolio-tool-grid{grid-template-columns:repeat(2,minmax(0,1fr))}") ||
      !cssSource.includes(".studio-service-grid,.home-products-grid,.products-grid,.service-overview-grid,.portfolio-tool-grid{grid-template-columns:1fr}")) {
    throw new Error("Tablet and mobile card grid rules are missing.");
  }
  const cssHex = Object.fromEntries([...cssSource.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)]
    .map((match) => [match[1], match[2]]));
  const luminance = (hex) => {
    const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
      .map((value) => value <= .04045 ? value / 12.92 : Math.pow((value + .055) / 1.055, 2.4));
    return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
  };
  const contrast = (foreground, background) => {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + .05) / (values[1] + .05);
  };
  for (const token of ["ink", "text", "muted", "blue"]) {
    for (const surface of ["paper", "canvas"]) {
      if (!cssHex[token] || !cssHex[surface] || contrast(cssHex[token], cssHex[surface]) < 4.5) {
        throw new Error("CSS contrast falls below WCAG AA for --" + token + " on --" + surface + ".");
      }
    }
  }

  const siteScript = fs.readFileSync(path.join(ROOT, "assets/site.js"), "utf8");
  try {
    new vm.Script(siteScript, { filename: "assets/site.js" });
  } catch (error) {
    throw new Error("Browser JavaScript syntax check failed: " + error.message);
  }

  const homeHtml = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  const portfolioHtml = fs.readFileSync(path.join(OUT, "portfolio", "index.html"), "utf8");
  if (!homeHtml.includes('id="process"') || !homeHtml.includes("HOW WE WORK")) {
    throw new Error("The homepage How it works section is missing.");
  }
  if (!homeHtml.includes('href="#process">How it works</a>') ||
      !homeHtml.includes('href="portfolio/">Portfolio</a>')) {
    throw new Error("The homepage navigation must link to How it works and Portfolio.");
  }
  if (homeHtml.includes("home-work-grid") || homeHtml.includes("portfolio-project")) {
    throw new Error("Portfolio content must not be duplicated on the homepage.");
  }
  if (!portfolioHtml.includes('class="portfolio-project-list"') || !portfolioHtml.includes("Clear answers about the work shown.")) throw new Error("The Portfolio page is missing its board collection or project guidance.");
  const mainNavigation = homeHtml.split('<nav class="nav" id="nav"')[1]?.split("</nav>")[0] || "";
  const requiredNavigation = ['href=""', 'Services ', 'href="portfolio/">Portfolio</a>', 'href="#process">How it works</a>', 'href="research/">R&amp;D</a>', 'href="about/">About us</a>', 'href="contact/">Contact</a>'];
  for (const item of requiredNavigation) if (!mainNavigation.includes(item)) throw new Error("Main navigation is missing: " + item);
  if (mainNavigation.includes('href="products/"') || mainNavigation.includes('>Products</a>') || mainNavigation.includes('>Research</a>')) throw new Error("Extra items remain in the main navigation.");
  for (const project of DATA.portfolio.projects) {
    const projectPath = "portfolio/" + project.id + "/index.html";
    const projectHtml = fs.readFileSync(path.join(OUT, projectPath), "utf8");
    if (!projectHtml.includes('class="case-study-image-grid"') || !projectHtml.includes("SCOPE AND EVIDENCE") ||
        !projectHtml.includes('src="' + BASE + project.layout + '"') || !projectHtml.includes('src="' + BASE + project.render + '"')) throw new Error("Portfolio case-study page is incomplete: " + project.id);
    if (!fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8").includes(BASE + "portfolio/" + project.id + "/")) throw new Error("Portfolio case-study page is missing from sitemap: " + project.id);
  }
  const serviceHtml = fs.readFileSync(path.join(OUT, "product-design", "index.html"), "utf8");
  const nestedProductHtml = fs.readFileSync(path.join(OUT, "products", "attendance-management", "index.html"), "utf8");
  if (!serviceHtml.includes('href="../#process">How it works</a>') ||
      !nestedProductHtml.includes('href="../../#process">How it works</a>')) {
    throw new Error("How it works navigation does not resolve to the homepage section from inner pages.");
  }
  if (!homeHtml.includes('class="bot-contact"') ||
      homeHtml.includes('class="cta-details"')) {
    throw new Error("Contact details must be compact in the footer, not the homepage CTA.");
  }
  for (const product of DATA.products.items) {
    if (!Array.isArray(product.architecture) || product.architecture.length < 3) throw new Error("System architecture diagram is missing or incomplete: " + product.id);
    if (!Array.isArray(product.workflow) || product.workflow.length !== 4) throw new Error("Operating sequence is incomplete: " + product.id);
  }
  for (const project of DATA.portfolio.projects) {
    for (const view of ["layout", "render"]) {
      const asset = project[view];
      if (!asset || !asset.startsWith("assets/portfolio/") || !asset.endsWith(".png")) throw new Error("Invalid original image path: " + asset);
      const sourcePath = path.join(ROOT, asset), outputPath = path.join(OUT, asset);
      if (!fs.existsSync(sourcePath) || !fs.existsSync(outputPath)) throw new Error("Missing portfolio image: " + asset);
      const dimensions = pngDimensions(sourcePath);
      if (dimensions.width < 800 || dimensions.height < 800 || dimensions.bytes < 50000) throw new Error("Portfolio image resolution is too small: " + asset);
      if (project[view + "Width"] !== dimensions.width || project[view + "Height"] !== dimensions.height) throw new Error("Incorrect declared image dimensions: " + asset);
      if (!portfolioHtml.includes('src="' + BASE + asset + '"')) throw new Error("Portfolio page does not use source PNG: " + asset);
      if (homeHtml.includes('src="' + asset + '"')) throw new Error("Portfolio images must not be duplicated on the homepage: " + asset);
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
