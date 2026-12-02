(() => {
  const domain = "arohana.nz";
  const hostname = window.location.hostname;
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  if ((hostname !== domain && hostname !== `www.${domain}`) ||
      path !== "/") return;

  const measurementId = "G-Z5NFFLNE92";
  const preferenceKey = "arohana.nz-analytics";
  const disableKey = `ga-disable-${measurementId}`;
  const aiSources = new Map([
    ["chatgpt.com", "chatgpt.com"],
    ["chat.openai.com", "chatgpt.com"],
    ["chatgpt", "chatgpt.com"],
    ["perplexity.ai", "perplexity.ai"],
    ["perplexity", "perplexity.ai"],
    ["claude.ai", "claude.ai"],
    ["claude", "claude.ai"],
    ["gemini.google.com", "gemini.google.com"],
    ["gemini", "gemini.google.com"],
    ["copilot.microsoft.com", "copilot.microsoft.com"],
    ["copilot", "copilot.microsoft.com"],
  ]);
  let tagLoaded = false;
  let choice;
  let gtag;
  try {
    choice = localStorage.getItem(preferenceKey);
  } catch {
    // The preference still applies for this page if storage is unavailable.
  }

  function enableAnalytics() {
    window[disableKey] = false;
    if (tagLoaded) {
      gtag("consent", "update", { analytics_storage: "granted" });
      return;
    }
    tagLoaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag = function () { window.dataLayer.push(arguments); };
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("js", new Date());
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const url = new URL(window.location.href);
    const sourceTag = url.searchParams.get("utm_source");
    const source = sourceTag?.trim().toLowerCase() || referrer?.hostname;
    const aiSource = aiSources.get(source?.replace(/^www\./, ""));
    if (aiSource) {
      // The stream's automatic page view can read the browser URL before tag configuration.
      const interest = url.searchParams.get("interest");
      url.search = "";
      url.searchParams.set("utm_source", aiSource);
      url.searchParams.set("utm_medium", "referral");
      if (interest === "ai-receptionist" || interest === "website-security") {
        url.searchParams.set("interest", interest);
      }
      window.history.replaceState(window.history.state, "", url);
    }

    gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: domain,
      page_location: aiSource ? url.href : `https://${domain}${path === "/" ? path : `${path}/`}`,
      page_referrer: referrer?.origin || "",
      ...(aiSource && { campaign_source: aiSource, campaign_medium: "referral" }),
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.referrerPolicy = "origin";
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(tag);
  }

  function disableAnalytics() {
    window[disableKey] = true;
    if (tagLoaded) gtag("consent", "update", { analytics_storage: "denied" });
    for (const cookie of ["_ga", `_ga_${measurementId.slice(2)}`]) {
      document.cookie = `${cookie}=; Max-Age=0; Path=/; Domain=${domain}; Secure`;
    }
  }

  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  styles.href = "/analytics.css";
  document.head.append(styles);

  const panel = document.createElement("aside");
  panel.className = "im-analytics-panel";
  panel.setAttribute("aria-label", "Website analytics");
  panel.innerHTML = `
    <p><strong>Help us make this site a little better.</strong><br>
      With your OK, we’ll use optional analytics cookies to see what’s useful and make it easier to find music and booking details.
      <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">Learn more</a>.
    </p>
    <div>
      <button type="button" data-choice="allow">Allow analytics</button>
      <button type="button" data-choice="decline">Decline</button>
    </div>`;
  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "im-analytics-settings";
  settings.textContent = "Analytics settings";
  const footer = document.querySelector("footer");
  (footer && !footer.closest("#root") ? footer : document.body).append(settings);
  document.body.append(panel);
  panel.hidden = Boolean(choice);

  settings.onclick = () => {
    panel.hidden = false;
    panel.querySelector("button").focus();
  };
  panel.onclick = (event) => {
    const selected = event.target.dataset.choice;
    if (!selected) return;
    choice = selected;
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      // Continue with the visitor's choice for this page.
    }
    if (choice === "allow") enableAnalytics();
    else disableAnalytics();
    panel.hidden = true;
    settings.focus({ preventScroll: true });
  };

  if (choice === "allow") enableAnalytics();
  document.addEventListener("click", (event) => {
    if (event.target.closest('a[href^="mailto:info@arohana.nz"]')) {
      document.dispatchEvent(new Event("site:enquiry"));
    }
  });
  document.addEventListener("site:enquiry", () => {
    if (choice === "allow") gtag("event", "booking_intent");
  });
})();
