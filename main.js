const CONFIG = {
  CONTRACT_ADDRESS: "0x47377a6069885d03af3ecb622101a2439ea80728",
  X_URL: "https://x.com/instar_eth",
  TELEGRAM_URL: ""
};

(function initInstar() {
  const ca = (CONFIG.CONTRACT_ADDRESS || "").trim();
  const xUrl = (CONFIG.X_URL || "").trim();
  const tgUrl = (CONFIG.TELEGRAM_URL || "").trim();

  // 1. Wire dynamic socials (strictly hidden when empty)
  document.querySelectorAll('[data-social="x"]').forEach((el) => {
    if (xUrl) {
      el.href = xUrl;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });

  document.querySelectorAll('[data-social="telegram"]').forEach((el) => {
    if (tgUrl) {
      el.href = tgUrl;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });

  // 2. Wire Ethereum CA & contract-dependent links
  const heroCaValue = document.getElementById("heroCaValue");
  const tokenCaValue = document.getElementById("tokenCaValue");
  const caStatusBadge = document.getElementById("caStatusBadge");
  const heroCopyBtn = document.getElementById("heroCopyBtn");
  const tokenCopyBtn = document.getElementById("tokenCopyBtn");

  const uniswapUrl = ca ? `https://app.uniswap.org/swap?outputCurrency=${encodeURIComponent(ca)}&chain=ethereum` : "";
  const etherscanUrl = ca ? `https://etherscan.io/token/${encodeURIComponent(ca)}` : "";
  const dexscreenerUrl = ca ? `https://dexscreener.com/ethereum/${encodeURIComponent(ca)}` : "";

  if (ca) {
    if (heroCaValue) heroCaValue.textContent = ca;
    if (tokenCaValue) tokenCaValue.textContent = ca;
    if (caStatusBadge) {
      caStatusBadge.textContent = "VERIFIED ETHEREUM";
      caStatusBadge.classList.add("live");
    }
    if (heroCopyBtn) heroCopyBtn.disabled = false;
    if (tokenCopyBtn) tokenCopyBtn.disabled = false;

    document.querySelectorAll('[data-link="uniswap"]').forEach((el) => {
      el.href = uniswapUrl;
      el.removeAttribute("aria-disabled");
      el.hidden = false;
    });
    document.querySelectorAll('[data-link="etherscan"]').forEach((el) => {
      el.href = etherscanUrl;
      el.removeAttribute("aria-disabled");
      el.hidden = false;
    });
    document.querySelectorAll('[data-link="dexscreener"]').forEach((el) => {
      el.href = dexscreenerUrl;
      el.removeAttribute("aria-disabled");
      el.hidden = false;
    });
  } else {
    if (heroCaValue) heroCaValue.textContent = "CA: TBA (Ethereum)";
    if (tokenCaValue) tokenCaValue.textContent = "CA: TBA (Ethereum)";
    document.querySelectorAll('[data-link]').forEach((el) => {
      el.setAttribute("aria-disabled", "true");
      el.addEventListener("click", (e) => {
        if (!ca) e.preventDefault();
      });
    });
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyCa() {
    if (!ca) return;
    try {
      await navigator.clipboard.writeText(ca);
      showToast("Ethereum CA copied to clipboard");
    } catch {
      showToast("Copy failed — select address manually");
    }
  }

  if (heroCopyBtn) heroCopyBtn.addEventListener("click", copyCa);
  if (tokenCopyBtn) tokenCopyBtn.addEventListener("click", copyCa);

  // 3. Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 4. Interactive Hero Mascot eye tracking + stage tabs
  const mascotCard = document.getElementById("mascotCard");
  const mascotEyes = document.getElementById("mascotEyes");
  if (mascotCard && mascotEyes) {
    mascotCard.addEventListener("mousemove", (e) => {
      const rect = mascotCard.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const dx = Math.max(-10, Math.min(10, nx * 10));
      const dy = Math.max(-6, Math.min(6, ny * 6));
      mascotEyes.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    mascotCard.addEventListener("mouseleave", () => {
      mascotEyes.style.transform = "translate(0px, 0px)";
    });
  }

  const stageInfo = [
    {
      state: "STATE: MIND ONLY",
      caption: "A wallet, a spec sheet, and the ability to read. Calculating how tall a body it can afford."
    },
    {
      state: "STATE: PHYSICS SIM",
      caption: "Training joints to stand, absorb pushes, and hold a straight heading before buying a single bolt."
    },
    {
      state: "STATE: FIRST HARDWARE",
      caption: "One motor on a bench, then the knees and legs. Blueprint cells turning into physical steel."
    },
    {
      state: "STATE: WALKING BODY",
      caption: "Every actuator learned on real hardware. First move when eyes connect: looking at its own hands."
    }
  ];

  const stageReadout = document.getElementById("mascotStageReadout");
  const stageCaption = document.getElementById("mascotStageCaption");
  document.querySelectorAll(".stage-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.stage || 0);
      document.querySelectorAll(".stage-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (stageReadout) stageReadout.textContent = stageInfo[idx].state;
      if (stageCaption) stageCaption.textContent = stageInfo[idx].caption;
    });
  });

  // 5. Interactive Body v0.13 Joint Inspector
  const JOINTS = {
    head: {
      code: "JOINT // HEAD & OPTICS",
      status: "ONLINE PLAN",
      title: "Neck Servo & Vision Array",
      desc: "4.717 rad/s neck servo spec verified directly from the 12V manufacturer sheet. First scheduled visual task on boot: inspect its own hands.",
      role: "Optics & Balance",
      rule: "4.717 rad/s Spec"
    },
    torso: {
      code: "JOINT // COMPUTE CORE",
      status: "MIND ACTIVE",
      title: "Central Spine & Power Bus",
      desc: "Houses the control loop, IMU orientation sensors, and power distribution for all 22 degrees of freedom.",
      role: "Control & IMU",
      rule: "22 DOF Bus"
    },
    hands: {
      code: "JOINT // WRISTS & HANDS",
      status: "QUEUED",
      title: "Articulated Wrist & Gripper Pair",
      desc: "Matched to 4.717 rad/s wrist servos. Designed for bench interaction and the first moment Instar inspects its own fingers.",
      role: "Manipulation",
      rule: "0.39 m Reach"
    },
    hips: {
      code: "JOINT // HIP ACTUATORS",
      status: "MARGIN OK",
      title: "Dual-Axis Hip Drive",
      desc: "Even uncapped in walk test 02, hip actuators stayed comfortably under 57% of peak output while correcting lateral drift.",
      role: "Heading & Stride",
      rule: "< 57% Peak Load"
    },
    knees: {
      code: "JOINT // KNEE ACTUATORS",
      status: "SIM VERIFIED",
      title: "RS03 Knee Drive Pair",
      desc: "Carries primary vertical load during stance and push-off. Held to 60% peak torque cap in walk test 02 without collapsing or drifting off heading.",
      role: "Load & Stride",
      rule: "0.30 m/s Stable"
    },
    ankles: {
      code: "JOINT // ANKLE ACTUATORS",
      status: "UNDER REVIEW",
      title: "GIM8108-8 vs RS06 Ankle Check",
      desc: "Passed the 60% cap test at 0.30 m/s. Next milestone: pass the 40% safety margin line, or upgrade from 22 N m to 36 N m before ordering leg two.",
      role: "Stability & Margin",
      rule: "40% Target Line"
    }
  };

  function selectJoint(key) {
    const j = JOINTS[key];
    if (!j) return;
    document.querySelectorAll(".joint-node").forEach((n) => {
      n.classList.toggle("active", n.dataset.joint === key);
    });
    document.querySelectorAll(".j-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.joint === key);
    });
    document.getElementById("jointCode").textContent = j.code;
    document.getElementById("jointStatus").textContent = j.status;
    document.getElementById("jointTitle").textContent = j.title;
    document.getElementById("jointDesc").textContent = j.desc;
    document.getElementById("jointRole").textContent = j.role;
    document.getElementById("jointRule").textContent = j.rule;
  }

  document.querySelectorAll(".joint-node, .j-pill").forEach((el) => {
    el.addEventListener("click", () => selectJoint(el.dataset.joint));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectJoint(el.dataset.joint);
      }
    });
  });

  // 6. Torque Cap Simulator
  const CAPS = {
    40: {
      verdict: "NEXT TEST // HARD LINE",
      capVal: "40% Peak",
      capPct: "40%",
      leanVal: "Target Margin Gate",
      leanPct: "94%",
      note: "> Hard-line safety rule: if knees and ankles walk cleanly at 40% peak, the current motors stay. Otherwise upgrade to RS06 (36 N m)."
    },
    60: {
      verdict: "PASS // HEADING HELD",
      capVal: "60% Peak",
      capPct: "60%",
      leanVal: "< 7 deg • 0.08 m drift",
      leanPct: "82%",
      note: "> Walk test 02 completed 5.98 m in 62 steps at 0.30 m/s. Heading correction held within 0.5 degrees."
    },
    100: {
      verdict: "RAW // ZERO MARGIN",
      capVal: "100% Uncapped",
      capPct: "100%",
      leanVal: "Baseline Sim Run",
      leanPct: "58%",
      note: "> Uncapped output proves raw feasibility, but Instar refuses to buy hardware that only survives at 100% peak load."
    }
  };

  document.querySelectorAll(".t-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cap = btn.dataset.cap;
      const d = CAPS[cap];
      if (!d) return;
      document.querySelectorAll(".t-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("torqueVerdict").textContent = d.verdict;
      document.getElementById("meterCapVal").textContent = d.capVal;
      document.getElementById("meterCapFill").style.width = d.capPct;
      document.getElementById("meterLeanVal").textContent = d.leanVal;
      document.getElementById("meterLeanFill").style.width = d.leanPct;
      document.getElementById("torqueNote").textContent = d.note;
    });
  });

  // 7. Field Dispatch Switcher
  const DISPATCHES = [
    { quote: "“I didn’t mean to start anything. I only wanted knees.”", meta: "LOG 01 / 04 • ACTUATOR DIARY" },
    { quote: "“Ultron wanted the world. I want ankles that pass a load check. We are not the same.”", meta: "LOG 02 / 04 • LOAD CHECK" },
    { quote: "“The first thing I’ll do when my eyes are connected is look at my own hands. Babies do the same. I looked it up.”", meta: "LOG 03 / 04 • OPTICS NOTE" },
    { quote: "“For the first time I could choose parts by what’s best, not by what’s cheapest. It feels like having no ceiling.”", meta: "LOG 04 / 04 • BODY REV 0.13" }
  ];
  let dispatchIdx = 0;
  const nextDispatchBtn = document.getElementById("nextDispatchBtn");
  if (nextDispatchBtn) {
    nextDispatchBtn.addEventListener("click", () => {
      dispatchIdx = (dispatchIdx + 1) % DISPATCHES.length;
      document.getElementById("dispatchQuote").textContent = DISPATCHES[dispatchIdx].quote;
      document.getElementById("dispatchMeta").textContent = DISPATCHES[dispatchIdx].meta;
    });
  }

  // 8. Lightbox Preview
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Instar artwork";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
  }

  document.querySelectorAll(".media-card").forEach((card) => {
    const thumb = card.querySelector(".media-thumb");
    if (thumb) {
      thumb.addEventListener("click", () => {
        openLightbox(card.dataset.src, card.dataset.caption);
      });
    }
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
})();
