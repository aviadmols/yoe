/*
 * Carousels that used to run on jQuery + slick, now on Swiper.
 *
 * The markup they build keeps slick's structure and class names
 * (slick-slider > slick-list > slick-track > slick-slide, slick-arrow, slick-dots),
 * so the existing styles in the sections and in slick-theme.css keep applying.
 *
 *   .product-slider .product-grid     homepage product carousel, 768px and wider
 *   [data-press-mentions-slider]      press quotes, 749px and narrower
 */
(function () {
  'use strict';

  var CAROUSELS = [
    {
      selector: '.product-slider .product-grid',
      isActive: function () {
        return document.documentElement.clientWidth >= 768;
      },
      slidesPerView: 3,
      arrows: true,
      dots: true,
    },
    {
      selector: '[data-press-mentions-slider]',
      isActive: function () {
        return window.innerWidth <= 749;
      },
      slidesPerView: 1,
      arrows: false,
      dots: true,
      autoplayDelay: 4000,
      autoHeight: true,
    },
  ];

  function createElement(tag, className) {
    var element = document.createElement(tag);
    element.className = className;
    return element;
  }

  function createArrow(direction, label, onClick) {
    var arrow = createElement('button', 'slick-' + direction + ' slick-arrow');
    arrow.type = 'button';
    arrow.setAttribute('aria-label', label);
    arrow.textContent = label;
    arrow.addEventListener('click', onClick);
    return arrow;
  }

  function mount(root, config) {
    var slides = Array.prototype.slice.call(root.children);
    if (slides.length < 2) return null;

    var list = createElement('div', 'slick-list draggable swiper');
    var track = createElement('div', 'slick-track swiper-wrapper');
    slides.forEach(function (slide) {
      slide.classList.add('slick-slide', 'swiper-slide');
      track.appendChild(slide);
    });
    list.appendChild(track);
    root.appendChild(list);
    root.classList.add('slick-initialized', 'slick-slider', 'yoe-carousel');

    var swiper = new Swiper(list, {
      slidesPerView: config.slidesPerView,
      loop: slides.length > config.slidesPerView,
      speed: 300,
      autoHeight: Boolean(config.autoHeight),
      autoplay: config.autoplayDelay
        ? { delay: config.autoplayDelay, disableOnInteraction: false, pauseOnMouseEnter: true }
        : false,
    });

    var added = [list];

    if (config.arrows) {
      var previous = createArrow('prev', 'Previous', function () {
        swiper.slidePrev();
      });
      var next = createArrow('next', 'Next', function () {
        swiper.slideNext();
      });
      root.insertBefore(previous, list);
      root.appendChild(next);
      added.push(previous, next);
    }

    if (config.dots) {
      var dots = createElement('ul', 'slick-dots');
      dots.setAttribute('role', 'tablist');
      slides.forEach(function (slide, index) {
        var item = document.createElement('li');
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = index + 1;
        button.addEventListener('click', function () {
          swiper.slideToLoop(index);
        });
        item.appendChild(button);
        dots.appendChild(item);
      });
      var markActiveDot = function () {
        Array.prototype.forEach.call(dots.children, function (item, index) {
          item.classList.toggle('slick-active', index === swiper.realIndex);
        });
      };
      swiper.on('realIndexChange', markActiveDot);
      markActiveDot();
      root.appendChild(dots);
      root.classList.add('slick-dotted');
      added.push(dots);
    }

    return function unmount() {
      swiper.destroy(true, true);
      slides.forEach(function (slide) {
        slide.classList.remove('slick-slide', 'swiper-slide');
        root.appendChild(slide);
      });
      added.forEach(function (element) {
        element.remove();
      });
      root.classList.remove('slick-initialized', 'slick-slider', 'slick-dotted', 'yoe-carousel');
    };
  }

  // Mounts each carousel when its breakpoint applies and takes it apart when it stops applying.
  function sync() {
    if (typeof Swiper === 'undefined') return;
    CAROUSELS.forEach(function (config) {
      var active = config.isActive();
      Array.prototype.forEach.call(document.querySelectorAll(config.selector), function (root) {
        if (active && !root.yoeCarouselUnmount) {
          root.yoeCarouselUnmount = mount(root, config);
        } else if (!active && root.yoeCarouselUnmount) {
          root.yoeCarouselUnmount();
          root.yoeCarouselUnmount = null;
        }
      });
    });
  }

  var resizeTimer;
  function syncSoon() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(sync, 150);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sync);
  } else {
    sync();
  }
  window.addEventListener('resize', syncSoon);
  document.addEventListener('shopify:section:load', syncSoon);
})();
