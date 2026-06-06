/**
 * CAFFÉ — Arabic Coffee Shop Landing Page
 * script.js
 *
 * Modules:
 *  1. Sticky Navbar
 *  2. Mobile Navigation Toggle
 *  3. Smooth Scroll (nav link clicks)
 *  4. Active Nav Link Highlighting
 *  5. Scroll Reveal Animation
 *  6. Animated Counter (About stats)
 *  7. Back-to-Top Button
 */

/* ─────────────────────────────────────────────
   Run everything once the DOM is fully loaded
───────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  initStickyNavbar();
  initMobileNav();
  initSmoothScroll();
  initActiveLinks();
  initScrollReveal();
  initCounters();
  initBackToTop();
});

/* ─────────────────────────────────────────────
   1. Sticky Navbar
   Adds `.scrolled` class to #navbar when the
   user scrolls past 60 px.
───────────────────────────────────────────── */
function initStickyNavbar() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  const SCROLL_THRESHOLD = 60; // pixels before navbar changes style

  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > SCROLL_THRESHOLD) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    },
    { passive: true },
  );
}

/* ─────────────────────────────────────────────
   2. Mobile Navigation Toggle
   Toggles the slide-in menu and hamburger → X
   animation. Also closes menu on outside click.
───────────────────────────────────────────── */
function initMobileNav() {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  if (!hamburger || !navLinks) return;

  // Toggle open / close
  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    hamburger.classList.toggle("is-open", isOpen);
    hamburger.setAttribute("aria-expanded", isOpen);

    // Prevent body scroll when mobile menu is open
    document.body.style.overflow = isOpen ? "hidden" : "";
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll(".navbar__link").forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  // Close menu when clicking outside of it
  document.addEventListener("click", (e) => {
    if (
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target) &&
      navLinks.classList.contains("is-open")
    ) {
      closeMobileNav();
    }
  });

  // Helper to close the mobile nav
  function closeMobileNav() {
    navLinks.classList.remove("is-open");
    hamburger.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
}

/* ─────────────────────────────────────────────
   3. Smooth Scroll
   Handles clicking nav links that point to
   in-page anchors (href="#section-id").
   CSS `scroll-behavior: smooth` handles most of
   it, but this also offsets for the fixed navbar.
───────────────────────────────────────────── */
function initSmoothScroll() {
  const NAVBAR_HEIGHT = 70; // px — adjust if navbar height changes

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (targetId === "#") return; // skip plain "#" hrefs

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT;

      window.scrollTo({
        top: targetTop,
        behavior: "smooth",
      });
    });
  });
}

/* ─────────────────────────────────────────────
   4. Active Nav Link Highlighting
   Uses IntersectionObserver to add `.active`
   to whichever nav link matches the visible section.
───────────────────────────────────────────── */
function initActiveLinks() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".navbar__link");
  if (!sections.length || !navLinks.length) return;

  const options = {
    root: null,
    rootMargin: "-40% 0px -55% 0px", // trigger when section is roughly in the middle
    threshold: 0,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      // Remove active from all links
      navLinks.forEach((link) => link.classList.remove("active"));

      // Add active to the matching link
      const activeLink = document.querySelector(
        `.navbar__link[href="#${entry.target.id}"]`,
      );
      if (activeLink) activeLink.classList.add("active");
    });
  }, options);

  sections.forEach((section) => observer.observe(section));
}

/* ─────────────────────────────────────────────
   5. Scroll Reveal Animation
   Watches elements with class `.reveal`.
   When they enter the viewport, adds `.is-visible`
   which triggers the CSS fade+slide-up transition.
───────────────────────────────────────────── */
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length) return;

  const options = {
    root: null,
    rootMargin: "0px 0px -80px 0px", // trigger 80px before the bottom of viewport
    threshold: 0.05,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        // Once revealed, no need to keep observing
        observer.unobserve(entry.target);
      }
    });
  }, options);

  revealEls.forEach((el) => observer.observe(el));
}

/* ─────────────────────────────────────────────
   6. Animated Counters
   Finds elements with `data-target` attribute
   inside the About section and counts up to
   that number when they scroll into view.
───────────────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll("[data-target]");
  if (!counters.length) return;

  const DURATION = 1800; // animation duration in ms

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const target = parseInt(el.getAttribute("data-target"), 10);
        const start = performance.now();

        // Animate the number from 0 to target
        function step(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / DURATION, 1);
          const ease = easeOutQuart(progress);

          el.textContent = Math.floor(ease * target).toLocaleString("ar-EG");

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = target.toLocaleString("ar-EG");
          }
        }

        requestAnimationFrame(step);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 },
  );

  counters.forEach((counter) => observer.observe(counter));
}

/**
 * Ease-out quart function for smooth counter deceleration
 * @param {number} t — progress from 0 to 1
 * @returns {number}
 */
function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

/* ─────────────────────────────────────────────
   7. Back-to-Top Button
   Shows the button after scrolling 400 px.
   Scrolls back to top when clicked.
───────────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  const SHOW_AFTER = 400; // px of scrolling before button appears

  // Show/hide on scroll
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > SHOW_AFTER) {
        btn.classList.add("is-visible");
      } else {
        btn.classList.remove("is-visible");
      }
    },
    { passive: true },
  );

  // Scroll to top on click
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
