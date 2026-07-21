/**
 * index.js - Influenzailla Landing Page
 * Author: Satrio
 * Modern ES6+ JavaScript with modular structure
 */

/* ==========================================================================
   1. STICKY HEADER
   ========================================================================== */

/**
 * Adds/removes "scrolled" class on header based on scroll position.
 */
const initStickyHeader = () => {
  const header = document.getElementById("site-header");
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll(); // run once on load
};

/* ==========================================================================
   2. MOBILE NAVIGATION
   ========================================================================== */

/**
 * Handles opening/closing of mobile menu with overlay and body scroll lock.
 */
const initMobileNav = () => {
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileCloseBtn = document.getElementById("mobile-close-btn");
  const mobileOverlay = document.getElementById("mobile-overlay");
  const mobileNavItems = document.querySelectorAll(".mobile-nav-item");
  const footerMobileMenu = document.getElementById("footer-mobile-menu");

  if (!hamburgerBtn || !mobileMenu) return;

  const openMenu = () => {
    mobileMenu.classList.add("open");
    mobileOverlay.classList.add("open");
    hamburgerBtn.classList.add("open");
    hamburgerBtn.setAttribute("aria-expanded", "true");
    mobileMenu.setAttribute("aria-hidden", "false");
    mobileOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // Move focus to close button for accessibility
    mobileCloseBtn.focus();
  };

  const closeMenu = () => {
    mobileMenu.classList.remove("open");
    mobileOverlay.classList.remove("open");
    hamburgerBtn.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    // Return focus to hamburger button
    hamburgerBtn.focus();
  };

  hamburgerBtn.addEventListener("click", openMenu);
  if (footerMobileMenu) {
    footerMobileMenu.addEventListener("click", (e) => {
      e.preventDefault();
      openMenu();
    });
  }
  mobileCloseBtn.addEventListener("click", closeMenu);
  mobileOverlay.addEventListener("click", closeMenu);

  // Close and scroll smoothly on nav item click
  mobileNavItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      const href = item.getAttribute("href");
      closeMenu();

      if (href && href.startsWith("#") && href.length > 1) {
        e.preventDefault();
        const targetId = href.substring(1);
        let targetEl = document.getElementById(targetId);

        // Fallback mappings if specific section ID isn't directly matched
        if (!targetEl) {
          if (targetId === "boost") targetEl = document.getElementById("get-started");
          else if (targetId === "products") targetEl = document.getElementById("cases");
          else if (targetId === "book" || targetId === "blog") targetEl = document.getElementById("team");
        }

        if (targetEl) {
          setTimeout(() => {
            const headerEl = document.getElementById("site-header");
            const headerHeight = headerEl ? headerEl.offsetHeight : 80;
            const targetOffset = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;
            window.scrollTo({
              top: Math.max(0, targetOffset),
              behavior: "smooth",
            });
          }, 100);
        }
      }
    });
  });

  // Close menu on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
      closeMenu();
    }
  });
};

/* ==========================================================================
   3. SMOOTH SCROLL
   ========================================================================== */

/**
 * Enables smooth scrolling for all anchor links with hash (#) hrefs.
 * Accounts for fixed header height offset.
 */
const initSmoothScroll = () => {
  const headerEl = document.getElementById("site-header");

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      // Mobile menu items are handled specifically by initMobileNav to handle menu close animation & overflow unlock
      if (anchor.classList.contains("mobile-nav-item")) return;

      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      let targetEl = document.querySelector(targetId);
      if (!targetEl) {
        if (targetId === "#boost") targetEl = document.getElementById("get-started");
        else if (targetId === "#products") targetEl = document.getElementById("cases");
        else if (targetId === "#book" || targetId === "#blog") targetEl = document.getElementById("team");
      }
      if (!targetEl) return;

      e.preventDefault();

      const headerHeight = headerEl ? headerEl.offsetHeight : 0;
      const targetOffset = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: Math.max(0, targetOffset),
        behavior: "smooth",
      });
    });
  });
};

/* ==========================================================================
   4. SCROLL ANIMATION (Intersection Observer)
   ========================================================================== */

/**
 * Triggers fade-in-up animation on elements when they enter the viewport.
 * Uses IntersectionObserver for performance.
 */
const initScrollAnimation = () => {
  const animatedEls = document.querySelectorAll(".fade-in-up");
  if (!animatedEls.length) return;

  const observerOptions = {
    root: null,
    rootMargin: "0px 0px -80px 0px",
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        // Stop observing once animated
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedEls.forEach((el, index) => {
    // Stagger delay for grouped elements
    el.style.transitionDelay = `${(index % 4) * 0.1}s`;
    observer.observe(el);
  });
};

/* ==========================================================================
   5. ACTIVE NAVIGATION HIGHLIGHT
   ========================================================================== */

/**
 * Highlights the active nav link based on scroll position / section visibility.
 */
const initActiveNav = () => {
  const sections = document.querySelectorAll("section[id], footer[id]");
  const navLinks = document.querySelectorAll(".nav-link-item");

  if (!sections.length || !navLinks.length) return;

  const headerEl = document.getElementById("site-header");

  const updateActiveNav = () => {
    const headerHeight = headerEl ? headerEl.offsetHeight : 0;
    const scrollPos = window.scrollY + headerHeight + 50;

    let currentSection = "";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      const href = link.getAttribute("href");
      if (href === `#${currentSection}`) {
        link.classList.add("active");
      }
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();
};

/* ==========================================================================
   6. TAB / ACCORDION (Services Tabs)
   ========================================================================== */

/**
 * Handles the Branding / Design / Marketing tab functionality.
 * Implements ARIA tabpanel pattern for accessibility.
 */
const initTabs = () => {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  if (!tabBtns.length) return;

  const switchTab = (targetTab) => {
    // Deactivate all tabs and panels
    tabBtns.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-selected", "false");
    });

    tabPanels.forEach((panel) => {
      panel.classList.remove("active");
      panel.hidden = true;
    });

    // Activate selected tab and panel
    targetTab.classList.add("active");
    targetTab.setAttribute("aria-selected", "true");

    const panelId = targetTab.getAttribute("aria-controls");
    const panel = document.getElementById(panelId);
    if (panel) {
      panel.classList.add("active");
      panel.hidden = false;
    }
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn));

    // Keyboard navigation: arrow keys
    btn.addEventListener("keydown", (e) => {
      const tabArray = [...tabBtns];
      const currentIndex = tabArray.indexOf(btn);

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % tabArray.length;
        tabArray[nextIndex].focus();
        switchTab(tabArray[nextIndex]);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + tabArray.length) % tabArray.length;
        tabArray[prevIndex].focus();
        switchTab(tabArray[prevIndex]);
      } else if (e.key === "Home") {
        e.preventDefault();
        tabArray[0].focus();
        switchTab(tabArray[0]);
      } else if (e.key === "End") {
        e.preventDefault();
        tabArray[tabArray.length - 1].focus();
        switchTab(tabArray[tabArray.length - 1]);
      }
    });
  });
};

/* ==========================================================================
   7. PROJECTS SLIDER (Slick Carousel)
   ========================================================================== */

/**
 * Initializes the Slick Slider for client projects.
 * Custom prev/next buttons and dot navigation are synced with Slick.
 */
const initProjectsSlider = () => {
  const $slider = $("#projects-slider");
  if (!$slider.length) return;

  // Initialize Slick Slider
  $slider.slick({
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,  // Use custom arrows
    dots: false,    // Use custom dots
    infinite: true,
    speed: 500,
    cssEase: "cubic-bezier(0.4, 0, 0.2, 1)",
    adaptiveHeight: false,
    accessibility: true,
  });

  // Custom Previous Button
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");
  const dots = document.querySelectorAll(".slider-dot");

  if (prevBtn) {
    prevBtn.addEventListener("click", () => $slider.slick("slickPrev"));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => $slider.slick("slickNext"));
  }

  // Custom Dots
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const slideIndex = parseInt(dot.dataset.slide, 10);
      $slider.slick("slickGoTo", slideIndex);
    });
  });

  // Update dots on slide change
  $slider.on("afterChange", (_, slick, currentSlide) => {
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSlide);
      dot.setAttribute("aria-selected", i === currentSlide ? "true" : "false");
    });
  });

  // Keyboard navigation for slider
  document.addEventListener("keydown", (e) => {
    const sliderSection = document.getElementById("cases");
    if (!sliderSection) return;

    const rect = sliderSection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;

    if (!inView) return;

    if (e.key === "ArrowLeft") {
      $slider.slick("slickPrev");
    } else if (e.key === "ArrowRight") {
      $slider.slick("slickNext");
    }
  });
};

/* ==========================================================================
   8. LAZY LOADING IMAGES
   ========================================================================== */

/**
 * Adds lazy loading behavior using the native loading="lazy" attribute
 * and IntersectionObserver for browsers that may not support it natively.
 */
const initLazyLoading = () => {
  // Native lazy loading is already handled via loading="lazy" in HTML
  // Additional fallback for older browsers
  if ("loading" in HTMLImageElement.prototype) return;

  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  if (!lazyImages.length) return;

  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src || img.src;
        img.removeAttribute("data-src");
        imageObserver.unobserve(img);
      }
    });
  });

  lazyImages.forEach((img) => imageObserver.observe(img));
};

/* ==========================================================================
   9. BUTTON RIPPLE EFFECT
   ========================================================================== */

/**
 * Adds a ripple effect on interactive button clicks.
 */
const initRippleEffect = () => {
  const rippleTargets = document.querySelectorAll(
    ".slider-btn, .tab-btn, .mobile-close-btn"
  );

  rippleTargets.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement("span");

      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.15);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple-anim 0.5s linear;
        pointer-events: none;
      `;

      // Add ripple keyframe if not exists
      if (!document.getElementById("ripple-styles")) {
        const style = document.createElement("style");
        style.id = "ripple-styles";
        style.textContent = `
          @keyframes ripple-anim {
            to { transform: scale(2.5); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      btn.style.position = "relative";
      btn.style.overflow = "hidden";
      btn.appendChild(ripple);

      ripple.addEventListener("animationend", () => ripple.remove());
    });
  });
};

/* ==========================================================================
   10. INITIALIZATION
   ========================================================================== */

/**
 * Main init function - runs after DOM is ready.
 * Bootstraps all features in the correct order.
 */
const init = () => {
  initStickyHeader();
  initMobileNav();
  initSmoothScroll();
  initScrollAnimation();
  initActiveNav();
  initTabs();
  initLazyLoading();
  initRippleEffect();

  // Init Slick after jQuery and Slick are loaded
  if (typeof $ !== "undefined" && $.fn.slick) {
    initProjectsSlider();
  } else {
    // Fallback: wait for scripts to load
    window.addEventListener("load", () => {
      if (typeof $ !== "undefined" && $.fn.slick) {
        initProjectsSlider();
      }
    });
  }
};

// Run after DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
