(function () {
  "use strict";

  var STORE = "two-amys-v4";
  var DEFAULT_STATE = {
    checks: {},
    target: "19:00",
    dough: "rt18",        // "rt18" | "cold"
    cheese: "purist",     // "purist" | "blend"
    creami: "1",          // "1" | "1.5" | "2"
    swirlOpen: false,
    shopDishes: {
      eggs: true,
      suppli: true,
      meatballs: true,
      pizza: true,
      creami: true
    }
  };

  var state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  try {
    var raw = localStorage.getItem(STORE);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state.checks = (parsed.checks && typeof parsed.checks === "object") ? parsed.checks : {};
        state.target = (typeof parsed.target === "string" && /^\d{2}:\d{2}$/.test(parsed.target)) ? parsed.target : "19:00";
        state.dough = parsed.dough === "cold" ? "cold" : "rt18";
        state.cheese = parsed.cheese === "blend" ? "blend" : "purist";
        state.creami = (parsed.creami === "1.5" || parsed.creami === "2") ? parsed.creami : "1";
        state.swirlOpen = !!parsed.swirlOpen;
        if (parsed.shopDishes && typeof parsed.shopDishes === "object") {
          Object.keys(DEFAULT_STATE.shopDishes).forEach(function (k) {
            if (typeof parsed.shopDishes[k] === "boolean") {
              state.shopDishes[k] = parsed.shopDishes[k];
            }
          });
        }
      }
    }
  } catch (e) {}

  /* --------------------------------------------------------------
   * Live Dinner Time Calculator (T-240 .. T+32)
   * -------------------------------------------------------------- */
  function formatClock(hhmm, offsetMin) {
    var parts = (hhmm || "19:00").split(":");
    var base = Number(parts[0]) * 60 + Number(parts[1]);
    var total = ((base + offsetMin) % 1440 + 1440) % 1440;
    var h24 = Math.floor(total / 60);
    var m = total % 60;
    var ampm = h24 >= 12 ? "PM" : "AM";
    var h12 = h24 % 12 || 12;
    return h12 + ":" + String(m).padStart(2, "0") + " " + ampm;
  }

  var dinnerInput = document.getElementById("dinner-time");
  function applyClock() {
    var t = (dinnerInput && dinnerInput.value) ? dinnerInput.value : state.target;
    document.querySelectorAll("[data-offset]").forEach(function (el) {
      el.textContent = formatClock(t, Number(el.dataset.offset));
    });
    document.querySelectorAll("[data-clock-inline]").forEach(function (el) {
      el.textContent = formatClock(t, Number(el.getAttribute("data-clock-inline")));
    });
  }
  if (dinnerInput) {
    dinnerInput.value = state.target;
    dinnerInput.addEventListener("input", function () {
      state.target = dinnerInput.value || "19:00";
      save();
      applyClock();
    });
  }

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
      yolkMin: 1,
      yolkMax: 1,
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
      shopCream: "½ cup (120ml)",
      shopSugarTotal: "¼ cup + 2½ tbsp (82g)"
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
      yolkMin: 1,
      yolkMax: 2,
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
      shopCream: "¾ cup (180ml)",
      shopSugarTotal: "½ cup + 1¾ tbsp (123g)"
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
      yolkMin: 2,
      yolkMax: 2,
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
      shopCream: "1 cup (240ml)",
      shopSugarTotal: "½ cup + 5 tbsp (164g)"
    }
  };

  /* --------------------------------------------------------------
   * Dynamic Shopping List Builder (Exact Quantities Per Active Set)
   * -------------------------------------------------------------- */
  var DISH_LABELS = {
    eggs: "Eggs",
    suppli: "Supplì",
    meatballs: "Meatballs",
    pizza: "Pizza",
    creami: "Creami"
  };

  function buildShoppingCategories() {
    var d = state.shopDishes;
    var cs = CREAMI_SCALE[state.creami] || CREAMI_SCALE["1"];
    var purist = state.cheese === "purist";

    function dynamicItem(id, cat, dishes, buildText) {
      var active = dishes.filter(function (k) { return !!d[k]; });
      if (active.length === 0) return null;
      return {
        id: id,
        cat: cat,
        dishes: dishes,
        active: active,
        text: buildText(active)
      };
    }

    var rawItems = [
      // PRODUCE
      dynamicItem("sh-lemons", "Produce", ["eggs", "creami"], function () {
        if (d.eggs && d.creami) return "Lemons (~2–3 medium — ¼ cup + squeeze Eggs; " + cs.lemonJuice + " Creami)";
        if (d.eggs) return "Lemons (~2 medium — ¼ cup juice + small squeeze)";
        return "Lemon (1 medium — " + cs.lemonJuice + " juice)";
      }),
      dynamicItem("sh-parsley", "Produce", ["eggs", "meatballs"], function () {
        if (d.eggs && d.meatballs) return "Flat-leaf parsley (1–2 bunches — 1½ cups leaves + 2 tbsp)";
        if (d.eggs) return "Flat-leaf parsley (1 large bunch — 1½ cups leaves)";
        return "Flat-leaf parsley (1 small bunch — 2 tbsp chopped)";
      }),
      dynamicItem("sh-chives", "Produce", ["eggs"], function () {
        return "Fresh chives (1 bunch — ½ cup chopped)";
      }),
      dynamicItem("sh-basil", "Produce", ["meatballs"], function () {
        return "Fresh basil (1 small bunch — 1 sprig for tomato sauce)";
      }),
      dynamicItem("sh-garlic", "Produce", ["eggs", "suppli", "meatballs"], function () {
        var min = (d.eggs ? 1 : 0) + (d.suppli ? 1 : 0) + (d.meatballs ? 2 : 0);
        var max = (d.eggs ? 1 : 0) + (d.suppli ? 1 : 0) + (d.meatballs ? 3 : 0);
        var cloves = min === max ? min + (min === 1 ? " clove" : " cloves") : min + "–" + max + " cloves";
        return "Garlic (1 head — " + cloves + " needed)";
      }),
      dynamicItem("sh-onion", "Produce", ["suppli"], function () {
        return "Yellow onion (1 small — ½ minced)";
      }),
      dynamicItem("sh-mushrooms", "Produce", ["pizza"], function () {
        return "Cremini, maitake, or oyster mushrooms (6–8 oz)";
      }),
      dynamicItem("sh-thyme", "Produce", ["pizza"], function () {
        return "Fresh thyme (optional, for mushrooms)";
      }),
      dynamicItem("sh-blueberries", "Produce", ["creami"], function () {
        return "Blueberries — frozen wild Maine best (" + cs.shopBlueberries + ")";
      }),

      // DAIRY & CHEESE
      dynamicItem("sh-eggs", "Dairy & Cheese", ["eggs", "suppli", "meatballs", "creami"], function () {
        var min = (d.eggs ? 14 : 0) + (d.suppli ? 3 : 0) + (d.meatballs ? 1 : 0) + (d.creami ? cs.yolkMin : 0);
        var max = (d.eggs ? 14 : 0) + (d.suppli ? 3 : 0) + (d.meatballs ? 1 : 0) + (d.creami ? cs.yolkMax : 0);
        var count = min === max ? String(min) : min + "–" + max;
        var pack = max <= 6 ? "half-dozen carton" : max <= 12 ? "1 dozen" : max <= 18 ? "18-count carton" : "2 dozen";
        var parts = [];
        if (d.eggs) parts.push("12 boiled + 1 whole + 1 yolk");
        if (d.suppli) parts.push("1 bind + 2 breading");
        if (d.meatballs) parts.push("1 meat");
        if (d.creami) parts.push(cs.yolk + " yolk" + (cs.yolkMax > 1 ? "s" : ""));
        return "Large eggs (" + count + " needed — buy " + pack + ": " + parts.join("; ") + ")";
      }),
      dynamicItem("sh-butter", "Dairy & Cheese", ["suppli"], function () {
        return "Unsalted butter (3 tbsp)";
      }),
      dynamicItem("sh-milk", "Dairy & Cheese", ["meatballs", "creami"], function () {
        if (d.meatballs && d.creami) return "Whole milk (⅓–½ cup meatballs + " + cs.shopMilk + " Creami)";
        if (d.meatballs) return "Whole milk (⅓–½ cup)";
        return "Whole milk (" + cs.shopMilk + ")";
      }),
      dynamicItem("sh-cream", "Dairy & Cheese", ["creami"], function () {
        return "Heavy whipping cream (" + cs.shopCream + ")";
      }),
      dynamicItem("sh-grana", "Dairy & Cheese", ["suppli", "meatballs", "pizza"], function () {
        var parts = [];
        if (d.suppli) parts.push("½ cup Supplì");
        if (d.meatballs) parts.push("½ cup + topping Meatballs");
        if (d.pizza) parts.push("base dusting Pizza");
        var n = (d.suppli ? 1 : 0) + (d.meatballs ? 1 : 0) + (d.pizza ? 1 : 0);
        var size = n === 1 ? (d.pizza ? "~2–3 oz" : "~4 oz") : n === 2 ? "~6–7 oz" : "~8–10 oz";
        return "Grana Padano or Parmigiano-Reggiano wedge (" + size + " to grate: " + parts.join(", ") + ")";
      }),
      dynamicItem("sh-fior", "Dairy & Cheese", ["suppli", "pizza"], function () {
        if (d.suppli && d.pizza) {
          return purist
            ? "Fresh mozzarella / fior di latte (6–8 oz Supplì + 12–16 oz Pizza, 100% drained)"
            : "Fresh mozzarella / fior di latte (6–8 oz Supplì + ~9–11 oz Pizza, drained)";
        }
        if (d.suppli) return "Fresh mozzarella (6–8 oz, drained — or whole-milk low-moisture block)";
        return purist
          ? "Fresh mozzarella / fior di latte (12–16 oz, drained on paper towels)"
          : "Fresh mozzarella / fior di latte (~9–11 oz, drained — 70% of blend)";
      }),
      (d.pizza && !purist) ? dynamicItem("sh-lmm", "Dairy & Cheese", ["pizza"], function () {
        return "Whole-milk low-moisture mozzarella block (4–5 oz — solid deli block, never pre-shredded)";
      }) : null,

      // MEAT & SEAFOOD
      dynamicItem("sh-pork", "Meat & Seafood", ["meatballs"], function () {
        return "Ground pork (½ lb)";
      }),
      dynamicItem("sh-beef", "Meat & Seafood", ["meatballs"], function () {
        return "80/20 ground beef chuck (½ lb)";
      }),
      dynamicItem("sh-pep", "Meat & Seafood", ["pizza"], function () {
        return "Natural-casing stick pepperoni (Ezzo, Margherita, or Hormel Cup & Crisp) or salame piccante (~5–6 oz)";
      }),
      dynamicItem("sh-anchovy", "Meat & Seafood", ["eggs"], function () {
        return "Oil-packed anchovy fillets (12 fillets / ~1 2-oz tin)";
      }),

      // BAKERY & DRY GOODS
      dynamicItem("sh-00", "Bakery & Dry Goods", ["pizza"], function () {
        return "Italian Tipo 00 flour — Caputo Pizzeria Blue or Red (360g)";
      }),
      dynamicItem("sh-breadflour", "Bakery & Dry Goods", ["pizza"], function () {
        return "Bread flour — e.g., King Arthur (120g)";
      }),
      dynamicItem("sh-ap", "Bakery & Dry Goods", ["suppli"], function () {
        return "All-purpose flour (½ cup for breading)";
      }),
      dynamicItem("sh-yeast", "Bakery & Dry Goods", ["pizza"], function () {
        return "Instant dry yeast (1.2g / scant ⅜ tsp)";
      }),
      dynamicItem("sh-rice", "Bakery & Dry Goods", ["suppli"], function () {
        return "Arborio or Carnaroli rice (1½ cups / 300g)";
      }),
      dynamicItem("sh-finecrumbs", "Bakery & Dry Goods", ["suppli"], function () {
        return "Fine plain Italian-style breadcrumbs (1½ cups — avoid chunky panko)";
      }),
      dynamicItem("sh-rusticbread", "Bakery & Dry Goods", ["meatballs"], function () {
        return "Day-old rustic white bread (1 cup fresh crumbs + charred slices for serving)";
      }),
      dynamicItem("sh-sanmarzano", "Bakery & Dry Goods", ["suppli", "meatballs", "pizza"], function () {
        if (d.pizza && (d.suppli || d.meatballs)) {
          var sideParts = [];
          if (d.suppli) sideParts.push("1 cup Supplì");
          if (d.meatballs) sideParts.push("1½ cups Meatballs");
          return "Whole peeled San Marzano tomatoes, DOP or Bianco DiNapoli (2 × 28 oz cans — 1 Pizza + 1 for " + sideParts.join(" & ") + ")";
        }
        if (d.pizza) return "Whole peeled San Marzano tomatoes, DOP or Bianco DiNapoli (1 × 28 oz can — hand-crushed)";
        if (d.suppli && d.meatballs) return "Whole peeled San Marzano tomatoes (1 × 28 oz can — covers 1 cup Supplì + 1½ cups Meatballs)";
        if (d.suppli) return "Crushed San Marzano tomatoes or passata (1 cup needed — 1 can/jar)";
        return "Crushed San Marzano tomatoes (1½ cups needed — 1 × 28 oz can)";
      }),
      dynamicItem("sh-stock", "Bakery & Dry Goods", ["suppli"], function () {
        return "Vegetable stock (3½–4 cups / 1 quart)";
      }),
      dynamicItem("sh-sugar", "Bakery & Dry Goods", ["creami"], function () {
        return "Granulated sugar (" + cs.shopSugarTotal + ")";
      }),
      dynamicItem("sh-choc", "Bakery & Dry Goods", ["creami"], function () {
        return "60%–70% bittersweet chocolate bar — Guittard, Valrhona, or Lindt (" + cs.shopChoc + ", not chips)";
      }),

      // OILS, CONDIMENTS, SPICES & WINE
      dynamicItem("sh-mildev", "Oils, Condiments, Spices & Wine", ["eggs"], function () {
        return "Mild olive oil — NOT peppery EVOO (1½ cups for emulsion)";
      }),
      dynamicItem("sh-evoo", "Oils, Condiments, Spices & Wine", ["eggs", "suppli", "meatballs", "pizza"], function () {
        var parts = [];
        if (d.eggs) parts.push("½ cup green sauce");
        if (d.suppli) parts.push("2 tbsp risotto");
        if (d.meatballs) parts.push("2 tbsp sauce");
        if (d.pizza) parts.push("1 tbsp dough + finishing drizzle");
        return "Good extra-virgin olive oil (" + parts.join(", ") + ")";
      }),
      dynamicItem("sh-fryoil", "Oils, Condiments, Spices & Wine", ["suppli"], function () {
        return "Neutral frying oil — canola or peanut (for deep-frying)";
      }),
      dynamicItem("sh-coconut", "Oils, Condiments, Spices & Wine", ["creami"], function () {
        return "Refined coconut oil (" + cs.shopCoconut + ")";
      }),
      dynamicItem("sh-whitewine", "Oils, Condiments, Spices & Wine", ["suppli"], function () {
        return "Dry white wine (½ cup)";
      }),
      dynamicItem("sh-drymust", "Oils, Condiments, Spices & Wine", ["eggs"], function () {
        return "Dry mustard — Colman's (1 tbsp)";
      }),
      dynamicItem("sh-curry", "Oils, Condiments, Spices & Wine", ["eggs"], function () {
        return "Curry powder (½ tsp)";
      }),
      dynamicItem("sh-grainmust", "Oils, Condiments, Spices & Wine", ["eggs"], function () {
        return "Coarse-grain mustard (1 tsp)";
      }),
      dynamicItem("sh-capers", "Oils, Condiments, Spices & Wine", ["eggs"], function () {
        return "Capers, drained (1 tbsp)";
      }),
      dynamicItem("sh-pickle", "Oils, Condiments, Spices & Wine", ["eggs"], function () {
        return "Dill pickle (2 tbsp finely chopped)";
      }),
      dynamicItem("sh-vanilla", "Oils, Condiments, Spices & Wine", ["creami"], function () {
        return "Pure vanilla extract (" + cs.vanilla + ", optional)";
      }),
      dynamicItem("sh-nutmeg", "Oils, Condiments, Spices & Wine", ["meatballs"], function () {
        return "Whole nutmeg (optional pinch)";
      }),
      dynamicItem("sh-salt", "Oils, Condiments, Spices & Wine", ["eggs", "suppli", "meatballs", "pizza", "creami"], function () {
        var salts = [];
        if (d.eggs || d.meatballs || d.suppli || d.creami) salts.push("kosher salt");
        if (d.pizza || d.creami) salts.push("fine sea salt");
        if (d.suppli || d.pizza) salts.push("flaky sea salt");
        if (d.suppli || d.meatballs) salts.push("black pepper");
        return capitalize(salts.join(", "));
      })
    ].filter(Boolean);

    var catOrder = [
      "Produce",
      "Dairy & Cheese",
      "Meat & Seafood",
      "Bakery & Dry Goods",
      "Oils, Condiments, Spices & Wine"
    ];

    var grouped = {};
    catOrder.forEach(function (c) { grouped[c] = []; });

    rawItems.forEach(function (it) {
      grouped[it.cat].push({
        id: it.id,
        text: it.text,
        sources: it.active.map(function (k) { return DISH_LABELS[k]; })
      });
    });

    return catOrder.map(function (c) {
      return { name: c, items: grouped[c] };
    }).filter(function (g) { return g.items.length > 0; });
  }

  function capitalize(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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

  /* --------------------------------------------------------------
   * Apply Interactive Toggles (Cheese, Creami, Filters)
   * -------------------------------------------------------------- */
  function applyDough() {
    var isRt = state.dough === "rt18";
    document.querySelectorAll("[data-dough]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.dough === state.dough));
    });
    var noteRt = document.getElementById("dough-note-rt18");
    var noteCold = document.getElementById("dough-note-cold");
    if (noteRt) noteRt.classList.toggle("hidden", !isRt);
    if (noteCold) noteCold.classList.toggle("hidden", isRt);

    var pullEl = document.getElementById("dp-pull-clock");
    if (pullEl) pullEl.setAttribute("data-clock-inline", isRt ? "-60" : "-120");

    var phaseLbl = document.getElementById("dough-phase-label");
    var dTag = document.getElementById("tl-dough-tag");
    var dTitle = document.getElementById("tl-dough-title");
    var dBody = document.getElementById("tl-dough-body");
    var dTimer = document.getElementById("tl-dough-timer");
    if (phaseLbl) phaseLbl.textContent = isRt ? "Dough Check Now & Make-Ahead Base" : "2–3 Days Ahead · Cold Ferment & Freeze";
    if (dTag) dTag.textContent = isRt ? "Right Now · Rescue" : "48–72 hrs out";
    if (dTitle) dTitle.textContent = isRt ? "Re-ball & chill your 18-hour dough" : "Mix, knead & ball the pizza dough";
    if (dBody) {
      dBody.innerHTML = isRt
        ? '<strong>10-sec check:</strong> Keep it if puffy with bubbles, pleasant bready/tangy smell &amp; light bounce. <em>(Only start over if collapsed flat, harshly boozy/vinegary, or soupy with zero strength.)</em> Divide/re-ball tightly into three 265g balls in lightly oiled lidded containers and put in the <strong>coldest spot of the fridge (~36–38°F)</strong> immediately.'
        : 'Whisk 1.2g yeast into 305g cool water, stir in 360g Tipo 00 + 120g bread flour, and rest <strong>20 min</strong>. Knead in 13g fine sea salt + 12g (1 tbsp) EVOO for 6–8 min until smooth. Rest 1–2 hrs at room temp until slightly puffy, divide into three 265g tight balls in lightly oiled lidded containers, and refrigerate <strong>48–72 hours</strong>.';
    }
    if (dTimer) dTimer.classList.toggle("hidden", isRt);

    var t120Title = document.getElementById("tl-t120-title");
    var t120Dough = document.getElementById("tl-t120-dough");
    if (t120Title) t120Title.textContent = isRt ? "Crush tomatoes & slice toppings (keep dough chilled)" : "Pull dough, crush tomatoes & slice toppings";
    if (t120Dough) {
      t120Dough.innerHTML = isRt
        ? '<strong>Leave dough in the fridge for now</strong> — this 18h room-temp batch only needs a 45–60 min temper at <strong data-clock-inline="-60"></strong>.'
        : 'Pull the 3 pizza dough balls from fridge (keep lidded) to relax for <strong>2 full hours</strong>.';
    }

    var t60Body = document.getElementById("tl-t60-body");
    if (t60Body) {
      t60Body.innerHTML = isRt
        ? '<strong>Pull your 3 dough balls from the fridge now</strong> (keep lidded — 45–60 min temper for this 18h batch). Set pizza stone on the <strong>upper-middle rack</strong> (6–8 in. below broiler) and preheat at max temperature (<strong>500°F–550°F</strong>, Bake or Convection Bake). <em>Sharing one oven?</em> Meatballs bake on the <strong>lower rack</strong> during this preheat so zero heat-soak time is wasted.'
        : 'Set pizza stone on the <strong>upper-middle rack</strong> (6–8 in. below broiler) and preheat at max temperature (<strong>500°F–550°F</strong>, Bake or Convection Bake). <em>Sharing one oven?</em> Meatballs bake on the <strong>lower rack</strong> during this preheat so zero heat-soak time is wasted.';
    }

    var tblDoughClock = document.getElementById("tbl-dough-clock");
    var tblDoughAct = document.getElementById("tbl-dough-act");
    var tblT120Act = document.getElementById("tbl-t120-act");
    var tblT60Act = document.getElementById("tbl-t60-act");
    if (tblDoughClock) tblDoughClock.innerHTML = isRt ? 'Right now<small id="tbl-dough-sub">Dough</small>' : '2–3d ahead<small id="tbl-dough-sub">Prep</small>';
    if (tblDoughAct) tblDoughAct.textContent = isRt ? "Re-ball tightly & chill 18h room-temp dough (~36–38°F) · Freeze Creami base (24h+)" : "Mix & cold-ferment dough (48–72h) · Make & freeze Creami base (24h+)";
    if (tblT120Act) tblT120Act.textContent = isRt ? "Hand-crush San Marzanos · Slice pepperoni & mushrooms (keep dough chilled)" : "Pull dough to temper · Hand-crush San Marzanos · Slice pepperoni & mushrooms";
    if (tblT60Act) tblT60Act.innerHTML = isRt ? "<strong>Pull dough (45–60m temper)</strong> &amp; <strong>preheat Thermador + stone</strong> (500°F–550°F)" : "<strong>Preheat Thermador + stone</strong> (upper-middle rack, 500°F–550°F)";

    var r4Badge = document.getElementById("pizza-dough-badge");
    var r4Temper = document.getElementById("r4-dough-temper");
    if (r4Badge) r4Badge.textContent = isRt ? "18h RT → Fridge" : "48–72h Cold Ferment";
    if (r4Temper) {
      r4Temper.innerHTML = isRt
        ? '<span class="step-num">3.</span> <strong>This batch (18h RT → fridge):</strong> Re-ball tightly &amp; chill immediately at ~36–38°F, then pull dough out just <strong>45–60 minutes before stretching</strong> so it doesn\'t over-relax.'
        : '<span class="step-num">3.</span> Pull dough out <strong>2 hours before stretching</strong> so the gluten relaxes completely.';
    }

    applyClock();
  }

  function applyCheese() {
    var isPurist = state.cheese === "purist";
    document.querySelectorAll("[data-dough]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.dough = b.dataset.dough;
      save();
      applyDough();
    });
  });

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
  document.querySelectorAll("[data-dough]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.dough = b.dataset.dough;
      save();
      applyDough();
    });
  });

  document.querySelectorAll("[data-cheese]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.cheese = b.dataset.cheese;
      save();
      applyCheese();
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
  applyDough();
  applyCheese();
  applyCreami();
  applyShopFilters();
  renderShoppingList();
  updateGlobalProgress();
})();
