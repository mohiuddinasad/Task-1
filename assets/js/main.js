/* =========================================================
   ElegantTex – UI behaviour only (no data).
   Sliders, tabs, quantity buttons, visual toggles, countdown.
   All product / cart / user data comes from Laravel (Blade).
   ========================================================= */
(function ($) {
  'use strict';

  var prev = '<button type="button" class="slick-prev" aria-label="Previous"><i class="bi bi-chevron-left"></i></button>';
  var next = '<button type="button" class="slick-next" aria-label="Next"><i class="bi bi-chevron-right"></i></button>';

  $(function () {
    var hasSlick = !!$.fn.slick;

    /* Topbar message slider */
    if (hasSlick) $('.topbar-slider').slick({ arrows: false, autoplay: true, autoplaySpeed: 3500, vertical: true, pauseOnHover: true, speed: 500 });

    /* Hero slider – settles the swatches in whenever a slide becomes current */
    var $hero = $('#heroSlider');
    if (hasSlick && $hero.length) {
      $hero.on('init', function () { $(this).find('.slick-current').addClass('is-in'); })
        .on('beforeChange', function (e, s, cur, nxt) { $(this).find('.hero-slide').removeClass('is-in'); $(this).find('[data-slick-index="' + nxt + '"]').addClass('is-in'); })
        .slick({ arrows: true, dots: false, autoplay: true, autoplaySpeed: 5200, speed: 700, fade: true, pauseOnHover: true, prevArrow: prev, nextArrow: next });
    }

    /* Category slider */
    if (hasSlick && $('#catRow').length) {
      $('#catRow').slick({ slidesToShow: 8, slidesToScroll: 2, infinite: false, arrows: true, prevArrow: prev, nextArrow: next,
        responsive: [{ breakpoint: 1200, settings: { slidesToShow: 6 } }, { breakpoint: 992, settings: { slidesToShow: 5, arrows: false } }, { breakpoint: 768, settings: { slidesToShow: 4, arrows: false } }, { breakpoint: 520, settings: { slidesToShow: 3, arrows: false } }] });
    }

    /* Product sliders  (data-show="4" to change desktop count) */
    if (hasSlick) {
      $('.js-product-slider').each(function () {
        var n = parseInt($(this).data('show'), 10) || 5;
        $(this).slick({ slidesToShow: n, slidesToScroll: 1, autoplay: true, infinite: false, arrows: false, prevArrow: prev, nextArrow: next, speed: 350,
          responsive: [{ breakpoint: 1200, settings: { slidesToShow: Math.min(n, 4) } }, { breakpoint: 992, settings: { slidesToShow: 3, arrows: false } }, { breakpoint: 768, settings: { slidesToShow: 2, arrows: false } }] });
      });
    }

    /* Product gallery + thumbnails */
    if (hasSlick && $('#pdMain').length) {
      $('#pdMain').slick({ arrows: false, fade: true, asNavFor: '#pdThumbs', speed: 300 });
      $('#pdThumbs').slick({ slidesToShow: 4, asNavFor: '#pdMain', focusOnSelect: true, arrows: false, infinite: false });
      $('#pdMain').on('mousemove', '.zoom', function (e) {
        var r = this.getBoundingClientRect();
        $(this).find('img').css('transform-origin', ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%');
      });
    }

    /* Quantity +/- (visual only; Laravel recalculates totals) */
    $(document).on('click', '.qty-box .js-plus, .qty-box .js-minus', function () {
      var $in = $(this).siblings('input'), v = parseInt($in.val(), 10) || 1;
      $in.val(Math.max(1, v + ($(this).hasClass('js-plus') ? 1 : -1)));
    });

    /* Wishlist / compare icon toggles (visual only) */
    $(document).on('click', '.p-wish', function () {
      var on = $(this).toggleClass('is-on').hasClass('is-on');
      $(this).find('i').attr('class', 'bi ' + (on ? 'bi-heart-fill' : 'bi-heart'));
    });
    $(document).on('click', '.p-cmp', function () { $(this).toggleClass('is-on'); });

    /* Countdown: <span data-countdown data-end="2026-12-31T23:59:59"> (defaults to end of today) */
    $('[data-countdown]').each(function () {
      var $el = $(this), end = $el.data('end') ? new Date($el.data('end')).getTime() : (function () { var d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime(); })();
      function z(n) { return ('0' + n).slice(-2); }
      function tick() {
        var s = Math.max(0, Math.floor((end - Date.now()) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
        $el.html((d ? '<span><b>' + z(d) + '</b>d</span>' : '') + '<span><b>' + z(h) + '</b>h</span><span><b>' + z(m) + '</b>m</span><span><b>' + z(s % 60) + '</b>s</span>');
      }
      tick(); setInterval(tick, 1000);
    });

    /* Back to top + header shadow */
    $(window).on('scroll', function () {
      var y = $(this).scrollTop();
      $('#toTop').toggleClass('show', y > 500);
      $('.site-header').toggleClass('scrolled', y > 40);
    });
    $('#toTop').on('click', function () { $('html, body').animate({ scrollTop: 0 }, 400); });

    /* Cookie bar */
    try { if (localStorage.getItem('et_cookie')) $('#cookieBar').addClass('is-hidden'); } catch (e) { /* ignore */ }
    $('#cookieOk').on('click', function () { $('#cookieBar').addClass('is-hidden'); try { localStorage.setItem('et_cookie', '1'); } catch (e) { /* ignore */ } });

    /* Smooth page transition: fade out on internal links, fade in is pure CSS */
    var FADE_MS = 260;
    $(window).on('pageshow', function (e) { if (e.originalEvent && e.originalEvent.persisted) $('html').removeClass('is-leaving'); }); // back button (bfcache)
    $(document).on('click', 'a[href]', function (e) {
      var a = this, href = a.getAttribute('href');
      if (e.isDefaultPrevented() || e.which > 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:|data:)/i.test(href)) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download') || a.hasAttribute('data-bs-toggle') || a.hasAttribute('data-no-fade')) return;
      if (a.origin !== window.location.origin || a.protocol.indexOf('http') !== 0 && a.protocol !== 'file:') return;
      if (a.pathname === window.location.pathname && a.search === window.location.search && a.hash) return; // same-page anchor
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      $('html').addClass('is-leaving');
      setTimeout(function () { window.location.href = a.href; }, FADE_MS);
    });

    /* Product images fade in once loaded (cards) */
    $('.p-img-main').each(function () {
      var img = this;
      if (img.complete) img.classList.add('is-loaded');
      else { img.addEventListener('load', function () { img.classList.add('is-loaded'); }); img.addEventListener('error', function () { img.classList.add('is-loaded'); }); }
    });

    setTimeout(function () { $('.p-img-main').addClass('is-loaded'); }, 3000); // safety net so an image can never stay hidden

    /* Mobile menu: open on the right tab (Menu by default, Categories from the bottom bar) */
    $('#mobileMenu').on('show.bs.offcanvas', function (e) {
      var tab = e.relatedTarget && e.relatedTarget.getAttribute('data-open-tab') === 'cats' ? '#mt-cats' : '#mt-menu';
      bootstrap.Tab.getOrCreateInstance($(tab)[0]).show();
    });

    /* Quick-buy popup – filled from the clicked card's data-* attributes (static now, Blade values later) */
    var $qb = $('#quickBuyModal');
    if ($qb.length) {
      var unit = 0;
      var fmt = function (n) { return '৳' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
      var total = function () { var q = Math.max(1, parseInt($('#qbQty').val(), 10) || 1); $('#qbTotal').text(fmt(unit * q)); };
      var needsSize = function () { return !$('#qbSizesWrap').prop('hidden') && !$qb.find('input[name=size]:checked').length; };
      var guard = function () {
        if (!needsSize()) return true;
        $('#qbSizeErr').prop('hidden', false);
        $('#qbSizesWrap').removeClass('shake'); void $('#qbSizesWrap')[0].offsetWidth; $('#qbSizesWrap').addClass('shake');
        return false;
      };

      $qb.on('show.bs.modal', function (e) {
        var btn = e.relatedTarget; if (!btn || !btn.dataset.name) return;
        var d = btn.dataset, imgs = (d.images || '').split('|').filter(Boolean);
        unit = parseFloat(d.price) || 0;
        $('#qbTitle').text(d.name); $('#qbCat').text(d.cat || ''); $('#qbDesc').text(d.desc || '');
        $('#qbPrice').text(fmt(unit)); $('#qbOld').text(d.old ? fmt(d.old) : '').prop('hidden', !d.old);
        $('#qbOff').text(d.off && d.off !== '0' ? '-' + d.off + '%' : '').prop('hidden', !(d.off && d.off !== '0'));
        $('#qbMain').attr({ src: imgs[0] || '', alt: d.name }).removeClass('swap');
        $('#qbThumbs').html(imgs.map(function (s, i) { return '<button type="button" class="' + (i ? '' : 'on') + '" data-src="' + s + '" aria-label="View image ' + (i + 1) + '"><img src="' + s + '" alt=""></button>'; }).join(''));
        $('#qbSizesWrap').prop('hidden', d.sizes !== '1'); $('#qbSizeErr').prop('hidden', true); $qb.find('input[name=size]').prop('checked', false);
        $('#qbQty').val(1); total();
        $('#qbFull').attr('href', d.url || 'product.html');
        $('#qbWa').attr('href', 'https://api.whatsapp.com/send?phone=8801896224057&text=' + encodeURIComponent('Hello! I am interested in: ' + d.name));
      });
      $qb.on('click', '#qbThumbs button', function () {
        var $b = $(this), src = $b.data('src'), $m = $('#qbMain');
        $('#qbThumbs button').removeClass('on'); $b.addClass('on');
        $m.addClass('swap'); setTimeout(function () { $m.attr('src', src).removeClass('swap'); }, 180);
      });
      $qb.on('click', '.qty-box button', function () { setTimeout(total, 0); });
      $qb.on('input change', '#qbQty', total);
      $qb.on('change', 'input[name=size]', function () { $('#qbSizeErr').prop('hidden', true); });
      $('#qbBuy').on('click', function (e) { if (!guard()) e.preventDefault(); });
      $('#qbAdd').on('click', function () {
        if (!guard()) return;
        $qb.one('hidden.bs.modal', function () { bootstrap.Offcanvas.getOrCreateInstance('#miniCart').show(); });
        bootstrap.Modal.getInstance($qb[0]).hide();
      });
    }

    /* Light scroll reveal */
    var $r = $('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
      $r.each(function () { io.observe(this); });
    } else { $r.addClass('in'); }
  });
})(jQuery);
