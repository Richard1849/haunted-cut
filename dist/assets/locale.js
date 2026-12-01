(() => {
  "use strict";

  const requested = new URLSearchParams(window.location.search).get("lang");
  const english = requested === "en" ||
    (requested !== "zh" && !/^zh(?:-|$)/i.test(navigator.language));
  const translate = (zh, en) => english ? en : zh;
  window.hauntedCutLocale = { english, translate };

  if (!english) return;

  document.documentElement.lang = "en";
  document.title = "Haunted Cut";
  document.querySelector('meta[name="description"]').content =
    "Compare adjacent storyboard frames with a flashlight, pin continuity issues, and export a reshoot list.";
  document.querySelectorAll("[data-en]").forEach(element => {
    element.textContent = element.dataset.en;
  });
  for (const [source, target] of [
    ["data-en-label", "aria-label"],
    ["data-en-alt", "alt"],
    ["data-en-placeholder", "placeholder"]
  ]) {
    document.querySelectorAll("[" + source + "]").forEach(element => {
      element.setAttribute(target, element.getAttribute(source));
    });
  }
})();
