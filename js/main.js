/**
 * João Vinicius — Portfólio "status page"
 *
 * JavaScript puro, sem dependências. Toda a informação já está no HTML:
 * este arquivo apenas melhora a experiência (progressive enhancement).
 *
 * Módulos (cada um é independente e falha de forma segura):
 *   theme · header · nav · scrollSpy · reveal · clock · tilt ·
 *   lifecycle · educationSpan · ticket · print · footerYear
 */
(() => {
  'use strict';

  /* ── Utilitários ─────────────────────────────────────────────────────── */
  const $  = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* indisponível */ } },
  };

  const CONFIG = Object.freeze({
    email: 'vinicilago515@gmail.com',
    whatsapp: '5554991182206',
    timeZone: 'America/Sao_Paulo',
  });

  /* ── Tema ────────────────────────────────────────────────────────────── */
  function theme() {
    const root = document.documentElement;
    const button = $('[data-theme-toggle]');
    const meta = $('meta[name="theme-color"]');
    if (!button) return;

    const COLORS = { dark: '#0a0c0f', light: '#f3f1ec' };

    const apply = (value) => {
      root.dataset.theme = value;
      button.setAttribute('aria-pressed', String(value === 'light'));
      button.setAttribute('aria-label', value === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro');
      if (meta) meta.content = COLORS[value];
    };

    apply(root.dataset.theme === 'light' ? 'light' : 'dark');

    button.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      apply(next);
      storage.set('theme', next);
    });
  }

  /* ── Cabeçalho: borda ao rolar ───────────────────────────────────────── */
  function header() {
    const el = $('[data-header]');
    if (!el) return;
    const update = () => el.classList.toggle('is-scrolled', window.scrollY > 8);
    update();
    addEventListener('scroll', update, { passive: true });
  }

  /* ── Menu móvel ──────────────────────────────────────────────────────── */
  function nav() {
    const toggle = $('[data-nav-toggle]');
    const menu = $('[data-nav]');
    if (!toggle || !menu) return;

    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
    addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ── Destaque do item de menu da seção visível ───────────────────────── */
  function scrollSpy() {
    const links = $$('.nav__list a');
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const sections = [...map.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('aria-current'));
        map.get(entry.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((section) => observer.observe(section));
  }

  /* ── Revelação ao rolar ──────────────────────────────────────────────── */
  function reveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    // Escalona elementos irmãos para uma entrada em cascata.
    items.forEach((el) => {
      const siblings = $$(':scope > .reveal', el.parentElement);
      el.style.setProperty('--delay', `${Math.max(0, siblings.indexOf(el)) * 70}ms`);
    });

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    items.forEach((el) => observer.observe(el));
  }

  /* ── Relógio de Passo Fundo ──────────────────────────────────────────── */
  function clock() {
    const el = $('[data-clock]');
    if (!el) return;

    const formatter = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: CONFIG.timeZone,
    });

    const tick = () => {
      const now = new Date();
      el.textContent = formatter.format(now);
      el.dateTime = now.toISOString();
    };

    tick();
    setInterval(tick, 15_000);
  }

  /* ── Inclinação do crachá (apenas ponteiros precisos) ────────────────── */
  function tilt() {
    const badge = $('[data-tilt]');
    if (!badge || prefersReducedMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const MAX = 9; // graus
    badge.addEventListener('pointermove', (event) => {
      const rect = badge.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      badge.classList.add('is-tilting');
      badge.style.setProperty('--ry', `${(x * MAX * 2).toFixed(2)}deg`);
      badge.style.setProperty('--rx', `${(-y * MAX * 2).toFixed(2)}deg`);
    });
    badge.addEventListener('pointerleave', () => {
      badge.classList.remove('is-tilting');
      badge.style.setProperty('--rx', '0deg');
      badge.style.setProperty('--ry', '0deg');
    });
  }

  /* ── Ciclo do chamado (abas acessíveis, padrão WAI-ARIA) ─────────────── */
  function lifecycle() {
    const root = $('[data-lifecycle]');
    if (!root) return;

    const tabs = $$('[role="tab"]', root);
    const panels = $$('[role="tabpanel"]', root);

    const select = (index, { focus = false } = {}) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
        if (active && focus) tab.focus();
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', (event) => {
        const last = tabs.length - 1;
        const target = {
          ArrowRight: index === last ? 0 : index + 1,
          ArrowLeft: index === 0 ? last : index - 1,
          Home: 0,
          End: last,
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        select(target, { focus: true });
      });
    });
  }

  /* ── Linha do tempo da graduação (calculada com a data de hoje) ──────── */
  function educationSpan() {
    const root = $('[data-span]');
    if (!root) return;

    const start = Date.parse(root.dataset.start);
    const end = Date.parse(root.dataset.end);
    const progress = Math.min(1, Math.max(0, (Date.now() - start) / (end - start)));
    const percent = `${(progress * 100).toFixed(1)}%`;

    const fill = $('[data-span-fill]', root);
    const now = $('[data-span-now]', root);

    const paint = () => {
      fill.style.width = percent;
      now.style.left = percent;
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) return paint();

    const observer = new IntersectionObserver(([entry], obs) => {
      if (!entry.isIntersecting) return;
      paint();
      obs.disconnect();
    }, { threshold: 0.6 });
    observer.observe(root);
  }

  /* ── "Abrir chamado": formulário → e-mail pré-preenchido ─────────────── */
  function ticket() {
    const form = $('[data-ticket-form]');
    const receipt = $('[data-ticket-receipt]');
    if (!form || !receipt) return;

    const idLabel = $('[data-ticket-id]', form);
    const receiptId = $('[data-receipt-id]', receipt);
    const mailLink = $('[data-receipt-mail]', receipt);
    const waLink = $('[data-receipt-wa]', receipt);
    const copyBtn = $('[data-receipt-copy]', receipt);
    const newBtn = $('[data-receipt-new]', receipt);
    const live = $('[data-receipt-live]', receipt);

    const MESSAGES = {
      name: 'Informe seu nome (mínimo de 2 caracteres).',
      email: 'Informe um e-mail válido.',
      message: 'Descreva o assunto com pelo menos 10 caracteres.',
    };

    let currentText = '';

    const createTicketId = () => {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
      const rand = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().slice(0, 4).padEnd(4, '0');
      return `#JV-${stamp}-${rand}`;
    };

    const setError = (field, message) => {
      const error = $(`[data-error-for="${field.id}"]`, form);
      if (!error) return;
      error.hidden = !message;
      error.textContent = message || '';
      field.toggleAttribute('aria-invalid', Boolean(message));
      if (message) field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', message ? error.id || (error.id = `${field.id}-error`) : '');
      if (!message) field.removeAttribute('aria-describedby');
    };

    const validate = (field) => {
      const key = field.name;
      if (!(key in MESSAGES)) return true;
      const ok = field.checkValidity() && field.value.trim().length > 0;
      setError(field, ok ? '' : MESSAGES[key]);
      return ok;
    };

    // Valida ao sair do campo e limpa o erro ao corrigir.
    $$('input, textarea', form).forEach((field) => {
      field.addEventListener('blur', () => validate(field));
      field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') validate(field); });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const fields = $$('input[required], textarea[required]', form);
      const invalid = fields.filter((field) => !validate(field));
      if (invalid.length) { invalid[0].focus(); return; }

      const data = Object.fromEntries(new FormData(form));
      const id = createTicketId();
      const subject = `[Chamado ${id}] ${data.category} — prioridade ${data.priority.toLowerCase()}`;
      const body = [
        `Chamado: ${id}`,
        `Categoria: ${data.category}`,
        `Prioridade: ${data.priority}`,
        `Solicitante: ${data.name.trim()} <${data.email.trim()}>`,
        '',
        data.message.trim(),
      ].join('\n');

      currentText = `${subject}\n\n${body}`;
      const mailto = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      idLabel.textContent = id;
      receiptId.textContent = id;
      mailLink.href = mailto;
      waLink.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(currentText)}`;

      form.hidden = true;
      receipt.hidden = false;
      receipt.focus();
      live.textContent = `Chamado ${id} registrado.`;

      location.href = mailto;
    });

    copyBtn.addEventListener('click', async () => {
      const original = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(currentText);
        copyBtn.textContent = 'Copiado ✓';
        live.textContent = 'Texto copiado para a área de transferência.';
      } catch {
        copyBtn.textContent = 'Não foi possível copiar';
      }
      setTimeout(() => { copyBtn.textContent = original; }, 2200);
    });

    newBtn.addEventListener('click', () => {
      form.reset();
      $$('input, textarea', form).forEach((field) => setError(field, ''));
      idLabel.textContent = 'Novo chamado';
      receipt.hidden = true;
      form.hidden = false;
      $('input', form).focus();
    });
  }

  /* ── Impressão: abre todos os blocos recolhíveis ─────────────────────── */
  function print() {
    const details = $$('details');
    let previous = [];
    addEventListener('beforeprint', () => {
      previous = details.map((d) => d.open);
      details.forEach((d) => { d.open = true; });
    });
    addEventListener('afterprint', () => details.forEach((d, i) => { d.open = previous[i]; }));
  }

  /* ── Ano no rodapé ───────────────────────────────────────────────────── */
  function footerYear() {
    const el = $('[data-year]');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ── Inicialização ───────────────────────────────────────────────────── */
  [theme, header, nav, scrollSpy, reveal, clock, tilt, lifecycle, educationSpan, ticket, print, footerYear]
    .forEach((init) => {
      try { init(); } catch (error) { console.error(`[portfolio] falha em ${init.name}:`, error); }
    });
})();
