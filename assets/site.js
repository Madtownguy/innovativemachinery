(function () {
  var CATEGORY_ALIASES = {
    vmc: "vmc",
    "vertical machining centers": "vmc",
    hmc: "hmc",
    "horizontal machining centers": "hmc",
    lathe: "lathe",
    lathes: "lathe",
    turning: "lathe",
    "cnc lathes & turning centers": "lathe",
    machining: "machining",
    "machining centers": "machining",
    "5axis": "5axis",
    "5-axis": "5axis",
    "5-axis & mill-turn": "5axis",
    swiss: "swiss",
    "swiss-type lathes": "swiss",
    edm: "edm",
    "wire & sinker edm": "edm",
    grinders: "grinders",
    grinding: "grinders",
    "grinders & fab": "grinders",
    automation: "automation"
  };

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function norm(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }
  function catKey(value) {
    var key = norm(value).toLowerCase();
    return CATEGORY_ALIASES[key] || key;
  }

  function inventoryUrl() {
    if (window.IM_INVENTORY_API) return window.IM_INVENTORY_API;
    return "/data/inventory.json";
  }

  function machineList(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.machines)) return payload.machines;
    if (payload && Array.isArray(payload.items)) return payload.items;
    return [];
  }

  function quoteHref(machine) {
    var params = new URLSearchParams();
    if (machine.id) params.set("id", machine.id);
    var label = [machine.make, machine.model].filter(Boolean).join(" ");
    if (label) params.set("machine", label);
    if (machine.category) params.set("category", machine.category);
    var onInventory = /\/inventory\/?$/.test(location.pathname) || /\/inventory\/index\.html$/.test(location.pathname);
    var base = onInventory ? "/inventory/" : "/";
    return base + "?" + params.toString() + "#quote";
  }

  function cardHtml(machine) {
    var title = [machine.make, machine.model].filter(Boolean).join(" ");
    var year = machine.year ? String(machine.year) : "Year on request";
    var status = machine.status || "Inquire for Availability";
    var control = machine.control || "Control on request";
    var locationLabel = machine.location || "Nationwide sourcing";
    var category = machine.categoryLabel || machine.category || "CNC equipment";
    var summary = machine.summary || "Representative listing. Inquire for availability and request a quote.";
    return (
      '<li class="inv-card" data-id="' + escapeAttr(machine.id || "") + '" data-category="' + escapeAttr(machine.category || "") + '">' +
        '<div class="inv-top"><span class="badge">' + escapeHtml(status) + "</span></div>" +
        "<h3>" + escapeHtml(title || "Used CNC machine") + "</h3>" +
        '<p class="inv-make">' + escapeHtml(category) + "</p>" +
        '<ul class="inv-specs">' +
          "<li>Year: " + escapeHtml(year) + "</li>" +
          "<li>Control: " + escapeHtml(control) + "</li>" +
          "<li>Location: " + escapeHtml(locationLabel) + "</li>" +
        "</ul>" +
        "<p>" + escapeHtml(summary) + "</p>" +
        '<p class="price-tag">Quote for Price</p>' +
        '<div class="inv-actions">' +
          '<a class="btn btn-g" href="' + escapeAttr(quoteHref(machine)) + '" data-quote-id="' + escapeAttr(machine.id || "") + '" data-quote-machine="' + escapeAttr(title) + '" data-quote-category="' + escapeAttr(machine.category || "") + '">Request Quote</a>' +
        "</div>" +
      "</li>"
    );
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function escapeAttr(value) {
    return escapeHtml(value).replace(/'/g, "&#39;");
  }

  function fillQuote(machineLabel, category, id) {
    var form = $("#quote-form");
    if (!form) return false;
    var machineField = $("#quote-machine", form);
    var categoryField = $("#quote-category", form);
    var idField = $("#quote-id", form);
    var message = $("#quote-message", form);
    if (machineField && machineLabel) machineField.value = machineLabel;
    if (categoryField && category) {
      var wanted = catKey(category);
      if (wanted === "automation" || wanted === "machining") wanted = "sourcing / other";
      $all("option", categoryField).forEach(function (opt) {
        if (catKey(opt.value) === wanted || catKey(opt.textContent) === wanted || norm(opt.value).toLowerCase() === wanted) {
          categoryField.value = opt.value;
        }
      });
    }
    if (idField && id) idField.value = id;
    if (message && machineLabel && !norm(message.value)) {
      message.value = "Please quote " + machineLabel + ". I understand this listing is Quote for Price.";
    }
    return true;
  }

  function prefillFromLocation() {
    var params = new URLSearchParams(location.search);
    var machine = params.get("machine") || "";
    var category = params.get("category") || "";
    var id = params.get("id") || "";
    if (machine || category || id) fillQuote(machine, category, id);
    var catFilter = $("#inventory-category");
    if (catFilter && category && !catFilter.dataset.locked) {
      var wanted = catKey(category);
      $all("option", catFilter).forEach(function (opt) {
        if (catKey(opt.value) === wanted) catFilter.value = opt.value;
      });
    }
  }

  function renderInventory(root, machines, query, category) {
    var grid = $("[data-inventory-grid]", root);
    var empty = $("[data-inventory-empty]", root);
    var count = $("[data-inventory-count]", root);
    var featuredOnly = root.getAttribute("data-inventory") === "featured";
    var q = norm(query).toLowerCase();
    var cat = catKey(category);
    var filtered = machines.filter(function (machine) {
      if (featuredOnly && machine.featured === false && !q && (!cat || cat === "all")) return false;
      if (cat && cat !== "all") {
        var machineCat = catKey(machine.category);
        if (cat === "machining") {
          if (machineCat !== "vmc" && machineCat !== "hmc" && machineCat !== "5axis") return false;
        } else if (machineCat !== cat) {
          return false;
        }
      }
      if (!q) return true;
      var hay = [machine.make, machine.model, machine.control, machine.categoryLabel, machine.category, machine.year, machine.summary, machine.status]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    if (grid) grid.innerHTML = filtered.map(cardHtml).join("");
    if (count) {
      count.textContent = filtered.length + (filtered.length === 1 ? " listing" : " listings") + " · Quote for Price";
    }
    if (empty) empty.hidden = filtered.length !== 0;
    if (grid) grid.hidden = filtered.length === 0;
  }

  function initInventory() {
    var root = $("[data-inventory]");
    if (!root) return;
    var search = $("#inventory-search");
    var category = $("#inventory-category");
    var status = $("[data-inventory-status]", root);
    fetch(inventoryUrl(), { headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("Inventory request failed");
        return res.json();
      })
      .then(function (payload) {
        var machines = machineList(payload);
        root._machines = machines;
        if (status) status.hidden = true;
        function refresh() {
          renderInventory(root, machines, search ? search.value : "", category ? category.value : "all");
        }
        if (search) search.addEventListener("input", refresh);
        if (category) category.addEventListener("change", refresh);
        prefillFromLocation();
        refresh();
      })
      .catch(function () {
        if (status) {
          status.hidden = false;
          status.textContent = "Inventory could not be loaded. Request a quote and we will confirm availability.";
        }
      });
  }

  function initNav() {
    var header = $(".site-header");
    var toggle = $(".nav-toggle");
    if (!header || !toggle) return;
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (event) {
      $all(".nav-dd").forEach(function (dd) {
        if (!dd.contains(event.target)) dd.removeAttribute("open");
      });
    });
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("[data-quote-machine], [data-quote-id]");
    if (!link) return;
    var filled = fillQuote(link.getAttribute("data-quote-machine"), link.getAttribute("data-quote-category"), link.getAttribute("data-quote-id"));
    if (filled && $("#quote-form")) {
      event.preventDefault();
      var quote = $("#quote");
      if (quote) quote.scrollIntoView({ behavior: "smooth", block: "start" });
      var machineField = $("#quote-machine");
      if (machineField) machineField.focus();
      history.replaceState(null, "", link.getAttribute("href"));
    }
  });

  initNav();
  prefillFromLocation();
  initInventory();
  window.addEventListener("pageshow", prefillFromLocation);
})();
