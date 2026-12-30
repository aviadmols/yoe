/**
 * Discovery Duo pages (new / yc / ycl): checkout flow for forms with data-dd-checkout.
 * clear cart → add variant(s) → apply discount (optional) → redirect to checkout.
 * LP2 preload mode: cart is prepared on page load; CTAs redirect to checkout only.
 */
(function () {
  var cartPreloadPromise = null;
  var cartPreloadFailed = false;
  var cartUiSuppressCleanup = null;
  var DISCOUNT_SETTLE_MS = 300;
  var REQUEST_TIMEOUT_MS = 10000;
  var RATE_LIMIT_RETRY_MS = 1500;

  // A request that never answers would leave the button on "Adding…" for good.
  function fetchOnce(url, options) {
    if (typeof AbortController === 'undefined') return fetch(url, options);
    var controller = new AbortController();
    var timer = window.setTimeout(function () {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);
    var request = {};
    for (var key in options) request[key] = options[key];
    request.signal = controller.signal;
    return fetch(url, request).then(
      function (response) {
        window.clearTimeout(timer);
        return response;
      },
      function (error) {
        window.clearTimeout(timer);
        throw error;
      }
    );
  }

  // Shopify answers 429 when one visitor sends cart requests too fast; one later try usually passes.
  function fetchWithTimeout(url, options) {
    return fetchOnce(url, options).then(function (response) {
      if (response.status !== 429) return response;
      return new Promise(function (resolve) {
        window.setTimeout(resolve, RATE_LIMIT_RETRY_MS);
      }).then(function () {
        return fetchOnce(url, options);
      });
    });
  }

  function cartRoot() {
    return window.Shopify && window.Shopify.routes && window.Shopify.routes.root
      ? window.Shopify.routes.root
      : '/';
  }

  function jsonHeaders() {
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  function clearCart() {
    return fetchWithTimeout(cartRoot() + 'cart/clear.js', {
      method: 'POST',
      headers: jsonHeaders(),
    }).then(function (response) {
      if (!response.ok) throw new Error('Cart clear failed');
      return response.json();
    });
  }

  function collectVariantIds(form) {
    var ids = [];
    var inputs = form.querySelectorAll('[data-dd-variant-id]');
    for (var i = 0; i < inputs.length; i++) {
      var value = (inputs[i].value || '').trim();
      if (value && ids.indexOf(value) === -1) {
        ids.push(value);
      }
    }
    if (ids.length === 0) {
      var fallback = form.querySelector('input[name="id"]');
      if (fallback && fallback.value) {
        ids.push(fallback.value.trim());
      }
    }
    return ids;
  }

  function addVariants(variantIds) {
    var items = variantIds.map(function (variantId) {
      return { id: parseInt(variantId, 10), quantity: 1 };
    });
    return fetchWithTimeout(cartRoot() + 'cart/add.js', {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify({ items: items }),
    }).then(function (response) {
      if (!response.ok) throw new Error('Cart add failed');
      return response.json();
    });
  }

  function getDiscountFromForm(form) {
    if (!form || form.getAttribute('data-dd-apply-discount') !== 'true') {
      return '';
    }
    return (form.getAttribute('data-dd-discount-code') || '').trim();
  }

  function applyDiscountCode(code) {
    if (!code) return Promise.resolve();

    return fetchWithTimeout(cartRoot() + 'discount/' + encodeURIComponent(code), {
      method: 'GET',
      redirect: 'manual',
    })
      .then(function (response) {
        if (!response.ok && response.type !== 'opaqueredirect') {
          console.warn('discovery-duo discount apply failed:', code, response.status);
        }
      })
      .catch(function (error) {
        console.warn('discovery-duo discount apply error:', code, error);
      });
  }

  function waitAfterDiscount(code) {
    if (!code) return Promise.resolve();
    return new Promise(function (resolve) {
      window.setTimeout(resolve, DISCOUNT_SETTLE_MS);
    });
  }

  function holdsExactly(items, variantIds) {
    if (items.length !== variantIds.length) return false;
    return items.every(function (item) {
      return item.quantity === 1 && variantIds.indexOf(String(item.variant_id)) !== -1;
    });
  }

  // The cart as the server rendered it with the page: "id:qty,id:qty", or null when unknown.
  function getRenderedCartItems() {
    var holder = document.querySelector('[data-dd-cart-items]');
    if (!holder) return null;
    var raw = (holder.getAttribute('data-dd-cart-items') || '').trim();
    if (!raw) return [];
    return raw.split(',').map(function (pair) {
      var parts = pair.split(':');
      return { variant_id: parts[0], quantity: parseInt(parts[1], 10) };
    });
  }

  // knownItems (optional): what the cart already holds. A cart that already holds the offer
  // is left alone and an empty one is not cleared first: fewer requests, a faster fill.
  function prepareCartFromForm(form, knownItems) {
    var variantIds = collectVariantIds(form);
    if (variantIds.length === 0) {
      return Promise.reject(new Error('No variant IDs'));
    }

    var discountCode = getDiscountFromForm(form);
    var filled;
    if (knownItems && holdsExactly(knownItems, variantIds)) {
      filled = Promise.resolve();
    } else if (knownItems && knownItems.length === 0) {
      filled = addVariants(variantIds);
    } else {
      filled = clearCart().then(function () {
        return addVariants(variantIds);
      });
    }

    return filled
      .then(function () {
        return applyDiscountCode(discountCode);
      })
      .then(function () {
        return waitAfterDiscount(discountCode);
      });
  }

  function goToCheckout() {
    document.documentElement.dispatchEvent(
      new CustomEvent('cart:refresh', { bubbles: true })
    );
    window.location.href = cartRoot() + 'checkout';
  }

  function closeCartUiSilently() {
    var drawer = document.querySelector('cart-drawer');
    if (drawer) {
      if (typeof drawer.close === 'function') {
        drawer.close();
      }
      drawer.classList.remove('active', 'animate');
    }

    document.body.classList.remove('overflow-hidden');

    var rebuyCart = document.getElementById('rebuy-cart');
    if (rebuyCart) {
      rebuyCart.classList.remove('is-visible');
      rebuyCart.setAttribute('aria-hidden', 'true');
    }

    if (window.Rebuy && window.Rebuy.SmartCart && typeof window.Rebuy.SmartCart.hide === 'function') {
      window.Rebuy.SmartCart.hide();
    }
  }

  function stopCartUiSuppress() {
    if (typeof cartUiSuppressCleanup === 'function') {
      cartUiSuppressCleanup();
    }
  }

  // True only when a bag panel is really open. Closing one that is already closed
  // changes its attributes and wakes the observer again, so check first.
  function isCartUiOpen() {
    var drawer = document.querySelector('cart-drawer');
    if (drawer && drawer.classList.contains('active')) return true;

    var rebuyCart = document.getElementById('rebuy-cart');
    if (rebuyCart && rebuyCart.classList.contains('is-visible')) return true;

    return false;
  }

  var CART_OPENERS =
    '#cart-icon-bubble, a[href$="/cart"], a[href*="/cart?"], [data-rebuy-cart-toggle], .rebuy-button, [name="add"]';

  // Keeps the bag closed after the page fills it, until the shopper asks for it.
  function suppressCartUiAfterPreload() {
    stopCartUiSuppress();

    var observer = null;
    var bodyObserver = null;
    var intervalId = null;
    var checkQueued = false;

    function suppressIfNeeded() {
      if (isCartUiOpen()) closeCartUiSilently();
    }

    // Wait for the next frame, so a change that keeps coming back can never freeze the page.
    function queueCheck() {
      if (checkQueued) return;
      checkQueued = true;
      window.requestAnimationFrame(function () {
        checkQueued = false;
        if (!observer) return;
        observeCartNodes();
        suppressIfNeeded();
      });
    }

    function onShopperIntent(event) {
      if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
      var target = event.target;
      if (target && target.closest && target.closest(CART_OPENERS)) cleanup();
    }

    function observeCartNodes() {
      if (!observer) return;

      var rebuyCart = document.getElementById('rebuy-cart');
      var drawer = document.querySelector('cart-drawer');

      if (rebuyCart && !rebuyCart.dataset.ddSuppressObserved) {
        rebuyCart.dataset.ddSuppressObserved = '1';
        observer.observe(rebuyCart, {
          attributes: true,
          attributeFilter: ['class', 'aria-hidden', 'style'],
        });
      }

      if (drawer && !drawer.dataset.ddSuppressObserved) {
        drawer.dataset.ddSuppressObserved = '1';
        observer.observe(drawer, {
          attributes: true,
          attributeFilter: ['class', 'open'],
        });
      }
    }

    function cleanup() {
      document.removeEventListener('click', onShopperIntent, true);
      document.removeEventListener('keydown', onShopperIntent, true);
      if (intervalId) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (bodyObserver) {
        bodyObserver.disconnect();
        bodyObserver = null;
      }
      cartUiSuppressCleanup = null;
    }

    cartUiSuppressCleanup = cleanup;
    document.addEventListener('click', onShopperIntent, true);
    document.addEventListener('keydown', onShopperIntent, true);

    suppressIfNeeded();

    observer = new MutationObserver(queueCheck);
    observeCartNodes();

    intervalId = window.setInterval(function () {
      observeCartNodes();
      suppressIfNeeded();
    }, 250);

    bodyObserver = new MutationObserver(queueCheck);
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }

  function markButtonBusy(button) {
    if (!button.dataset.ddOriginalHtml) {
      button.dataset.ddOriginalHtml = button.innerHTML;
    }
    button.dataset.ddBusy = '1';
    button.classList.add('is-loading');
    button.disabled = true;
  }

  function resetButton(button) {
    if (button.dataset.ddOriginalHtml != null) {
      button.innerHTML = button.dataset.ddOriginalHtml;
    }
    button.disabled = false;
    button.classList.remove('is-loading');
    delete button.dataset.ddBusy;
    delete button.dataset.ddOriginalHtml;
  }

  function setButtonLoadingText(button, text) {
    button.textContent = text;
  }

  function restoreBusyButtonsFromCache() {
    document.querySelectorAll('[data-dd-busy]').forEach(function (btn) {
      resetButton(btn);
    });
  }

  function shouldRestoreFromNavigation(event) {
    if (event.persisted) return true;
    var nav = performance.getEntriesByType('navigation')[0];
    return nav && nav.type === 'back_forward';
  }

  window.addEventListener('pageshow', function (event) {
    if (!shouldRestoreFromNavigation(event)) return;
    restoreBusyButtonsFromCache();
  });

  function isPreloadMode() {
    return !!document.querySelector('[data-dd-preload-cart="true"]');
  }

  function isCartReady() {
    return document.documentElement.getAttribute('data-dd-cart-ready') === 'true';
  }

  function markCartReady() {
    document.documentElement.setAttribute('data-dd-cart-ready', 'true');
  }

  function getPreloadForm() {
    var sticky = document.querySelector('[data-dd-preload-cart="true"]');
    if (!sticky) return null;
    return sticky.querySelector('form[data-dd-checkout]');
  }

  function preloadCartIfEnabled() {
    if (!isPreloadMode()) {
      return Promise.resolve(false);
    }

    if (document.documentElement.classList.contains('shopify-design-mode')) {
      return Promise.resolve(false);
    }

    var form = getPreloadForm();
    if (!form) {
      return Promise.resolve(false);
    }

    if (!canRunCheckout(form)) {
      return Promise.resolve(false);
    }

    suppressCartUiAfterPreload();

    return prepareCartFromForm(form, getRenderedCartItems())
      .then(function () {
        markCartReady();
        return true;
      })
      .catch(function (error) {
        cartPreloadFailed = true;
        console.error('discovery-duo cart preload error:', error);
        return false;
      });
  }

  function startCartPreload() {
    if (cartPreloadPromise) return cartPreloadPromise;
    cartPreloadPromise = preloadCartIfEnabled();
    return cartPreloadPromise;
  }

  function canRunCheckout(form) {
    return collectVariantIds(form).length > 0;
  }

  // True when the cart holds exactly this form's products, one of each. The page-load
  // fill can be stale: another tab or page may have changed the cart since.
  function cartMatchesForm(form) {
    var variantIds = collectVariantIds(form);
    return fetchWithTimeout(cartRoot() + 'cart.js', { headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) throw new Error('Cart read failed');
        return response.json();
      })
      .then(function (cart) {
        return holdsExactly((cart && cart.items) || [], variantIds);
      })
      .catch(function () {
        return false;
      });
  }

  // Resolves once the cart holds this form's offer. Resolves true when the page-load
  // fill is still good, false when the cart was filled now (discount code included).
  function ensureCartReady(form) {
    var preload =
      isPreloadMode() && !cartPreloadFailed ? startCartPreload() : Promise.resolve(false);

    return preload
      .then(function (preloaded) {
        return preloaded ? cartMatchesForm(form) : false;
      })
      .then(function (usable) {
        if (usable) return true;
        return prepareCartFromForm(form).then(function () {
          return false;
        });
      });
  }

  // One path for every checkout button: lock the button once, wait for the cart,
  // then go to checkout. Any failure unlocks the button again.
  function handleCheckoutSubmit(form) {
    var submitButton = form.querySelector('button[type="submit"]');
    if (!submitButton || submitButton.disabled) return;

    stopCartUiSuppress();
    markButtonBusy(submitButton);
    setButtonLoadingText(submitButton, isCartReady() ? 'Redirecting…' : 'Adding…');

    ensureCartReady(form)
      .then(function (preloaded) {
        setButtonLoadingText(submitButton, 'Redirecting…');
        // A preloaded cart carries the sticky bar's code; this button may have its own.
        if (!preloaded) return;
        var discountCode = getDiscountFromForm(form);
        return applyDiscountCode(discountCode).then(function () {
          return waitAfterDiscount(discountCode);
        });
      })
      .then(goToCheckout)
      .catch(function (error) {
        console.error('discovery-duo checkout error:', error);
        resetButton(submitButton);
        alert('Failed to proceed to checkout. Please try again.');
      });
  }

  function initCartPreload() {
    startCartPreload();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCartPreload);
  } else {
    initCartPreload();
  }

  document.addEventListener(
    'submit',
    function (event) {
      var form = event.target && event.target.closest ? event.target.closest('form') : event.target;
      if (!form || !form.hasAttribute('data-dd-checkout')) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      if (!canRunCheckout(form)) {
        console.error('discovery-duo checkout: cannot proceed without variant', form);
        alert('Product is unavailable. Please refresh and try again.');
        return false;
      }

      handleCheckoutSubmit(form);
      return false;
    },
    true
  );
})();
