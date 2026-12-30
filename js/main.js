/* Pandith Dr. Srinivas Sharma – site behaviour
   1 language switch   2 preloader + progress + header   3 mobile menu
   4 hero slider       5 (petals removed in v4)                          6 scroll reveal
   7 rashi selector    8 yantra filters + quick view     9 articles + gallery modal
   10 booking form (opens SMS to Guruji)                 11 start */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = "en";
  var X = function () { return EXTRA[lang] || EXTRA.en; };
  var curRashi = 0;

  /* ---------- 1. language ---------- */
  var nodes = $$("[data-i18n]");
  nodes.forEach(function (n) { n._en = n.innerHTML; });       // English default comes from the HTML
  function setLang(l) {
    lang = (l === "te" || l === "hi" || l === "kn") ? l : "en";
    var d = I18N[lang] || {};
    nodes.forEach(function (n) {
      var k = n.getAttribute("data-i18n");
      n.innerHTML = (lang !== "en" && d[k]) ? d[k] : n._en;
    });
    $$("[data-ph]").forEach(function (n) {                   // translated placeholders
      if (!n._en) n._en = n.placeholder;
      var k = n.getAttribute("data-ph"); n.placeholder = (lang !== "en" && d[k]) ? d[k].replace(/<[^>]+>/g, "") : n._en;
    });
    document.documentElement.lang = lang;
    $$(".lang button").forEach(function (b) { b.classList.toggle("on", b.dataset.lang === lang); });
    try { localStorage.setItem("lang", lang); } catch (e) {}
    showRashi(curRashi);
  }
  $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });

  /* ---------- 2. preloader, progress bar, header shrink ---------- */
  function hidePre() { document.body.classList.remove("loading"); var p = $("#preloader"); if (p) p.classList.add("gone"); }
  window.addEventListener("load", function () { setTimeout(hidePre, 500); });
  setTimeout(hidePre, 2500);                                    // never block the page
  var prog = $("#progress"), head = $("#head"), toTop = $("#toTop");
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    prog.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + "%";
    head.classList.toggle("small", h.scrollTop > 80);
    toTop.classList.toggle("show", h.scrollTop > 900);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- 3. mobile menu ---------- */
  $("#burger").addEventListener("click", function () { document.body.classList.toggle("menu-open"); });
  $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { document.body.classList.remove("menu-open"); }); });

  /* ---------- 4. hero slider (background + headline change together) ---------- */
  var slides = $$(".slide"), texts = $$(".ht"), dots = $$("#dots button"), cur = 0, timer;
  function go(i) {
    cur = (i + texts.length) % texts.length;
    [slides, texts, dots].forEach(function (g) { g.forEach(function (el, j) { el.classList.toggle("on", j === cur); }); });
  }
  function auto() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(cur + 1); }, 6000); }
  dots.forEach(function (d, j) { d.addEventListener("click", function () { go(j); auto(); }); });
  auto();

  /* ---------- 5. falling marigold petals ---------- */
  var cv = $("#petals");
  if (cv && !reduce) {
    var cx = cv.getContext("2d"), W, H, P = [], N = window.innerWidth < 700 ? 10 : 18;
    var cols = ["#F28A1E", "#FFB300", "#E9B949", "#D84315"];
    var size = function () { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener("resize", size);
    for (var i = 0; i < N; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: 4 + Math.random() * 5, s: .4 + Math.random() * .8, a: Math.random() * 6, w: .01 + Math.random() * .02, c: cols[i % 4] });
    (function tick() {
      cx.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.y += p.s; p.a += p.w; p.x += Math.sin(p.a) * .6;
        if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = .75; cx.fillStyle = p.c;
        cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.283); cx.fill(); cx.restore();
      });
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- 7. rashi selector ---------- */
  var glyphs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  var lords = ["ma", "ve", "me", "mo", "su", "me", "ve", "ma", "ju", "sa", "sa", "ju"];
  var rGrid = $("#rGrid");
  glyphs.forEach(function (g, i) {
    var b = document.createElement("button");
    b.type = "button"; b.style.setProperty("--i", i); b.innerHTML = "<span>" + g + "\uFE0E</span><em></em>";
    b.addEventListener("click", function () { showRashi(i); });
    rGrid.appendChild(b);
  });
  function showRashi(i) {
    curRashi = i; var x = X();
    $$("#rGrid button").forEach(function (b, j) { b.classList.toggle("on", j === i); $("em", b).textContent = x.rashi[j].split(" · ")[0]; });
    $("#rGlyph").textContent = glyphs[i] + "\uFE0E";
    $("#rName").textContent = x.rashi[i];
    $("#rLord").textContent = x.planet[lords[i]];
    $("#rEl").textContent = x.elem[i % 4];
    var c = $("#rCard"); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
  }

  /* ---------- 8. yantra filters + quick view ---------- */
  $$("#yTabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("#yTabs button").forEach(function (o) { o.classList.toggle("on", o === b); });
      var f = b.dataset.f;
      $$("#yGrid .y-card").forEach(function (c) { c.classList.toggle("hide", f !== "all" && c.dataset.cat !== f); });
    });
  });
  var modal = $("#modal"), mBody = $("#mBody");
  function openModal(html, cls) {
    mBody.innerHTML = html; modal.className = "modal open " + (cls || "");
    modal.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll");
  }
  function closeModal() { modal.className = "modal"; modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); }
  $("#mClose").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  $$(".y-card .y-img").forEach(function (im) {
    im.addEventListener("click", function () {
      var c = im.closest(".y-card"), x = X();
      openModal(
        '<div class="qv"><img src="assets/img/yantras/' + c.dataset.img + '.webp" alt="">' +
        '<div><h3>' + $("h3", c).innerHTML + '</h3><p class="qv-use">' + $(".y-use", c).innerHTML + '</p>' +
        '<p class="qv-price">' + c.dataset.price + '</p><p>' + x.yInfo + '</p>' +
        '<a class="btn btn-gold btn-lg" href="tel:+917337418225"><svg class="ic"><use href="#i-phone"/></svg> ' + x.callOrder + '</a></div></div>', "m-wide");
    });
  });

  /* ---------- 9. articles + gallery lightbox ---------- */
  $$(".ar").forEach(function (a) {
    a.addEventListener("click", function () {
      var k = a.dataset.a, x = X();
      openModal('<img class="ar-hero" src="' + $("img", a).getAttribute("src") + '" alt=""><span class="ar-tag">' + $(".ar-tag", a).innerHTML + '</span><h3>' + $("h3", a).innerHTML + '</h3>' +
        x.art[k].map(function (p) { return "<p>" + p + "</p>"; }).join("") +
        '<a class="btn btn-maroon" href="tel:+917337418225"><svg class="ic"><use href="#i-phone"/></svg> 73374 18225</a>', "m-article");
    });
  });
  $$("#gal img").forEach(function (im) {
    im.addEventListener("click", function () { openModal('<img class="lb" src="' + im.getAttribute("src") + '" alt="">', "m-photo"); });
  });

  /* ---------- 10. booking form: builds an SMS to Guruji's number ---------- */
  var form = $("#bookForm"), msg = $("#formMsg");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (n) { return (form.elements[n].value || "").trim(); };
    var ph = v("phone").replace(/[^\d+]/g, "");
    if (!v("name") || ph.replace(/\D/g, "").length < 10) { msg.textContent = X().formErr; msg.className = "form-msg wide err"; return; }
    var sel = function (n) { var s = form.elements[n]; return s.options[s.selectedIndex].text; };
    var body = "Consultation request\nName: " + v("name") + "\nPhone: " + ph +
      (v("dob") ? "\nDOB: " + v("dob") : "") + (v("tob") ? "\nTime: " + v("tob") : "") + (v("pob") ? "\nPlace: " + v("pob") : "") +
      "\nProblem: " + sel("problem") + "\nMode: " + sel("mode") + (v("msg") ? "\nNote: " + v("msg") : "");
    msg.textContent = X().formOk; msg.className = "form-msg wide ok";
    window.location.href = "sms:+917337418225?body=" + encodeURIComponent(body);
  });

  /* ---------- 6. scroll reveal (staggered in groups) ---------- */
  var groups = [".prob", ".svc", ".y-card", ".pj", ".steps li", ".gal figure", ".faq-list details", ".ar", ".sec-head", ".svc-media",
    ".gj-copy", ".gj-photos figure", ".r-wheel", ".r-side", ".pj-head", ".phone", ".process-body > h2", ".book-side", ".book-form", ".faq-head", ".ct-in", ".y-note"];
  var els = [];
  groups.forEach(function (sel) { $$(sel).forEach(function (el, i) { el.classList.add("rv"); el.style.transitionDelay = (i % 4) * 0.09 + "s"; els.push(el); }); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });


  /* ---------- 12. lead popup: opens 20 s after load and 20 s after every close ----------
     Skipped while the visitor is typing in the booking form, while another popup/menu is open,
     and for the rest of the visit once a request has been sent. */
  var lead = $("#lead"), leadForm = $("#leadForm"), leadMsg = $("#leadMsg"), leadT, GAP = 20000;
  var sent = function () { try { return sessionStorage.getItem("leadSent") === "1"; } catch (e) { return false; } };
  function busy() {
    var a = document.activeElement;
    return (a && form.contains(a)) || modal.classList.contains("open") || document.body.classList.contains("menu-open");
  }
  function schedule() { clearTimeout(leadT); if (!sent()) leadT = setTimeout(openLead, GAP); }
  function openLead() {
    if (sent()) return;
    if (busy()) { schedule(); return; }
    lead.classList.add("open"); lead.setAttribute("aria-hidden", "false");
  }
  function closeLead() { lead.classList.remove("open"); lead.setAttribute("aria-hidden", "true"); schedule(); }
  $("#leadClose").addEventListener("click", closeLead);
  lead.addEventListener("click", function (e) { if (e.target === lead) closeLead(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lead.classList.contains("open")) closeLead(); });
  leadForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = leadForm.elements.name.value.trim(), ph = leadForm.elements.phone.value.replace(/[^\d+]/g, "");
    if (!name || ph.replace(/\D/g, "").length < 10) { leadMsg.textContent = X().formErr; leadMsg.className = "form-msg err"; return; }
    var s = leadForm.elements.problem;
    var body = "Consultation request\nName: " + name + "\nPhone: " + ph + "\nProblem: " + s.options[s.selectedIndex].text;
    try { sessionStorage.setItem("leadSent", "1"); } catch (er) {}
    leadMsg.textContent = X().formOk; leadMsg.className = "form-msg ok";
    window.location.href = "sms:+917337418225?body=" + encodeURIComponent(body);
    setTimeout(function () { lead.classList.remove("open"); }, 2500);
  });
  form.addEventListener("submit", function () { try { sessionStorage.setItem("leadSent", "1"); } catch (er) {} });
  schedule();

  /* ---------- 11. start ---------- */
  var saved = new URLSearchParams(location.search).get("lang");   // ?lang=te link support
  if (!saved) try { saved = localStorage.getItem("lang"); } catch (e) {}
  setLang(saved || "en");
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
})();
