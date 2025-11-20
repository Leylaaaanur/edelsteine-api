// URL zu deiner JSON-Datei auf GitHub Pages
const apiURL = "http:localhost:3000/api/edelsteine";

// Container für die Edelsteine
const mainContainer = document.querySelector("main");
const searchInput = document.getElementById("search");
const noResults = document.getElementById("noResults");

// --------------------------------------------------------
// Hilfsfunktionen
// --------------------------------------------------------

// Levenshtein-Distanz (Fuzzy Search)
function levenshtein(a, b) {
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j - 1] === b[i - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[b.length][a.length];
}

// String normalisieren
function normalizeStr(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

// Fuzzy-Match
function isFuzzyMatch(text, search) {
  if (!search) return true;
  text = normalizeStr(text);
  search = normalizeStr(search);
  return text.includes(search) || levenshtein(text, search) <= 2;
}

// --------------------------------------------------------
// Farbgruppen definieren
// --------------------------------------------------------
const colorGroups = {
  grün: ["grün", "dunkelgrün", "blaugrün", "labradoritartig"],
  blau: ["blau", "hellblau", "dunkelblau"],
  lila: ["lila", "violett", "lavendel"],
  rot: ["rot", "rosa", "rosarot", "blutrot", "herz-jaspis"],
  gelb: ["gelb", "golden", "gold"],
  braun: [
    "braun",
    "mookait",
    "oligoklas",
    "mikroklin",
    "albit",
    "verschiedene kristalle",
  ],
  schwarz: [
    "schwarz",
    "dunkelgrau",
    "grau",
    "silber",
    "bronzefarben",
    "dalmatiner",
  ],
  weiß: ["weiß", "schneeweiß", "milchig", "klar", "hell", "dalmatiner"],
  bunt: ["bunt", "mehrfarbig"],
};

// Mappt originale Farben auf Gruppen
function mapToColorGroups(colors) {
  const mapped = new Set();
  colors.forEach((c) => {
    const lower = c.toLowerCase();
    for (const group in colorGroups) {
      if (colorGroups[group].includes(lower)) {
        mapped.add(group);
      }
    }
  });
  return Array.from(mapped);
}

// --------------------------------------------------------
// Karten erstellen
// --------------------------------------------------------
function createCard(edelstein) {
  const card = document.createElement("div");
  card.className = "card";
  card.dataset.rarity = edelstein.rarity;
  card.dataset.colors = mapToColorGroups(edelstein.color).join(",");

  const image = document.createElement("img");
  image.src = `img/edelstein_${edelstein.id}.png`;
  image.alt = edelstein.name;

  const title = document.createElement("h2");
  title.textContent = edelstein.name;

  const properties = document.createElement("p");
  properties.className = "properties";
  properties.textContent = edelstein.properties;

  const factsList = document.createElement("dl");
  const facts = [
    { label: "Rarität", value: edelstein.rarity },
    { label: "Farbe", value: edelstein.color.join(", ") },
    { label: "Herkunft", value: edelstein.origin },
  ];

  facts.forEach((fact) => {
    const factDiv = document.createElement("div");
    factDiv.className = "facts";
    const dt = document.createElement("dt");
    dt.textContent = fact.label;
    const dd = document.createElement("dd");
    dd.textContent = fact.value;
    factDiv.appendChild(dt);
    factDiv.appendChild(dd);
    factsList.appendChild(factDiv);
  });

  card.appendChild(image);
  card.appendChild(title);
  card.appendChild(properties);
  card.appendChild(factsList);

  return card;
}

// --------------------------------------------------------
// Farben aus JSON dynamisch laden
// --------------------------------------------------------
function loadColors(edelsteine) {
  const colorBox = document.getElementById("colorFilters");
  colorBox.innerHTML = "";
  Object.keys(colorGroups).forEach((group) => {
    const label = document.createElement("label");
    label.innerHTML = `<input type="checkbox" value="${group}"> ${group}`;
    colorBox.appendChild(label);
  });
}

// --------------------------------------------------------
// Filter anwenden
// --------------------------------------------------------
function applyFilters() {
  const cards = document.querySelectorAll(".card");
  const searchValue = searchInput.value.trim();

  const selectedRarity = Array.from(
    document.querySelectorAll("#rarityFilters input:checked")
  ).map((c) => c.value);

  const selectedColors = Array.from(
    document.querySelectorAll("#colorFilters input:checked")
  ).map((c) => c.value.toLowerCase());

  let visibleCount = 0;

  cards.forEach((card) => {
    const title = card.querySelector("h2").textContent;
    const rarity = card.dataset.rarity;
    const colors = card.dataset.colors.split(",");

    const matchesSearch = isFuzzyMatch(title, searchValue);
    const matchesRarity =
      selectedRarity.length === 0 || selectedRarity.includes(rarity);
    const matchesColor =
      selectedColors.length === 0 ||
      colors.some((c) => selectedColors.includes(c.trim().toLowerCase()));

    if (matchesSearch && matchesRarity && matchesColor) {
      card.style.display = "";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  noResults.style.display = visibleCount === 0 ? "block" : "none";
}

// --------------------------------------------------------
// Edelsteine laden und Event Listener setzen
// --------------------------------------------------------
async function fetchAndDisplayEdelsteine() {
  try {
    const response = await fetch(apiURL);
    if (!response.ok)
      throw new Error("Fehler beim Abrufen der Edelsteine-Daten");

    const edelsteine = await response.json();
    mainContainer.innerHTML = "";
    edelsteine.forEach((e) => mainContainer.appendChild(createCard(e)));
    loadColors(edelsteine);

    searchInput.addEventListener("input", applyFilters);

    // Filter Listener
    document.addEventListener("change", (e) => {
      if (e.target.closest(".dropdown")) applyFilters();
    });

    // Dropdown öffnen/schließen
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation(); // verhindert direktes Schließen
        btn.parentElement.classList.toggle("open");
      });
    });

    // Klick außerhalb schließt alle Dropdowns
    document.addEventListener("click", () => {
      document.querySelectorAll(".filter-group.open").forEach((group) => {
        group.classList.remove("open");
      });
    });
  } catch (error) {
    console.error(error);
    mainContainer.innerHTML =
      '<p class="error">Die Edelsteine konnten nicht geladen werden.</p>';
    noResults.style.display = "none";
  }
}

// --------------------------------------------------------
// Filter zurücksetzen
// --------------------------------------------------------
const resetBtn = document.getElementById("resetFilters");
if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    document
      .querySelectorAll("#rarityFilters input, #colorFilters input")
      .forEach((cb) => (cb.checked = false));
    applyFilters();
  });
}

// --------------------------------------------------------
// Init
// --------------------------------------------------------
document.addEventListener("DOMContentLoaded", fetchAndDisplayEdelsteine);

// Nach oben scrollen
const backToTopBtn = document.getElementById("backToTop");

// Button anzeigen, wenn etwas gescrollt wurde
window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    backToTopBtn.style.display = "block";
  } else {
    backToTopBtn.style.display = "none";
  }
});

// Smooth scroll nach oben
backToTopBtn.addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
