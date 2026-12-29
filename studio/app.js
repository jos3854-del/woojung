/* 오케이썬 웹 스튜디오 — 최소한의 상호작용 */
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
      if (window.innerWidth > 1024) setNav(false);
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

  /* 4) 저작권 연도 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* 5) 추천 대상 카드(01~06) → 해당 샘플로 부드럽게 이동하고, 도착한 카드를 1.2초 반짝임 */
  var pendingTarget = null;
  var pendingTimer = null;
  var flashTimers = (typeof WeakMap === 'function') ? new WeakMap() : null;

  function flashCard(target) {
    if (!target) return;
    target.classList.add('is-hit');
    /* 같은 카드를 다시 눌러도 반짝임이 처음부터 다시 보이도록 */
    target.style.animation = 'none';
    void target.offsetWidth;
    target.style.animation = '';
    if (flashTimers) {
      window.clearTimeout(flashTimers.get(target));
      flashTimers.set(target, window.setTimeout(function () {
        target.classList.remove('is-hit');
      }, 1400));
    }
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var link = e.target.closest('a.aud-card[href^="#work-"]');
    if (!link) return;
    var target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    /* 등장 효과(translateY 20px)가 남아 있으면 스크롤 도착 위치가 20px 어긋나므로
       대상 카드를 먼저 제자리에 보이게 한 뒤 스크롤되게 한다 */
    if (target.classList.contains('reveal') && !target.classList.contains('is-in')) {
      target.style.transition = 'none';
      target.classList.add('is-in');
      void target.offsetWidth;
      target.style.transition = '';
    }
    pendingTarget = target;
    window.clearTimeout(pendingTimer);
    /* 스크롤이 도착한 뒤에 반짝임이 보이도록 (scrollend 우선, 아니면 0.9초 뒤) */
    pendingTimer = window.setTimeout(function () {
      if (pendingTarget === target) {
        pendingTarget = null;
        flashCard(target);
      }
    }, 900);
  });

  window.addEventListener('scrollend', function () {
    if (!pendingTarget) return;
    var target = pendingTarget;
    pendingTarget = null;
    window.clearTimeout(pendingTimer);
    flashCard(target);
  }, { passive: true });
})();
