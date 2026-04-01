const siteConfig = window.ONION_SITE || {};

const defaultStats = {
  pageViews: 0,
  events: 0,
};

function getStoredStats() {
  try {
    const raw = window.localStorage.getItem("onion-joy-stats");
    if (!raw) {
      return { ...defaultStats };
    }

    return { ...defaultStats, ...JSON.parse(raw) };
  } catch {
    return { ...defaultStats };
  }
}

function storeStats(stats) {
  try {
    window.localStorage.setItem("onion-joy-stats", JSON.stringify(stats));
  } catch {
    // Ignore storage failures in restricted/private browsing contexts.
  }
}

function renderStats(stats) {
  const views = document.getElementById("localViews");
  const events = document.getElementById("localEvents");

  if (views) {
    views.textContent = String(stats.pageViews);
  }

  if (events) {
    events.textContent = String(stats.events);
  }
}

function loadGa4(measurementId) {
  if (!measurementId || window.gtag) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(tag);

  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    page_title: document.title,
    page_path: window.location.pathname,
    send_page_view: false,
  });
}

function createAnalytics() {
  const analyticsConfig = siteConfig.analytics || {};
  const stats = getStoredStats();
  stats.pageViews += 1;
  storeStats(stats);
  renderStats(stats);

  if (analyticsConfig.provider === "ga4" && analyticsConfig.gaMeasurementId) {
    loadGa4(analyticsConfig.gaMeasurementId);
  }

  return {
    page(name) {
      if (window.gtag && analyticsConfig.provider === "ga4" && analyticsConfig.gaMeasurementId) {
        window.gtag("event", name, {
          page_title: document.title,
          page_path: window.location.pathname,
        });
      }
    },
    event(name, params = {}) {
      const nextStats = getStoredStats();
      nextStats.events += 1;
      storeStats(nextStats);
      renderStats(nextStats);

      if (window.gtag && analyticsConfig.provider === "ga4" && analyticsConfig.gaMeasurementId) {
        window.gtag("event", name, params);
      }
    },
  };
}

const analytics = createAnalytics();
analytics.page("page_view");

const moodProfiles = {
  crescents: {
    slow: {
      label: "Slow and ceremonial",
      title: "You are slicing like the soundtrack matters.",
      body: "Crescent cuts at this pace mean soup, stew, or a pan that deserves patience. The onion is becoming atmosphere, not garnish.",
    },
    medium: {
      label: "Measured and confident",
      title: "Dinner is in competent hands.",
      body: "Your knife pace says you respect both flavor and geometry. Expect glossy onions, clean edges, and a meal that tastes more expensive than it is.",
    },
    fast: {
      label: "Quick and swaggering",
      title: "You trust the blade and it shows.",
      body: "These crescents are heading for a hot skillet. There is volume in the room, maybe music, and the onions are going to catch some glorious color.",
    },
  },
  dice: {
    slow: {
      label: "Careful and exact",
      title: "You are building flavor with tweezers-level discipline.",
      body: "Fine dice at a deliberate pace means sauces, soffritto, and detail work. Tiny cuts now, major payoff later.",
    },
    medium: {
      label: "Steady and sharp",
      title: "This is how weeknight precision looks.",
      body: "Your onion cubes are likely even, practical, and quietly excellent. Burgers, stews, and vinaigrettes all approve.",
    },
    fast: {
      label: "Efficient and fearless",
      title: "You are speed-running mise en place.",
      body: "Fast dice says you have a destination. Keep the board clear and the knife sharp, because this energy can either become brilliance or confetti.",
    },
  },
  ribbons: {
    slow: {
      label: "Long-form and luxurious",
      title: "You are cutting for drama, not just utility.",
      body: "Ribbon cuts at this tempo belong to a grill pan, a sandwich tower, or a skillet that plans to make onions visibly seductive.",
    },
    medium: {
      label: "Supple and stylish",
      title: "You are in your bistro era.",
      body: "The ribbons are controlled, soft, and ready to curl beautifully in heat. This is a strong choice for anyone who wants texture with poise.",
    },
    fast: {
      label: "Flashy and loud",
      title: "These onions are entering the pan like a headline.",
      body: "Fast ribbons bring a lot of movement and personality. Keep them broad, keep them even, and let the skillet do the applause.",
    },
  },
};

function paceBucket(value) {
  if (value < 34) {
    return "slow";
  }

  if (value < 68) {
    return "medium";
  }

  return "fast";
}

function updateLab() {
  const selectedStyle = document.querySelector('input[name="cut-style"]:checked');
  const tempo = document.getElementById("tempo");
  const meterFill = document.getElementById("meterFill");
  const tempoLabel = document.getElementById("tempoLabel");
  const moodTitle = document.getElementById("moodTitle");
  const moodBody = document.getElementById("moodBody");

  if (!selectedStyle || !tempo || !meterFill || !tempoLabel || !moodTitle || !moodBody) {
    return;
  }

  const value = Number(tempo.value);
  const bucket = paceBucket(value);
  const profile = moodProfiles[selectedStyle.value][bucket];

  document.documentElement.style.setProperty("--tempo-percent", `${value}%`);
  tempoLabel.textContent = profile.label;
  moodTitle.textContent = profile.title;
  moodBody.textContent = profile.body;
}

function setupLab() {
  const tempo = document.getElementById("tempo");
  const cutInputs = document.querySelectorAll('input[name="cut-style"]');

  if (!tempo || cutInputs.length === 0) {
    return;
  }

  updateLab();

  tempo.addEventListener("input", updateLab);
  tempo.addEventListener("change", () => {
    analytics.event("tempo_changed", {
      value: Number(tempo.value),
    });
  });

  cutInputs.forEach((input) => {
    input.addEventListener("change", () => {
      updateLab();
      analytics.event("cut_style_changed", {
        style: input.value,
      });
    });
  });
}

function setupTrackedLinks() {
  document.querySelectorAll("[data-track]").forEach((node) => {
    node.addEventListener("click", () => {
      analytics.event(node.getAttribute("data-track"));
    });
  });
}

function setupReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
    }
  );

  document.querySelectorAll("[data-reveal]").forEach((node) => {
    observer.observe(node);
  });
}

function setupRepoLink() {
  const link = document.getElementById("repoLink");
  if (!link) {
    return;
  }

  if (siteConfig.repoUrl) {
    link.href = siteConfig.repoUrl;
    link.textContent = "View the source on GitHub";
  }
}

setupLab();
setupTrackedLinks();
setupReveal();
setupRepoLink();
