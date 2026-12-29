/* =========================================================
   GasistaYa · Interacciones (versión 2027)
   ---------------------------------------------------------
   Cada bloque es independiente: si en una página falta el
   elemento que necesita, ese bloque no hace nada.
   ========================================================= */

(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.remove("no-js");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- WhatsApp: enlaces con mensaje precargado ---------- */
  const WA_NUMBER = "5492235054579";
  const WA_DEFAULT_MSG = "Hola GasistaYa, quería hacer una consulta.";
  // Visitas que llegan desde un anuncio de Google: el mensaje lo aclara
  const AD_PARAMS = ["gclid", "gbraid", "wbraid"];
  const AD_NOTE = "(Los vi en un anuncio de Google)";
  const AD_KEY = "gasistaya-anuncio";

  const fromAd = (() => {
    const q = new URLSearchParams(location.search);
    const landed = AD_PARAMS.some((p) => q.has(p));
    try {
      if (landed) sessionStorage.setItem(AD_KEY, "1");
      return landed || sessionStorage.getItem(AD_KEY) === "1";
    } catch {
      return landed;
    }
  })();

  const waLink = (msg) => {
    const text = msg && fromAd ? `${msg}\n${AD_NOTE}` : msg;
    return `https://wa.me/${WA_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  };
  $$(".js-wa").forEach((el) => (el.href = waLink(el.dataset.msg || WA_DEFAULT_MSG)));

  /* ---------- Medición de contactos (Google Analytics 4 y Google Ads) ----------
     Para activarla, completá GA_ID con el ID de tu propiedad de Analytics (G-...).
     Si usás Google Ads, completá ADS_ID (AW-...) y las etiquetas de conversión.
     Mientras estén vacíos, la web no carga nada de Google ni envía datos. */
  const GA_ID = "";
  const ADS_ID = "";
  const ADS_LABELS = { whatsapp: "", llamada: "", presupuesto: "" };

  const gtagOn = !!(GA_ID || ADS_ID);
  if (gtagOn) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    if (GA_ID) window.gtag("config", GA_ID);
    if (ADS_ID) window.gtag("config", ADS_ID);
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID || ADS_ID}`;
    document.head.appendChild(tag);
  }

  // Dónde estaba el botón que tocaron
  const PLACES = [
    [".header", "header"], [".menu", "menu"], [".contact-bar", "barra_celular"], [".wa-float", "boton_flotante"],
    [".footer", "pie"], [".hero, .page-hero", "inicio_pagina"], ["#urgencias", "urgencias"], ["#preguntas", "preguntas"],
  ];
  const placeOf = (el) => (PLACES.find(([sel]) => el.closest(sel)) || [, "contenido"])[1];
  const pageName = () => location.pathname.replace(/^\/|\.html$/g, "") || "index";

  const trackContact = (kind, el, extra = {}) => {
    if (!gtagOn) return;
    const params = { tipo: kind, pagina: pageName(), ubicacion: el ? placeOf(el) : "formulario", desde_anuncio: fromAd ? "si" : "no", ...extra };
    window.gtag("event", `contacto_${kind}`, params);
    if (ADS_ID && ADS_LABELS[kind]) window.gtag("event", "conversion", { send_to: `${ADS_ID}/${ADS_LABELS[kind]}` });
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (href.startsWith("tel:")) trackContact("llamada", a);
    else if (a.classList.contains("js-wa") || href.includes("wa.me/")) trackContact("whatsapp", a);
  }, { capture: true });

  /* ---------- Respuesta al tocar: aviso breve y onda en los botones ---------- */
  let toastEl = null;
  let toastTimer;
  const showToast = (text, kind = "", icon = "") => {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.className = `toast${kind ? ` toast--${kind}` : ""}`;
    toastEl.innerHTML = icon ? `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="${icon}"/></svg>` : "";
    toastEl.append(document.createTextNode(text));
    requestAnimationFrame(() => toastEl.classList.add("is-on"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  };

  const PHONE_TXT = "223 505-4579";
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (a.classList.contains("js-wa") || href.includes("wa.me/")) {
      showToast("Abriendo WhatsApp…", "wa", "#i-whatsapp");
    } else if (href.startsWith("tel:") && finePointer) {
      // En la compu el link de teléfono no siempre llama: copiamos el número
      showToast(`Llamanos al ${PHONE_TXT}`, "call", "#i-phone");
      navigator.clipboard?.writeText(PHONE_TXT).then(() => showToast(`Copiamos el número: ${PHONE_TXT}`, "call", "#i-phone"), () => {});
    }
  });

  if (!reduced) {
    document.addEventListener("pointerdown", (e) => {
      const el = e.target.closest && e.target.closest(".btn, .chip, .contact-bar a, .header__call");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.style.overflow = "hidden";
      el.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    }, { passive: true });
  }

  /* ---------- Desplazamiento suave (Lenis) ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = (t) => {
      lenis.raf(t);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }
  const scrollY = () => window.scrollY;

  // Lleva a una sección dejando su título justo debajo del header
  let jumping = false;
  const goTo = (target, instant = false) => {
    const anchor = target.matches("[data-anchor-top]") ? target : target.querySelector(".label, h2") || target;
    const headerH = target.matches("[data-anchor-top]") ? 0 : (document.getElementById("header")?.offsetHeight || 70) + 20;
    const y = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - headerH);
    jumping = true;
    const done = () => setTimeout(() => (jumping = false), 120);
    if (lenis && !instant) lenis.scrollTo(y, { duration: 1.2, onComplete: done });
    else { window.scrollTo({ top: y, behavior: instant || reduced ? "auto" : "smooth" }); setTimeout(done, 900); }
  };
  // Al entrar con #seccion en la dirección (desde otra página) se acomoda igual
  if (location.hash.length > 1) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) window.addEventListener("load", () => setTimeout(() => goTo(t, true), 60));
  }

  // Enlaces internos (#seccion) con desplazamiento suave
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === "#") return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    setMenu(false);
    goTo(target);
    history.replaceState(null, "", url.hash);
  });

  /* ---------- Precarga (solo la primera vez en la visita) ---------- */
  const loader = $("#loader");
  const ready = () => root.classList.add("is-ready");
  let seen = false;
  try {
    seen = sessionStorage.getItem("gy-intro") === "1";
    sessionStorage.setItem("gy-intro", "1");
  } catch {}

  if (loader && !seen && !reduced) {
    lenis?.stop();
    const count = $("#loaderCount");
    const bar = $("#loaderBar");
    const DURATION = 650;
    const t0 = performance.now();
    const tick = (t) => {
      const p = clamp((t - t0) / DURATION, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const n = Math.round(eased * 100);
      if (count) count.textContent = String(n).padStart(3, "0");
      if (bar) bar.style.width = `${eased * 100}%`;
      if (p < 1) return requestAnimationFrame(tick);
      loader.classList.add("is-done");
      setTimeout(ready, 250);
      setTimeout(() => {
        loader.classList.add("is-gone");
        lenis?.start();
      }, 850);
    };
    requestAnimationFrame(tick);
  } else {
    loader?.classList.add("is-gone");
    requestAnimationFrame(ready);
  }

  /* ---------- Header: se esconde al bajar y aparece al subir ---------- */
  const header = document.getElementById("header");
  const floaters = $$(".wa-float, .contact-bar");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY();
    if (header && !root.classList.contains("menu-open")) {
      header.classList.toggle("is-solid", y > 40);
      // Mientras se viaja a una sección el header queda visible para no tapar ni saltar
      header.classList.toggle("is-hidden", !jumping && y > lastY && y > 300);
    }
    floaters.forEach((f) => f.classList.toggle("is-on", y > window.innerHeight * 0.6));
    const bar = document.getElementById("scrollProgress");
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    }
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menú a pantalla completa ---------- */
  const menuBtn = $("#menuBtn");
  const menu = $("#menu");
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    root.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector(".menu-btn__text").textContent = open ? "Cerrar" : "Menú";
    menu.setAttribute("aria-hidden", String(!open));
    if (open) {
      header?.classList.remove("is-hidden");
      menu.scrollTop = 0;
      lenis?.stop();
    } else {
      lenis?.start();
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
  }

  /* ---------- Estado y reloj: de noche avisa que hay guardia ---------- */
  const hour = new Date().getHours();
  if (hour >= 22 || hour < 7) {
    $$("[data-status]").forEach((el) => (el.textContent = el.closest(".brand__tag") ? "Guardia nocturna · 24 hs" : "Guardia nocturna activa"));
  }
  const clock = $("#clock");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Argentina/Buenos_Aires" });
    const paint = () => (clock.textContent = fmt.format(new Date()));
    paint();
    setInterval(paint, 15000);
  }

  /* ---------- Palabras gigantes: ocupan el ancho sin pasarse del alto de la pantalla ---------- */
  const fitWords = () => {
    $$("[data-fit]").forEach((el) => {
      const kids = [...el.children];
      if (!kids.length) return;
      el.style.fontSize = "";
      const cs = getComputedStyle(el);
      const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const used = kids[kids.length - 1].getBoundingClientRect().right - kids[0].getBoundingClientRect().left;
      if (used <= 0) return;
      let size = ((parseFloat(cs.fontSize) * avail) / used) * 0.995;
      el.style.fontSize = `${size}px`;
      // En la portada todo tiene que entrar en la primera pantalla
      const box = el.closest("[data-fit-box]");
      if (box) {
        // Alto que ocupa el contenido (sin contar fondos y brillos absolutos)
        const bs = getComputedStyle(box);
        const flow = [...box.children].filter((c) => !["absolute", "fixed"].includes(getComputedStyle(c).position));
        const content = flow.reduce((h, c) => {
          const m = getComputedStyle(c);
          return h + c.getBoundingClientRect().height + parseFloat(m.marginTop) + parseFloat(m.marginBottom);
        }, 0);
        const over = content + parseFloat(bs.paddingTop) + parseFloat(bs.paddingBottom) - box.clientHeight;
        if (over > 0) {
          const lineRatio = el.getBoundingClientRect().height / size;
          size = Math.max(56, size - over / lineRatio - 4);
          el.style.fontSize = `${size}px`;
        }
      }
    });
  };
  // Alto del contenido de una caja, sin contar fondos y brillos absolutos
  const contentHeight = (box) => {
    const bs = getComputedStyle(box);
    const flow = [...box.children].filter((c) => !["absolute", "fixed"].includes(getComputedStyle(c).position));
    return flow.reduce((h, c) => {
      const m = getComputedStyle(c);
      return h + c.getBoundingClientRect().height + parseFloat(m.marginTop) + parseFloat(m.marginBottom);
    }, parseFloat(bs.paddingTop) + parseFloat(bs.paddingBottom));
  };
  // Títulos que se achican para que la primera pantalla entre completa
  const shrinkTitles = () => {
    $$("[data-shrink]").forEach((el) => {
      const box = el.closest("[data-fit-box]");
      if (!box) return;
      el.style.fontSize = "";
      let size = parseFloat(getComputedStyle(el).fontSize);
      for (let i = 0; i < 6; i++) {
        const target = box.dataset.fitBox === "screen" ? window.innerHeight : box.clientHeight;
        const over = contentHeight(box) - target;
        if (over <= 1 || size <= 34) break;
        const ratio = el.getBoundingClientRect().height / size;
        size = Math.max(34, size - Math.max(2, over / ratio));
        el.style.fontSize = `${size}px`;
      }
    });
  };
  const fitAll = () => { fitWords(); shrinkTitles(); };
  fitAll();
  document.fonts?.ready.then(fitAll);
  window.addEventListener("resize", fitAll);

  /* ---------- Texto partido en palabras ---------- */
  $$("[data-split]").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(document.createTextNode(" "));
            const w = document.createElement("span");
            w.className = "w";
            const inner = document.createElement("span");
            inner.style.setProperty("--i", i++);
            inner.textContent = part;
            w.append(inner);
            frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    };
    walk(el);
    el.classList.add("split");
  });

  /* ---------- Aparición al entrar en pantalla ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -2% 0px" }
  );
  $$("[data-reveal], .split").forEach((el) => io.observe(el));

  /* ---------- Contadores ---------- */
  const countIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        countIO.unobserve(en.target);
        const el = en.target;
        const to = parseFloat(el.dataset.count);
        const dec = (el.dataset.count.split(".")[1] || "").length;
        if (reduced) return;
        const t0 = performance.now();
        const D = 1600;
        const step = (t) => {
          const p = clamp((t - t0) / D, 0, 1);
          const v = to * (1 - Math.pow(1 - p, 4));
          el.textContent = v.toFixed(dec).replace(".", ",");
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = "0";
        requestAnimationFrame(step);
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Manifiesto: las palabras se encienden al bajar ---------- */
  const manifesto = $("#manifesto");
  if (manifesto) {
    const words = [];
    const wrap = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(document.createTextNode(" "));
            const s = document.createElement("span");
            s.className = "mw" + (node.classList?.contains("serif") ? " serif" : "");
            s.textContent = part;
            words.push(s);
            frag.append(s);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) wrap(child);
      });
    };
    wrap(manifesto);
    const flame = $$("#manifestoFlame path");
    flame.forEach((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
      p.dataset.len = L;
    });
    const update = () => {
      const r = manifesto.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      const lit = Math.round(p * words.length * 1.05);
      words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
      flame.forEach((path) => (path.style.strokeDashoffset = path.dataset.len * (1 - p)));
    };
    if (reduced) words.forEach((w) => w.classList.add("is-lit"));
    else {
      window.addEventListener("scroll", update, { passive: true });
      update();
    }
  }

  /* ---------- Opiniones: carrusel con botones, teclado y arrastre ---------- */
  const track = $("#reviewsTrack");
  if (track) {
    const prev = $('.carousel__btn[data-dir="-1"]');
    const next = $('.carousel__btn[data-dir="1"]');
    const bar = $(".carousel__bar i");
    const stepSize = () => (track.querySelector(".review")?.offsetWidth || 400) + 16;
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 1;
      if (bar) bar.style.transform = `scaleX(${Math.max(0.08, p)})`;
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft > max - 4;
    };
    $$(".carousel__btn").forEach((b) =>
      b.addEventListener("click", () => track.scrollBy({ left: stepSize() * Number(b.dataset.dir), behavior: reduced ? "auto" : "smooth" }))
    );
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") track.scrollBy({ left: stepSize(), behavior: "smooth" });
      if (e.key === "ArrowLeft") track.scrollBy({ left: -stepSize(), behavior: "smooth" });
    });
    // Arrastrar con el mouse en la compu
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
      track.style.scrollSnapType = "none";
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      if (Math.abs(e.clientX - sx) > 4) moved = true;
      track.scrollLeft = sl - (e.clientX - sx);
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      track.style.scrollSnapType = "";
    });
    track.addEventListener("click", (e) => moved && e.preventDefault(), true);
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  /* ---------- Menú del header: marca la sección que se está viendo ---------- */
  const navLinks = $$('.header__nav a[href*="#"]');
  const spyTargets = navLinks.map((a) => document.getElementById(a.getAttribute("href").split("#")[1])).filter(Boolean);
  if (spyTargets.length) {
    const spy = new IntersectionObserver((en) => {
      en.forEach((x) => {
        if (!x.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href").endsWith(`#${x.target.id}`)));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    spyTargets.forEach((t) => spy.observe(t));
  }

  /* ---------- Vista previa de servicios que sigue al mouse ---------- */
  if (finePointer && !reduced) {
    const preview = $("#preview");
    let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my, running = false;
    const loop = () => {
      px += (mx - px) * 0.14;
      py += (my - py) * 0.14;
      preview.style.left = `${px}px`;
      preview.style.top = `${py}px`;
      if (preview.classList.contains("is-on") || Math.abs(mx - px) + Math.abs(my - py) > 0.5) requestAnimationFrame(loop);
      else running = false;
    };
    if (preview) {
      window.addEventListener("mousemove", (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!running && preview.classList.contains("is-on")) { running = true; requestAnimationFrame(loop); }
      }, { passive: true });
      document.addEventListener("mouseover", (e) => {
        const svc = e.target.closest(".svc");
        if (!svc) return preview.classList.remove("is-on");
        preview.style.setProperty("--pc", svc.closest(".svc-group--water") ? "var(--aqua)" : "var(--fire)");
        $("use", preview).setAttribute("href", svc.dataset.icon);
        const pimg = $(".preview__img", preview);
        if (svc.dataset.img) {
          if (pimg.getAttribute("src") !== svc.dataset.img) pimg.src = svc.dataset.img;
          preview.classList.add("has-img");
        } else preview.classList.remove("has-img");
        $(".preview__tag", preview).textContent = svc.querySelector(".svc__name").textContent;
        if (!preview.classList.contains("is-on")) { px = mx; py = my; }
        preview.classList.add("is-on");
        if (!running) { running = true; requestAnimationFrame(loop); }
      });
    }

    // Botones magnéticos
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- Cómo trabajamos: recorrido horizontal ---------- */
  const hs = $("#hscroll");
  if (hs) {
    const track = $(".hscroll__track", hs);
    const bar = $(".hscroll__progress i", hs);
    const mq = window.matchMedia("(min-width: 901px)");
    let dist = 0;
    const size = () => {
      if (!mq.matches) {
        hs.style.height = "";
        track.style.transform = "";
        return;
      }
      dist = Math.max(0, track.scrollWidth - innerWidth);
      hs.style.height = `${innerHeight + dist}px`;
      move();
    };
    const move = () => {
      if (!mq.matches) return;
      const r = hs.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, dist), 0, 1);
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (bar) bar.style.transform = `scaleX(${p})`;
    };
    window.addEventListener("resize", size);
    window.addEventListener("scroll", move, { passive: true });
    document.fonts?.ready.then(size);
    size();
  }

  /* ---------- Fondo animado: curvas de nivel que reaccionan al mouse ---------- */
  $$("canvas[data-contours]").forEach((canvas) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Ruido de valores 3D, liviano y sin dependencias
    const perm = new Uint8Array(512);
    const p0 = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [p0[i], p0[j]] = [p0[j], p0[i]];
    }
    for (let i = 0; i < 512; i++) perm[i] = p0[i & 255];
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const lerp = (a, b, t) => a + (b - a) * t;
    const grad = (h, x, y, z) => {
      const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
      return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
    };
    const noise = (x, y, z) => {
      const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
      x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
      const u = fade(x), v = fade(y), w = fade(z);
      const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
      return lerp(
        lerp(lerp(grad(perm[AA] & 15, x, y, z), grad(perm[BA] & 15, x - 1, y, z), u), lerp(grad(perm[AB] & 15, x, y - 1, z), grad(perm[BB] & 15, x - 1, y - 1, z), u), v),
        lerp(lerp(grad(perm[AA + 1] & 15, x, y, z - 1), grad(perm[BA + 1] & 15, x - 1, y, z - 1), u), lerp(grad(perm[AB + 1] & 15, x, y - 1, z - 1), grad(perm[BB + 1] & 15, x - 1, y - 1, z - 1), u), v),
        w
      );
    };

    const CELL = 16;
    const LEVELS = 11;
    let W = 0, H = 0, cols = 0, rows = 0, field = new Float32Array(0), dpr = 1;
    let mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let visible = true;
    let t = Math.random() * 100;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      cols = Math.ceil(W / CELL) + 1;
      rows = Math.ceil(H / CELL) + 1;
      field = new Float32Array(cols * rows);
    };

    const host = canvas.parentElement;
    host.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
    });
    host.addEventListener("pointerleave", () => { mouse.tx = -9999; mouse.ty = -9999; });

    const draw = () => {
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      const sc = 0.0021;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * CELL, y = j * CELL;
          let v = noise(x * sc, y * sc, t) * 0.9 + noise(x * sc * 2.3, y * sc * 2.3, t * 1.3) * 0.25;
          const dx = x - mouse.x, dy = y - mouse.y;
          const d2 = dx * dx + dy * dy;
          v += Math.exp(-d2 / 26000) * 0.55; // el mouse "calienta" el terreno
          field[j * cols + i] = v;
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (let l = 0; l < LEVELS; l++) {
        const iso = -0.55 + (l / (LEVELS - 1)) * 1.25;
        const hot = l >= LEVELS - 3;
        ctx.strokeStyle = hot ? `rgba(255, 91, 20, ${0.55 + (l - LEVELS + 3) * 0.15})` : `rgba(243, 238, 230, ${0.07 + l * 0.012})`;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i], b = field[j * cols + i + 1], c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
            let idx = 0;
            if (a > iso) idx |= 8;
            if (b > iso) idx |= 4;
            if (c > iso) idx |= 2;
            if (d > iso) idx |= 1;
            if (idx === 0 || idx === 15) continue;
            const x = i * CELL, y = j * CELL;
            const top = [x + CELL * ((iso - a) / (b - a)), y];
            const right = [x + CELL, y + CELL * ((iso - b) / (c - b))];
            const bottom = [x + CELL * ((iso - d) / (c - d)), y + CELL];
            const left = [x, y + CELL * ((iso - a) / (d - a))];
            const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
            switch (idx) {
              case 1: case 14: seg(left, bottom); break;
              case 2: case 13: seg(bottom, right); break;
              case 3: case 12: seg(left, right); break;
              case 4: case 11: seg(top, right); break;
              case 5: seg(left, top); seg(bottom, right); break;
              case 6: case 9: seg(top, bottom); break;
              case 7: case 8: seg(left, top); break;
              case 10: seg(left, bottom); seg(top, right); break;
            }
          }
        }
        ctx.stroke();
      }
    };

    let last = 0;
    // ~30 cuadros por segundo en compu y ~20 en celular alcanzan para un movimiento lento
    const step = finePointer ? 33 : 50;
    const frame = (now) => {
      if (visible && !document.hidden) {
        if (now - last > step) {
          t += 0.0045;
          draw();
          last = now;
        }
      }
      requestAnimationFrame(frame);
    };

    const start = () => {
      resize();
      window.addEventListener("resize", resize);
      new IntersectionObserver((en) => (visible = en[0].isIntersecting)).observe(canvas);
      if (reduced) draw();
      else requestAnimationFrame(frame);
    };
    // Arranca cuando la página ya cargó, para no competir con lo primero que se ve
    const later = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
    if (document.readyState === "complete") later(start);
    else window.addEventListener("load", () => later(start), { once: true });
  });

  /* ---------- Zona: mapa diferido y barrios ---------- */
  const zonaMap = $("#zonaMap");
  const zonaTags = $("#zonaTags");
  const zonaPin = $("#zonaPin");
  if (zonaMap && zonaMap.dataset.src) {
    new IntersectionObserver((en, obs) => {
      if (!en.some((x) => x.isIntersecting)) return;
      if (!zonaMap.getAttribute("src")) zonaMap.src = zonaMap.dataset.src;
      obs.disconnect();
    }, { rootMargin: "400px" }).observe(zonaMap);
  }
  if (zonaMap && zonaTags) {
    const chips = $$("button.chip", zonaTags);
    chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
    zonaTags.addEventListener("click", (e) => {
      const chosen = e.target.closest("button.chip");
      if (!chosen) return;
      chips.forEach((c) => {
        c.classList.toggle("is-active", c === chosen);
        c.setAttribute("aria-pressed", String(c === chosen));
      });
      zonaMap.src = `https://www.google.com/maps?q=${encodeURIComponent(chosen.dataset.q)}&z=${chosen.dataset.z}&output=embed`;
      zonaMap.title = `Mapa de ${chosen.textContent}`;
      if (zonaPin) zonaPin.textContent = `Vamos a ${chosen.textContent}`;
    });
  }

  /* ---------- Preguntas: apertura suave ---------- */
  $$(".qa").forEach((d) => {
    const s = $("summary", d);
    const body = $(".qa__body", d);
    if (!s || !body || reduced) return;
    s.addEventListener("click", (e) => {
      e.preventDefault();
      if (d.open) {
        const a = body.animate([{ height: `${body.offsetHeight}px` }, { height: "0px" }], { duration: 450, easing: "cubic-bezier(.19,1,.22,1)" });
        a.onfinish = () => (d.open = false);
      } else {
        d.open = true;
        body.animate([{ height: "0px" }, { height: `${body.offsetHeight}px` }], { duration: 600, easing: "cubic-bezier(.19,1,.22,1)" });
      }
    });
  });

  /* ---------- Índice de las páginas de servicio ---------- */
  const toc = $("#toc");
  if (toc) {
    const links = $$("a", toc);
    const tocIO = new IntersectionObserver((en) => {
      en.forEach((x) => {
        if (!x.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${x.target.id}`));
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    links.forEach((a) => {
      const t = document.getElementById(a.getAttribute("href").slice(1));
      if (t) tocIO.observe(t);
    });
  }

  /* ---------- Cartel de agradecimiento ---------- */
  const thanks = $("#thanks");
  const thanksClose = $("#thanksClose");
  let thanksTimer;
  const hideThanks = () => {
    clearTimeout(thanksTimer);
    thanks.classList.remove("is-open");
    setTimeout(() => { if (!thanks.classList.contains("is-open")) thanks.hidden = true; }, 300);
  };
  const showThanks = () => {
    thanks.hidden = false;
    requestAnimationFrame(() => thanks.classList.add("is-open"));
    thanksClose.focus();
    clearTimeout(thanksTimer);
    thanksTimer = setTimeout(hideThanks, 7000);
  };
  if (thanks && thanksClose) {
    thanksClose.addEventListener("click", hideThanks);
    thanks.addEventListener("click", (e) => e.target === thanks && hideThanks());
    document.addEventListener("keydown", (e) => e.key === "Escape" && !thanks.hidden && hideThanks());
  }

  /* ---------- Formulario de presupuesto → WhatsApp ---------- */
  const form = $("#contactForm");
  const errorBox = $("#formError");
  const fields = Object.fromEntries(["name", "service", "zone", "message", "urgent"].map((id) => [id, document.getElementById(id)]));
  if (form && errorBox && Object.values(fields).every(Boolean)) {
    const REQUIRED = ["name", "service", "zone"];
    const wanted = new URLSearchParams(location.search).get("servicio");
    const preset = wanted && [...fields.service.options].find((o) => o.dataset.key === wanted);
    if (preset) fields.service.value = preset.value;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const missing = REQUIRED.filter((id) => !fields[id].value.trim());
      REQUIRED.forEach((id) => fields[id].classList.toggle("is-invalid", missing.includes(id)));
      if (missing.length) {
        errorBox.textContent = "Completá tu nombre, elegí el servicio e indicá tu barrio o zona.";
        errorBox.hidden = false;
        fields[missing[0]].focus();
        return;
      }
      errorBox.hidden = true;
      const message = fields.message.value.trim();
      const lines = [
        fields.urgent.checked ? "🚨 *URGENCIA*" : null,
        `Hola GasistaYa, soy *${fields.name.value.trim()}*.`,
        `Servicio: ${fields.service.value}`,
        `Zona: ${fields.zone.value.trim()}`,
        message ? `Detalle: ${message}` : null,
      ].filter(Boolean);
      trackContact("presupuesto", null, { servicio: fields.service.value, urgente: fields.urgent.checked ? "si" : "no" });
      const submitBtn = form.querySelector("[type=submit]");
      submitBtn?.classList.add("is-busy");
      setTimeout(() => submitBtn?.classList.remove("is-busy"), 1500);
      showToast("Abriendo WhatsApp con tu pedido…", "wa", "#i-whatsapp");
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
      form.reset();
      if (thanks && thanksClose) showThanks();
    });
    REQUIRED.forEach((id) => fields[id].addEventListener("input", () => fields[id].classList.remove("is-invalid")));
  }

  /* ---------- Año del footer ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
