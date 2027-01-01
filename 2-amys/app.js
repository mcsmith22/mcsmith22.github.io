(function () {
  "use strict";

  var STORE = "two-amys-v1";
  var DEFAULT_STATE = {
    checks: {},
    cheese: "purist",     // "purist" | "blend"
    crostini: "v1",       // "v1" | "v2" | "both" (tabs show v1 or v2; shop supports v1/v2/both)
    crostiniTab: "v1",    // "v1" | "v2"
    creami: "1",          // "1" | "1.5" | "2"
    swirlOpen: false,
    shopDishes: {
      eggs: true,
      suppli: true,
      meatballs: true,
      pizza: true,
      crostini: true,
      creami: true
    }
  };

  var state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  try {
    var raw = localStorage.getItem(STORE);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state = Object.assign(state, parsed);
        if (!state.checks || typeof state.checks !== "object") state.checks = {};
        if (!state.shopDishes || typeof state.shopDishes !== "object") {
          state.shopDishes = Object.assign({}, DEFAULT_STATE.shopDishes);
        }
      }
    }
  } catch (e) {}

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  /* --------------------------------------------------------------
   * Ninja Creami Exact Scaling Table (1x / 1.5x / 2x)
   * -------------------------------------------------------------- */
  var CREAMI_SCALE = {
    "1": {
      yieldLabel: "1 Standard Pint (16 oz · ~1¾ cups base)",
      blueberries: "6 oz (~1¼ cups)",
      sugarRed: "2½ tbsp (32g)",
      lemonJuice: "1½ tsp",
      saltRed: "tiny pinch",
      milk: "¾ cup (180ml)",
      cream: "½ cup (120ml)",
      yolk: "1 large",
      sugarCust: "¼ cup (50g)",
      saltCust: "⅛ tsp",
      vanilla: "¼ tsp",
      chocolate: "1½ oz (42g)",
      coconutOil: "¾ tsp",
      respinMilk: "1 tbsp",
      shopBlueberries: "6 oz (~1¼ cups)",
      shopChoc: "1½ oz (42g)",
      shopCoconut: "¾ tsp",
      shopMilk: "¾ cup (180ml) + 1 tbsp re-spin",
      shopCream: "½ cup (120ml)"
    },
    "1.5": {
      yieldLabel: "1 Deluxe Pint (24 oz · ~2⅝ cups base)",
      blueberries: "9 oz (~1⅞ cups)",
      sugarRed: "3¾ tbsp (48g)",
      lemonJuice: "2¼ tsp",
      saltRed: "small pinch",
      milk: "1⅛ cups (270ml)",
      cream: "¾ cup (180ml)",
      yolk: "1–2 large (1½ yolks)",
      sugarCust: "6 tbsp (75g)",
      saltCust: "scant ¼ tsp",
      vanilla: "⅜ tsp",
      chocolate: "2¼ oz (63g)",
      coconutOil: "1⅛ tsp",
      respinMilk: "1½ tbsp",
      shopBlueberries: "9 oz (~1⅞ cups)",
      shopChoc: "2¼ oz (63g)",
      shopCoconut: "1⅛ tsp",
      shopMilk: "1⅛ cups (270ml) + 1½ tbsp re-spin",
      shopCream: "¾ cup (180ml)"
    },
    "2": {
      yieldLabel: "2 Standard Pints (32 oz total · ~3½ cups base)",
      blueberries: "12 oz (~2½ cups)",
      sugarRed: "5 tbsp (64g)",
      lemonJuice: "1 tbsp (3 tsp)",
      saltRed: "2 tiny pinches",
      milk: "1½ cups (360ml)",
      cream: "1 cup (240ml)",
      yolk: "2 large",
      sugarCust: "½ cup (100g)",
      saltCust: "¼ tsp",
      vanilla: "½ tsp",
      chocolate: "3 oz (84g)",
      coconutOil: "1½ tsp",
      respinMilk: "2 tbsp (1 tbsp/pint)",
      shopBlueberries: "12 oz (~2½ cups)",
      shopChoc: "3 oz (84g)",
      shopCoconut: "1½ tsp",
      shopMilk: "1½ cups (360ml) + 2 tbsp re-spin",
      shopCream: "1 cup (240ml)"
    }
  };

  /* --------------------------------------------------------------
   * Consolidated Shopping List Data (Cross-Checked to All 6 Recipes)
   * -------------------------------------------------------------- */
  var DISH_LABELS = {
    eggs: "Eggs",
    suppli: "Supplì",
    meatballs: "Meatballs",
    pizza: "Pizza",
    crostini: "Crostini",
    creami: "Creami"
  };

  function buildShoppingCategories() {
    var cs = CREAMI_SCALE[state.creami] || CREAMI_SCALE["1"];
    var cm = state.crostini; // "v1" | "v2" | "both"
    var useV1 = cm === "v1" || cm === "both";
    var useV2 = cm === "v2" || cm === "both";
    var purist = state.cheese === "purist";

    var items = [
      // PRODUCE
      { id: "sh-lemons", cat: "Produce", text: "Lemons (3–4 medium — juice & zest)", dishes: ["eggs", "crostini", "creami"] },
      { id: "sh-parsley", cat: "Produce", text: "Flat-leaf parsley (2 bunches — 1½ cups leaves + garnishes)", dishes: ["eggs", "meatballs", "crostini"], note: function () { return useV1 ? "includes V1 rillettes" : ""; } },
      { id: "sh-chives", cat: "Produce", text: "Fresh chives (1–2 bunches)", dishes: ["eggs", "crostini"] },
      { id: "sh-basil", cat: "Produce", text: "Fresh basil (1 sprig for tomato sauce)", dishes: ["meatballs"] },
      { id: "sh-garlic", cat: "Produce", text: "Garlic (1 head — 4–5 cloves total)", dishes: ["eggs", "suppli", "meatballs"] },
      { id: "sh-onion", cat: "Produce", text: "Yellow onion (1 small)", dishes: ["suppli"] },
      { id: "sh-mushrooms", cat: "Produce", text: "Cremini, maitake, or oyster mushrooms (6–8 oz)", dishes: ["pizza"] },
      { id: "sh-thyme", cat: "Produce", text: "Fresh thyme (optional, for mushrooms)", dishes: ["pizza"] },
      { id: "sh-cucumber", cat: "Produce", text: "½ English cucumber or 2 Persian cucumbers", dishes: ["crostini"], when: useV2 },
      { id: "sh-dill", cat: "Produce", text: "Fresh dill fronds (optional garnish)", dishes: ["crostini"], when: useV2 },
      { id: "sh-blueberries", cat: "Produce", text: "Blueberries — frozen wild Maine best (" + cs.shopBlueberries + ")", dishes: ["creami"] },

      // DAIRY & CHEESE
      { id: "sh-eggs", cat: "Dairy & Cheese", text: "Large eggs (2 dozen — up to ~20 used incl. yolks & breading)", dishes: ["eggs", "suppli", "meatballs", "creami"] },
      { id: "sh-butter", cat: "Dairy & Cheese", text: useV1 ? "Unsalted butter (3 tbsp Supplì) + cultured unsalted butter (2 tbsp V1, or crème fraîche)" : "Unsalted butter (3 tbsp)", dishes: useV1 ? ["suppli", "crostini"] : ["suppli"] },
      { id: "sh-milk", cat: "Dairy & Cheese", text: "Whole milk (" + (state.shopDishes.meatballs && state.shopDishes.creami ? "⅓–½ cup + " + cs.shopMilk : state.shopDishes.creami ? cs.shopMilk : "⅓–½ cup") + ")", dishes: ["meatballs", "creami"] },
      { id: "sh-cream", cat: "Dairy & Cheese", text: "Heavy whipping cream (" + (useV2 && state.shopDishes.crostini ? cs.shopCream + " Creami + 3 tbsp V2 (or crème fraîche)" : cs.shopCream) + ")", dishes: useV2 ? ["creami", "crostini"] : ["creami"] },
      { id: "sh-grana", cat: "Dairy & Cheese", text: "Grana Padano or Parmigiano-Reggiano wedge (~8–10 oz to freshly grate)", dishes: ["suppli", "meatballs", "pizza"] },
      { id: "sh-fior", cat: "Dairy & Cheese", text: "Fresh mozzarella / fior di latte (" + (purist ? "6–8 oz Supplì + 12–16 oz Pizza, 100% drained" : "6–8 oz Supplì + ~9–11 oz Pizza, drained") + ")", dishes: ["suppli", "pizza"] },
      { id: "sh-lmm", cat: "Dairy & Cheese", text: "Whole-milk low-moisture mozzarella block (4–5 oz — solid deli block, never pre-shredded)", dishes: ["pizza"], when: !purist },
      { id: "sh-ricotta", cat: "Dairy & Cheese", text: "Whole sheep's-milk ricotta (¾ cup, drained)", dishes: ["crostini"], when: useV1 },
      { id: "sh-goat", cat: "Dairy & Cheese", text: "Soft fresh goat cheese / chèvre (6 oz)", dishes: ["crostini"], when: useV2 },

      // MEAT & SEAFOOD
      { id: "sh-pork", cat: "Meat & Seafood", text: "Ground pork (½ lb)", dishes: ["meatballs"] },
      { id: "sh-beef", cat: "Meat & Seafood", text: "80/20 ground beef chuck (½ lb)", dishes: ["meatballs"] },
      { id: "sh-pep", cat: "Meat & Seafood", text: "Natural-casing stick pepperoni (Ezzo, Margherita, or Hormel Cup & Crisp) or salame piccante (~5–6 oz)", dishes: ["pizza"] },
      { id: "sh-hotsalmon", cat: "Meat & Seafood", text: "Hot-smoked salmon, flaky kippered style (8 oz — or skin-on fillet if BGE smoking)", dishes: ["crostini"], when: useV1 },
      { id: "sh-coldsalmon", cat: "Meat & Seafood", text: "Cold-smoked salmon, Scottish or Nova style (6–8 oz thinly sliced)", dishes: ["crostini"], when: useV2 },
      { id: "sh-anchovy", cat: "Meat & Seafood", text: "Oil-packed anchovy fillets (12 fillets / ~1 2-oz tin)", dishes: ["eggs"] },

      // BAKERY & DRY GOODS
      { id: "sh-00", cat: "Bakery & Dry Goods", text: "Italian Tipo 00 flour — Caputo Pizzeria Blue or Red (360g)", dishes: ["pizza"] },
      { id: "sh-breadflour", cat: "Bakery & Dry Goods", text: "Bread flour — e.g., King Arthur (120g)", dishes: ["pizza"] },
      { id: "sh-ap", cat: "Bakery & Dry Goods", text: "All-purpose flour (½ cup for breading)", dishes: ["suppli"] },
      { id: "sh-yeast", cat: "Bakery & Dry Goods", text: "Instant dry yeast (1.2g / scant ⅜ tsp)", dishes: ["pizza"] },
      { id: "sh-rice", cat: "Bakery & Dry Goods", text: "Arborio or Carnaroli rice (1½ cups / 300g)", dishes: ["suppli"] },
      { id: "sh-finecrumbs", cat: "Bakery & Dry Goods", text: "Fine plain Italian-style breadcrumbs (1½ cups — avoid chunky panko)", dishes: ["suppli"] },
      { id: "sh-rusticbread", cat: "Bakery & Dry Goods", text: "Day-old rustic white bread (1 cup fresh crumbs + charred slices for serving)", dishes: ["meatballs"] },
      { id: "sh-durum", cat: "Bakery & Dry Goods", text: "Crusty semolina or durum sourdough loaf (for crostini)", dishes: ["crostini"] },
      { id: "sh-sanmarzano", cat: "Bakery & Dry Goods", text: "Whole peeled San Marzano tomatoes, DOP or Bianco DiNapoli (2 × 28 oz cans — pizza + meatballs/supplì)", dishes: ["suppli", "meatballs", "pizza"] },
      { id: "sh-stock", cat: "Bakery & Dry Goods", text: "Vegetable stock (3½–4 cups / 1 quart)", dishes: ["suppli"] },
      { id: "sh-sugar", cat: "Bakery & Dry Goods", text: "Granulated sugar (" + cs.sugarRed + " + " + cs.sugarCust + " Creami" + (useV1 ? " + 2 tbsp jelly" : "") + (useV2 ? " + ½ tsp cucumbers" : "") + ")", dishes: ["crostini", "creami"] },
      { id: "sh-gelatin", cat: "Bakery & Dry Goods", text: "Unflavored powdered gelatin (1 tsp / ~½ envelope)", dishes: ["crostini"], when: useV1 },
      { id: "sh-choc", cat: "Bakery & Dry Goods", text: "60%–70% bittersweet chocolate bar — Guittard, Valrhona, or Lindt (" + cs.shopChoc + ", not chips)", dishes: ["creami"] },

      // OILS, CONDIMENTS, SPICES & WINE
      { id: "sh-mildev", cat: "Oils, Condiments, Spices & Wine", text: "Mild olive oil — NOT peppery EVOO (1½ cups for emulsion)", dishes: ["eggs"] },
      { id: "sh-evoo", cat: "Oils, Condiments, Spices & Wine", text: "Good extra-virgin olive oil (green sauce, risotto, sauce, pizza finish, crostini)", dishes: ["eggs", "suppli", "meatballs", "pizza", "crostini"] },
      { id: "sh-fryoil", cat: "Oils, Condiments, Spices & Wine", text: "Neutral frying oil — canola or peanut (for frying supplì)", dishes: ["suppli"] },
      { id: "sh-coconut", cat: "Oils, Condiments, Spices & Wine", text: "Refined coconut oil (" + cs.shopCoconut + ")", dishes: ["creami"] },
      { id: "sh-whitewine", cat: "Oils, Condiments, Spices & Wine", text: "Dry white wine (½ cup)", dishes: ["suppli"] },
      { id: "sh-moscato", cat: "Oils, Condiments, Spices & Wine", text: "Moscato d'Asti or lightly sweet floral white wine (1 cup)", dishes: ["crostini"], when: useV1 },
      { id: "sh-vinegar", cat: "Oils, Condiments, Spices & Wine", text: "White wine or champagne vinegar (1 tbsp)", dishes: ["crostini"], when: useV2 },
      { id: "sh-drymust", cat: "Oils, Condiments, Spices & Wine", text: "Dry mustard — Colman's (1 tbsp)", dishes: ["eggs"] },
      { id: "sh-curry", cat: "Oils, Condiments, Spices & Wine", text: "Curry powder (½ tsp)", dishes: ["eggs"] },
      { id: "sh-grainmust", cat: "Oils, Condiments, Spices & Wine", text: "Coarse-grain mustard (1 tsp)", dishes: ["eggs"] },
      { id: "sh-capers", cat: "Oils, Condiments, Spices & Wine", text: "Capers, drained (1 tbsp + optional garnish)", dishes: useV2 ? ["eggs", "crostini"] : ["eggs"] },
      { id: "sh-pickle", cat: "Oils, Condiments, Spices & Wine", text: "Dill pickle (2 tbsp finely chopped)", dishes: ["eggs"] },
      { id: "sh-vanilla", cat: "Oils, Condiments, Spices & Wine", text: "Pure vanilla extract (" + cs.vanilla + ", optional)", dishes: ["creami"] },
      { id: "sh-nutmeg", cat: "Oils, Condiments, Spices & Wine", text: "Whole nutmeg (optional pinch)", dishes: ["meatballs"] },
      { id: "sh-salt", cat: "Oils, Condiments, Spices & Wine", text: "Kosher salt, fine sea salt, flaky sea salt & black pepper", dishes: ["eggs", "suppli", "meatballs", "pizza", "crostini", "creami"] }
    ];

    var catOrder = [
      "Produce",
      "Dairy & Cheese",
      "Meat & Seafood",
      "Bakery & Dry Goods",
      "Oils, Condiments, Spices & Wine"
    ];

    var grouped = {};
    catOrder.forEach(function (c) { grouped[c] = []; });

    items.forEach(function (it) {
      if (it.when === false) return;
      var activeDishes = it.dishes.filter(function (d) { return !!state.shopDishes[d]; });
      if (activeDishes.length === 0) return;
      grouped[it.cat].push({
        id: it.id,
        text: it.text,
        sources: activeDishes.map(function (d) { return DISH_LABELS[d]; })
      });
    });

    return catOrder.map(function (c) {
      return { name: c, items: grouped[c] };
    }).filter(function (g) { return g.items.length > 0; });
  }

  /* --------------------------------------------------------------
   * Render Shopping List
   * -------------------------------------------------------------- */
  function renderShoppingList() {
    var container = document.getElementById("shop-list");
    if (!container) return;

    var groups = buildShoppingCategories();
    if (groups.length === 0) {
      container.innerHTML = '<p class="shop-empty">Select at least one dish above to build your shopping list.</p>';
      updateShopCount(0, 0);
      return;
    }

    var html = "";
    var total = 0;
    var checked = 0;

    groups.forEach(function (g) {
      html += '<div class="shop-cat"><h3>' + g.name + '</h3><ul class="check-list">';
      g.items.forEach(function (it) {
        total++;
        var isChecked = !!state.checks[it.id];
        if (isChecked) checked++;
        var badges = it.sources.length <= 3
          ? it.sources.map(function (s) { return '<span class="item-src">' + s + '</span>'; }).join("")
          : '<span class="item-src">Multiple</span>';
        html += '<li><label><input type="checkbox" data-shop-k="' + it.id + '"' + (isChecked ? ' checked' : '') + '>' +
                '<span>' + escapeHtml(it.text) + badges + '</span></label></li>';
      });
      html += '</ul></div>';
    });

    container.innerHTML = html;
    updateShopCount(checked, total);

    container.querySelectorAll('input[data-shop-k]').forEach(function (cb) {
      cb.addEventListener("change", function () {
        state.checks[cb.dataset.shopK] = cb.checked;
        save();
        var all = container.querySelectorAll('input[data-shop-k]');
        var doneCount = 0;
        all.forEach(function (x) { if (x.checked) doneCount++; });
        updateShopCount(doneCount, all.length);
      });
    });
  }

  function updateShopCount(done, total) {
    var el = document.getElementById("shop-count");
    if (el) el.innerHTML = "<strong>" + done + " / " + total + "</strong> items checked";
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* --------------------------------------------------------------
   * Apply Interactive Toggles (Cheese, Crostini, Creami, Filters)
   * -------------------------------------------------------------- */
  function applyCheese() {
    var isPurist = state.cheese === "purist";
    document.querySelectorAll("[data-cheese]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cheese === state.cheese));
    });
    var puristEl = document.getElementById("cheese-purist");
    var blendEl = document.getElementById("cheese-blend");
    var badgeEl = document.getElementById("pizza-cheese-badge");
    if (puristEl) puristEl.classList.toggle("hidden", !isPurist);
    if (blendEl) blendEl.classList.toggle("hidden", isPurist);
    if (badgeEl) badgeEl.textContent = isPurist ? "100% Fior di Latte" : "70/30 Blend";
  }

  function applyCrostini() {
    var showV1 = state.crostiniTab === "v1";
    document.querySelectorAll("[data-crostini-tab]").forEach(function (b) {
      var active = b.dataset.crostiniTab === state.crostiniTab;
      b.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-crostini-shop]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.crostiniShop === state.crostini));
    });
    var p1 = document.getElementById("crostini-v1");
    var p2 = document.getElementById("crostini-v2");
    if (p1) p1.classList.toggle("hidden", !showV1);
    if (p2) p2.classList.toggle("hidden", showV1);
  }

  function applyCreami() {
    var cs = CREAMI_SCALE[state.creami] || CREAMI_SCALE["1"];
    document.querySelectorAll("[data-creami]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.creami === state.creami));
    });
    document.querySelectorAll("[data-scale]").forEach(function (el) {
      var key = el.dataset.scale;
      if (cs[key]) el.textContent = cs[key];
    });
    var swirlBtn = document.getElementById("swirl-btn");
    var swirlBody = document.getElementById("swirl-body");
    if (swirlBtn && swirlBody) {
      swirlBtn.setAttribute("aria-expanded", String(!!state.swirlOpen));
      swirlBtn.textContent = state.swirlOpen ? "Hide Variation" : "Show Variation";
      swirlBody.classList.toggle("hidden", !state.swirlOpen);
    }
  }

  function applyShopFilters() {
    document.querySelectorAll("[data-filter-dish]").forEach(function (b) {
      var key = b.dataset.filterDish;
      b.setAttribute("aria-pressed", String(!!state.shopDishes[key]));
    });
  }

  /* --------------------------------------------------------------
   * Persistent Static Checkboxes & Overall Progress Bar
   * -------------------------------------------------------------- */
  var staticChecks = document.querySelectorAll('input[type="checkbox"][data-k]');

  function updateGlobalProgress() {
    var done = 0;
    staticChecks.forEach(function (cb) {
      var tl = cb.closest(".tl-item");
      if (tl) tl.classList.toggle("is-checked", cb.checked);
      if (cb.checked) done++;
    });
    var txt = document.getElementById("global-progress");
    var fill = document.getElementById("progress-fill");
    var pct = staticChecks.length ? Math.round((done / staticChecks.length) * 100) : 0;
    if (txt) txt.innerHTML = "<strong>" + done + " / " + staticChecks.length + "</strong> recipe &amp; timeline checks";
    if (fill) fill.style.width = pct + "%";
  }

  staticChecks.forEach(function (cb) {
    if (state.checks[cb.dataset.k]) cb.checked = true;
    cb.addEventListener("change", function () {
      state.checks[cb.dataset.k] = cb.checked;
      save();
      updateGlobalProgress();
    });
  });

  /* --------------------------------------------------------------
   * Wire Toggle Buttons
   * -------------------------------------------------------------- */
  document.querySelectorAll("[data-cheese]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.cheese = b.dataset.cheese;
      save();
      applyCheese();
      renderShoppingList();
    });
  });

  document.querySelectorAll("[data-crostini-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.crostiniTab = b.dataset.crostiniTab;
      if (state.crostini !== "both") state.crostini = state.crostiniTab;
      save();
      applyCrostini();
      renderShoppingList();
    });
  });

  document.querySelectorAll("[data-crostini-shop]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.crostini = b.dataset.crostiniShop;
      if (state.crostini === "v1" || state.crostini === "v2") {
        state.crostiniTab = state.crostini;
      }
      save();
      applyCrostini();
      renderShoppingList();
    });
  });

  document.querySelectorAll("[data-creami]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.creami = b.dataset.creami;
      save();
      applyCreami();
      renderShoppingList();
    });
  });

  var swirlBtn = document.getElementById("swirl-btn");
  if (swirlBtn) {
    swirlBtn.addEventListener("click", function () {
      state.swirlOpen = !state.swirlOpen;
      save();
      applyCreami();
    });
  }

  document.querySelectorAll("[data-filter-dish]").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.dataset.filterDish;
      state.shopDishes[k] = !state.shopDishes[k];
      save();
      applyShopFilters();
      renderShoppingList();
    });
  });

  /* --------------------------------------------------------------
   * Reset Progress
   * -------------------------------------------------------------- */
  function handleReset() {
    if (!confirm("Reset all checked ingredients, steps, timeline milestones, and shopping items?")) return;
    state.checks = {};
    staticChecks.forEach(function (cb) { cb.checked = false; });
    save();
    updateGlobalProgress();
    renderShoppingList();
  }
  var resetTop = document.getElementById("reset-top");
  var resetBot = document.getElementById("reset-bottom");
  if (resetTop) resetTop.addEventListener("click", handleReset);
  if (resetBot) resetBot.addEventListener("click", handleReset);

  /* --------------------------------------------------------------
   * Screen Wake Lock ("Cook Mode")
   * -------------------------------------------------------------- */
  var wakeBtn = document.getElementById("wake-btn");
  var wakeLock = null;
  if (wakeBtn) {
    wakeBtn.addEventListener("click", async function () {
      if (!("wakeLock" in navigator)) {
        wakeBtn.innerHTML = '<span class="dot"></span>Cook Mode N/A';
        wakeBtn.disabled = true;
        return;
      }
      try {
        if (wakeLock) {
          await wakeLock.release();
          wakeLock = null;
          wakeBtn.setAttribute("aria-pressed", "false");
          wakeBtn.innerHTML = '<span class="dot"></span>Cook Mode';
        } else {
          wakeLock = await navigator.wakeLock.request("screen");
          wakeBtn.setAttribute("aria-pressed", "true");
          wakeBtn.innerHTML = '<span class="dot"></span>Screen Awake';
          wakeLock.addEventListener("release", function () {
            wakeLock = null;
            wakeBtn.setAttribute("aria-pressed", "false");
            wakeBtn.innerHTML = '<span class="dot"></span>Cook Mode';
          });
        }
      } catch (e) {
        wakeBtn.setAttribute("aria-pressed", "false");
        wakeBtn.innerHTML = '<span class="dot"></span>Cook Mode';
      }
    });

    document.addEventListener("visibilitychange", async function () {
      if (document.visibilityState === "visible" && wakeBtn.getAttribute("aria-pressed") === "true" && !wakeLock && "wakeLock" in navigator) {
        try { wakeLock = await navigator.wakeLock.request("screen"); } catch (e) {}
      }
    });
  }

  /* --------------------------------------------------------------
   * Built-in Kitchen Timers
   * -------------------------------------------------------------- */
  var bar = document.getElementById("timer-bar");
  var lbl = document.getElementById("tb-label");
  var timeEl = document.getElementById("tb-time");
  var toggleBtn = document.getElementById("tb-toggle");
  var stopBtn = document.getElementById("tb-stop");
  var interval = null, remaining = 0, running = false, endAt = 0;

  function fmt(s) {
    s = Math.max(0, Math.ceil(s));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function chime() {
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.28, 0.56].forEach(function (off) {
        var osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 880;
        g.gain.setValueAtTime(0.001, ctx.currentTime + off);
        g.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + off + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + off + 0.24);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(ctx.currentTime + off);
        osc.stop(ctx.currentTime + off + 0.26);
      });
    } catch (e) {}
  }

  function tick() {
    remaining = (endAt - Date.now()) / 1000;
    if (remaining <= 0) {
      clearInterval(interval);
      interval = null;
      running = false;
      remaining = 0;
      timeEl.textContent = "DONE!";
      bar.classList.add("ringing");
      toggleBtn.style.display = "none";
      chime();
      if (navigator.vibrate) navigator.vibrate([220, 100, 220, 100, 220]);
      return;
    }
    timeEl.textContent = fmt(remaining);
  }

  document.querySelectorAll(".timer-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (interval) clearInterval(interval);
      lbl.textContent = btn.dataset.label;
      remaining = Number(btn.dataset.sec);
      endAt = Date.now() + remaining * 1000;
      running = true;
      bar.classList.remove("ringing");
      toggleBtn.style.display = "";
      toggleBtn.textContent = "Pause";
      timeEl.textContent = fmt(remaining);
      bar.classList.add("visible");
      interval = setInterval(tick, 250);
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      if (running) {
        clearInterval(interval);
        interval = null;
        remaining = Math.max(0, (endAt - Date.now()) / 1000);
        running = false;
        toggleBtn.textContent = "Resume";
      } else {
        endAt = Date.now() + remaining * 1000;
        running = true;
        toggleBtn.textContent = "Pause";
        interval = setInterval(tick, 250);
      }
    });
  }

  if (stopBtn) {
    stopBtn.addEventListener("click", function () {
      if (interval) clearInterval(interval);
      interval = null;
      running = false;
      remaining = 0;
      bar.classList.remove("visible", "ringing");
      toggleBtn.style.display = "";
    });
  }

  /* Initial Render */
  applyCheese();
  applyCrostini();
  applyCreami();
  applyShopFilters();
  renderShoppingList();
  updateGlobalProgress();
})();
