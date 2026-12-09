/**
 * Category filter pills for "Featured work".
 * Cards carry data-category="cyber ai fullstack" (space-separated); a pill's
 * data-filter must match one of those tokens, or be "all".
 * The archived-projects accordion hides itself when none of its cards match.
 * Printing always shows every card and opens the accordion, then restores state.
 */
(function () {
  "use strict";

  var LABELS = {
    all: "all categories",
    cyber: "Cybersecurity & InfoSec",
    ai: "AI & Data",
    fullstack: "Full-Stack & Client Work"
  };

  function init() {
    var section = document.getElementById("featured-work");
    if (!section) return;

    var pills = section.querySelectorAll(".filter-pill");
    var cards = section.querySelectorAll(".project-card-academic[data-category]");
    var archive = section.querySelector(".archive-accordion");
    var empty = document.getElementById("featured-empty");
    var status = document.getElementById("filter-status");
    var current = "all";

    function matches(card, filter) {
      if (filter === "all") return true;
      return (" " + card.getAttribute("data-category") + " ").indexOf(" " + filter + " ") !== -1;
    }

    function apply(filter, announce) {
      current = filter;
      var shown = 0;

      cards.forEach(function (card) {
        var ok = matches(card, filter);
        card.hidden = !ok;
        if (ok) shown++;
      });

      if (archive) {
        var anyArchived = Array.prototype.some.call(
          archive.querySelectorAll(".project-card-academic[data-category]"),
          function (card) { return !card.hidden; }
        );
        archive.hidden = !anyArchived;
      }

      if (empty) empty.hidden = shown > 0;

      pills.forEach(function (pill) {
        pill.setAttribute("aria-pressed", pill.getAttribute("data-filter") === filter ? "true" : "false");
      });

      if (announce && status) {
        status.textContent = "Showing " + shown + " project" + (shown === 1 ? "" : "s") + " in " + (LABELS[filter] || filter) + ".";
      }
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        apply(pill.getAttribute("data-filter") || "all", true);
      });
    });

    // Print / "Download Portfolio PDF": include everything, then restore.
    var printState = null;
    window.addEventListener("beforeprint", function () {
      printState = { filter: current, archiveOpen: archive ? archive.open : false };
      apply("all", false);
      if (archive) archive.open = true;
    });
    window.addEventListener("afterprint", function () {
      if (!printState) return;
      if (archive) archive.open = printState.archiveOpen;
      apply(printState.filter, false);
      printState = null;
    });

    apply("all", false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
