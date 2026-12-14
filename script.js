(function () {
  var S = window.SITE;
  var aed = function (n) { return "AED " + Math.round(n).toLocaleString("en-US"); };
  var waLink = function (text) {
    return "https://wa.me/" + S.whatsappNumber + "?text=" + encodeURIComponent(text);
  };

  // ---- Fill site-wide placeholders ----
  document.querySelectorAll("[data-site]").forEach(function (el) {
    el.textContent = S[el.getAttribute("data-site")] || "";
  });
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    el.href = waLink(el.getAttribute("data-wa"));
  });
  document.querySelectorAll("[data-tel]").forEach(function (el) {
    el.href = "tel:+" + S.whatsappNumber; el.textContent = S.phoneDisplay;
  });
  document.querySelectorAll("[data-mail]").forEach(function (el) {
    el.href = "mailto:" + S.email; el.textContent = S.email;
  });
  document.querySelectorAll("[data-offer-pct]").forEach(function (el) { el.textContent = S.offer.discountPercent; });
  document.querySelectorAll("[data-offer-min]").forEach(function (el) { el.textContent = S.offer.minutes; });
  var minPrice = Math.min.apply(null, S.packages.map(function (p) { return p.price; }));
  document.querySelectorAll("[data-price-min]").forEach(function (el) { el.textContent = minPrice; });
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---- Package cards ----
  var cards = document.getElementById("package-cards");
  S.packages.forEach(function (p) {
    var card = document.createElement("article");
    card.className = "card" + (p.popular ? " popular" : "");
    card.innerHTML =
      (p.popular ? '<span class="tag">Most popular</span>' : "") +
      "<h3></h3><p class=\"blurb\"></p>" +
      '<div class="price">' + p.price + " <small>AED / m²</small></div><ul></ul>" +
      '<a class="btn ' + (p.popular ? "btn-primary" : "btn-ghost") + '" href="#estimate">Estimate my roof</a>';
    card.querySelector("h3").textContent = p.name;
    card.querySelector(".blurb").textContent = p.blurb;
    var ul = card.querySelector("ul");
    p.features.forEach(function (f) { var li = document.createElement("li"); li.textContent = f; ul.appendChild(li); });
    cards.appendChild(card);
  });

  // ---- Area options ----
  var areaBox = document.getElementById("area-options");
  S.areaRanges.forEach(function (r, i) {
    var lab = document.createElement("label");
    lab.className = "opt";
    lab.innerHTML = '<input type="radio" name="area" value="' + i + '"' + (i === 0 ? " required" : "") + "><span></span>";
    lab.querySelector("span").textContent = r.label;
    areaBox.appendChild(lab);
  });

  // ---- Estimator ----
  var form = document.getElementById("estimator");
  var result = document.getElementById("result");
  var err = document.getElementById("form-error");
  var timerId = null;

  function priceText(rate, r, factor) {
    var lo = r.min * rate * factor;
    if (r.max === null) return "from " + aed(lo);
    if (!r.min) return "up to " + aed(r.max * rate * factor);
    return aed(lo) + " – " + aed(r.max * rate * factor).replace("AED ", "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var type = fd.get("type"), floors = fd.get("floors"), areaIdx = fd.get("area");
    if (!type || !floors || areaIdx === null) { err.hidden = false; return; }
    err.hidden = true;

    var r = S.areaRanges[+areaIdx];
    var off = 1 - S.offer.discountPercent / 100;
    document.getElementById("result-summary").textContent = type + " · " + floors + " · " + r.label;

    var grid = document.getElementById("result-grid");
    grid.innerHTML = "";
    var lines = [];
    S.packages.forEach(function (p) {
      var q = document.createElement("div");
      q.className = "quote" + (p.popular ? " popular" : "");
      q.innerHTML = '<div class="q-name"></div><div class="q-rate"></div><div class="q-was"></div><div class="q-now"></div><div class="q-save"></div>';
      q.querySelector(".q-name").textContent = p.name;
      q.querySelector(".q-rate").textContent = p.price + " AED/m²";
      q.querySelector(".q-was").textContent = priceText(p.price, r, 1);
      q.querySelector(".q-now").textContent = priceText(p.price, r, off);
      q.querySelector(".q-save").textContent = "with " + S.offer.discountPercent + "% off";
      grid.appendChild(q);
      lines.push("• " + p.name + " (" + p.price + " AED/m²): " + priceText(p.price, r, 1));
    });

    // Discount code + countdown
    var code = "ROOF" + Math.floor(1000 + Math.random() * 9000);
    document.getElementById("offer-code").textContent = code;
    var deadline = Date.now() + S.offer.minutes * 60 * 1000;
    var offerEl = document.getElementById("offer");
    var timerEl = document.getElementById("offer-timer");
    offerEl.classList.remove("expired");
    clearInterval(timerId);
    function tick() {
      var left = Math.max(0, deadline - Date.now());
      var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
      timerEl.textContent = m + ":" + (s < 10 ? "0" : "") + s;
      if (left === 0) { clearInterval(timerId); offerEl.classList.add("expired"); timerEl.textContent = "Expired"; }
    }
    tick(); timerId = setInterval(tick, 1000);

    var msg =
      "Hi! I used the estimator on your website.\n" +
      "Home: " + type + "\nFloors: " + floors + "\nRoof area: " + r.label + "\n\n" +
      "Estimate:\n" + lines.join("\n") + "\n\n" +
      "Discount code: " + code + " (" + S.offer.discountPercent + "% off). I'd like to book an inspection.";
    document.getElementById("wa-quote").href = waLink(msg);
    document.getElementById("call-quote").href = "tel:+" + S.whatsappNumber;

    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
