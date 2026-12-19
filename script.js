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

  // ---- Roof area slider ----
  var areaInput = document.getElementById("area");
  var areaOut = document.getElementById("area-value");
  areaInput.min = S.area.min; areaInput.max = S.area.max; areaInput.step = S.area.step; areaInput.value = S.area.start;
  function showArea() {
    areaOut.textContent = areaInput.value + " m²";
    var pct = (areaInput.value - S.area.min) / (S.area.max - S.area.min) * 100;
    areaInput.style.setProperty("--fill", pct + "%");
  }
  areaInput.addEventListener("input", showArea);
  showArea();

  // ---- Estimator ----
  var form = document.getElementById("estimator");
  var result = document.getElementById("result");
  var err = document.getElementById("form-error");
  var timerId = null;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var type = fd.get("type"), area = +fd.get("area");
    if (!type) { err.hidden = false; return; }
    err.hidden = true;

    var off = 1 - S.offer.discountPercent / 100;
    document.getElementById("result-summary").textContent = type + " · " + area + " m²";

    var grid = document.getElementById("result-grid");
    grid.innerHTML = "";
    var lines = [];
    S.packages.forEach(function (p) {
      var q = document.createElement("div");
      q.className = "quote" + (p.popular ? " popular" : "");
      q.innerHTML = '<div class="q-name"></div><div class="q-warranty"></div><div class="q-rate"></div><div class="q-was"></div><div class="q-now"></div><div class="q-save"></div>';
      var full = area * p.price;
      q.querySelector(".q-name").textContent = p.name;
      q.querySelector(".q-warranty").textContent = p.warranty + "-year warranty";
      q.querySelector(".q-rate").textContent = p.price + " AED/m² × " + area + " m²";
      q.querySelector(".q-was").textContent = aed(full);
      q.querySelector(".q-now").textContent = aed(full * off);
      q.querySelector(".q-save").textContent = "with " + S.offer.discountPercent + "% off";
      grid.appendChild(q);
      lines.push("• " + p.name + " (" + p.warranty + "-year warranty): " + aed(full));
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
      "Home: " + type + "\nRoof area: " + area + " m²\n\n" +
      "Estimate:\n" + lines.join("\n") + "\n\n" +
      "Discount code: " + code + " (" + S.offer.discountPercent + "% off). I'd like to book an inspection.";
    document.getElementById("wa-quote").href = waLink(msg);
    window.ROOF_OFFER = { code: code, deadline: deadline, summary: type + ", " + area + " m²" };

    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  // ---- Booking calendar ----
  (function () {
    var B = S.booking;
    var form = document.getElementById("booking");
    if (!B || !form) return;

    var embed = document.getElementById("booking-embed");
    var choice = document.getElementById("book-choice");
    if (!B.googleBookingUrl) {
      // No calendar link yet: skip the choice and show the WhatsApp booking form.
      choice.hidden = true;
    } else {
      form.hidden = true;
      document.getElementById("embed-link").href = B.googleBookingUrl;
      choice.addEventListener("click", function (e) {
        var btn = e.target.closest(".choice");
        if (!btn) return;
        var mode = btn.getAttribute("data-mode");
        choice.querySelectorAll(".choice").forEach(function (c) { c.setAttribute("aria-pressed", c === btn); });
        if (mode === "calendar" && !embed.querySelector("iframe")) {
          var frame = document.createElement("iframe");
          frame.src = B.googleBookingUrl + (B.googleBookingUrl.indexOf("?") === -1 ? "?gv=true" : "&gv=true");
          frame.title = "Book a free roof inspection";
          embed.insertBefore(frame, embed.firstChild);
        }
        embed.hidden = mode !== "calendar";
        form.hidden = mode !== "whatsapp";
        sizePanels();
      });
      // Keep both options the same height so switching doesn't move the page.
      var formH = 0;
      function sizePanels() {
        if (!form.hidden) formH = form.offsetHeight;
        if (!formH) { form.hidden = false; formH = form.offsetHeight; form.hidden = true; }
        var f = embed.querySelector("iframe");
        if (!f) return;
        // Phones: match the WhatsApp form so switching doesn't jump.
        // Computers: keep the calendar compact (no empty space).
        f.style.height = window.innerWidth > 860 ? "" : Math.max(formH - 44, 640) + "px";
      }
      window.addEventListener("resize", function () { formH = 0; sizePanels(); });
    }

    var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    var DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
    var nice = function (d) { return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); };

    var today = new Date(); today.setHours(0, 0, 0, 0);
    var first = new Date(today); first.setDate(first.getDate() + (B.minNoticeDays || 0));
    var last = new Date(today); last.setDate(last.getDate() + (B.weeksAhead || 6) * 7);
    var blocked = B.blockedDates || [];
    var blockedSlots = B.blockedSlots || {};

    function freeSlots(d) {
      var taken = blockedSlots[iso(d)] || [];
      return B.slots.filter(function (s) { return taken.indexOf(s) === -1; });
    }
    function isOpen(d) {
      return d >= first && d <= last && B.days.indexOf(d.getDay()) !== -1 &&
        blocked.indexOf(iso(d)) === -1 && freeSlots(d).length > 0;
    }

    // Start on the month of the first open day.
    var probe = new Date(first);
    while (probe <= last && !isOpen(probe)) probe.setDate(probe.getDate() + 1);
    var view = new Date(probe <= last ? probe : first); view.setDate(1);
    var picked = null, pickedSlot = null;

    var daysEl = document.getElementById("cal-days");
    var titleEl = document.getElementById("cal-title");
    var prevBtn = document.getElementById("cal-prev");
    var nextBtn = document.getElementById("cal-next");
    var slotStep = document.getElementById("slot-step");
    var slotBox = document.getElementById("slot-options");
    var err = document.getElementById("booking-error");

    function render() {
      titleEl.textContent = MONTHS[view.getMonth()] + " " + view.getFullYear();
      var minView = new Date(first.getFullYear(), first.getMonth(), 1);
      var maxView = new Date(last.getFullYear(), last.getMonth(), 1);
      prevBtn.disabled = view <= minView;
      nextBtn.disabled = view >= maxView;

      daysEl.innerHTML = "";
      var lead = (view.getDay() + 6) % 7; // Monday first
      for (var i = 0; i < lead; i++) daysEl.appendChild(document.createElement("span"));
      var d = new Date(view);
      while (d.getMonth() === view.getMonth()) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "cal-day";
        b.textContent = d.getDate();
        var open = isOpen(d);
        b.disabled = !open;
        if (open) b.classList.add("open");
        if (picked && iso(d) === iso(picked)) { b.classList.add("picked"); b.setAttribute("aria-pressed", "true"); }
        b.setAttribute("aria-label", nice(d) + (open ? "" : ", not available"));
        b.dataset.date = iso(d);
        daysEl.appendChild(b);
        d.setDate(d.getDate() + 1);
      }
    }

    function renderSlots() {
      slotBox.innerHTML = "";
      freeSlots(picked).forEach(function (s) {
        var lab = document.createElement("label");
        lab.className = "opt";
        lab.innerHTML = '<input type="radio" name="slot"><span></span>';
        lab.querySelector("input").value = s;
        lab.querySelector("span").textContent = s;
        slotBox.appendChild(lab);
      });
      slotStep.hidden = false;
      document.getElementById("details-step").textContent = "3";
    }

    daysEl.addEventListener("click", function (e) {
      var b = e.target.closest(".cal-day.open");
      if (!b) return;
      var p = b.dataset.date.split("-");
      picked = new Date(+p[0], +p[1] - 1, +p[2]);
      pickedSlot = null;
      render(); renderSlots(); err.hidden = true;
    });
    slotBox.addEventListener("change", function (e) { pickedSlot = e.target.value; err.hidden = true; });
    prevBtn.addEventListener("click", function () { view.setMonth(view.getMonth() - 1); render(); });
    nextBtn.addEventListener("click", function () { view.setMonth(view.getMonth() + 1); render(); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!picked || !pickedSlot) { err.hidden = false; return; }
      var fd = new FormData(form);
      var msg = "Hi! I'd like to book a visit from your website.\n" +
        "Visit: Free roof inspection\n" +
        "Date: " + nice(picked) + "\n" +
        "Time: " + pickedSlot +
        (fd.get("name") ? "\nName: " + fd.get("name") : "") +
        (fd.get("phone") ? "\nPhone: " + fd.get("phone") : "") +
        (fd.get("area") ? "\nCommunity: " + fd.get("area") : "") +
        (fd.get("unit") ? "\nVilla / unit: " + fd.get("unit") : "") +
        (fd.get("home") ? "\nHome: " + fd.get("home") : "") +
        (fd.get("ladder") ? "\nLadder to roof: " + fd.get("ladder") : "") +
        (locLink ? "\nLocation: " + locLink : "") +
        (fd.get("notes") ? "\nNotes: " + fd.get("notes") : "");
      var o = window.ROOF_OFFER;
      if (o) msg += "\nEstimate: " + o.summary;
      if (o && Date.now() < o.deadline) msg += "\nDiscount code: " + o.code + " (" + S.offer.discountPercent + "% off)";
      window.open(waLink(msg), "_blank", "noopener");
    });

    // Optional location pin
    var locLink = "";
    var locBtn = document.getElementById("loc-btn");
    var locStatus = document.getElementById("loc-status");
    if (!navigator.geolocation) locBtn.hidden = true;
    locBtn.addEventListener("click", function () {
      locStatus.textContent = "Finding you…";
      navigator.geolocation.getCurrentPosition(function (pos) {
        locLink = "https://maps.google.com/?q=" + pos.coords.latitude.toFixed(6) + "," + pos.coords.longitude.toFixed(6);
        locStatus.textContent = "✓ Location added";
      }, function () {
        locStatus.textContent = "Couldn't get your location. You can share it on WhatsApp instead.";
      }, { enableHighAccuracy: true, timeout: 10000 });
    });

    render();
  })();
})();
