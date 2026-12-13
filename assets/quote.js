(function () {
  function pick(brand, model) {
    var brandEl = document.getElementById("brand_interest");
    var modelEl = document.getElementById("model");
    var i;
    if (brandEl && brand) {
      for (i = 0; i < brandEl.options.length; i++) {
        if (brandEl.options[i].value === brand) {
          brandEl.value = brand;
          break;
        }
      }
    }
    if (modelEl && model) modelEl.value = model;
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[data-quote-model]");
    if (!link) return;
    pick(link.getAttribute("data-quote-brand"), link.getAttribute("data-quote-model"));
  });
})();
