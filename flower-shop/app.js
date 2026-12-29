/* 들꽃하루 — 최소한의 상호작용 */
(function () {
  'use strict';

  /* 1) 모바일 메뉴 열고 닫기 */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(!document.body.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('nav-open')) return;
      if (!e.target.closest('.site-header')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNav(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setNav(false);
    });
  }

  /* 2) 스크롤 시 헤더 그림자 */
  var header = document.getElementById('site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 3) 부드러운 등장 효과 (IntersectionObserver 지원 시에만) */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var root = document.documentElement;
    root.classList.add('has-io');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) {
      io.observe(el);
    });

    /* 스크롤 없이 바로 보이는 영역(첫 화면)은 즉시 보여 주기 */
    window.setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9) el.classList.add('is-in');
      });
    }, 60);
  }

  /* 4) 꽃다발 영상: 움직임을 줄이는 설정이면 멈춘 포스터로 두고, 화면에 보일 때만 재생 */
  var motion = document.querySelector('.motion-video');
  if (motion) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      motion.removeAttribute('autoplay');
      motion.removeAttribute('loop');
      motion.setAttribute('controls', '');
      motion.setAttribute('preload', 'metadata');
      try { motion.pause(); } catch (e) {}
    } else if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var p = motion.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            motion.pause();
          }
        });
      }, { threshold: 0.25 });
      vio.observe(motion);
    }
  }
})();
