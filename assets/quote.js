(function () {
  var BRAND_KEYS = ["brand", "brand_interest"];
  var MODEL_KEYS = ["model"];

  function norm(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function pick(brand, model) {
    var brandEl = document.getElementById("brand_interest");
    var modelEl = document.getElementById("model");
    var wanted;
    var i;
    var option;
    if (brandEl && brand) {
      wanted = norm(brand).toLowerCase();
      for (i = 0; i < brandEl.options.length; i++) {
        option = brandEl.options[i];
        if (norm(option.value).toLowerCase() === wanted) {
          brandEl.value = option.value;
          break;
        }
      }
    }
    if (modelEl && model) modelEl.value = norm(model);
  }

  function readParams(raw) {
    var query = raw.charAt(0) === "?" ? raw.slice(1) : raw;
    var params = new URLSearchParams(query);
    var brand = "";
    var model = "";
    var i;
    var value;
    for (i = 0; i < BRAND_KEYS.length; i++) {
      value = params.get(BRAND_KEYS[i]);
      if (value) {
        brand = value;
        break;
      }
    }
    for (i = 0; i < MODEL_KEYS.length; i++) {
      value = params.get(MODEL_KEYS[i]);
      if (value) {
        model = value;
        break;
      }
    }
    return { brand: brand, model: model };
  }

  function prefillFromLocation() {
    var hash = window.location.hash || "";
    var hashQuery = "";
    var splitAt = hash.indexOf("?");
    var fromSearch;
    var fromHash;
    if (splitAt >= 0) hashQuery = hash.slice(splitAt + 1);
    fromSearch = readParams(window.location.search || "");
    fromHash = readParams(hashQuery);
    if (fromSearch.brand || fromSearch.model || fromHash.brand || fromHash.model) {
      pick(fromSearch.brand || fromHash.brand, fromSearch.model || fromHash.model);
    }
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[data-quote-brand], a[data-quote-model]");
    if (!link) return;
    pick(link.getAttribute("data-quote-brand"), link.getAttribute("data-quote-model"));
  });

  prefillFromLocation();
  window.addEventListener("hashchange", prefillFromLocation);
  window.addEventListener("pageshow", prefillFromLocation);
})();
