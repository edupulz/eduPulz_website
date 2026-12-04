/* ==========================================================================
   eduPulz – Dynamic Module Page Renderer
   Hydrates <main id="module-page-root"> from window.EDUPULZ_MODULES.
   ========================================================================== */
(function () {
  const root = document.getElementById('module-page-root');
  const list = window.EDUPULZ_MODULES;
  if (!root || !Array.isArray(list)) return;

  const slug =
    root.getAttribute('data-module-slug') ||
    window.location.pathname.split('/').pop().replace(/\.html$/i, '');

  const idx = list.findIndex(function (m) { return m.slug === slug; });
  if (idx === -1) return;

  const mod = list[idx];
  const prevMod = list[(idx - 1 + list.length) % list.length];
  const nextMod = list[(idx + 1) % list.length];

  const escapeHtml = function (str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  if (mod.seoTitle) document.title = mod.seoTitle;

  const benefitsHtml = mod.keyBenefits
    .map(function (b, i) {
      return (
        '<article class="benefit-row reveal-up" style="--reveal-delay: ' + (i * 50) + 'ms;">' +
          '<span class="benefit-num">0' + (i + 1) + '</span>' +
          '<h3 class="benefit-title">' + escapeHtml(b.title) + '</h3>' +
          '<p class="benefit-desc">' + escapeHtml(b.desc) + '</p>' +
        '</article>'
      );
    })
    .join('');

  const featuresHtml = mod.featureHighlights
    .map(function (f) {
      return (
        '<li class="mod-feature-item">' +
          '<span class="mod-feature-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 22 22" fill="none">' +
              '<circle cx="11" cy="11" r="8.5" stroke="currentColor" stroke-width="1.6"/>' +
              '<path d="M7.5 11.2L9.9 13.6L14.8 8.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            '</svg>' +
          '</span>' +
          '<span>' + escapeHtml(f) + '</span>' +
        '</li>'
      );
    })
    .join('');

  root.innerHTML =
    '<section class="mod-hero" aria-labelledby="mod-hero-heading">' +
      '<div class="hero-backdrop" aria-hidden="true">' +
        '<div class="hero-grid-pattern"></div>' +
        '<div class="hero-orb hero-orb-blue"></div>' +
        '<div class="hero-orb hero-orb-accent"></div>' +
      '</div>' +
      '<div class="container">' +
        '<div class="mod-hero-inner">' +
          '<h1 id="mod-hero-heading" class="mod-hero-title reveal-hero" style="--hero-delay: 0ms;">' + escapeHtml(mod.h1) + '</h1>' +
          '<p class="mod-hero-overview reveal-hero" style="--hero-delay: 160ms;">' + escapeHtml(mod.overview) + '</p>' +
          '<div class="mod-hero-actions reveal-hero" style="--hero-delay: 240ms;">' +
            '<button type="button" class="btn btn-accent btn-lg magnetic-btn" data-open-demo="' + escapeHtml(mod.name) + '">' +
              '<span>Book a Free Demo</span>' +
              '<svg class="btn-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
                '<path d="M4.5 10H15.5M15.5 10L10.75 5.25M15.5 10L10.75 14.75" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="section benefits-section" aria-labelledby="mod-benefits-heading">' +
      '<div class="container">' +
        '<div class="benefits-header-row reveal-up">' +
          '<div class="benefits-header-left">' +
            '<div class="eyebrow benefits-eyebrow">KEY BENEFITS</div>' +
            '<h2 id="mod-benefits-heading" class="section-title benefits-title">Why Schools Choose ' + escapeHtml(mod.name) + '</h2>' +
          '</div>' +
          '<p class="benefits-lead">Move beyond manual processes and simplify everyday ' + escapeHtml(mod.name.toLowerCase()) + ' workflows with eduPulz.</p>' +
        '</div>' +
        '<div class="benefits-list">' + benefitsHtml + '</div>' +
      '</div>' +
    '</section>' +

    '<section class="mod-section mod-section--tinted" aria-labelledby="mod-features-heading">' +
      '<div class="container">' +
        '<div class="mod-section-head reveal-up">' +
          '<div class="eyebrow">FEATURE HIGHLIGHTS</div>' +
          '<h2 id="mod-features-heading" class="section-title">Built for Everyday Campus Workflows</h2>' +
        '</div>' +
        '<ul class="mod-features-list reveal-up" style="--reveal-delay: 80ms;">' + featuresHtml + '</ul>' +
      '</div>' +
    '</section>';
})();
