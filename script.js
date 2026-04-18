const ADDRESS = "Rr. Nebih Gashi, Prishtinë 10000";
const PHONE_DISPLAY = "+383 45 777 333";
const PHONE_TEL = "+38345777333";

const hoursByDay = {
  Mon: { open: 8, close: 21, label: "8:00 – 21:00" },
  Tue: { open: 8, close: 21, label: "8:00 – 21:00" },
  Wed: { open: 8, close: 21, label: "8:00 – 21:00" },
  Thu: { open: 8, close: 21, label: "8:00 – 21:00" },
  Fri: { open: 8, close: 21, label: "8:00 – 21:00" },
  Sat: { open: 9, close: 20, label: "9:00 – 20:00" },
  Sun: { open: 10, close: 18, label: "10:00 – 18:00" },
};

function $(sel, root = document) {
  return root.querySelector(sel);
}
function $all(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isAiDebugEnabled() {
  try {
    if (localStorage.getItem("bp_ai_debug") === "1") return true;
  } catch {
    // ignore
  }
  try {
    return new URLSearchParams(window.location.search).get("debugAi") === "1";
  } catch {
    return false;
  }
}

function dayKeyFromDate(date) {
  const map = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return map[date.getDay()];
}

function formatLocalTime(date) {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function statusText(now = new Date()) {
  const key = dayKeyFromDate(now);
  const h = hoursByDay[key];
  if (!h) return "Orari nuk është i disponueshëm";

  const hour = now.getHours() + now.getMinutes() / 60;
  const isOpen = hour >= h.open && hour < h.close;
  const closesAt = `${String(h.close).padStart(2, "0")}:00`;
  const opensAt = `${String(h.open).padStart(2, "0")}:00`;
  return isOpen ? `Hapur · Mbyllet në ${closesAt}` : `Mbyllur · Hapet në ${opensAt}`;
}

function highlightToday() {
  const key = dayKeyFromDate(new Date());
  $all(".schedule .row").forEach((row) => {
    row.classList.toggle("is-today", row.dataset.day === key);
  });
  const todayLabel = hoursByDay[key]?.label;
  const todayHours = $("#todayHours");
  if (todayHours && todayLabel) todayHours.textContent = todayLabel;
}

function setOpenStatus() {
  const s = statusText(new Date());
  const a = $("#openStatus");
  const b = $("#hoursStatus");
  if (a) a.textContent = s;
  if (b) b.textContent = s;
}

function setLocalTime() {
  const el = $("#localTime");
  if (!el) return;
  el.textContent = `Koha lokale · ${formatLocalTime(new Date())}`;
}

function setupHeaderElevation() {
  const header = $(".site-header");
  if (!header) return;
  const onScroll = () => {
    header.dataset.elevate = String(window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function setupMobileMenu() {
  const menuBtn = $("[data-menu]");
  const mobileNav = $("[data-mobile-nav]");
  if (!menuBtn || !mobileNav) return;

  const open = () => {
    mobileNav.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
  };
  const close = () => {
    mobileNav.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  menuBtn.addEventListener("click", () => {
    const isHidden = mobileNav.getAttribute("aria-hidden") !== "false";
    if (isHidden) open();
    else close();
  });

  $all("[data-close-menu]").forEach((el) => el.addEventListener("click", close));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

function setupParallax() {
  const layer = $("[data-parallax]");
  if (!layer) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let raf = 0;
  const onMove = (e) => {
    const { innerWidth: w, innerHeight: h } = window;
    const x = (e.clientX / w - 0.5) * 18;
    const y = (e.clientY / h - 0.5) * 14;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      layer.style.setProperty("--px", `${x}px`);
      layer.style.setProperty("--py", `${y}px`);
    });
  };
  window.addEventListener("mousemove", onMove, { passive: true });
}

function mapDirectionsUrl() {
  const q = encodeURIComponent(ADDRESS);
  return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
}

function toast(title, msg) {
  const wrap = $("[data-toasts]");
  if (!wrap) return;

  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `
    <div>
      <strong>${title}</strong><br />
      <small>${msg}</small>
    </div>
    <button class="icon-btn icon-btn--x" type="button" aria-label="Mbyll"></button>
  `;
  wrap.appendChild(el);

  const dismiss = () => {
    el.remove();
  };
  el.querySelector("button")?.addEventListener("click", dismiss);
  setTimeout(dismiss, 5200);
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function setupActions() {
  const directionsA = $("[data-directions]");
  if (directionsA) directionsA.setAttribute("href", mapDirectionsUrl());

  document.addEventListener("click", async (e) => {
    const t = e.target instanceof Element ? e.target.closest("[data-action]") : null;
    if (!t) return;
    const action = t.getAttribute("data-action");
    if (!action) return;

    if (action === "call") {
      window.location.href = `tel:${PHONE_TEL}`;
      return;
    }

    if (action === "send-to-phone") {
      const text = `Blue Pharm\n${ADDRESS}\n${PHONE_DISPLAY}\nUdhëzime: ${mapDirectionsUrl()}`;
      const ok = await copyToClipboard(text);
      toast(
        ok ? "U kopjua" : "S’u kopjua",
        ok ? "Detajet u kopjuan. Ngjiteni në SMS/WhatsApp." : "Shfletuesi e bllokoi clipboard-in."
      );
      return;
    }

    if (action === "save") {
      toast("U ruajt", "U ruajt në këtë pajisje (demo).");
      return;
    }

    if (action === "share") {
      const shareData = {
        title: "Blue Pharm — Prishtinë",
        text: `Blue Pharm • ${ADDRESS} • ${PHONE_DISPLAY}`,
        url: window.location.href,
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch {
          // user cancelled
        }
      } else {
        const ok = await copyToClipboard(`${shareData.text}\n${shareData.url}`);
        toast(
          ok ? "U kopjua" : "S’u kopjua",
          ok ? "Teksti për shpërndarje u kopjua në clipboard." : "Shfletuesi e bllokoi clipboard-in."
        );
      }
      return;
    }

    if (action === "toggle-popular") {
      toast("Orë të ngarkuara", "Shfaqet një model tipik (demo statike).");
    }
  });
}

function setupChat() {
  const modal = $("[data-chat]");
  if (!modal) return;
  const openBtns = $all("[data-open-chat]");
  const closeBtns = $all("[data-close-chat]");
  const chat = $(".chat", modal);
  const form = $("[data-chat-form]", modal);
  const input = $(".chat-input", modal);
  const submitBtn = form?.querySelector('button[type="submit"]') || null;
  const chatSub = $("#chatSub");

  const refreshChatSub = () => {
    if (!chatSub) return;
    if (!isAiDebugEnabled()) {
      chatSub.textContent =
        "Pyet për barna dhe përdorim — përgjigje të shpejta dhe informuese (jo diagnozë). Për raste individuale, konsultohuni me farmacistin/mjekun.";
      return;
    }

    const transport = window.BP_AI?.getAiTransport?.() || "hosted";
    const hosted = window.BP_AI?.getHostedPath?.() || "";
    const proxy = window.BP_AI?.getAiProxyUrl?.() || "";
    const hasKey = Boolean(window.BP_AI?.getOpenAiKey?.()?.trim());
    const model = window.BP_AI?.getOpenAiModel?.() || "";
    const origin = (() => {
      try {
        return window.location.origin;
      } catch {
        return "";
      }
    })();

    chatSub.textContent = `DEBUG AI • transport: ${transport} • hosted: ${hosted} • proxy: ${proxy} • key: ${
      hasKey ? "po" : "jo"
    } • model: ${model || "(default)"} • origin: ${origin}`;
  };

  const ensureAiSettingsUi = () => {
    if (!form) return;

    const existing = modal.querySelector("[data-ai-settings]");
    if (!isAiDebugEnabled()) {
      existing?.remove();
      return;
    }

    if (existing) return;

    const wrap = document.createElement("details");
    wrap.className = "ai-settings";
    wrap.setAttribute("data-ai-settings", "true");
    wrap.innerHTML = `
      <summary>Konfigurimi i AI (debug)</summary>
      <div class="ai-settings__grid">
        <label class="ai-label">
          Transporti
          <select class="ai-select" data-ai-field="transport">
            <option value="hosted">Hosted (PHP në të njëjtin domain — Hostinger)</option>
            <option value="proxy">Proxy lokal</option>
            <option value="browser">Direkt në shfletues (OpenAI key)</option>
          </select>
        </label>

        <label class="ai-label">
          Hosted path ose URL e plotë
          <input class="ai-input" data-ai-field="hosted" type="text" spellcheck="false" />
        </label>

        <label class="ai-label">
          Proxy URL
          <input class="ai-input" data-ai-field="proxy" type="text" spellcheck="false" />
        </label>

        <label class="ai-label">
          OpenAI API key (ruhet lokalisht)
          <input class="ai-input" data-ai-field="key" type="password" autocomplete="off" />
        </label>

        <label class="ai-label">
          Model
          <input class="ai-input" data-ai-field="model" type="text" spellcheck="false" />
        </label>

        <div class="ai-settings__actions">
          <button class="btn btn--ghost btn--small" type="button" data-ai-save>Ruaj</button>
          <button class="btn btn--ghost btn--small" type="button" data-ai-clear>Pastro çelësin</button>
        </div>

        <div class="ai-help">
          Për vizitorët: nuk duhet asgjë këtu. Për zhvillim: përdorni hosted endpoint në domain, ose proxy lokal.
        </div>
      </div>
    `;

    form.insertAdjacentElement("afterend", wrap);

    const transportSel = wrap.querySelector('[data-ai-field="transport"]');
    const hostedInp = wrap.querySelector('[data-ai-field="hosted"]');
    const proxyInp = wrap.querySelector('[data-ai-field="proxy"]');
    const keyInp = wrap.querySelector('[data-ai-field="key"]');
    const modelInp = wrap.querySelector('[data-ai-field="model"]');

    const load = () => {
      transportSel.value = window.BP_AI?.getAiTransport?.() || "hosted";
      hostedInp.value = window.BP_AI?.getHostedPath?.() || "";
      proxyInp.value = window.BP_AI?.getAiProxyUrl?.() || "";
      keyInp.value = window.BP_AI?.getOpenAiKey?.() || "";
      modelInp.value = window.BP_AI?.getOpenAiModel?.() || "";
    };

    const save = () => {
      window.BP_AI?.setAiTransport?.(transportSel.value);
      window.BP_AI?.setHostedPath?.(hostedInp.value.trim());
      window.BP_AI?.setAiProxyUrl?.(proxyInp.value.trim());
      window.BP_AI?.setOpenAiKey?.(keyInp.value.trim());
      window.BP_AI?.setOpenAiModel?.(modelInp.value.trim());
      refreshChatSub();
      toast("AI", "Konfigurimi u ruajt.");
    };

    wrap.querySelector("[data-ai-save]")?.addEventListener("click", save);
    wrap.querySelector("[data-ai-clear]")?.addEventListener("click", () => {
      keyInp.value = "";
      window.BP_AI?.setOpenAiKey?.("");
      refreshChatSub();
      toast("AI", "Çelësi u pastrua.");
    });

    wrap.addEventListener("toggle", () => {
      if (wrap.open) load();
    });

    load();
  };

  const open = () => {
    modal.setAttribute("aria-hidden", "false");
    ensureAiSettingsUi();
    refreshChatSub();
    setTimeout(() => input?.focus(), 0);
  };
  const close = () => {
    modal.setAttribute("aria-hidden", "true");
  };

  openBtns.forEach((b) => b.addEventListener("click", open));
  closeBtns.forEach((b) => b.addEventListener("click", close));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  const appendTyping = () => {
    const el = document.createElement("div");
    el.className = "bubble bubble--typing";
    el.setAttribute("aria-live", "polite");
    el.innerHTML = `
      <span class="typing" aria-hidden="true">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </span>
      <span class="typing-text">Duke përgatitur përgjigjen…</span>
    `;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    return el;
  };

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!input || !chat) return;
    const msg = input.value.trim();
    if (!msg) return;

    const you = document.createElement("div");
    you.className = "bubble bubble--you";
    you.textContent = msg;
    chat.appendChild(you);

    if (!window.BP_AI?.askPharmacistAi) {
      const reply = document.createElement("div");
      reply.className = "bubble bubble--error";
      reply.textContent =
        "Asistenti AI nuk është i ngarkuar. Rifreskoni faqen ose kontrolloni skedarin ai-client.js.";
      chat.appendChild(reply);
      chat.scrollTop = chat.scrollHeight;
      input.value = "";
      return;
    }

    submitBtn && (submitBtn.disabled = true);
    input.disabled = true;
    const thinking = appendTyping();

    try {
      const aiText = await window.BP_AI.askPharmacistAi({
        userMessage: msg,
        storeHoursText: statusText(new Date()),
      });
      thinking.remove();
      const reply = document.createElement("div");
      reply.className = "bubble bubble--them";
      reply.innerHTML = `${escapeHtml(aiText).replaceAll("\n", "<br />")}`;
      chat.appendChild(reply);
    } catch (err) {
      thinking.remove();
      const reply = document.createElement("div");
      reply.className = "bubble bubble--error";
      const debug = isAiDebugEnabled();
      const msg = (() => {
        if (!(err instanceof Error)) return "S’u mor dot përgjigje nga asistenti.";
        if (debug) {
          return `S’u mor dot përgjigje nga AI: ${err.message}\n\nDEBUG:\n- Hosted: ${window.BP_AI?.getHostedPath?.()}\n- Transport: ${window.BP_AI?.getAiTransport?.()}\n- Proxy: ${window.BP_AI?.getAiProxyUrl?.()}`;
        }
        return "Na vjen keq — për momentin nuk kemi informacion të mjaftueshëm për këtë pyetje. Ju lutemi na telefononi (+383 45 777 333) ose na vizitoni në farmaci, dhe ne ju ndihmojmë menjëherë.";
      })();
      reply.innerHTML = escapeHtml(msg).replaceAll("\n", "<br />");
      chat.appendChild(reply);
    } finally {
      submitBtn && (submitBtn.disabled = false);
      input.disabled = false;
      chat.scrollTop = chat.scrollHeight;
      input.value = "";
      input.focus();
    }
  });
}

function init() {
  highlightToday();
  setOpenStatus();
  setLocalTime();
  setupHeaderElevation();
  setupMobileMenu();
  setupParallax();
  setupActions();
  setupChat();

  setInterval(() => {
    setOpenStatus();
    setLocalTime();
  }, 20_000);
}

document.addEventListener("DOMContentLoaded", init);
