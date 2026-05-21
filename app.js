(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const pages = {
    home: $("#page-home"),
    packages: $("#page-packages"),
    distributors: $("#page-distributors"),
    support: $("#page-support"),
  };

  const navItems = $$(".navItem");
  const backdrop = $("#backdrop");
  const toast = $("#toast");

  const cardInput = $("#cardInput");
  const pinInput = $("#pinInput");
  const rememberCard = $("#rememberCard");
  const savedCardText = $("#savedCardText");
  const fillSavedBtn = $("#fillSavedBtn");
  const clearSavedBtn = $("#clearSavedBtn");

  const yearNow = new Date().getFullYear();
  ["#yearNow", "#yearNow2", "#yearNow3", "#yearNow4"].forEach(id => {
    const el = $(id);
    if (el) el.textContent = String(yearNow);
  });

  // ====== Toast ======
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 2500);
  }

  // ====== Page switching ======
  function switchPage(name) {
    Object.values(pages).forEach(p => p.classList.remove("active"));
    pages[name]?.classList.add("active");

    navItems.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.goPage === name);
    });

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go-page]");
    if (go) switchPage(go.dataset.goPage);

    const openModalBtn = e.target.closest("[data-open-modal]");
    if (openModalBtn) openModal(openModalBtn.dataset.openModal);

    const closeModalBtn = e.target.closest("[data-close-modal]");
    if (closeModalBtn) closeAllModals();

    const dot = e.target.closest("[data-dot]");
    if (dot) scrollToCard(Number(dot.dataset.dot));
  });

  // Bottom nav initial
  navItems.forEach(btn => {
    btn.addEventListener("click", () => switchPage(btn.dataset.goPage));
  });

  // ====== Clock + Greeting ======
  const greetingText = $("#greetingText");
  const clockTime = $("#clockTime");
  const clockDate = $("#clockDate");

  function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    const dateStr = now.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });

    if (clockTime) clockTime.textContent = timeStr;
    if (clockDate) clockDate.textContent = dateStr;
  }

  function updateGreeting() {
    const h = new Date().getHours();
    let text = "مرحباً";
    if (h >= 5 && h < 12) text = "صباح الخير ☀️";
    else if (h >= 12 && h < 18) text = "طاب يومك 🌤️";
    else text = "مساء الخير 🌙";
    if (greetingText) greetingText.textContent = text;
  }

  updateClock();
  updateGreeting();
  setInterval(updateClock, 60000);

  // ====== Secure input filtering ======
  // رقم البطاقة: أرقام ومسافات فقط
  cardInput?.addEventListener("input", () => {
    cardInput.value = cardInput.value.replace(/[^\d ]/g, "");
  });
  // PIN: أرقام فقط
  pinInput?.addEventListener("input", () => {
    pinInput.value = pinInput.value.replace(/[^\d]/g, "");
  });

  // ====== Save only card number (NO password saving) ======
  const CARD_KEY = "mk_card";

  function loadSavedCard() {
    const val = localStorage.getItem(CARD_KEY);
    savedCardText.textContent = val ? val : "لا يوجد";
    rememberCard.checked = !!val;
  }

  function saveCardIfNeeded() {
    const val = (cardInput?.value || "").trim();
    if (rememberCard.checked && val) {
      localStorage.setItem(CARD_KEY, val);
    } else if (!rememberCard.checked) {
      localStorage.removeItem(CARD_KEY);
    }
    loadSavedCard();
  }

  loadSavedCard();

  fillSavedBtn?.addEventListener("click", () => {
    const val = localStorage.getItem(CARD_KEY);
    if (!val) return showToast("لا توجد بطاقة محفوظة");
    cardInput.value = val;
    cardInput.focus();
    showToast("تمت تعبئة رقم البطاقة");
  });

  clearSavedBtn?.addEventListener("click", () => {
    localStorage.removeItem(CARD_KEY);
    loadSavedCard();
    showToast("تم مسح البطاقة المحفوظة");
  });

  // قبل الإرسال: احفظ رقم البطاقة فقط (اختياري)
  const loginForm = $("#loginForm");
  loginForm?.addEventListener("submit", () => {
    saveCardIfNeeded();
    // لا نحفظ كلمة السر نهائيًا ✅
  });

  // ====== Plans tabs ======
  const segBtns = $$(".seg");
  const plansDaily = $("#plans-daily");
  const plansWorkspace = $("#plans-workspace");
  const plansMonthly = $("#plans-monthly");

  function showPlans(which) {
    plansDaily?.classList.toggle("hidden", which !== "daily");
    plansWorkspace?.classList.toggle("hidden", which !== "workspace");
    plansMonthly?.classList.toggle("hidden", which !== "monthly");

    segBtns.forEach(b => {
      const active = b.dataset.plans === which;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  segBtns.forEach(b => b.addEventListener("click", () => showPlans(b.dataset.plans)));
  showPlans("daily");

  // ====== Distributors filter ======
  const filterBtns = $$(".filter");
  const distItems = $$("#distList .dist");
  const noDist = $("#noDist");

  function filterArea(area) {
    let any = false;
    distItems.forEach(item => {
      const ok = area === "all" || item.dataset.area === area;
      item.style.display = ok ? "block" : "none";
      if (ok) any = true;
    });
    noDist?.classList.toggle("hidden", any);

    filterBtns.forEach(b => b.classList.toggle("active", b.dataset.area === area));
  }

  filterBtns.forEach(b => b.addEventListener("click", () => filterArea(b.dataset.area)));
  filterArea("all");

  // ====== Smart test ======
  const smartTestBtn = $("#smartTestBtn");
  const testBox = $("#testBox");
  const pingVal = $("#pingVal");
  const pingBar = $("#pingBar");
  const testMsg = $("#testMsg");

  smartTestBtn?.addEventListener("click", async () => {
    testBox.classList.remove("hidden");
    pingVal.textContent = "--";
    pingBar.style.width = "0%";
    testMsg.textContent = "جاري الفحص...";

    const times = [];
    for (let i = 0; i < 4; i++) {
      const start = performance.now();
      try {
        await fetch(window.location.href, { method: "HEAD", cache: "no-store" });
        const end = performance.now();
        times.push(end - start);
      } catch {
        times.push(250);
      }
      pingBar.style.width = `${(i + 1) * 25}%`;
      await new Promise(r => setTimeout(r, 250));
    }

    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    pingVal.textContent = `${avg} ms`;

    if (avg < 80) testMsg.textContent = "ممتاز: الإشارة قوية جداً";
    else if (avg < 160) testMsg.textContent = "جيد: الاتصال مستقر";
    else testMsg.textContent = "ضعيف: اقترب من الموزع";
  });

  // ====== Carousel dots via IntersectionObserver (RTL-safe) ======
  const track = $("#carouselTrack");
  const promoCards = $$(".promoCard");
  const dots = $$(".dot");

  function updateDots(idx) {
    dots.forEach((d, i) => d.classList.toggle("active", i === idx));
  }

  function scrollToCard(idx) {
    const card = promoCards[idx];
    if (!card || !track) return;
    card.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    updateDots(idx);
  }

  if (track && promoCards.length && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const idx = promoCards.indexOf(visible.target);
      if (idx >= 0) updateDots(idx);
    }, { root: track, threshold: [0.4, 0.6, 0.8] });

    promoCards.forEach(c => obs.observe(c));
  }

  // ====== Modals ======
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    backdrop.classList.remove("hidden");
    modal.classList.remove("hidden");
  }

  function closeAllModals() {
    backdrop.classList.add("hidden");
    $$(".modal").forEach(m => m.classList.add("hidden"));
  }

  backdrop?.addEventListener("click", closeAllModals);

  // Welcome modal (مرة واحدة)
  setTimeout(() => {
    openModal("welcomeModal");
  }, 600);

  // ====== Radio ======
  const radioAudio = $("#radioAudio");
  const radioToggle = $("#radioToggle");
  const radioStop = $("#radioStop");
  let radioPlaying = false;

  radioToggle?.addEventListener("click", async () => {
    if (!radioAudio) return;
    try {
      if (!radioPlaying) {
        await radioAudio.play();
        radioPlaying = true;
        radioToggle.textContent = "إيقاف مؤقت";
        showToast("الراديو يعمل");
      } else {
        radioAudio.pause();
        radioPlaying = false;
        radioToggle.textContent = "تشغيل";
        showToast("تم الإيقاف المؤقت");
      }
    } catch {
      showToast("تعذر تشغيل الراديو");
    }
  });

  radioStop?.addEventListener("click", () => {
    if (!radioAudio) return;
    radioAudio.pause();
    radioAudio.currentTime = 0;
    radioPlaying = false;
    if (radioToggle) radioToggle.textContent = "تشغيل";
    showToast("تم إيقاف الراديو");
  });

  // ====== Weather ======
  const openWeatherBtn = $("#openWeatherBtn");
  const wIcon = $("#wIcon");
  const wTemp = $("#wTemp");
  const wDesc = $("#wDesc");
  const wFeels = $("#wFeels");
  const forecast = $("#forecast");

  function weatherEmoji(code) {
    if (code === 0) return "☀️";
    if (code >= 1 && code <= 3) return "⛅";
    if (code >= 45 && code <= 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 99) return "⛈️";
    return "☁️";
  }

  openWeatherBtn?.addEventListener("click", async () => {
    openModal("weatherModal");
    wTemp.textContent = "--°";
    wDesc.textContent = "جاري التحميل...";
    wFeels.textContent = "المحسوسة: --°";
    forecast.innerHTML = "";

    try {
      // غزة تقريبًا
      const url =
        "https://api.open-meteo.com/v1/forecast?latitude=31.5&longitude=34.46&current=temperature_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto";
      const res = await fetch(url);
      const data = await res.json();

      const cur = data.current;
      const t = Math.round(cur.temperature_2m);
      const f = Math.round(cur.apparent_temperature);
      const code = cur.weather_code;

      wIcon.textContent = weatherEmoji(code);
      wTemp.textContent = `${t}°`;
      wFeels.textContent = `المحسوسة: ${f}°`;
      wDesc.textContent = "تحديث مباشر";

      // 3 أيام قادمة
      const daily = data.daily;
      for (let i = 1; i <= 3; i++) {
        const dt = new Date(daily.time[i]);
        const name = dt.toLocaleDateString("ar-EG", { weekday: "short" });
        const mx = Math.round(daily.temperature_2m_max[i]);
        const mn = Math.round(daily.temperature_2m_min[i]);
        const dCode = daily.weather_code[i];

        const box = document.createElement("div");
        box.className = "day";

        const n = document.createElement("div");
        n.className = "dName";
        n.textContent = name;

        const ic = document.createElement("div");
        ic.className = "dIcon";
        ic.textContent = weatherEmoji(dCode);

        const tmp = document.createElement("div");
        tmp.className = "dTemp";
        tmp.textContent = `${mx}° / ${mn}°`;

        box.append(n, ic, tmp);
        forecast.append(box);
      }
    } catch {
      wDesc.textContent = "تعذر التحديث";
      wIcon.textContent = "⚠️";
      showToast("فشل تحميل الطقس");
    }
  });


// Kaaba coordinates
const KAABA = { lat: 21.422487, lon: 39.826206 };

let qiblaBearingDeg = null;
let headingListenerAttached = false;

function toRad(d){ return d * Math.PI / 180; }
function toDeg(r){ return r * 180 / Math.PI; }

// Bearing from (lat1,lon1) to Kaaba
function calcBearingToKaaba(lat, lon){
  const φ1 = toRad(lat);
  const φ2 = toRad(KAABA.lat);
  const Δλ = toRad(KAABA.lon - lon);

  const y = Math.sin(Δλ);
  const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ);
  let θ = Math.atan2(y, x);
  let brng = (toDeg(θ) + 360) % 360;
  return brng;
}

function setQiblaBearing(brng){
  qiblaBearingDeg = brng;
  const el = document.getElementById('qibla-bearing');
  if(el) el.textContent = `${Math.round(brng)}°`;
}

function rotateArrow(angleDeg){
  const arrow = document.getElementById('qibla-arrow');
  if(!arrow) return;
  arrow.style.transform = `translate(-50%,-70%) rotate(${angleDeg}deg)`;
}

function setStatus(msg){
  const s = document.getElementById('qibla-status');
  if(s) s.textContent = msg;
}

function useFallbackCity(){
  // غزة افتراضيًا (غيرها حسب مدينتك)
  const lat = 31.5, lon = 34.46;
  const brng = calcBearingToKaaba(lat, lon);
  setQiblaBearing(brng);
  rotateArrow(brng); // سهم ثابت بدون بوصلة
  setStatus("تم استخدام غزة افتراضيًا. (بدون بوصلة الجهاز)");
}

async function getUserLocation(){
  return new Promise((resolve, reject) => {
    if(!navigator.geolocation) return reject(new Error("Geolocation not supported"));
    navigator.geolocation.getCurrentPosition(
      pos => resolve({lat: pos.coords.latitude, lon: pos.coords.longitude}),
      err => reject(err),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  });
}

function getHeadingFromEvent(e){
  // iOS Safari sometimes provides webkitCompassHeading
  if(typeof e.webkitCompassHeading === 'number') return e.webkitCompassHeading;
  // Standard alpha (0-360), but may be relative; still useful on many Android devices
  if(typeof e.alpha === 'number') return (360 - e.alpha) % 360;
  return null;
}

function attachHeadingListener(){
  if(headingListenerAttached) return;
  headingListenerAttached = true;

  window.addEventListener('deviceorientation', (e) => {
    const heading = getHeadingFromEvent(e);
    const dh = document.getElementById('device-heading');
    if(heading == null){
      if(dh) dh.textContent = "--°";
      setStatus("حساس الاتجاه غير متاح على هذا الجهاز/المتصفح.");
      return;
    }

    if(dh) dh.textContent = `${Math.round(heading)}°`;

    if(qiblaBearingDeg != null){
      // rotate arrow relative to device heading
      const angle = (qiblaBearingDeg - heading + 360) % 360;
      rotateArrow(angle);
      setStatus("حرّك هاتفك حتى يصبح السهم للأعلى.");
    }
  }, true);
}

async function requestIOSPermissionIfNeeded(){
  // iOS 13+ needs requestPermission() on user gesture + usually HTTPS
  if(typeof DeviceOrientationEvent === 'undefined') return true;

  if(typeof DeviceOrientationEvent.requestPermission === 'function'){
    const p = await DeviceOrientationEvent.requestPermission();
    return p === 'granted';
  }
  return true;
}

async function initQibla(){
  openModal('qibla-modal');
  setStatus("جاري تحديد موقعك...");

  // 1) location (best)
  try{
    const loc = await getUserLocation();
    const brng = calcBearingToKaaba(loc.lat, loc.lon);
    setQiblaBearing(brng);
  }catch(_){
    // fallback city
    useFallbackCity();
  }

  // 2) ask for compass permission (esp. iOS)
  try{
    const ok = await requestIOSPermissionIfNeeded();
    if(!ok){
      setStatus("لم يتم السماح بحساس الاتجاه. سيظهر الاتجاه كدرجة فقط.");
      return;
    }
    attachHeadingListener();
    setStatus("تم تفعيل البوصلة ✅");
  }catch(e){
    setStatus("تعذر تفعيل البوصلة. استخدم الدرجة أو الوضع الافتراضي.");
  }
}



  // Start at home
  switchPage("home");
})();
