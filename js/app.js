(() => {
  "use strict";

  const DIMS = [
    ["story", "Story", "The writing, the twists, whether the plot holds"],
    ["starPower", "Star Power", "Cast, performances, and what the production put on screen"],
    ["making", "Making", "Direction, craft, technique, technology"],
    ["feels", "Feels", "How hard it hits — laughs, tears, goosebumps"],
    ["soul", "Soul", "The message, the values, what stays with you"],
    ["sound", "Sound", "Songs and background score"],
    ["frames", "Frames", "Cinematography, locations, production design"],
    ["grip", "Grip", "Whether it ever sags"],
    ["repeat", "Repeat Value", "Worth a second watch"],
    ["landing", "Landing", "The ending, and whether it earns it"]
  ];

  // Demo film: K.G.F: Chapter 2 — deliberately spread qualities so re-weighting visibly moves the answer.
  const FILM = { story: 5, starPower: 8, making: 9, feels: 5, soul: 2, sound: 7, frames: 9, grip: 9, repeat: 6, landing: 8 };

  const SITUATIONS = [
    { id: "solo-deep", label: "Solo · deep", name: "a solo deep watch", up: ["story", "making", "repeat", "landing"], down: ["starPower", "sound"],
      text: "Story, Making, Repeat Value and Landing count double; Star Power and Sound count less." },
    { id: "solo-bg", label: "Solo · background", name: "a background watch", up: ["grip", "starPower"], down: ["story", "making", "landing"],
      text: "Grip and Star Power count double; Story, Making and Landing count less." },
    { id: "couple", label: "Couple", name: "date night", up: ["feels", "sound", "frames"], down: ["story", "landing"],
      text: "Feels, Sound and Frames count double; Story and Landing count less." },
    { id: "family", label: "Family", name: "family night", up: ["soul", "feels", "sound"], down: ["story", "grip"],
      text: "Soul, Feels and Sound count double; Story and Grip count less." },
    { id: "parents", label: "Parents", name: "watching with parents", up: ["soul", "starPower", "sound"], down: ["feels", "story"],
      text: "Soul, Star Power and Sound count double; Feels and Story count less." },
    { id: "kids", label: "Kids", name: "kids", up: ["soul", "sound", "frames"], down: ["story", "feels"],
      text: "Soul, Sound and Frames count double; Story and Feels count less." },
    { id: "boys", label: "Friends · boys’", name: "boys’ night", up: ["grip", "making", "landing"], down: ["soul", "frames"],
      text: "Grip, Making and Landing count double; Soul and Frames count less." },
    { id: "girls", label: "Friends · girls’", name: "girls’ night", up: ["feels", "starPower", "sound"], down: ["grip", "making"],
      text: "Feels, Star Power and Sound count double; Grip and Making count less." },
    { id: "mixed", label: "Mixed group", name: "a mixed group", up: ["grip", "feels"], down: ["story"],
      text: "Grip and Feels count double; Story counts less." }
  ];

  const STAR_PATH = "M12 1.9l3.09 6.26 6.91.99-5 4.87 1.18 6.88L12 17.64l-6.18 3.26L7 14.02l-5-4.87 6.91-.99z";

  function sitDef(id) {
    return SITUATIONS.find((s) => s.id === id) || SITUATIONS[3];
  }

  function weight(id, key) {
    const s = sitDef(id);
    if (s.up.includes(key)) return 1.8;
    if (s.down.includes(key)) return 0.5;
    return 1;
  }

  function scoreFor(id) {
    let num = 0, den = 0;
    DIMS.forEach(([k]) => {
      const w = weight(id, k);
      num += FILM[k] * w;
      den += w;
    });
    return num / den;
  }

  class TenStarRow {
    constructor(root) {
      this.root = root;
      this.situationRow = root.querySelector("#situation-row");
      this.starsRow = root.querySelector("#stars-row");
      this.glossaryGrid = root.querySelector("#glossary-grid");
      this.scoreNumberEl = root.querySelector("#score-number");
      this.scoreCaptionEl = root.querySelector("#score-caption");
      this.starsExplainerEl = root.querySelector("#stars-explainer");

      this.sit = "family";
      this.shown = scoreFor(this.sit);
      this.filled = false;
      this.raf = null;
      this.snapTimer = null;
      this.fillTimer = null;

      this.buildStatic();
      this.render();

      this.fillTimer = setTimeout(() => {
        this.filled = true;
        this.render();
      }, 350);
    }

    buildStatic() {
      this.situationRow.innerHTML = "";
      this.chipEls = {};
      SITUATIONS.forEach((s) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "situation-chip";
        if (s.id === this.sit) btn.classList.add("is-active");
        btn.textContent = s.label;
        btn.setAttribute("aria-pressed", String(s.id === this.sit));
        btn.addEventListener("click", () => this.pick(s.id));
        this.chipEls[s.id] = btn;
        this.situationRow.appendChild(btn);
      });

      this.starsRow.innerHTML = "";
      this.starCells = DIMS.map(([key, name]) => {
        const cell = document.createElement("div");
        cell.className = "star-cell";
        cell.innerHTML =
          '<div class="star-icon-wrap">' +
            '<svg viewBox="0 0 24 24"><path d="' + STAR_PATH + '" fill="none" stroke="#6B5716" stroke-width="1.1"></path></svg>' +
            '<div class="star-fill-clip"><div class="star-fill-inner"><svg viewBox="0 0 24 24"><path d="' + STAR_PATH + '" fill="#C9A227"></path></svg></div></div>' +
          '</div>' +
          '<div class="star-score"></div>' +
          '<div class="star-label"></div>' +
          '<div class="star-weight"></div>';
        this.starsRow.appendChild(cell);
        return {
          key,
          name,
          fillClip: cell.querySelector(".star-fill-clip"),
          fillPath: cell.querySelector(".star-fill-inner svg path"),
          scoreEl: cell.querySelector(".star-score"),
          labelEl: cell.querySelector(".star-label"),
          weightEl: cell.querySelector(".star-weight")
        };
      });

      this.glossaryGrid.innerHTML = "";
      DIMS.forEach(([, name, desc]) => {
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML =
          '<div class="glossary-name"></div>' +
          '<div class="glossary-desc"></div>';
        item.querySelector(".glossary-name").textContent = name;
        item.querySelector(".glossary-desc").textContent = desc;
        this.glossaryGrid.appendChild(item);
      });
    }

    countTo(target) {
      if (this.raf) cancelAnimationFrame(this.raf);
      if (this.snapTimer) clearTimeout(this.snapTimer);

      const from = this.shown;
      const start = performance.now();
      const dur = 400;

      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        this.shown = from + (target - from) * e;
        this.updateScoreNumber();
        if (p < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);

      // if frames are throttled, snap to the true value anyway
      this.snapTimer = setTimeout(() => {
        if (this.raf) cancelAnimationFrame(this.raf);
        this.shown = target;
        this.updateScoreNumber();
      }, 520);
    }

    pick(id) {
      if (id === this.sit) return;
      this.sit = id;
      Object.entries(this.chipEls).forEach(([sid, el]) => {
        el.classList.toggle("is-active", sid === id);
        el.setAttribute("aria-pressed", String(sid === id));
      });
      this.countTo(scoreFor(id));
      this.renderStars();
      this.renderExplainer();
    }

    updateScoreNumber() {
      this.scoreNumberEl.textContent = this.shown.toFixed(1);
    }

    renderStars() {
      const sit = this.sit;
      const filled = this.filled;
      this.starCells.forEach((cell, i) => {
        const w = weight(sit, cell.key);
        const pct = filled ? FILM[cell.key] * 10 : 0;
        const opacity = filled ? (w === 1.8 ? 1 : w === 0.5 ? 0.5 : 0.8) : 0;
        const fillColor = w === 0.5 ? "#6B5716" : w === 1.8 ? "#F0D284" : "#C9A227";
        const numColor = w === 1.8 ? "#F0D284" : w === 0.5 ? "#6B5716" : "#F2E9D8";
        const labelColor = w === 0.5 ? "#6B5716" : "#9A8B77";
        const weightColor = w === 1.8 ? "#C4204F" : w === 0.5 ? "#6B5716" : "#221A0D";
        const weightLabel = w === 1.8 ? "×1.8" : w === 0.5 ? "×0.5" : "×1";

        cell.fillClip.style.transitionDelay = (i * 60) + "ms";
        cell.fillClip.style.width = pct + "%";
        cell.fillClip.style.opacity = String(opacity);
        cell.fillPath.setAttribute("fill", fillColor);
        cell.scoreEl.textContent = FILM[cell.key].toFixed(0);
        cell.scoreEl.style.color = numColor;
        cell.labelEl.textContent = cell.name;
        cell.labelEl.style.color = labelColor;
        cell.weightEl.textContent = weightLabel;
        cell.weightEl.style.color = weightColor;
      });
    }

    renderExplainer() {
      const def = sitDef(this.sit);
      this.scoreCaptionEl.textContent = "Scored for " + def.name + ".";
      this.starsExplainerEl.textContent = def.text;
    }

    render() {
      this.updateScoreNumber();
      this.renderStars();
      this.renderExplainer();
    }

    destroy() {
      if (this.raf) cancelAnimationFrame(this.raf);
      if (this.snapTimer) clearTimeout(this.snapTimer);
      if (this.fillTimer) clearTimeout(this.fillTimer);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    new TenStarRow(document);
  });
})();
