/* =========================================================
   НЕЙРОСТУДЕНТ — СКРИПТ
   Все функции объявлены явно, логика прокомментирована.
   ========================================================= */

/* Признак того, что пользователь просит уменьшить движение */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Unified доступ к element.animate (с защитой для старых браузеров) */
function animateElement(element, frames, options) {
  if (!element || typeof element.animate !== "function" || prefersReducedMotion) return null;
  return element.animate(frames, options);
}

/* ---------------------------------------------------------
   1. PRELOADER — скрываем экран загрузки через 1.2 секунды
   --------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  const hide = () => {
    preloader.classList.add("is-hidden");
    // Удаляем из DOM после завершения CSS-перехода
    window.setTimeout(() => preloader.remove(), 600);
  };

  // При уменьшенном движении показываем контент сразу
  window.setTimeout(hide, prefersReducedMotion ? 0 : 1200);
}

/* ---------------------------------------------------------
   2. HEADER — blur-эффект и подсветка активного пункта
   --------------------------------------------------------- */
function initHeader() {
  const header = document.getElementById("header");
  const navLinks = [...document.querySelectorAll(".nav__link")];
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 30);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Подсветка текущего раздела в навигации
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
  }
}

/* ---------------------------------------------------------
   3. BURGER-МЕНЮ — плавное открытие на мобильных
   --------------------------------------------------------- */
function initBurgerMenu() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (!burger || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  };

  burger.addEventListener("click", () => {
    const isOpen = burger.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      nav.classList.add("is-open");
      burger.classList.add("is-open");
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Закрыть меню");
    }
  });

  // Закрываем меню при переходе по ссылке
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  // Закрываем по клику вне меню и по Escape
  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) && !burger.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

/* ---------------------------------------------------------
   4. AOS — появление блоков при скролле
   --------------------------------------------------------- */
function initAOS() {
  if (typeof AOS === "undefined") {
    // Если CDN недоступен — показываем весь контент без анимации
    document.documentElement.classList.add("no-aos");
    return;
  }

  AOS.init({
    duration: 750,
    easing: "ease-out-cubic",
    once: true,
    offset: 70,
    disable: prefersReducedMotion
  });
}

/* ---------------------------------------------------------
   5. TYPEWRITER — эффект печатающегося заголовка
   --------------------------------------------------------- */
function initTypewriter() {
  const target = document.getElementById("typewriter");
  if (!target) return;

  const phrase = "Нейросети, которые учатся за тебя";

  if (prefersReducedMotion) {
    target.textContent = phrase;
    return;
  }

  let index = 0;
  const typeNext = () => {
    target.textContent = phrase.slice(0, index);
    index += 1;
    if (index <= phrase.length) {
      // Немного случайности, чтобы печать выглядела живой
      const delay = 55 + Math.random() * 45;
      window.setTimeout(typeNext, delay);
    }
  };
  window.setTimeout(typeNext, 650);
}

/* ---------------------------------------------------------
   6. CANVAS — «живая» нейронная сеть в hero
   --------------------------------------------------------- */
function initNeuralCanvas() {
  const canvas = document.getElementById("neuralCanvas");
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const hero = canvas.parentElement;
  const pointer = { x: -1000, y: -1000 };
  let particles = [];
  let animationFrame = null;
  let width = 0;
  let height = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Плотность точек зависит от ширины экрана
    const count = Math.min(80, Math.max(24, Math.floor((width * height) / 18000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 1
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const maxDist = 130;

    // Двигаем и рисуем точки
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(167, 139, 250, 0.85)";
      ctx.fill();
    });

    // Рисуем соединения между близкими точками
    for (let i = 0; i < particles.length; i += 1) {
      for (let j = i + 1; j < particles.length; j += 1) {
        const a = particles[i];
        const b = particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.28;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
      // Связь точки с курсором мыши
      const p = particles[i];
      const distToPointer = Math.hypot(p.x - pointer.x, p.y - pointer.y);
      if (distToPointer < maxDist) {
        const alpha = (1 - distToPointer / maxDist) * 0.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    animationFrame = window.requestAnimationFrame(draw);
  };

  hero.addEventListener("mousemove", (event) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  });
  hero.addEventListener("mouseleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });

  window.addEventListener("resize", resize);
  resize();
  draw();

  // Останавливаем анимацию, когда hero ушёл из зоны видимости (экономия ресурсов)
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries[0].isIntersecting;
      if (visible && animationFrame === null) draw();
      if (!visible && animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    });
    observer.observe(hero);
  }
}

/* ---------------------------------------------------------
   7. PARALLAX — движение фоновых шаров при скролле
   --------------------------------------------------------- */
function initParallax() {
  if (prefersReducedMotion) return;
  const layers = [...document.querySelectorAll("[data-parallax]")];
  if (!layers.length) return;

  let ticking = false;
  const update = () => {
    const offset = window.scrollY;
    layers.forEach((layer) => {
      const speed = parseFloat(layer.dataset.parallax) || 0;
      layer.style.transform = `translate3d(0, ${offset * speed}px, 0)`;
    });
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
}

/* ---------------------------------------------------------
   8. TILT — 3D-наклон карточки при движении мыши
   --------------------------------------------------------- */
function initTiltCard() {
  const card = document.getElementById("tiltCard");
  if (!card || prefersReducedMotion) return;

  const maxTilt = 12;

  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${x * maxTilt}deg) rotateX(${-y * maxTilt}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateY(0deg) rotateX(0deg)";
  });
}

/* ---------------------------------------------------------
   9. ФИЛЬТР — плавное скрытие/появление карточек инструментов
   --------------------------------------------------------- */
function initToolsFilter() {
  const buttons = [...document.querySelectorAll(".filter__btn")];
  const cards = [...document.querySelectorAll(".tool-card")];
  const emptyMessage = document.getElementById("toolsEmpty");
  if (!buttons.length || !cards.length) return;

  const applyFilter = (category) => {
    let visibleCount = 0;

    cards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      const shouldShow = category === "all" || categories.includes(category);
      if (shouldShow) visibleCount += 1;

      const isHidden = card.classList.contains("is-filtered-out");

      if (shouldShow && isHidden) {
        // Показываем: сначала возвращаем в поток, затем анимируем появление
        card.classList.remove("is-filtered-out");
        card.style.display = "";
        animateElement(
          card,
          [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "scale(1)" }],
          { duration: 350, easing: "cubic-bezier(.22,1,.36,1)" }
        );
      } else if (!shouldShow && !isHidden) {
        // Скрываем: анимация + удаление из потока по её завершении
        const animation = animateElement(
          card,
          [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.85)" }],
          { duration: 250, easing: "ease" }
        );
        card.classList.add("is-filtered-out");
        const finishHide = () => {
          if (card.classList.contains("is-filtered-out")) card.style.display = "none";
        };
        if (animation) animation.onfinish = finishHide;
        else finishHide();
      }
    });

    if (emptyMessage) emptyMessage.hidden = visibleCount !== 0;
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      applyFilter(button.dataset.filter);
    });
  });
}

/* ---------------------------------------------------------
   10. СЧЁТЧИКИ И ПРОГРЕСС-БАР (IntersectionObserver)
   --------------------------------------------------------- */
function animateCount(element, target, duration) {
  const startTime = performance.now();

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    // easing: плавное замедление к концу
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    element.textContent = String(value).padStart(2, "0");
    if (progress < 1) window.requestAnimationFrame(step);
  };
  window.requestAnimationFrame(step);
}

function initCountersAndProgress() {
  const tipCard = document.querySelector(".tip-card");
  const progressBlock = document.getElementById("progressBlock");
  if (!tipCard || !progressBlock || !("IntersectionObserver" in window)) return;

  let countersLaunched = false;
  let progressLaunched = false;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        if (entry.target === tipCard && !countersLaunched) {
          countersLaunched = true;
          document.querySelectorAll(".tip-card__number").forEach((number) => {
            const target = parseInt(number.dataset.count, 10) || 0;
            if (prefersReducedMotion) {
              number.textContent = String(target).padStart(2, "0");
            } else {
              animateCount(number, target, 1100);
            }
          });
        }

        if (entry.target === progressBlock && !progressLaunched) {
          progressLaunched = true;
          const fill = document.getElementById("progressFill");
          const value = document.getElementById("progressValue");
          const bar = document.getElementById("progressBar");
          const target = 92;

          if (fill) fill.style.width = `${target}%`;
          if (bar) bar.setAttribute("aria-valuenow", String(target));
          if (value) {
            if (prefersReducedMotion) {
              value.textContent = String(target);
            } else {
              const startTime = performance.now();
              const step = (now) => {
                const progress = Math.min((now - startTime) / 1600, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                value.textContent = String(Math.round(target * eased));
                if (progress < 1) window.requestAnimationFrame(step);
              };
              window.requestAnimationFrame(step);
            }
          }
        }
      });
    },
    { threshold: 0.35 }
  );

  observer.observe(tipCard);
  observer.observe(progressBlock);
}

/* ---------------------------------------------------------
   11. SVG-ЛИНИЯ — «рисуем» путь в секции «Как это работает»
   --------------------------------------------------------- */
function initStepsLine() {
  const wrap = document.getElementById("stepsWrap");
  if (!wrap || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        wrap.classList.add("is-drawn");
        observer.disconnect();
      }
    },
    { threshold: 0.4 }
  );
  observer.observe(wrap);
}

/* ---------------------------------------------------------
   12. FAQ — плавный аккордеон (aria-expanded + max-height)
   --------------------------------------------------------- */
function initAccordion() {
  const items = [...document.querySelectorAll(".accordion__item")];
  if (!items.length) return;

  const closeItem = (item) => {
    const trigger = item.querySelector(".accordion__trigger");
    const panel = item.querySelector(".accordion__panel");
    item.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
    if (panel) panel.style.maxHeight = "0px";
  };

  const openItem = (item) => {
    const panel = item.querySelector(".accordion__panel");
    const trigger = item.querySelector(".accordion__trigger");
    item.classList.add("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    if (panel) panel.style.maxHeight = `${panel.scrollHeight}px`;
  };

  items.forEach((item) => {
    const trigger = item.querySelector(".accordion__trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      // Закрываем остальные — в аккордеоне открыт только один ответ
      items.forEach((other) => {
        if (other !== item) closeItem(other);
      });
      if (isOpen) closeItem(item);
      else openItem(item);
    });
  });

  // Пересчитываем высоту открытого панели при изменении размера окна
  window.addEventListener("resize", () => {
    const openPanel = document.querySelector(".accordion__item.is-open .accordion__panel");
    if (openPanel) openPanel.style.maxHeight = `${openPanel.scrollHeight}px`;
  });
}

/* ---------------------------------------------------------
   ЗАПУСК ВСЕХ МОДУЛЕЙ ПОСЛЕ ЗАГРУЗКИ DOM
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initPreloader();
  initHeader();
  initBurgerMenu();
  initAOS();
  initTypewriter();
  initNeuralCanvas();
  initParallax();
  initTiltCard();
  initToolsFilter();
  initCountersAndProgress();
  initStepsLine();
  initAccordion();
});
