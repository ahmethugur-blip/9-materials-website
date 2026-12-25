import { SITE_CONFIG } from "./config.js";

/**
 * 9 MATERIALS — Interactive Application Module
 * Zero external dependencies · Progressive enhancement
 */

/* ==========================================================================
   1. HEADER SCROLL STATE, PROGRESS BAR & ACTIVE SECTION OBSERVER
   ========================================================================== */
const siteHeader = document.getElementById("siteHeader");
const scrollProgress = document.getElementById("scrollProgress");
const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));

function updateScrollUI() {
  const scrollY = window.scrollY || window.pageYOffset;
  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", scrollY > 40);
  }
  if (scrollY < 160) {
    navLinks.forEach((link) => link.classList.remove("is-active"));
  }
  if (scrollProgress) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
    scrollProgress.style.width = `${pct.toFixed(2)}%`;
  }
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

const trackedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && trackedSections.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        }
      });
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 }
  );
  trackedSections.forEach((sec) => navObserver.observe(sec));
}

/* ==========================================================================
   2. MOBILE DRAWER
   ========================================================================== */
const menuOpenBtn = document.getElementById("menuOpenBtn");
const menuCloseBtn = document.getElementById("menuCloseBtn");
const mobileDrawer = document.getElementById("mobileDrawer");

function setDrawerOpen(open) {
  if (!mobileDrawer || !menuOpenBtn) return;
  mobileDrawer.classList.toggle("is-open", open);
  mobileDrawer.setAttribute("aria-hidden", String(!open));
  menuOpenBtn.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
}

menuOpenBtn?.addEventListener("click", () => setDrawerOpen(true));
menuCloseBtn?.addEventListener("click", () => setDrawerOpen(false));
mobileDrawer?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setDrawerOpen(false));
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mobileDrawer?.classList.contains("is-open")) {
    setDrawerOpen(false);
  }
});

/* ==========================================================================
   3. SCROLL REVEAL
   ========================================================================== */
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* ==========================================================================
   4. SUBTLE HERO CARBON-MATRIX AMBIENT CANVAS
   ========================================================================== */
const heroCanvas = document.getElementById("heroCanvas");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (heroCanvas && !prefersReducedMotion) {
  const ctx = heroCanvas.getContext("2d");
  let width = 0;
  let height = 0;
  let rafId = null;

  const nodes = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 137.5) % 100) / 100,
    y: ((i * 73.1) % 100) / 100,
    vx: ((i % 2 === 0 ? 1 : -1) * (0.00004 + (i % 5) * 0.000012)),
    vy: ((i % 3 === 0 ? 1 : -1) * (0.00003 + (i % 4) * 0.00001)),
    r: i % 5 === 0 ? 2.4 : 1.5,
    accent: i % 4 === 0,
  }));

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = heroCanvas.clientWidth;
    height = heroCanvas.clientHeight;
    heroCanvas.width = Math.floor(width * dpr);
    heroCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    nodes.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0.03 || n.x > 0.97) n.vx *= -1;
      if (n.y < 0.05 || n.y > 0.95) n.vy *= -1;
    });

    const maxDist = Math.min(width, height) * 0.24;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const ax = a.x * width;
      const ay = a.y * height;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const bx = b.x * width;
        const by = b.y * height;
        const d = Math.hypot(ax - bx, ay - by);
        if (d < maxDist) {
          const alpha = (1 - d / maxDist) * 0.16;
          ctx.strokeStyle = a.accent || b.accent ? `rgba(232, 140, 88, ${alpha})` : `rgba(246, 243, 237, ${alpha * 0.7})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }

      ctx.fillStyle = a.accent ? "rgba(232, 140, 88, 0.7)" : "rgba(246, 243, 237, 0.35)";
      ctx.beginPath();
      ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  drawFrame();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      drawFrame();
    }
  });
}

/* ==========================================================================
   5. INTERACTIVE SUBSTRATE COMPATIBILITY EXPLORER
   ========================================================================== */
const SUBSTRATE_DATA = {
  steel: {
    name: "0.8 mm Steel Sheet",
    badge: "EN 13501-1 A2-s1,d0 Tested",
    badgeClass: "badge-verified",
    guidance:
      "Reference substrate for catalog classification ERA-26-152 / FTST26623. Ensure oil, mill scale, and loose rust are removed; apply an appropriate metal primer where required by the project specification.",
    prep: "PREP: Degreased, clean, dry",
    method: "METHOD: Spray or roller",
  },
  concrete: {
    name: "Concrete",
    badge: "Catalog Surface · Confirm Assembly",
    badgeClass: "badge-copper",
    guidance:
      "Listed in the 9 Materials coating catalog for interior and exterior application. Surface must be sound, dry, and free of laitance or dust; apply a suitable primer on porous or chalking concrete.",
    prep: "PREP: Sound, dry, dust-free",
    method: "METHOD: Roller or airless spray",
  },
  plaster: {
    name: "Plaster",
    badge: "Catalog Surface · Confirm Assembly",
    badgeClass: "badge-copper",
    guidance:
      "Compatible with properly cured, stable mineral or interior plaster surfaces. Remove loose material and seal high-suction substrates with an appropriate primer before coating.",
    prep: "PREP: Cured, clean, primed if porous",
    method: "METHOD: Roller or spray",
  },
  wood: {
    name: "Wood",
    badge: "Catalog Surface · Confirm Assembly",
    badgeClass: "badge-copper",
    guidance:
      "Listed as a catalog application surface. Timber should be clean, dry, and free of wax or flaking coatings. Use a compatible primer and confirm project-specific fire requirements separately from the steel test.",
    prep: "PREP: Dry, sanded, clean",
    method: "METHOD: Roller or spray",
  },
  metal: {
    name: "Metal (General Structural)",
    badge: "Catalog Surface · Verify Thickness",
    badgeClass: "badge-copper",
    guidance:
      "Suitable for prepared ferrous and non-ferrous metal surfaces with an appropriate anti-corrosive or adhesion primer where needed. Note that catalog A2-s1,d0 reporting is specific to the tested 0.8 mm steel sheet.",
    prep: "PREP: Degreased + suitable primer",
    method: "METHOD: Spray or roller",
  },
  drywall: {
    name: "Drywall",
    badge: "Catalog Surface · Confirm Assembly",
    badgeClass: "badge-copper",
    guidance:
      "Apply to clean, dry, dust-free gypsum board joints and surfaces with a compatible primer coat to ensure uniform absorption and film build.",
    prep: "PREP: Clean, primed gypsum board",
    method: "METHOD: Roller or spray",
  },
  brick: {
    name: "Brick",
    badge: "Catalog Surface · Confirm Assembly",
    badgeClass: "badge-copper",
    guidance:
      "Clean, dry, sound masonry listed in the catalog. Porous brick and mortar joints may increase indicative consumption above 1 kg/m²; prime where necessary.",
    prep: "PREP: Brush clean, dry, sound",
    method: "METHOD: Spray or deep-pile roller",
  },
  composite: {
    name: "Fiberglass & Composite",
    badge: "Catalog Surface · Marine Relevant",
    badgeClass: "badge-copper",
    guidance:
      "Listed in the marine catalog for composite and fiberglass structures. Degrease, lightly abrade glossy gelcoat, and use a compatible bonding primer; verify marine class requirements per vessel.",
    prep: "PREP: Degrease, light abrade, prime",
    method: "METHOD: Spray or roller",
  },
};

const substrateChips = document.getElementById("substrateChips");
const subName = document.getElementById("subName");
const subBadge = document.getElementById("subBadge");
const subGuidance = document.getElementById("subGuidance");
const subPrep = document.getElementById("subPrep");
const subMethod = document.getElementById("subMethod");

substrateChips?.addEventListener("click", (e) => {
  const btn = e.target.closest(".substrate-btn");
  if (!btn) return;
  const key = btn.dataset.substrate;
  const info = SUBSTRATE_DATA[key];
  if (!info) return;

  substrateChips.querySelectorAll(".substrate-btn").forEach((b) => {
    b.setAttribute("aria-pressed", String(b === btn));
  });

  if (subName) subName.textContent = info.name;
  if (subBadge) {
    subBadge.textContent = info.badge;
    subBadge.className = `badge ${info.badgeClass}`;
  }
  if (subGuidance) subGuidance.textContent = info.guidance;
  if (subPrep) subPrep.textContent = info.prep;
  if (subMethod) subMethod.textContent = info.method;
});

/* ==========================================================================
   6. INTERACTIVE COVERAGE & PACKAGING ESTIMATOR
   ========================================================================== */
const areaInput = document.getElementById("areaInput");
const areaRange = document.getElementById("areaRange");
const surfaceFactor = document.getElementById("surfaceFactor");
const estKg = document.getElementById("estKg");
const estPails = document.getElementById("estPails");
const applyEstimateBtn = document.getElementById("applyEstimateBtn");

let latestEstimateSummary = "";

function computeEstimate() {
  const rawArea = Number(areaInput?.value) || 0;
  const area = Math.max(10, Math.min(25000, rawArea));
  const rate = Number(surfaceFactor?.value) || 1.0;
  const totalKg = Math.ceil(area * rate);

  // Optimize 20 kg and 10 kg pails to cover >= totalKg cleanly
  const pails20 = Math.floor(totalKg / 20);
  const remainder = totalKg - pails20 * 20;
  let final20 = pails20;
  let final10 = 0;

  if (remainder > 0 && remainder <= 10) {
    final10 = 1;
  } else if (remainder > 10) {
    final20 += 1;
  }

  const pailLabel =
    final20 > 0 && final10 > 0
      ? `${final20}×20 + ${final10}×10`
      : final20 > 0
      ? `${final20} × 20 kg`
      : `${final10} × 10 kg`;

  if (estKg) estKg.textContent = `${totalKg.toLocaleString()} kg`;
  if (estPails) estPails.textContent = pailLabel;

  latestEstimateSummary = `Indicative coating estimate: ${area.toLocaleString()} m² at ${rate.toFixed(
    2
  )} kg/m² ≈ ${totalKg.toLocaleString()} kg (${pailLabel} packaging).`;
}

areaInput?.addEventListener("input", () => {
  if (areaRange) {
    areaRange.value = String(Math.min(5000, Math.max(10, Number(areaInput.value) || 10)));
  }
  computeEstimate();
});

areaRange?.addEventListener("input", () => {
  if (areaInput) areaInput.value = areaRange.value;
  computeEstimate();
});

surfaceFactor?.addEventListener("change", computeEstimate);
computeEstimate();

/* ==========================================================================
   7. INTERACTIVE NANOSCALE TECHNOLOGY EXPLORER (#technology)
   ========================================================================== */
const TECH_META = {
  pore: {
    code: "MODE 01 · PORE CONTROL",
    title: "01 — Pore control",
    desc: "Shapes the internal pore distribution across the mineral base to disrupt conductive heat pathways and target lower thermal conductivity.",
  },
  bonding: {
    code: "MODE 02 · BONDING",
    title: "02 — Bonding",
    desc: "Enhances interfacial adhesion between the engineered matrix and substrate so the protective layer stays anchored in service.",
  },
  reinforce: {
    code: "MODE 03 · REINFORCEMENT",
    title: "03 — Reinforcement",
    desc: "Carbon-based nano additives reinforce the mineral network, supporting surface durability and cohesion over the building's life.",
  },
  heat: {
    code: "MODE 04 · HEAT RESISTANCE",
    title: "04 — Heat resistance",
    desc: "Strengthens the thermal barrier behavior of the finished layer under heat, supporting passive fire-safety performance.",
  },
};

const techAccordion = document.getElementById("techAccordion");
const visActiveCode = document.getElementById("visActiveCode");
const visTitle = document.getElementById("visTitle");
const visDesc = document.getElementById("visDesc");
const svgLayers = document.querySelectorAll("[data-vis-layer]");

function setActiveTech(key) {
  const items = techAccordion?.querySelectorAll(".tech-item") || [];
  items.forEach((item) => {
    const isMatch = item.dataset.techKey === key;
    item.classList.toggle("is-active", isMatch);
    const trigger = item.querySelector(".tech-trigger");
    trigger?.setAttribute("aria-expanded", String(isMatch));
  });

  svgLayers.forEach((layer) => {
    layer.classList.toggle("is-highlighted", layer.dataset.visLayer === key);
  });

  const meta = TECH_META[key];
  if (meta) {
    if (visActiveCode) visActiveCode.textContent = meta.code;
    if (visTitle) visTitle.textContent = meta.title;
    if (visDesc) visDesc.textContent = meta.desc;
  }
}

techAccordion?.addEventListener("click", (e) => {
  const trigger = e.target.closest(".tech-trigger");
  if (!trigger) return;
  const item = trigger.closest(".tech-item");
  if (!item?.dataset.techKey) return;
  setActiveTech(item.dataset.techKey);
});

/* ==========================================================================
   8. INTERACTIVE CIRCULAR MARBLE SLURRY PIPELINE (#circular)
   ========================================================================== */
const PIPELINE_STEPS = [
  {
    stage: "Stage 01 · Direct Wet Intake",
    text: "Instead of dewatering, hauling, and landfilling marble cutting slurry—or burning energy to kiln-dry it into powder—9 Materials introduces the wet mineral slurry directly into formulation.",
  },
  {
    stage: "Stage 02 · Nanoscale Functionalization",
    text: "Carbon-based nano additives are incorporated into the wet mineral slurry, converting inert stone waste into an active fire-resistant and thermally insulating matrix.",
  },
  {
    stage: "Stage 03 · Controlled Mixing",
    text: "Precision mixing calibrates rheology, workability, and substrate adhesion so the roughcast applies reliably on interior and exterior walls for both new build and retrofit.",
  },
  {
    stage: "Stage 04 · Finished Protective Roughcast",
    text: "The result is a durable circular plaster that delivers architectural texture, passive fire protection, and thermal insulation in a single wall application.",
  },
];

const circularPipeline = document.getElementById("circularPipeline");
const pipeDetailStage = document.getElementById("pipeDetailStage");
const pipeDetailText = document.getElementById("pipeDetailText");

circularPipeline?.addEventListener("click", (e) => {
  const btn = e.target.closest(".pipeline-step");
  if (!btn) return;
  const idx = Number(btn.dataset.step);
  const info = PIPELINE_STEPS[idx];
  if (!info) return;

  circularPipeline.querySelectorAll(".pipeline-step").forEach((b) => {
    b.setAttribute("aria-pressed", String(b === btn));
  });

  if (pipeDetailStage) pipeDetailStage.textContent = info.stage;
  if (pipeDetailText) pipeDetailText.textContent = info.text;
});

/* ==========================================================================
   9. CONTACT FORM, PRE-FILL HANDOFFS & INQUIRY BRIEF GENERATOR
   ========================================================================== */
const rolePills = document.getElementById("rolePills");
const roleInput = document.getElementById("roleInput");
const materialSelect = document.getElementById("materialSelect");
const messageInput = document.getElementById("messageInput");
const contactForm = document.getElementById("contactForm");
const formConfirmation = document.getElementById("formConfirmation");
const confirmationTitle = document.getElementById("confirmationTitle");
const confirmationDesc = document.getElementById("confirmationDesc");
const whatsappSendBtn = document.getElementById("whatsappSendBtn");
const submitBtn = document.getElementById("submitBtn");
const submitBtnText = document.getElementById("submitBtnText");
const briefPreview = document.getElementById("briefPreview");
const copyBriefBtn = document.getElementById("copyBriefBtn");

function selectRole(roleName) {
  if (!rolePills || !roleInput) return;
  roleInput.value = roleName;
  rolePills.querySelectorAll(".role-pill").forEach((pill) => {
    pill.setAttribute("aria-pressed", String(pill.dataset.role === roleName));
  });
}

rolePills?.addEventListener("click", (e) => {
  const pill = e.target.closest(".role-pill");
  if (!pill?.dataset.role) return;
  selectRole(pill.dataset.role);
});

// Pre-fill from estimator button
applyEstimateBtn?.addEventListener("click", () => {
  if (materialSelect) materialSelect.value = "Fire-resistant nano coating";
  if (messageInput) {
    const existing = messageInput.value.trim();
    if (!existing.includes("Indicative coating estimate:")) {
      messageInput.value = existing ? `${latestEstimateSummary}\n\n${existing}` : latestEstimateSummary;
    }
  }
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => messageInput?.focus(), 450);
});

// Pre-fill from product / circular links
document.querySelectorAll("[data-prefill-product]").forEach((el) => {
  el.addEventListener("click", () => {
    const prod = el.getAttribute("data-prefill-product");
    if (prod && materialSelect) materialSelect.value = prod;
  });
});

document.querySelectorAll("[data-prefill-role]").forEach((el) => {
  el.addEventListener("click", () => {
    const role = el.getAttribute("data-prefill-role");
    if (role) selectRole(role);
    if (materialSelect) materialSelect.value = "Marble slurry circular partnership";
  });
});

contactForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!contactForm.reportValidity()) return;

  const data = new FormData(contactForm);
  const payload = {
    role: String(data.get("role") || "Specifier / Architect"),
    name: String(data.get("name") || "").trim(),
    email: String(data.get("email") || "").trim(),
    company: String(data.get("company") || "").trim(),
    material: String(data.get("material") || "").trim(),
    message: String(data.get("message") || "").trim(),
    website: String(data.get("website") || "").trim(),
  };

  const summaryLines = [
    `TO: 9 Materials (+90 532 316 14 54)`,
    `ROLE: ${payload.role}`,
    `NAME: ${payload.name}`,
    `EMAIL: ${payload.email}`,
    payload.company ? `COMPANY: ${payload.company}` : null,
    `INTEREST: ${payload.material}`,
    `---`,
    `${payload.message}`,
  ].filter(Boolean);
  const briefText = summaryLines.join("\n");

  if (whatsappSendBtn) {
    const waUrl = `https://wa.me/${SITE_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(briefText)}`;
    whatsappSendBtn.setAttribute("href", waUrl);
  }

  if (submitBtn) submitBtn.disabled = true;
  if (submitBtnText) submitBtnText.textContent = "Sending...";

  let delivered = false;
  let deliveryChannel = "";

  // 1. Try Vercel serverless API (/api/contact) first when available
  if (SITE_CONFIG.CONTACT_API_ENDPOINT) {
    try {
      const resp = await fetch(SITE_CONFIG.CONTACT_API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (resp.ok) {
        const json = await resp.json().catch(() => ({ ok: true }));
        if (json.ok !== false) {
          delivered = true;
          deliveryChannel = "api";
        }
      }
    } catch {
      delivered = false;
    }
  }

  // 2. Fallback to zero-key FormSubmit AJAX email delivery (works on Vercel & GitHub Pages)
  if (!delivered && SITE_CONFIG.FORMSUBMIT_EMAIL) {
    try {
      const formSubmitResp = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(SITE_CONFIG.FORMSUBMIT_EMAIL)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `[9 Materials Inquiry] ${payload.material} — ${payload.name}`,
            _replyto: payload.email,
            _template: "table",
            _captcha: "false",
            _honey: payload.website,
            Role: payload.role,
            Name: payload.name,
            Email: payload.email,
            Company: payload.company || "Not provided",
            Material: payload.material,
            Message: payload.message,
          }),
        }
      );
      if (formSubmitResp.ok) {
        const json = await formSubmitResp.json().catch(() => ({}));
        if (json.success === "true" || json.success === true) {
          delivered = true;
          deliveryChannel = "email";
        }
      }
    } catch {
      delivered = false;
    }
  }

  if (submitBtn) submitBtn.disabled = false;
  if (submitBtnText) submitBtnText.textContent = "Send your message";

  if (briefPreview) briefPreview.textContent = briefText;

  if (delivered) {
    if (confirmationTitle) confirmationTitle.textContent = "Message sent to 9 Materials";
    if (confirmationDesc) {
      confirmationDesc.textContent =
        deliveryChannel === "email"
          ? "Thank you — your project inquiry has been dispatched by email to our team. You can also message us directly on WhatsApp below."
          : "Thank you — your project inquiry was delivered directly to our team. We'll follow up shortly.";
    }
    contactForm.reset();
    selectRole("Specifier / Architect");
  } else {
    if (confirmationTitle) confirmationTitle.textContent = "Inquiry brief ready to send";
    if (confirmationDesc) {
      confirmationDesc.textContent =
        "Could not reach the email relay from this network — send your structured brief directly via WhatsApp (+90 532 316 14 54) or copy it below.";
    }
  }

  formConfirmation?.classList.add("is-visible");
  formConfirmation?.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

copyBriefBtn?.addEventListener("click", async () => {
  if (!briefPreview) return;
  try {
    await navigator.clipboard.writeText(briefPreview.textContent || "");
    const original = copyBriefBtn.textContent;
    copyBriefBtn.textContent = "Copied";
    setTimeout(() => {
      copyBriefBtn.textContent = original;
    }, 1800);
  } catch {
    copyBriefBtn.textContent = "Select & copy below";
  }
});
