/* وقاية — تفاعلات النموذج: قائمة الموبايل، ونموذج المعاينة اللي بيجهّز رسالة واتساب. */
(function () {
  "use strict";

  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "فتح القائمة");
      }
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "فتح القائمة");
        burger.focus();
      }
    });
  }

  /* فلاتر شاشات النظام */
  var fbtns = document.querySelectorAll("[data-filter]");
  if (fbtns.length) {
    Array.prototype.forEach.call(fbtns, function (btn) {
      btn.addEventListener("click", function () {
        var list = document.querySelector(btn.getAttribute("data-list"));
        var val = btn.getAttribute("data-filter");
        if (!list) return;
        Array.prototype.forEach.call(fbtns, function (b) {
          var same = b.getAttribute("data-list") === btn.getAttribute("data-list");
          if (!same) return;
          b.classList.toggle("on", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        var shown = 0;
        Array.prototype.forEach.call(list.querySelectorAll("[data-status]"), function (row) {
          var show = val === "all" || row.getAttribute("data-status") === val;
          row.hidden = !show;
          if (show) shown++;
        });
        var counter = document.querySelector(btn.getAttribute("data-count"));
        if (counter) counter.textContent = shown;
      });
    });
  }

  var form = document.getElementById("qForm");
  var out = document.getElementById("out");
  var msgEl = document.getElementById("msg");
  var copyBtn = document.getElementById("copyBtn");
  var waBtn = document.getElementById("waBtn");
  if (!form || !out || !msgEl) return;

  function setErr(name, text) {
    var box = form.querySelector('[data-err="' + name + '"]');
    var field = box ? box.closest(".field") : null;
    if (box) box.textContent = text || "";
    if (field) field.classList.toggle("bad", !!text);
  }
  function value(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var place = value("place"), type = value("type");
    var service = value("service"), area = value("area");
    var name = value("name");
    var phone = value("phone").replace(/[\s\-()]/g, "");
    var size = value("size"), notes = value("notes");
    var ok = true;

    ["place", "type", "service", "area", "name", "phone"].forEach(function (k) { setErr(k, ""); });

    if (place.length < 2) { setErr("place", "اكتب اسم المكان أو الشارع والحي."); ok = false; }
    if (!type) { setErr("type", "اختار نوع المكان."); ok = false; }
    if (!service) { setErr("service", "اختار الخدمة المطلوبة."); ok = false; }
    if (!area) { setErr("area", "اختار المنطقة."); ok = false; }
    if (name.length < 3) { setErr("name", "اكتب اسمك."); ok = false; }
    if (!/^01[0125][0-9]{8}$/.test(phone)) {
      setErr("phone", "الرقم لازم ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.");
      ok = false;
    }
    if (!ok) {
      var firstBad = form.querySelector(".field.bad input, .field.bad select");
      if (firstBad) firstBad.focus();
      out.hidden = true;
      return;
    }

    var lines = [
      "السلام عليكم، عايز أطلب معاينة.",
      "المكان: " + place + " — " + area,
      "نوع المكان: " + type,
      "الخدمة: " + service
    ];
    if (size) lines.push("المساحة التقديرية: " + size);
    if (notes) lines.push("تفاصيل: " + notes);
    lines.push("الاسم: " + name);
    lines.push("الموبايل: " + phone);
    lines.push("محتاج أعرف ميعاد المعاينة والسعر التقديري.");

    var text = lines.join("\n");
    msgEl.textContent = text;
    if (waBtn) waBtn.href = "https://wa.me/?text=" + encodeURIComponent(text);
    out.hidden = false;
    out.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = msgEl.textContent || "";
      var done = function () {
        copyBtn.textContent = "اتنسخت ✓";
        setTimeout(function () { copyBtn.textContent = "انسخ الرسالة"; }, 2200);
      };
      var fallback = function (t) {
        var ta = document.createElement("textarea");
        ta.value = t; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { /* مفيش حاجة */ }
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text); });
      } else { fallback(text); }
    });
  }

})();
