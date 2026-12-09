/**
 * Set pages: floating Add to cart bar (snippets/set-sticky-atc.liquid).
 * Shown once the main product section has scrolled above the viewport, hidden again when
 * the footer comes into view. The bar's button proxies the section's own submit button.
 */
(function () {
  function init(bar) {
    if (bar.hasAttribute('data-ready')) return;
    bar.setAttribute('data-ready', '');

    var section = document.getElementById('MainProduct-' + bar.getAttribute('data-set-sticky-atc'));
    if (!section) return;

    // position: fixed must not be trapped by a transformed / overflow ancestor
    document.body.appendChild(bar);

    var button = bar.querySelector('.set-sticky-atc__btn');
    var label = bar.querySelector('.set-sticky-atc__label');
    var prices = bar.querySelectorAll('.set-sticky-atc__price, .set-sticky-atc__btn-price');
    var fallbackPrice = bar.querySelector('.set-sticky-atc__price').getAttribute('data-fallback') || '';
    var footer = document.querySelector('.shopify-section-group-footer-group, footer');

    function source() {
      return section.querySelector('product-form button[name="add"], .product-form__submit');
    }

    function sync() {
      var src = source();
      if (!src) {
        bar.hidden = true;
        return;
      }
      bar.hidden = false;
      var text = src.querySelector('span');
      if (text && text.textContent.trim()) label.textContent = text.textContent.trim();
      var srcPrice = src.querySelector('.yoe-atc-price');
      var price = (srcPrice && srcPrice.textContent.trim()) || fallbackPrice;
      for (var i = 0; i < prices.length; i++) prices[i].textContent = price;
      button.disabled = src.disabled || src.getAttribute('aria-disabled') === 'true';
      button.classList.toggle('is-loading', src.classList.contains('loading'));
    }

    var syncQueued = false;
    function queueSync() {
      if (syncQueued) return;
      syncQueued = true;
      window.requestAnimationFrame(function () {
        syncQueued = false;
        sync();
      });
    }

    new MutationObserver(queueSync).observe(section.querySelector('.product__info-wrapper') || section, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'class'],
    });
    document.addEventListener('change', queueSync);

    button.addEventListener('click', function () {
      var src = source();
      if (!src || src.disabled) return;
      src.click();
    });

    var visible = false;
    function setVisible(show) {
      if (show === visible) return;
      visible = show;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      bar.inert = !show;
      document.body.classList.toggle('set-sticky-atc-visible', show);
    }

    var updateQueued = false;
    function update() {
      updateQueued = false;
      var passed = section.getBoundingClientRect().bottom <= 0;
      var footerInView = footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
      setVisible(passed && !footerInView);
    }

    function queueUpdate() {
      if (updateQueued) return;
      updateQueued = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', queueUpdate, { passive: true });
    window.addEventListener('resize', queueUpdate, { passive: true });

    sync();
    update();
  }

  function initAll() {
    document.querySelectorAll('[data-set-sticky-atc]').forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
  document.addEventListener('shopify:section:load', initAll);
})();
