/* مصحف — قرآن ومواقيت الصلاة. يعمل بدون إنترنت بعد أول فتحة. */
(function () {
  "use strict";

  var A = window.Adhan;
  var LS_KEY = "moshaf.v1";
  var AUDIO_CACHE = "moshaf-audio-v1";

  var CITIES = [
    { id: "disuq", name: "دسوق", lat: 31.1325, lon: 30.6475 },
    { id: "cairo", name: "القاهرة", lat: 30.0444, lon: 31.2357 },
    { id: "giza", name: "الجيزة", lat: 30.0131, lon: 31.2089 },
    { id: "alex", name: "الإسكندرية", lat: 31.2001, lon: 29.9187 },
    { id: "tanta", name: "طنطا", lat: 30.7865, lon: 31.0004 },
    { id: "mansoura", name: "المنصورة", lat: 31.0409, lon: 31.3785 },
    { id: "damietta", name: "دمياط", lat: 31.4165, lon: 31.8133 },
    { id: "zagazig", name: "الزقازيق", lat: 30.5877, lon: 31.502 },
    { id: "ismailia", name: "الإسماعيلية", lat: 30.5965, lon: 32.2715 },
    { id: "portsaid", name: "بورسعيد", lat: 31.2653, lon: 32.3019 },
    { id: "suez", name: "السويس", lat: 29.9668, lon: 32.5498 },
    { id: "kafrelsheikh", name: "كفر الشيخ", lat: 31.1107, lon: 30.9388 },
    { id: "fayoum", name: "الفيوم", lat: 29.3084, lon: 30.8428 },
    { id: "benisuef", name: "بني سويف", lat: 29.0661, lon: 31.0994 },
    { id: "minya", name: "المنيا", lat: 28.1099, lon: 30.7503 },
    { id: "asyut", name: "أسيوط", lat: 27.1809, lon: 31.1837 },
    { id: "sohag", name: "سوهاج", lat: 26.5591, lon: 31.6957 },
    { id: "luxor", name: "الأقصر", lat: 25.6872, lon: 32.6396 },
    { id: "aswan", name: "أسوان", lat: 24.0889, lon: 32.8998 },
    { id: "hurghada", name: "الغردقة", lat: 27.2579, lon: 33.8116 },
    { id: "sharm", name: "شرم الشيخ", lat: 27.9158, lon: 34.33 },
    { id: "matruh", name: "مرسى مطروح", lat: 31.3543, lon: 27.2373 },
    { id: "arish", name: "العريش", lat: 31.1316, lon: 33.7984 }
  ];

  var METHODS = [
    { id: "Egyptian", name: "الهيئة المصرية العامة للمساحة" },
    { id: "UmmAlQura", name: "أم القرى — مكة المكرمة" },
    { id: "MuslimWorldLeague", name: "رابطة العالم الإسلامي" },
    { id: "NorthAmerica", name: "ISNA — أمريكا الشمالية" },
    { id: "Karachi", name: "جامعة العلوم الإسلامية — كراتشي" }
  ];

  var RECITERS = [
    { id: "alafasy", name: "مشاري العفاسي", surah: "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/", ayah: "https://everyayah.com/data/Alafasy_128kbps/" },
    { id: "maher", name: "ماهر المعيقلي", surah: "https://cdn.mp3quran.net/audio/maher-muaiqly/r1/", ayah: "https://everyayah.com/data/MaherAlMuaiqly128kbps/" },
    { id: "basit", name: "عبد الباسط عبد الصمد", surah: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/", ayah: "https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/" },
    { id: "minshawi", name: "محمد صديق المنشاوي", surah: "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/", ayah: "https://everyayah.com/data/Minshawy_Murattal_128kbps/" },
    { id: "husary", name: "محمود خليل الحصري", surah: "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/", ayah: "https://everyayah.com/data/Husary_128kbps/" }
  ];

  var THEMES = [
    { id: "paper", name: "ورق دافي", sw: "#f4f1e9" },
    { id: "soft", name: "أبيض هادي", sw: "#fafaf8" },
    { id: "green", name: "أخضر فاتح", sw: "#eaf1ea" },
    { id: "dark", name: "ليلي", sw: "#0d1512" }
  ];

  var SAMPLES = [1, 108, 112, 113, 114]; // سور محمّلة داخل التطبيق
  var PRACTICE = [1, 103, 108, 110, 112, 113, 114];

  // ---------- state ----------
  var DEF = {
    settings: {
      city: "disuq", lat: 31.1325, lon: 30.6475, cityName: "دسوق",
      method: "Egyptian", adhan: true, theme: "paper", font: 30, reciter: "alafasy", tajweed: true, dim: 0
    },
    lastRead: null
  };
  var S = load();

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      return {
        settings: (function (s) {
          if (s.theme === "light") s.theme = "soft";
          if (s.theme === "sepia") s.theme = "paper";
          if (!s.theme) s.theme = "paper";
          return s;
        })(Object.assign({}, DEF.settings, raw.settings || {})),
        lastRead: raw.lastRead || null
      };
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) {}
  }

  // ---------- helpers ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function pad3(n) { return ("00" + n).slice(-3); }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }
  function fmtTime(d) {
    var h = d.getHours(), m = d.getMinutes(), ap = h < 12 ? "ص" : "م";
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ":" + ("0" + m).slice(-2) + " " + ap;
  }
  function fmtDur(ms) {
    if (ms < 0) ms = 0;
    var t = Math.floor(ms / 1000), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    if (h > 0) return h + " س " + m + " د";
    if (m > 0) return m + " د " + s + " ث";
    return s + " ث";
  }
  var toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }
  function reciter() {
    for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i].id === S.settings.reciter) return RECITERS[i];
    return RECITERS[0];
  }
  function surahOf(n) { return Q ? Q.surahs[n - 1] : null; }

  // ---------- quran data ----------
  var Q = null, qLoading = null;
  function loadQuran() {
    if (Q) return Promise.resolve(Q);
    if (qLoading) return qLoading;
    qLoading = fetch("quran.json").then(function (r) { return r.json(); }).then(function (d) {
      Q = d; return Q;
    }).catch(function () { qLoading = null; throw new Error("quran-load"); });
    return qLoading;
  }

  // ---------- prayer times ----------
  function coords() { return new A.Coordinates(S.settings.lat, S.settings.lon); }
  function params() {
    var m = A.CalculationMethod[S.settings.method];
    return m ? m() : A.CalculationMethod.Egyptian();
  }
  function dayTimes(date) {
    var pt = new A.PrayerTimes(coords(), date, params());
    return [
      { k: "fajr", name: "الفجر", t: pt.fajr },
      { k: "sunrise", name: "الشروق", t: pt.sunrise },
      { k: "dhuhr", name: "الظهر", t: pt.dhuhr },
      { k: "asr", name: "العصر", t: pt.asr },
      { k: "maghrib", name: "المغرب", t: pt.maghrib },
      { k: "isha", name: "العشاء", t: pt.isha }
    ];
  }
  function nextPrayer() {
    var now = new Date(), list = dayTimes(now);
    for (var i = 0; i < list.length; i++) {
      if (list[i].k === "sunrise") continue;
      if (list[i].t > now) return { name: list[i].name, t: list[i].t, k: list[i].k };
    }
    var tom = new Date(now.getTime() + 86400000);
    var f = dayTimes(tom)[0];
    return { name: f.name, t: f.t, k: f.k, tomorrow: true };
  }
  function hijri() {
    try {
      var s = new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura-nu-latn",
        { day: "numeric", month: "long", year: "numeric" }).format(new Date());
      return /هـ|ه\u0640/.test(s) ? s : s + " هـ";
    } catch (e) { return ""; }
  }
  function greg() {
    try {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
    } catch (e) { return ""; }
  }

  // ---------- audio ----------
  var P = { audio: new Audio(), surah: null, objUrl: null, busy: false };
  P.audio.preload = "metadata";

  function surahUrl(r, n) { return r.surah + pad3(n) + ".mp3"; }
  function localSample(n) { return SAMPLES.indexOf(n) >= 0 && S.settings.reciter === "alafasy"; }
  function ayahUrl(r, s, a) { return r.ayah + pad3(s) + pad3(a) + ".mp3"; }

  async function cacheGet(url) {
    try {
      var c = await caches.open(AUDIO_CACHE);
      var hit = await c.match(url);
      if (hit) return await hit.blob();
    } catch (e) {}
    return null;
  }
  async function cachePut(url, blob) {
    try {
      var c = await caches.open(AUDIO_CACHE);
      await c.put(url, new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
    } catch (e) {}
  }
  async function download(url, onProgress) {
    var res = await fetch(url, { mode: "cors", cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    var total = +(res.headers.get("content-length") || 0);
    if (!res.body || !res.body.getReader) {
      var b = await res.blob(); if (onProgress) onProgress(1); return b;
    }
    var reader = res.body.getReader(), chunks = [], got = 0;
    for (;;) {
      var step = await reader.read();
      if (step.done) break;
      chunks.push(step.value); got += step.value.length;
      if (onProgress) onProgress(total ? Math.min(1, got / total) : null);
    }
    return new Blob(chunks, { type: "audio/mpeg" });
  }

  function setPlayerUI(state, sub) {
    var pl = $("#player");
    pl.hidden = false;
    $("#plTitle").textContent = state || "";
    $("#plSub").textContent = sub || "";
    $("#plToggle").innerHTML = P.audio.paused
      ? '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5h3v13H8zM13 5.5h3v13h-3z" fill="currentColor"/></svg>';
  }
  P.audio.addEventListener("timeupdate", function () {
    var d = P.audio.duration;
    if (d && isFinite(d)) $("#plFill").style.width = (P.audio.currentTime / d * 100) + "%";
  });
  P.audio.addEventListener("play", function () { setPlayerUI($("#plTitle").textContent, $("#plSub").textContent); });
  P.audio.addEventListener("pause", function () { setPlayerUI($("#plTitle").textContent, $("#plSub").textContent); });
  P.audio.addEventListener("ended", function () { $("#plFill").style.width = "0%"; setPlayerUI($("#plTitle").textContent, "خلصت السورة"); });

  async function playSurah(n) {
    var r = reciter(), surah = surahOf(n);
    if (!surah) return;
    var label = "سورة " + surah.name + " — " + r.name;
    P.surah = n;
    setPlayerUI(label, "جاري التحضير…");
    try {
      if (localSample(n)) {
        P.audio.src = "s" + pad3(n) + ".mp3";
        setPlayerUI(label, "محفوظة في التطبيق — تعمل بدون نت");
      } else {
        var url = surahUrl(r, n);
        var blob = await cacheGet(url);
        if (blob) {
          P.audio.src = URL.createObjectURL(blob);
          setPlayerUI(label, "محفوظة على جهازك — تعمل بدون نت");
        } else {
          blob = await download(url, function (p) {
            setPlayerUI(label, p == null ? "بيتحمّل…" : "بيتحمّل " + Math.round(p * 100) + "%");
          });
          await cachePut(url, blob);
          P.audio.src = URL.createObjectURL(blob);
          setPlayerUI(label, "اتحمّلت واتخزنت — هتشتغل بدون نت");
        }
      }
      await P.audio.play();
      setPlayerUI(label, $("#plSub").textContent);
    } catch (e) {
      setPlayerUI(label, "مش قادر يشغّل السورة");
      toast("اضغط زر التشغيل ▶ في الشريط تحت عشان يبدأ الصوت.");
    }
  }

  async function playAyah(s, a, opts) {
    var r = reciter(), url = ayahUrl(r, s, a);
    opts = opts || {};
    try {
      var blob = await cacheGet(url);
      if (!blob) {
        blob = await download(url, null);
        await cachePut(url, blob);
      }
      var src = URL.createObjectURL(blob);
      if (opts.audio) { opts.audio.src = src; await opts.audio.play(); return src; }
      P.audio.src = src;
      var surah = surahOf(s);
      setPlayerUI("سورة " + (surah ? surah.name : s) + " — آية " + arNum(a), "استمع وأعد");
      await P.audio.play();
      return src;
    } catch (e) {
      toast("الصوت محتاج نت أول مرة بس.");
      return null;
    }
  }

  $("#plToggle").addEventListener("click", function () {
    if (P.audio.paused) P.audio.play(); else P.audio.pause();
  });
  $("#plClose").addEventListener("click", function () {
    P.audio.pause(); P.audio.removeAttribute("src"); P.audio.load();
    $("#player").hidden = true; $("#plFill").style.width = "0%";
  });

  // ---------- adhan ----------
  var adhanAudio = new Audio("adhan.mp3");
  adhanAudio.preload = "none";
  var lastAdhanKey = "";
  function checkAdhan() {
    if (!S.settings.adhan) return;
    var now = new Date(), list = dayTimes(now);
    for (var i = 0; i < list.length; i++) {
      if (list[i].k === "sunrise") continue;
      var diff = now - list[i].t;
      var key = now.toDateString() + list[i].k;
      if (diff >= 0 && diff < 40000 && key !== lastAdhanKey) {
        lastAdhanKey = key;
        adhanAudio.currentTime = 0;
        adhanAudio.play().catch(function () {});
        toast("حان وقت صلاة " + list[i].name);
      }
    }
  }
  setInterval(checkAdhan, 15000);

  // ---------- router ----------
  var route = { name: "home" };
  var tickTimer = null;

  function setBar(title, sub, opts) {
    opts = opts || {};
    $("#barTitle").textContent = title;
    $("#barSub").textContent = sub || "";
    $("#backBtn").hidden = !opts.back;
    $("#fontBtn").hidden = !opts.font;
  }
  function setTab(name) {
    var links = document.querySelectorAll(".tabbar a");
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle("active", links[i].getAttribute("data-tab") === name);
    }
  }
  function clearTick() { if (tickTimer) { clearInterval(tickTimer); tickTimer = null; } }

  function go(hash) { location.hash = hash; }

  window.addEventListener("hashchange", render);

  function render() {
    clearTick();
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    var view = $("#view");
    view.className = "";
    window.scrollTo(0, 0);

    if (parts[0] === "page" && parts[1]) {
      route = { name: "page", n: +parts[1] };
      renderPage(view, +parts[1], parts[2] === "ayah" ? +parts[3] : null);
      return;
    }
    if (parts[0] === "surah" && parts[1]) {
      route = { name: "surah", n: +parts[1] };
      var sn0 = +parts[1], ay0 = parts[2] === "ayah" ? +parts[3] : null;
      view.innerHTML = '<p class="pad muted center">…</p>';
      loadMushaf().then(function () {
        go("#/page/" + surahStartPage(sn0) + (ay0 ? "/ayah/" + ay0 : ""));
      }).catch(function () { go("#/quran"); });
      return;
    }
    if (parts[0] === "quran") { route = { name: "quran" }; renderQuranList(view); return; }
    if (parts[0] === "prayers") { route = { name: "prayers" }; renderPrayers(view); return; }
    if (parts[0] === "learn") {
      if (parts[1] === "letters") { route = { name: "learn/letters" }; renderLetters(view); return; }
      if (parts[1] === "makharij") { route = { name: "learn/makharij" }; renderMakharij(view); return; }
      if (parts[1] === "tajweed") { route = { name: "learn/tajweed" }; renderTajweed(view); return; }
      if (parts[1] === "practice") { route = { name: "learn/practice" }; renderPractice(view); return; }
      route = { name: "learn" }; renderLearn(view); return;
    }
    route = { name: "home" }; renderHome(view);
  }

  // ---------- home ----------
  function renderHome(view) {
    setBar("مصحف", "", {});
    setTab("home");
    var np = nextPrayer();
    var lr = S.lastRead;
    var lrHref = lr ? (lr.page ? "#/page/" + lr.page : "#/surah/" + lr.surah + "/ayah/" + (lr.ayah || 1)) : "#/quran";
    view.innerHTML =
      '<section class="hero">' +
        '<div class="greet">' + greg() + '</div>' +
        '<div class="hdate">' + hijri() + '</div>' +
        '<div class="next">' +
          '<div><div class="tm">الصلاة القادمة</div><div class="nm">' + np.name + '</div></div>' +
          '<div class="in" id="cd">—</div>' +
        '</div>' +
        '<div class="tm" id="npTime">' + fmtTime(np.t) + '</div>' +
      '</section>' +
      '<section class="dedication">' +
        '<div class="ded-label">صدقة جارية على روح</div>' +
        '<div class="ded-name">الحاج محمود غازي عبدالله</div>' +
        '<div class="ded-dua">اللهم ارحمه واغفر له وأسكنه فسيح جناتك</div>' +
      '</section>' +
      '<div class="quick">' +
        '<a class="qbtn" href="' + lrHref + '">' +
          '<svg viewBox="0 0 24 24"><path d="M12 6.5C10.5 5 8.4 4.4 5 4.6v13c3.4-.2 5.5.4 7 1.9 1.5-1.5 3.6-2.1 7-1.9v-13c-3.4-.2-5.5.4-7 1.9zm0 0v13" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>' +
          '<span>' + (lr ? "تابع القراءة" : "ابدأ القراءة") + (lr ? '<small>' + (lr.page ? "صفحة " + arNum(lr.page) : "") + '</small>' : '') + '</span>' +
        '</a>' +
        '<a class="qbtn" href="#/prayers">' +
          '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 8v4.3l2.8 1.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
          '<span>مواقيت الصلاة<small>' + S.settings.cityName + '</small></span>' +
        '</a>' +
        '<a class="qbtn" href="#/quran">' +
          '<svg viewBox="0 0 24 24"><path d="M4 6.5h6a2 2 0 012 2v9a2 2 0 00-2-2H4zM20 6.5h-6a2 2 0 00-2 2v9a2 2 0 012-2h6z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>' +
          '<span>المصحف<small>١١٤ سورة</small></span>' +
        '</a>' +
        '<a class="qbtn" href="#/learn">' +
          '<svg viewBox="0 0 24 24"><path d="M12 4l2.4 5 5.6.7-4 3.9 1 5.4-5-2.7-5 2.7 1-5.4-4-3.9 5.6-.7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
          '<span>تعليم القرآن<small>حروف وتجويد</small></span>' +
        '</a>' +
      '</div>' +
      '<div class="sec-title">آخر ما قريت</div>' +
      '<div class="list" id="lastBox"></div>';

    var lastBox = $("#lastBox");
    if (lr && Q) {
      var s = Q.surahs[lr.surah - 1];
      lastBox.innerHTML = '<a class="item" href="#/page/' + (lr.page || 1) + '">' +
        '<span class="idx">' + arNum(lr.page || 1) + '</span>' +
        '<span><span class="nm">صفحة ' + arNum(lr.page || 1) + '</span><span class="sub">' + (s ? 'سورة ' + cleanName(s.name) : '') + '</span></span>' +
        '<span class="go">›</span></a>';
    } else {
      lastBox.innerHTML = '<a class="item" href="#/quran"><span class="idx">١</span><span><span class="nm">ابدأ من الفاتحة</span><span class="sub">المصحف كامل محفوظ على جهازك</span></span><span class="go">›</span></a>';
    }

    function tick() {
      var n = nextPrayer();
      var el = $("#cd");
      if (el) el.textContent = "بعد " + fmtDur(n.t - new Date());
      var t = $("#npTime");
      if (t) t.textContent = fmtTime(n.t);
    }
    tick();
    tickTimer = setInterval(tick, 1000);
  }

  // ---------- quran list ----------
  function renderQuranList(view) {
    setBar("المصحف", "١١٤ سورة — بدون نت", {});
    setTab("quran");
    view.innerHTML = '<input class="search" id="q" placeholder="دوّر على سورة…" autocomplete="off"><div class="list" id="list"><p class="pad muted">جاري التحميل…</p></div>';
    Promise.all([loadQuran(), loadMushaf()]).then(function () {
      paint("");
      $("#q").addEventListener("input", function (e) { paint(e.target.value); });
    }).catch(function () {
      $("#list").innerHTML = '<p class="pad">تعذّر تحميل المصحف. افتح التطبيق والنت شغال مرة واحدة.</p>';
    });

    function paint(term) {
      var t = term.trim();
      var html = "";
      for (var i = 0; i < Q.surahs.length; i++) {
        var s = Q.surahs[i];
        if (t && s.name.indexOf(t) < 0 && String(s.n) !== t) continue;
        var pg = surahStartPage(s.n);
        html += '<a class="item" href="#/page/' + pg + '">' +
          '<span class="idx">' + arNum(s.n) + '</span>' +
          '<span><span class="nm">سورة ' + cleanName(s.name) + '</span>' +
          '<span class="sub">' + s.count + ' آية · ' + (s.type === "Medinan" ? "مدنية" : "مكية") + ' · صفحة ' + arNum(pg) + '</span></span>' +
          '<span class="go">›</span></a>';
      }
      $("#list").innerHTML = html || '<p class="pad muted">مفيش سورة بالاسم ده.</p>';
    }
  }


  // ---------- تلوين التجويد ----------
  var MARKSET = {};
  "\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0653\u0654\u0655\u0656\u0657\u0658\u0659\u065A\u065B\u065C\u065D\u065E\u065F\u0670\u06E1\u06E2\u06E5\u06E6".split("").forEach(function (c) { MARKSET[c] = 1; });
  var LETTER = /[\u0621-\u064A\u0671]/;
  var TANWEEN = { "\u064B": 1, "\u064C": 1, "\u064D": 1 };
  var SUKUN = { "\u0652": 1, "\u06E1": 1 };
  var SHADDA = "\u0651", MADDAH = "\u0653";
  var IDGHAM = "ينمو" + "لر", IKHFA = "صذثكجشقسدطزفتضظ", IZHAR = "ءهعحغخ";

  function annotateAyah(txt) {
    var cl = [], i = 0;
    while (i < txt.length) {
      var c = txt.charAt(i);
      if (LETTER.test(c)) {
        var j = i + 1, m = "";
        while (j < txt.length && MARKSET[txt.charAt(j)]) { m += txt.charAt(j); j++; }
        cl.push({ ch: c, m: m, raw: txt.slice(i, j), cls: null });
        i = j;
      } else {
        cl.push({ ch: c, m: "", raw: c, sep: true, cls: null });
        i++;
      }
    }
    function nextLetter(from) {
      for (var k = from + 1; k < cl.length; k++) {
        if (!cl[k].sep && LETTER.test(cl[k].ch)) return k;
      }
      return -1;
    }
    for (var k = 0; k < cl.length; k++) {
      var x = cl[k];
      if (x.sep) continue;
      var mk = x.m, hasSukunMark = false, hasTanween = false, hasVowel = false, hasShadda = mk.indexOf(SHADDA) >= 0;
      for (var q = 0; q < mk.length; q++) {
        var ch2 = mk.charAt(q);
        if (SUKUN[ch2]) hasSukunMark = true;
        if (TANWEEN[ch2]) hasTanween = true;
        if (ch2 === "\u064E" || ch2 === "\u064F" || ch2 === "\u0650") hasVowel = true;
      }
      if (hasTanween) hasVowel = true;
      var sakin = hasSukunMark || (!hasVowel && !hasShadda);
      var nk = nextLetter(k), nch = nk >= 0 ? cl[nk].ch : "";

      // غنة: نون أو ميم مشددة
      if ((x.ch === "ن" || x.ch === "م") && hasShadda) { x.cls = "gn"; continue; }
      // قلقلة: ق ط ب ج د ساكنة، أو منوّنة في آخر الآية
      if ("قطبجد".indexOf(x.ch) >= 0 && (sakin || (hasTanween && !nch))) { x.cls = "ql"; continue; }
      // أحكام النون الساكنة والتنوين
      if ((x.ch === "ن" && sakin) || hasTanween) {
        if (!nch) continue;
        if (nch === "ب") x.cls = "qb";
        else if (IDGHAM.indexOf(nch) >= 0) { x.cls = "dg"; if (!cl[nk].cls) cl[nk].cls = "dg"; }
        else if (IZHAR.indexOf(nch) >= 0) { continue; }
        else if (IKHFA.indexOf(nch) >= 0) x.cls = "kh";
        continue;
      }
      // أحكام الميم الساكنة
      if (x.ch === "م" && sakin && nch) {
        if (nch === "ب") x.cls = "ks";
        else if (nch === "م") { x.cls = "dm"; if (!cl[nk].cls) cl[nk].cls = "dm"; }
        continue;
      }
      // مد
      if (mk.indexOf(MADDAH) >= 0) { x.cls = "md"; continue; }
      if ("اوي".indexOf(x.ch) >= 0 && !hasVowel && nch && "ءأإآؤئ".indexOf(nch) >= 0) { x.cls = "md"; }
    }
    var out = "";
    for (var z = 0; z < cl.length; z++) {
      var c2 = cl[z];
      out += c2.cls ? '<span class="tj tj-' + c2.cls + '">' + c2.raw + "</span>" : c2.raw;
    }
    return out;
  }

  var TJ_LEGEND = [
    ["gn", "غنة"], ["dg", "إدغام"], ["kh", "إخفاء"], ["qb", "إقلاب"],
    ["ql", "قلقلة"], ["md", "مد"]
  ];

  // ---------- mushaf page view ----------
  var M = null, mLoading = null;
  function loadMushaf() {
    if (M) return Promise.resolve(M);
    if (mLoading) return mLoading;
    mLoading = fetch("mushaf.json").then(function (r) { return r.json(); }).then(function (d) {
      M = d; return M;
    }).catch(function () { mLoading = null; throw new Error("mushaf-load"); });
    return mLoading;
  }
  function cleanName(s) {
    return String(s || "").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").trim();
  }
  function escHTML(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function surahStartPage(n) {
    var st = M && M.starts ? M.starts[String(n)] : null;
    return st ? st.page : 1;
  }
  function pageVerses(p) {
    var lines = (M && M.pages[String(p)]) || [], out = [];
    for (var i = 0; i < lines.length; i++) {
      var ws = lines[i] || [];
      for (var j = 0; j < ws.length; j++) {
        var w = ws[j];
        if (w && typeof w === "object" && w.v) out.push(w.v);
      }
    }
    return out;
  }
  function lineHTML(ws, tjOn, st) {
    var out = "";
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      if (typeof w === "string") {
        out += '<span class="w" data-a="' + (st.v || "") + '">' + (tjOn ? annotateAyah(w) : escHTML(w)) + '</span>';
      } else if (w && w.e != null) {
        out += '<span class="am" data-a="' + (st.v || "") + '" data-n="' + w.e + '"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#rosette"/></svg><i>' + arNum(w.e) + '</i></span>';
      } else if (w && w.t != null) {
        if (w.v) st.v = w.v;
        out += '<span class="w" data-a="' + (st.v || "") + '">' + (tjOn ? annotateAyah(w.t) : escHTML(w.t)) + '</span>';
      }
    }
    return out;
  }
  function pageHTML(p, tjOn) {
    var lines = M.pages[String(p)] || [];
    var starts = M.starts || {};
    var headAt = {}, basAt = {};
    for (var k in starts) {
      var st = starts[k];
      if (+st.page !== +p) continue;
      var sn = +k, L = st.line;
      var hl = (sn === 1) ? Math.max(1, L - 1) : Math.max(1, L - 2);
      headAt[hl] = sn;
      if (sn !== 1 && sn !== 9) basAt[L - 1] = sn;
    }
    var state = { v: null }, html = "";
    var last = 15;
    while (last > 1 && !(lines[last - 1] && lines[last - 1].length)) last--;
    for (var i = 1; i <= last; i++) {
      var ws = lines[i - 1];
      if (ws && ws.length) {
        html += '<div class="mp-line">' + lineHTML(ws, tjOn, state) + '</div>';
      } else if (headAt[i]) {
        var s2 = headAt[i];
        html += '<div class="mp-line mp-head"><span class="mp-band"><i class="mp-orn"></i><b>سُورَةُ ' + cleanName(Q.surahs[s2 - 1].name) + '</b><i class="mp-orn"></i></span></div>';
      } else if (basAt[i]) {
        html += '<div class="mp-line mp-basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
      } else {
        html += '<div class="mp-line mp-empty">&#160;</div>';
      }
    }
    return html;
  }

  function renderPage(view, p, focusAyah) {
    view.className = "reading page-mode";
    setBar("", "", { back: true, font: true });
    setTab("quran");
    view.innerHTML = '<p class="pad muted center">جاري التحميل…</p>';
    Promise.all([loadMushaf(), loadQuran()]).then(paint).catch(function () {
      view.innerHTML = '<p class="pad center">تعذّر تحميل صفحات المصحف. افتح التطبيق والنت شغال مرة واحدة.</p>';
    });

    function paint() {
      p = Math.max(1, Math.min(604, +p || 1));
      var vs = pageVerses(p);
      var firstKey = vs[0] || "1:1", lastKey = vs[vs.length - 1] || firstKey;
      var fs = +firstKey.split(":")[0], ls = +lastKey.split(":")[0];
      var tjOn = !!S.settings.tajweed;
      var names = cleanName(Q.surahs[fs - 1].name) + (ls !== fs ? " · " + cleanName(Q.surahs[ls - 1].name) : "");
      setBar("صفحة " + arNum(p), "سورة " + names, { back: true, font: true });

      view.innerHTML =
        '<div class="mp-shell">' +
          '<div class="mp" id="mp">' + pageHTML(p, tjOn) + '</div>' +
          '<div class="mp-nav">' +
            '<button class="chip" id="pgPrev" type="button"' + (p <= 1 ? " disabled" : "") + '>‹ السابقة</button>' +
            '<span class="mp-count">' + arNum(p) + ' / ٦٠٤</span>' +
            '<button class="chip" id="pgNext" type="button"' + (p >= 604 ? " disabled" : "") + '>التالية ›</button>' +
          '</div>' +
          '<div class="rd-tools">' +
            '<button class="chip' + (tjOn ? ' on' : '') + '" id="tjBtn" type="button">تلوين التجويد</button>' +
            '<button class="chip" id="playSurah" type="button">▶ استمع</button>' +
            '<button class="chip" id="goSurah" type="button">فهرس السور</button>' +
          '</div>' +
          '<p class="note center">اضغط على أي كلمة تسمع آيتها، واسحب يمين أو شمال للصفحة اللي بعدها.</p>' +
        '</div>';

      var mp = $("#mp");

      $("#pgPrev").addEventListener("click", function () { if (p > 1) go("#/page/" + (p - 1)); });
      $("#pgNext").addEventListener("click", function () { if (p < 604) go("#/page/" + (p + 1)); });
      $("#tjBtn").addEventListener("click", function () { S.settings.tajweed = !S.settings.tajweed; save(); render(); });
      $("#goSurah").addEventListener("click", function () { go("#/quran"); });
      $("#playSurah").addEventListener("click", function () {
        var k = firstKey.split(":");
        playAyah(+k[0], +k[1]);
      });

      function mark(a) {
        var old = mp.querySelectorAll(".sel");
        for (var i = 0; i < old.length; i++) old[i].classList.remove("sel");
        if (!a) return;
        var hits = mp.querySelectorAll('[data-a="' + a + '"]');
        for (var j = 0; j < hits.length; j++) hits[j].classList.add("sel");
        return hits;
      }
      mp.addEventListener("click", function (e) {
        var t = e.target.closest(".w,.am");
        if (!t) return;
        var a = t.getAttribute("data-a");
        if (!a) return;
        var hits = mark(a);
        var k = a.split(":");
        playAyah(+k[0], +k[1]);
        if (hits && hits[0]) S.lastRead = { page: p, surah: +k[0], ayah: +k[1] };
        save();
      });

      // swipe + keys
      var x0 = null, y0 = null, t0 = 0;
      mp.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1) return;
        x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
      }, { passive: true });
      mp.addEventListener("touchend", function (e) {
        if (x0 == null) return;
        var t = e.changedTouches[0];
        var dx = t.clientX - x0, dy = t.clientY - y0, dt = Date.now() - t0;
        x0 = null;
        if (dt < 700 && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) {
          if (dx > 0 && p < 604) go("#/page/" + (p + 1));      // سحب لليمين = التالي (اتجاه عربي)
          else if (dx < 0 && p > 1) go("#/page/" + (p - 1));
        }
      }, { passive: true });
      function onKey(e) {
        if (e.key === "ArrowLeft" && p < 604) go("#/page/" + (p + 1));
        if (e.key === "ArrowRight" && p > 1) go("#/page/" + (p - 1));
      }
      window.addEventListener("keydown", onKey);

      function fit() {
        if (!mp) return;
        var cs = getComputedStyle(mp);
        var inner = mp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        var scale = Math.max(0.72, Math.min(1.5, (S.settings.font || 30) / 30));
        var avail = window.innerHeight - mp.getBoundingClientRect().top - 118;
        var rows = mp.querySelectorAll(".mp-line").length || 15;
        var f = (inner / 21) * scale;
        f = Math.min(f, avail / (rows * 2.15));
        f = Math.max(9, Math.min(34, f));
        mp.style.setProperty("--mfs", f.toFixed(2) + "px");
        mp.style.setProperty("--mlh", "2.3");
        var gapPx = parseFloat(cs.columnGap) || 0;
        for (var pass = 0; pass < 4; pass++) {
          var worst = 1, lines = mp.querySelectorAll(".mp-line");
          for (var i = 0; i < lines.length; i++) {
            var kids = lines[i].children, tot = 0, n = kids.length;
            for (var j = 0; j < n; j++) tot += kids[j].getBoundingClientRect().width;
            if (n > 1) tot += (n - 1) * gapPx;
            var r = tot / inner;
            if (r > worst) worst = r;
          }
          if (worst <= 1.0) break;
          f = f / worst * 0.985;
          mp.style.setProperty("--mfs", f.toFixed(2) + "px");
        }
        var lines2 = mp.querySelectorAll(".mp-line");
        for (var q = 0; q < lines2.length; q++) {
          var el2 = lines2[q], ks = el2.children, sum2 = 0;
          for (var z = 0; z < ks.length; z++) sum2 += ks[z].getBoundingClientRect().width;
          el2.classList.toggle("mp-center", sum2 / inner < 0.62);
        }
      }
      fit();
      var rt;
      window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(fit, 120); });
      window.addEventListener("hashchange", function off() { window.removeEventListener("keydown", onKey); window.removeEventListener("hashchange", off); });

      S.lastRead = { page: p, surah: fs, ayah: +(firstKey.split(":")[1] || 1) };
      save();
      if (focusAyah) {
        var hits2 = mark(fs + ":" + focusAyah);
        if (hits2 && hits2[0]) setTimeout(function () { hits2[0].scrollIntoView({ block: "center" }); }, 80);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { fit(); });
      }
    }
  }

  // ---------- prayers ----------
  function renderPrayers(view) {
    setBar("مواقيت الصلاة", S.settings.cityName, {});
    setTab("prayers");
    var list = dayTimes(new Date());
    var np = nextPrayer();
    var rows = "";
    for (var i = 0; i < list.length; i++) {
      var cls = "";
      if (list[i].k === np.k && !np.tomorrow) cls = "now";
      else if (list[i].t < new Date()) cls = "past";
      rows += '<tr class="' + cls + '"><td class="pn">' + list[i].name + '</td><td class="pt">' + fmtTime(list[i].t) + '</td></tr>';
    }
    view.innerHTML =
      '<div class="count">الصلاة القادمة <b>' + np.name + '</b> <span class="muted">بعد</span> <b id="cd2">—</b></div>' +
      '<div class="card"><table class="ptable">' + rows + '</table></div>' +
      '<div class="rd-tools">' +
        '<button class="chip" id="cityBtn"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' + S.settings.cityName + '</button>' +
        '<button class="chip" id="adhanBtn">الأذان ' + (S.settings.adhan ? "مفتوح" : "مقفول") + '</button>' +
        '<button class="chip" id="testAdhan">جرّب الصوت</button>' +
      '</div>' +
      '<div class="note">المواقيت بتتحسب على الجهاز نفسه بمعادلات فلكية، مش جاهزة من نت. الطريقة: ' +
        (METHODS.filter(function (m) { return m.id === S.settings.method; })[0] || METHODS[0]).name +
        '. لو الوقت مش مطابق لمسجدك بفرق دقيقة أو دقيقتين، ده طبيعي لاختلاف طريقة الحساب.</div>' +
      '<div class="note">الأذان بيشتغل والتطبيق مفتوح. لو قافل التطبيق مفيش صوت، فخلي التطبيق مفتوح وقت الصلاة أو حط منبه على الموبايل.</div>';

    function tick() {
      var el = $("#cd2");
      if (el) el.textContent = fmtDur(nextPrayer().t - new Date());
    }
    tick(); tickTimer = setInterval(tick, 1000);

    $("#cityBtn").addEventListener("click", openSettings);
    $("#adhanBtn").addEventListener("click", function () {
      S.settings.adhan = !S.settings.adhan; save();
      this.textContent = "الأذان " + (S.settings.adhan ? "مفتوح" : "مقفول");
    });
    $("#testAdhan").addEventListener("click", function () {
      adhanAudio.currentTime = 0;
      adhanAudio.play().catch(function () { toast("المتصفح منع الصوت، اضغط تاني."); });
    });
  }

  // ---------- settings sheet ----------
  function openSettings() {
    var sheet = $("#sheet");
    $("#sheetTitle").textContent = "الإعدادات";
    var cityOpts = CITIES.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === S.settings.city ? " selected" : "") + ">" + c.name + "</option>";
    }).join("");
    var methOpts = METHODS.map(function (m) {
      return '<option value="' + m.id + '"' + (m.id === S.settings.method ? " selected" : "") + ">" + m.name + "</option>";
    }).join("");
    var recOpts = RECITERS.map(function (r) {
      return '<option value="' + r.id + '"' + (r.id === S.settings.reciter ? " selected" : "") + ">" + r.name + "</option>";
    }).join("");

    $("#sheetBody").innerHTML =
      '<div class="field"><label>المدينة</label><select id="selCity">' + cityOpts + '</select>' +
        '<button class="mini ghost" id="gpsBtn" style="margin-top:8px">حدّد موقعي الحالي</button></div>' +
      '<div class="field"><label>طريقة حساب المواقيت</label><select id="selMethod">' + methOpts + '</select></div>' +
      '<div class="field"><label>القارئ</label><select id="selReciter">' + recOpts + '</select></div>' +
      '<div class="switch"><span>صوت الأذان عند الوقت</span><button class="toggle' + (S.settings.adhan ? " on" : "") + '" id="tgAdhan"></button></div>' +
      '<div class="switch"><span>تلوين أحكام التجويد</span><button class="toggle' + (S.settings.tajweed ? " on" : "") + '" id="tgTaj"></button></div>' +
      '<div class="field"><label>حجم خط المصحف</label><input type="range" id="rgFont" min="22" max="46" step="1" value="' + S.settings.font + '"></div>' +
      '<div class="switch"><span>خلفية القراءة</span>' +
        '<span class="sizes">' + THEMES.map(function (t) {
          return '<button class="chip' + (S.settings.theme === t.id ? " on" : "") + '" data-th="' + t.id + '">' + t.name + '</button>';
        }).join("") + '</span></div>' +
      '<div class="field"><label>خفوت الإضاءة (لو الشاشة بتتعب عينك)</label><input type="range" id="rgDim" min="0" max="45" step="3" value="' + Math.round((S.settings.dim || 0) * 100) + '"></div>' +
      '<p class="note">كل حاجة هنا بتشتغل على الجهاز. المواقيت فلكية، والقرآن والتلاوة محفوظين بعد أول تحميل.</p>';

    sheet.hidden = false;

    $("#selCity").addEventListener("change", function () {
      var c = CITIES.filter(function (x) { return x.id === this.value; }.bind(this))[0];
      S.settings.city = c.id; S.settings.lat = c.lat; S.settings.lon = c.lon; S.settings.cityName = c.name;
      save(); sheet.hidden = true; render();
    });
    $("#gpsBtn").addEventListener("click", function () {
      if (!navigator.geolocation) { toast("جهازك مش بيدعم تحديد الموقع"); return; }
      toast("جاري تحديد موقعك…");
      navigator.geolocation.getCurrentPosition(function (pos) {
        S.settings.lat = pos.coords.latitude; S.settings.lon = pos.coords.longitude;
        S.settings.city = "gps"; S.settings.cityName = "موقعي الحالي";
        save(); sheet.hidden = true; render(); toast("تم تحديد موقعك");
      }, function () { toast("مقدرتش أحدد موقعك، اختار المدينة من القائمة"); }, { timeout: 10000 });
    });
    $("#selMethod").addEventListener("change", function () {
      S.settings.method = this.value; save(); sheet.hidden = true; render();
    });
    $("#selReciter").addEventListener("change", function () {
      S.settings.reciter = this.value; save(); sheet.hidden = true; render();
    });
    $("#tgTaj").addEventListener("click", function () {
      S.settings.tajweed = !S.settings.tajweed; save(); this.classList.toggle("on", S.settings.tajweed);
    });
    $("#tgAdhan").addEventListener("click", function () {
      S.settings.adhan = !S.settings.adhan; save(); this.classList.toggle("on", S.settings.adhan);
    });
    $("#rgDim").addEventListener("input", function () {
      S.settings.dim = (+this.value) / 100; save(); applyDim();
    });
    $("#rgFont").addEventListener("input", function () {
      S.settings.font = +this.value; save();
      document.documentElement.style.setProperty("--qsize", S.settings.font + "px");
    });
    var thBtns = $("#sheetBody").querySelectorAll("[data-th]");
    for (var i = 0; i < thBtns.length; i++) {
      thBtns[i].addEventListener("click", function () {
        S.settings.theme = this.getAttribute("data-th"); save(); applyTheme(); render();
        for (var j = 0; j < thBtns.length; j++) thBtns[j].classList.toggle("on", thBtns[j] === this);
      });
    }
  }

  $("#sheetClose").addEventListener("click", function () { $("#sheet").hidden = true; });
  $("#sheet").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });
  $("#backBtn").addEventListener("click", function () { history.length > 1 ? history.back() : go("#/"); });
  $("#fontBtn").addEventListener("click", openSettings);

  // ---------- learn ----------
  function renderLearn(view) {
    setBar("تعليم القرآن", "حروف · مخارج · تجويد · اسمع وأعيد", {});
    setTab("learn");
    view.innerHTML =
      '<div class="list">' +
        '<a class="item" href="#/learn/letters"><span class="idx">ا</span><span><span class="nm" style="font-size:16px">الحروف الهجائية</span><span class="sub">٢٨ حرف بأشكالها وأسمائها</span></span><span class="go">›</span></a>' +
        '<a class="item" href="#/learn/makharij"><span class="idx">خ</span><span><span class="nm" style="font-size:16px">مخارج الحروف</span><span class="sub">من فين بيطلع كل حرف</span></span><span class="go">›</span></a>' +
        '<a class="item" href="#/learn/tajweed"><span class="idx">ت</span><span><span class="nm" style="font-size:16px">أحكام التجويد</span><span class="sub">نون ساكنة، مدود، قلقلة، غنة</span></span><span class="go">›</span></a>' +
        '<a class="item" href="#/learn/practice"><span class="idx">▶</span><span><span class="nm" style="font-size:16px">اسمع وأعيد</span><span class="sub">اسمع الآية واقرأها ورا الشيخ</span></span><span class="go">›</span></a>' +
      '</div>' +
      '<div class="note">الدروس دي أساسية ومختصرة، والقراءة الصح بتتأكد على إيد شيخ أو معلم.</div>';
  }

  var LETTERS = [
    ["ا", "ألف"], ["ب", "باء"], ["ت", "تاء"], ["ث", "ثاء"], ["ج", "جيم"], ["ح", "حاء"],
    ["خ", "خاء"], ["د", "دال"], ["ذ", "ذال"], ["ر", "راء"], ["ز", "زاي"], ["س", "سين"],
    ["ش", "شين"], ["ص", "صاد"], ["ض", "ضاد"], ["ط", "طاء"], ["ظ", "ظاء"], ["ع", "عين"],
    ["غ", "غين"], ["ف", "فاء"], ["ق", "قاف"], ["ك", "كاف"], ["ل", "لام"], ["م", "ميم"],
    ["ن", "نون"], ["ه", "هاء"], ["و", "واو"], ["ي", "ياء"]
  ];

  function renderLetters(view) {
    setBar("الحروف الهجائية", "٢٨ حرف", { back: true });
    setTab("learn");
    var html = '<p class="note" style="margin:0 4px 12px">لكل حرف أربع صور: في الأول، في النص، في الآخر، ولوحده. الصور بتتغيّر شكل الحرف لكن الحرف واحد.</p><div class="letters">';
    for (var i = 0; i < LETTERS.length; i++) {
      html += '<div class="letter"><div class="g">' + LETTERS[i][0] + '</div><div class="l">' + LETTERS[i][1] + '</div></div>';
    }
    html += '</div>' +
      '<div class="sec-title">الصور الأربعة</div>' +
      '<div class="lcard"><div class="forms">ب &nbsp; بـ &nbsp; ـبـ &nbsp; ـب</div>' +
      '<p style="margin-top:8px">لوحده · في الأول · في النص · في الآخر</p></div>' +
      '<div class="lcard"><div class="forms">ع &nbsp; عـ &nbsp; ـعـ &nbsp; ـع</div>' +
      '<p style="margin-top:8px">لوحده · في الأول · في النص · في الآخر</p></div>' +
      '<p class="note">الحروف اللي مابتوصلش باللي بعدها: ا د ذ ر ز و.</p>';
    view.innerHTML = html;
  }

  function renderMakharij(view) {
    setBar("مخارج الحروف", "من فين بيطلع الصوت", { back: true });
    setTab("learn");
    view.innerHTML =
      '<div class="lcard"><h3>الجوف</h3><p>حروف المد الثلاثة: <b>ا، و، ي</b>. الصوت بيطلع من خلاء الفم والحلق، ومن غير حبس.</p></div>' +
      '<div class="lcard"><h3>الحلق</h3><p>أقصى الحلق: <b>ء، هـ</b> — وسط الحلق: <b>ع، ح</b> — أدنى الحلق: <b>غ، خ</b>.</p></div>' +
      '<div class="lcard"><h3>اللسان</h3><p>أقصاه مع الحنك: <b>ق</b> — أقصاه قليلًا: <b>ك</b> — وسطه: <b>ج، ش، ي</b> — حافته: <b>ض</b> — طرفه: <b>ل، ن، ر</b> — طرفه مع الثنايا: <b>ت، د، ط، ظ، ث، ذ، س، ص، ز</b>.</p></div>' +
      '<div class="lcard"><h3>الشفتان</h3><p><b>ب، م، و</b> من الشفتين، و<b>ف</b> من الشفة مع أطراف الثنايا العليا.</p></div>' +
      '<div class="lcard"><h3>الخيشوم</h3><p>الغنة، ومكانها النون والميم المشددتان، والنون والميم المخفاتان.</p></div>' +
      '<p class="note">القاعدة العملية: كل حرف له مخرج واحد، ولو غلطت في المخرج بيتغير الحرف نفسه.</p>';
  }

  var TAJWEED = [
    {
      t: "أحكام النون الساكنة والتنوين",
      p: "النون الساكنة أو التنوين بيتغير حكمهم حسب الحرف اللي بعدهم، وأربع أحكام:",
      items: [
        { h: "الإظهار", d: "مع حروف الحلق: ء هـ ع ح غ خ — تُنطق النون واضحة من غير غنة زايدة.", s: 2, a: 105, ref: "البقرة: ١٠٥" },
        { h: "الإدغام بغنة", d: "مع: ي ن م و — النون بتدخل في الحرف اللي بعدها ومعاها غنة.", s: 4, a: 110, ref: "النساء: ١١٠" },
        { h: "الإدغام بغير غنة", d: "مع: ل ر — النون بتدخل في الحرف من غير غنة.", s: 2, a: 5, ref: "البقرة: ٥" },
        { h: "الإقلاب", d: "مع الباء — النون بتتحول ميم مخفاة بغنة.", s: 2, a: 27, ref: "البقرة: ٢٧" },
        { h: "الإخفاء", d: "مع باقي الحروف — بتخفى النون بغنة من غير إدغام ولا إظهار.", s: 2, a: 9, ref: "البقرة: ٩" }
      ]
    },
    {
      t: "المدود",
      p: "المد هو إطالة الصوت بحرف من حروف المد (ا و ي):",
      items: [
        { h: "المد الطبيعي", d: "حركتان، لما مفيش همزة ولا سكون بعد حرف المد.", s: 1, a: 2, ref: "الفاتحة: ٢" },
        { h: "المد المتصل", d: "حرف المد وبعده همزة في نفس الكلمة: ٤ أو ٥ حركات.", s: 2, a: 89, ref: "البقرة: ٨٩" },
        { h: "المد المنفصل", d: "حرف المد في آخر كلمة والهمزة في أول الكلمة اللي بعدها: ٢ إلى ٥ حركات.", s: 2, a: 4, ref: "البقرة: ٤" },
        { h: "المد اللازم", d: "حرف المد وبعده سكون لازم في نفس الكلمة: ٦ حركات.", s: 1, a: 7, ref: "الفاتحة: ٧" }
      ]
    },
    {
      t: "القلقلة والغنة",
      p: "",
      items: [
        { h: "القلقلة", d: "في حروف: ق ط ب ج د — لما تكون ساكنة، الصوت بيتقلقل شوية.", s: 112, a: 1, ref: "الإخلاص: ١" },
        { h: "الغنة", d: "صوت بيطلع من الخيشوم في النون والميم المشددتين، وفي الإخفاء والإدغام بغنة.", s: 2, a: 26, ref: "البقرة: ٢٦" }
      ]
    },
    {
      t: "أحكام الميم الساكنة",
      p: "",
      items: [
        { h: "الإخفاء الشفوي", d: "الميم الساكنة قبل الباء — بتخفى بغنة.", s: 105, a: 4, ref: "الفيل: ٤" },
        { h: "الإدغام المتماثل", d: "الميم الساكنة قبل ميم — بتدخل فيها.", s: 5, a: 36, ref: "المائدة: ٣٦" },
        { h: "الإظهار الشفوي", d: "الميم الساكنة قبل أي حرف غير الباء والميم — تُنطق واضحة.", s: 1, a: 7, ref: "الفاتحة: ٧" }
      ]
    }
  ];

  function renderTajweed(view) {
    setBar("أحكام التجويد", "أساسيات التلاوة", { back: true });
    setTab("learn");
    var html = "";
    TAJWEED.forEach(function (sec) {
      html += '<div class="lesson"><h2>' + sec.t + '</h2>';
      if (sec.p) html += '<p class="note" style="margin:0 4px 8px">' + sec.p + '</p>';
      sec.items.forEach(function (it) {
        var ay = Q ? Q.surahs[it.s - 1].ayat[it.a - 1] : "";
        html += '<div class="lcard"><h3>' + it.h + '</h3><p>' + it.d + '</p>' +
          '<div class="ex">' + ay + '<span class="ref">' + it.ref + '</span></div>' +
          '<div class="playline"><button class="mini" data-s="' + it.s + '" data-a="' + it.a + '">▶ اسمع المثال</button></div></div>';
      });
      html += '</div>';
    });
    view.innerHTML = html;
    view.querySelectorAll("[data-s]").forEach(function (b) {
      b.addEventListener("click", function () {
        playAyah(+b.getAttribute("data-s"), +b.getAttribute("data-a"));
      });
    });
  }

  function renderPractice(view) {
    setBar("اسمع وأعيد", "اقرأ ورا الشيخ", { back: true });
    setTab("learn");
    loadQuran().then(function () {
      var opts = PRACTICE.map(function (n) {
        return '<option value="' + n + '">سورة ' + Q.surahs[n - 1].name + '</option>';
      }).join("");
      view.innerHTML =
        '<div class="field"><label>اختار السورة</label><select id="pSurah">' + opts + '</select></div>' +
        '<div class="card" id="pCard"><p class="muted center">اختار سورة وابدأ.</p></div>';
      $("#pSurah").addEventListener("change", start);
      start();

      function start() {
        var s = +$("#pSurah").value, a = 1;
        var surah = Q.surahs[s - 1];
        var card = $("#pCard");
        function paint() {
          card.innerHTML =
            '<div class="small muted center">آية ' + arNum(a) + ' من ' + arNum(surah.count) + '</div>' +
            '<div class="practice-txt">' + surah.ayat[a - 1] + '</div>' +
            '<div class="playline" style="justify-content:center;flex-wrap:wrap">' +
              '<button class="mini" id="pPlay">▶ اسمع</button>' +
              '<button class="mini ghost" id="pRec">● سجّل صوتك</button>' +
              '<button class="mini ghost" id="pMine" disabled>▶ اسمع نفسك</button>' +
            '</div>' +
            '<div class="playline" style="justify-content:center;margin-top:10px">' +
              '<button class="chip" id="pPrev">الآية السابقة</button>' +
              '<button class="chip" id="pNext">الآية التالية</button>' +
            '</div>' +
            '<p class="note center">اسمع الآية، كرّرها، وبعدين سجّل نفسك واسمع الفرق.</p>';

          var myAudio = null, rec = null, chunks = [];
          $("#pPlay").addEventListener("click", function () { playAyah(s, a); });
          $("#pRec").addEventListener("click", async function () {
            var btn = this;
            if (rec && rec.state === "recording") { rec.stop(); return; }
            try {
              var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              chunks = [];
              rec = new MediaRecorder(stream);
              rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
              rec.onstop = function () {
                stream.getTracks().forEach(function (t) { t.stop(); });
                var blob = new Blob(chunks, { type: chunks[0] ? chunks[0].type : "audio/webm" });
                myAudio = new Audio(URL.createObjectURL(blob));
                btn.textContent = "● سجّل صوتك";
                var m = $("#pMine"); m.disabled = false;
                m.onclick = function () { myAudio.currentTime = 0; myAudio.play(); };
                toast("اتسجلت. اسمع نفسك وقارن.");
              };
              rec.start();
              btn.textContent = "■ وقّف التسجيل";
            } catch (e) { toast("محتاج إذن الميكروفون عشان تسجّل."); }
          });
          $("#pPrev").addEventListener("click", function () { if (a > 1) { a--; paint(); } });
          $("#pNext").addEventListener("click", function () { if (a < surah.count) { a++; paint(); } });
        }
        paint();
      }
    });
  }

  // ---------- theme / install / boot ----------
  function applyDim() {
    var el = document.getElementById("dim");
    if (!el) { el = document.createElement("div"); el.id = "dim"; el.className = "dim"; document.body.appendChild(el); }
    el.style.opacity = String(S.settings.dim || 0);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", S.settings.theme);
    document.documentElement.style.setProperty("--qsize", S.settings.font + "px");
    applyDim();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", S.settings.theme === "dark" ? "#0d1512" : "#0f3b33");
  }

  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferredPrompt = e; $("#installBtn").hidden = false;
  });
  $("#installBtn").addEventListener("click", function () {
    if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; this.hidden = true; return; }
    var sheet = $("#sheet");
    $("#sheetTitle").textContent = "أضف «مصحف» لشاشتك";
    $("#sheetBody").innerHTML = '<p>على الآيفون: افتح التطبيق في سفاري، اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</p>' +
      '<p>على أندرويد: من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>' +
      '<p class="note">بعد كده هيفتح من الشاشة زي أي تطبيق، ويشتغل بدون نت.</p>';
    sheet.hidden = false;
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  applyTheme();
  loadQuran().then(render).catch(render);
})();
