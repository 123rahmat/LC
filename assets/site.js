/* Linqore interactions: navigation, motion-safe reveals, project image viewing and contact enquiries. */
(function () {
  "use strict";
  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ready(fn) {
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", fn, { once: true });
    else fn();
  }
  function setStatus(node, message, isError) {
    if (!node) return;
    node.hidden = false;
    node.textContent = message;
    node.classList.toggle("is-error", !!isError);
  }
  function initNavigation() {
    var toggle = doc.querySelector(".nav-toggle");
    var nav = doc.getElementById("primary-nav");
    if (!toggle || !nav) return;
    function close() {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("is-open");
    }
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) close();
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });
    doc.addEventListener("click", function (event) {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) close();
    });
  }
  function initReveals() {
    var items = doc.querySelectorAll("[data-reveal]");
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -45px 0px", threshold: 0.08 });
    items.forEach(function (item) { observer.observe(item); });
  }
  function initYear() {
    var year = doc.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }
  function initLightbox() {
    var links = doc.querySelectorAll("[data-lightbox]");
    if (!links.length) return;
    var overlay = doc.createElement("div");
    overlay.className = "lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Full-size project image");
    overlay.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close image">×</button><img alt=""><div class="lightbox-caption"></div>';
    doc.body.appendChild(overlay);
    var preview = overlay.querySelector("img");
    var caption = overlay.querySelector(".lightbox-caption");
    var closeButton = overlay.querySelector(".lightbox-close");
    var lastFocus = null;
    function close() {
      overlay.classList.remove("is-open");
      preview.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    }
    links.forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        var source = link.getAttribute("href");
        var image = link.querySelector("img");
        preview.src = source;
        preview.alt = image ? image.alt : "Full-size engineering project image";
        caption.textContent = image ? image.alt : "";
        lastFocus = link;
        overlay.classList.add("is-open");
        closeButton.focus();
      });
    });
    closeButton.addEventListener("click", close);
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) close();
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && overlay.classList.contains("is-open")) close();
    });
  }
  function initContactForm() {
    var form = doc.getElementById("project-enquiry");
    if (!form) return;
    var button = form.querySelector('button[type="submit"]');
    var status = doc.getElementById("form-status");
    var endpoint = form.getAttribute("data-endpoint");
    if (!endpoint) return;

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var fields = Object.fromEntries(new FormData(form).entries());
      var name = String(fields.name || "").trim();
      var contact = String(fields.contact || "").trim();
      var details = String(fields.details || "").trim();
      if (!name || !contact || !details) {
        setStatus(status, "Please complete your name, contact details and project description.", true);
        return;
      }
      if (String(fields._honey || "").trim()) return;
      var payload = {
        _subject: "New Linqore project enquiry from " + name,
        _template: "table",
        _captcha: "false",
        name: name,
        contact: contact,
        city: String(fields.city || "").trim(),
        service: String(fields.service || "").trim(),
        budget: String(fields.budget || "").trim(),
        message: details,
        _honey: ""
      };
      var originalLabel = button ? button.innerHTML : "";
      if (button) {
        button.disabled = true;
        button.textContent = "Sending enquiry…";
      }
      if (status) status.hidden = true;
      try {
        // The enquiry endpoint uses FormSubmit's JSON/AJAX route: formsubmit.co/ajax.
        var response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        });
        var result = {};
        try { result = await response.json(); } catch (parseError) { result = {}; }
        if (!response.ok || (result.success && String(result.success).toLowerCase() === "false")) {
          throw new Error(result.message || "The enquiry could not be sent. Please try again or contact us directly.");
        }
        setStatus(status, "Thank you. Your project enquiry has been sent to Linqore.", false);
        form.reset();
      } catch (error) {
        setStatus(status, error && error.message ? error.message : "There was a connection problem. Please try again or use the direct contact details.", true);
      } finally {
        if (button) {
          button.disabled = false;
          button.innerHTML = originalLabel;
        }
      }
    });
  }
  ready(function () {
    initNavigation();
    initReveals();
    initYear();
    initLightbox();
    initContactForm();
  });
}());
