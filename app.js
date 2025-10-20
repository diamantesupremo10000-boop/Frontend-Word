/**
 * app.js
 * JavaScript responsable de:
 * - Mobile menu toggle
 * - Search (filtra títulos en la página)
 * - IntersectionObserver para animación al hacer scroll (reveal)
 * - Filtro por categoría (select)
 * - Relleno de año dinámico en footer
 *
 * Comentarios explican cada bloque.
 */

document.addEventListener('DOMContentLoaded', function () {
  // ---------- Helpers ----------
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));

  // ---------- Mobile menu toggle ----------
  const mobileToggle = $('.mobile-toggle');
  const mobileMenu = $('#mobile-menu');
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!expanded));
      if (mobileMenu.hasAttribute('hidden')) {
        mobileMenu.removeAttribute('hidden');
        mobileToggle.setAttribute('aria-label', 'Cerrar menú');
      } else {
        mobileMenu.setAttribute('hidden', '');
        mobileToggle.setAttribute('aria-label', 'Abrir menú');
      }
    });
  }

  // ---------- Simple search: filtra artículos por título y descripción ----------
  const searchForm = document.querySelector('.search');
  const searchInput = $('#search-input');
  const cardsGrid = $('#cards-grid');
  const cards = $$('.card');

  if (searchForm && searchInput) {
    // Prevent full page form submission — we filter in-page
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const q = searchInput.value.trim().toLowerCase();
      filterCards({ query: q });
    });

    // Live search (debounced)
    let debounce;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        const q = searchInput.value.trim().toLowerCase();
        filterCards({ query: q });
      }, 180);
    });
  }

  // ---------- Category filter and sort ----------
  const filterSelect = $('#filter-select');
  const sortBy = $('#sort-by');

  if (filterSelect) {
    filterSelect.addEventListener('change', () => {
      applyFilters();
    });
  }
  if (sortBy) {
    sortBy.addEventListener('change', () => {
      applyFilters();
    });
  }

  function applyFilters() {
    const category = filterSelect ? filterSelect.value : 'all';
    // For demo, sort doesn't actually reorder DOM; placeholder for real data source
    filterCards({ category });
  }

  // Combined filter function
  function filterCards({ query = '', category = null } = {}) {
    const q = (query || '').toLowerCase();
    const cat = category || (filterSelect ? filterSelect.value : 'all');

    cards.forEach(card => {
      const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
      const desc = (card.querySelector('.muted')?.textContent || '').toLowerCase();
      const tags = (card.dataset.tags || '').toLowerCase();

      const matchQuery = q === '' || title.includes(q) || desc.includes(q);
      const matchCat = (cat === 'all') || tags.split(',').includes(cat);

      if (matchQuery && matchCat) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  }

  // ---------- IntersectionObserver for reveal-on-scroll ----------
  // This avoids heavy scroll event handlers and is accessible-friendly.
  const revealElements = $$('.reveal');

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          // Optionally unobserve to improve performance
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.12
    });

    revealElements.forEach(el => obs.observe(el));
  } else {
    // Fallback: simply show elements if IntersectionObserver not available
    revealElements.forEach(el => el.classList.add('in-view'));
  }

  // ---------- Small accessibility improvement: focus visible for cards (keyboard users) ----------
  cards.forEach(card => {
    card.addEventListener('keydown', (e) => {
      // Enter to open first link inside card
      if (e.key === 'Enter' || e.key === ' ') {
        const link = card.querySelector('.small-link');
        if (link) {
          link.click();
        }
      }
    });
  });

  // ---------- Footer year fill ----------
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Optional: reduce-motion consideration ----------
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (prefersReduced.matches) {
    // Disable animations by removing classes/attributes if necessary
    revealElements.forEach(el => el.classList.add('in-view'));
  }

  // End of DOMContentLoaded
});