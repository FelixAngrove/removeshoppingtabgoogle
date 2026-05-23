(function () {
  const HIDDEN_CLASS = "remove-google-shopping-tab-hidden";
  const STYLE_ID = "remove-google-shopping-tab-style";
  const SHOPPING_SELECTORS = [
    "a[href*='tbm=shop']",
    "a[href*='udm=28']",
    "a[role='tab']",
    "#hdtb a",
    "div[role='navigation'] a"
  ].join(",");

  let observer = null;
  let applyTimer = null;

  injectStyle();
  removeShoppingTabs();
  startObserver();

  function startObserver() {
    if (observer) {
      return;
    }

    observer = new MutationObserver(scheduleRemove);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function scheduleRemove() {
    window.clearTimeout(applyTimer);
    applyTimer = window.setTimeout(removeShoppingTabs, 100);
  }

  function removeShoppingTabs() {
    document.querySelectorAll(SHOPPING_SELECTORS).forEach((element) => {
      if (isShoppingTab(element)) {
        getHideTarget(element).classList.add(HIDDEN_CLASS);
      }
    });
  }

  function isShoppingTab(element) {
    return getLabel(element) === "shopping" || hrefTargetsShopping(element);
  }

  function hrefTargetsShopping(element) {
    let url;
    try {
      url = new URL(element.href, window.location.href);
    } catch (error) {
      return false;
    }

    return url.searchParams.get("tbm") === "shop" || url.searchParams.get("udm") === "28";
  }

  function getLabel(element) {
    const ariaLabel = element.getAttribute("aria-label") || "";
    const rawLabel = ariaLabel || element.textContent || "";

    return rawLabel
      .replace(/^Search for\s+/i, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function getHideTarget(element) {
    return element.closest("div[role='listitem']") || element.closest("div[role='none']") || element;
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `.${HIDDEN_CLASS} { display: none !important; }`;
    document.documentElement.append(style);
  }
})();
