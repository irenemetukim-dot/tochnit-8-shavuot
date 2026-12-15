/* ===== הגדרות: לעדכן כאן ===== */
const CONFIG = {
  // מספר הוואטסאפ של אירן בפורמט בינלאומי, בלי + ובלי מקפים. למשל: 972501234567
  whatsappNumber: "972542559279",
  // מספר הטלפון להצגה בראש הדף ובתחתית. למשל: 050-1234567
  phoneDisplay: "054-2559279",
  // השם של הדף בכתובת, כדי לזהות מעבר פנימי לעמוד הפרטיות
  sitePath: "/tochnit-8-shavuot/",
  // מפתח לשמירת התשובות בדפדפן בין השאלון לדף התודה
  quizKey: "quiz-8w",
};

document.documentElement.classList.add("js");

/* מספרים כמו "1-4" או "ב-8" לא נשברים בין שורות */
(() => {
  const pattern = /([בלמהו]?-?\d+(?:[.,]\d+)?-\d+(?:[.,]\d+)?|[בלמהו]-\d+(?:[.,]\d+)?)/g;
  const walker = document.createTreeWalker(document.getElementById("main"), NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.parentElement.closest("script, style, .nw, .media__ph, form")) continue;
    pattern.lastIndex = 0;
    if (pattern.test(n.nodeValue)) nodes.push(n);
  }
  nodes.forEach((n) => {
    const frag = document.createDocumentFragment();
    n.nodeValue.split(pattern).forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 1) {
        const s = document.createElement("span");
        s.className = "nw";
        s.textContent = part;
        frag.appendChild(s);
      } else frag.appendChild(document.createTextNode(part));
    });
    n.replaceWith(frag);
  });
})();

/* בועות הצ'אט נכנסות כשהן נראות במסך */
const chat = document.querySelector(".js-chat");
if (chat && "IntersectionObserver" in window) {
  const chatObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          chat.classList.add("is-playing");
          chatObserver.disconnect();
        }
      });
    },
    { threshold: 0.35 }
  );
  chatObserver.observe(chat);
} else if (chat) {
  chat.classList.add("is-playing");
}

/* כפתור קבוע בנייד: מופיע אחרי ההירו, נעלם ליד השאלון */
const sticky = document.querySelector(".sticky-cta");
const hero = document.querySelector(".hero, .r-hero");
const formSection = document.querySelector("#form");
if (sticky && hero && formSection && "IntersectionObserver" in window) {
  let heroVisible = true;
  let formVisible = false;
  const update = () => sticky.classList.toggle("is-visible", !heroVisible && !formVisible);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
  new IntersectionObserver(([e]) => { formVisible = e.isIntersecting; update(); }, { threshold: 0.05 }).observe(formSection);
}

/* ===== טלפון בראש הדף ובתחתית ===== */
if (CONFIG.phoneDisplay) {
  const tel = "+972" + CONFIG.phoneDisplay.replace(/\D/g, "").replace(/^0/, "");
  document.querySelectorAll(".js-phone").forEach((el) => (el.textContent = CONFIG.phoneDisplay));
  document.querySelectorAll(".js-phone-link").forEach((a) => (a.href = "tel:" + tel));
}

/* ===== חלון הפתיחה של הרבלייף: מופיע בכל כניסה לדף, גם בכניסות חוזרות ===== */
const popup = document.getElementById("hl-popup");
// בעמוד מדיניות הפרטיות: מי שהגיעה מדף הנחיתה כבר ראתה את החלון, אז לא מציגים שוב
const cameFromSite = document.body.hasAttribute("data-popup-skip-internal") &&
  document.referrer.indexOf(location.origin + CONFIG.sitePath) === 0;
if (popup && !cameFromSite) {
  let lastFocus = null;
  const closePopup = () => {
    popup.hidden = true;
    document.body.classList.remove("has-popup");
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  lastFocus = document.activeElement;
  popup.hidden = false;
  document.body.classList.add("has-popup");
  popup.querySelector(".hl-popup__close").focus({ preventScroll: true });
  popup.querySelectorAll(".js-popup-close").forEach((b) => b.addEventListener("click", closePopup));
  popup.addEventListener("click", (e) => { if (e.target === popup) closePopup(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !popup.hidden) closePopup(); });
}

/* ===== הצהרת נגישות בחלון ===== */
[["accessibility", ".js-a11y"]].forEach(([id, sel]) => {
  const dlg = document.getElementById(id);
  if (!dlg || typeof dlg.showModal !== "function") return;
  document.querySelectorAll(sel).forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); dlg.showModal(); })
  );
  dlg.querySelector(".js-policy-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
});

/* ===== שאלון התאמה: שאלה אחת בכל פעם, ובסוף וואטסאפ עם התשובות ===== */
const form = document.getElementById("quiz");
if (form) {
  const steps = [...form.querySelectorAll(".quiz__step")];
  const total = steps.length;
  const backBtn = form.querySelector(".quiz__back");
  const stepNum = form.querySelector(".js-step-num");
  const stepTotal = form.querySelector(".js-step-total");
  const fill = form.querySelector(".quiz__fill");
  const done = form.querySelector(".quiz__done");
  const top = form.querySelector(".quiz__top");
  const bar = form.querySelector(".quiz__bar");
  const questions = ["goal", "hard", "tried", "medical", "decide", "when"];
  let current = 0;
  if (stepTotal) stepTotal.textContent = total;

  const show = (index, focus = true) => {
    current = index;
    steps.forEach((s, i) => {
      s.hidden = i !== index;
      s.classList.toggle("is-active", i === index);
    });
    stepNum.textContent = index + 1;
    fill.style.width = ((index + 1) / total) * 100 + "%";
    backBtn.hidden = index === 0;
    if (focus) {
      const target = steps[index].querySelector("input:checked") || steps[index].querySelector("input");
      if (target) target.focus({ preventScroll: true });
    }
  };
  show(0, false);

  // לחיצה או נגיעה בתשובה מעבירה לשאלה הבאה. במקלדת: חיצים לבחירה, Enter להמשך
  let pointerUsed = false;
  form.addEventListener("pointerdown", () => { pointerUsed = true; });
  form.addEventListener("keydown", () => { pointerUsed = false; });

  steps.forEach((step, i) => {
    step.querySelectorAll('input[type="radio"]').forEach((radio) => {
      radio.addEventListener("click", () => {
        if (pointerUsed && i < total - 1) setTimeout(() => show(i + 1), 220);
      });
      radio.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          radio.checked = true;
          if (i < total - 1) show(i + 1);
        }
      });
    });
  });

  backBtn.addEventListener("click", () => { if (current > 0) show(current - 1); });

  const nameInput = form.elements.name;
  const ddInput = form.elements.dd;
  const errName = document.getElementById("err-name");
  const errDd = document.getElementById("err-dd");

  const setError = (input, errEl, hasError) => {
    errEl.hidden = !hasError;
    input.setAttribute("aria-invalid", hasError ? "true" : "false");
    if (hasError) input.setAttribute("aria-describedby", errEl.id);
    else input.removeAttribute("aria-describedby");
  };
  ddInput.addEventListener("change", () => { if (ddInput.checked) setError(ddInput, errDd, false); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    // אם דילגה על שאלה, חוזרים אליה
    const missing = questions.findIndex((n) => !form.elements[n].value);
    if (missing !== -1) return show(missing);

    const name = nameInput.value.trim();
    const nameBad = name.length < 2;
    const ddBad = !ddInput.checked;
    setError(nameInput, errName, nameBad);
    setError(ddInput, errDd, ddBad);
    if (nameBad) return nameInput.focus();
    if (ddBad) return ddInput.focus();

    const v = (n) => form.elements[n].value;
    const message =
      `היי אירן, מילאתי את שאלון ההתאמה לתוכנית 8 שבועות 🙂\n` +
      `שמי ${name}.\n` +
      `המטרה שלי: לרדת ${v("goal")}\n` +
      `הכי קשה לי: ${v("hard")}\n` +
      `מה ניסיתי עד היום: ${v("tried")}\n` +
      `משהו רפואי שחשוב שתדעי: ${v("medical")}\n` +
      `החלטה: ${v("decide")}\n` +
      `מתי להתחיל: ${v("when")}`;


    // התשובות נשמרות רק בדפדפן שלה (sessionStorage, עד שהלשונית נסגרת), כדי שדף התודה
    // יוכל לפתוח את הוואטסאפ עם ההודעה. שום דבר לא נשלח לשרת ולא נשמר באתר.
    const leadId = "q8w-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    try { sessionStorage.setItem(CONFIG.quizKey, JSON.stringify({ message, leadId })); } catch (err) { /* */ }
    window.location.href = "thank-you.html";
  });
}

/* ===== דף התודה: אירוע ליד בפיקסל, ואז פתיחת הוואטסאפ עם התשובות ===== */
if (document.body.classList.contains("page-thanks")) {
  const base = CONFIG.whatsappNumber ? `https://wa.me/${CONFIG.whatsappNumber}` : "https://wa.me/";
  const sendBtn = document.querySelector(".js-wa-send");
  const autoNote = document.querySelector(".js-wa-auto");
  let data = null;
  try { data = JSON.parse(sessionStorage.getItem(CONFIG.quizKey)); } catch (err) { /* */ }

  if (!data || !data.message || !data.leadId) {
    // כניסה ישירה לדף, בלי שאלון: אין ליד ואין פתיחה אוטומטית
    if (sendBtn) sendBtn.href = `${base}?text=${encodeURIComponent("היי אירן, אשמח לשמוע על תוכנית 8 שבועות")}`;
  } else {
    const url = `${base}?text=${encodeURIComponent(data.message)}`;
    if (sendBtn) sendBtn.href = url;
    const sentKey = "lead_sent_" + data.leadId;
    let alreadySent = false;
    try { alreadySent = !!localStorage.getItem(sentKey); } catch (err) { /* */ }

    let left = false;
    const goToWhatsApp = () => {
      if (left) return;
      left = true;
      if (autoNote) autoNote.hidden = false;
      window.location.href = url;
    };

    if (alreadySent) {
      // רענון או חזרה מהוואטסאפ: לא סופרים שוב ולא פותחים שוב
    } else {
      // פיקסל מטא: אירוע "ליד" אחד לכל שאלון שהושלם (מזהה ייחודי כדי שלא ייספר פעמיים).
      // בלי שום פרט מהשאלון (שם/תשובות) - רק שם האירוע.
      // הפיקסל קיים רק אחרי אישור עוגיות. אם עוד לא אישרה, מחכים כמה שניות, ואם לא - ממשיכים בלי ליד.
      const fireLead = () => {
        try { localStorage.setItem(sentKey, "1"); } catch (err) { /* */ }
        try {
          const po = new PerformanceObserver((list) => {
            if (list.getEntries().some((en) => /facebook\.com\/tr/.test(en.name) && /ev=Lead/.test(en.name))) {
              po.disconnect();
              setTimeout(goToWhatsApp, 300);
            }
          });
          po.observe({ type: "resource" });
        } catch (err) { /* דפדפן ישן: נשען על הטיימר */ }
        window.fbq("track", "Lead", { content_name: "תוכנית 8 שבועות" }, { eventID: data.leadId });
        setTimeout(goToWhatsApp, 1500);
      };
      if (typeof window.fbq === "function") {
        fireLead();
      } else {
        // אין עדיין אישור עוגיות: בודקים כל חצי שנייה, עד 6 שניות
        let tries = 0;
        const timer = setInterval(() => {
          tries++;
          if (typeof window.fbq === "function") { clearInterval(timer); fireLead(); }
          else if (tries >= 12) {
            clearInterval(timer);
            try { localStorage.setItem(sentKey, "1"); } catch (err) { /* */ }
            goToWhatsApp();
          }
        }, 500);
      }
    }
  }
}

/* ===== גלריות האוכל והקינוחים + יום לדוגמה: נבנים מהרשימה ב-galleries.js ===== */
(function () {
  const G = window.GALLERIES;
  if (!G) return;
  const dirs = { food: "images/food/", desserts: "images/desserts/" };
  document.querySelectorAll(".js-gallery").forEach((track) => {
    const key = track.dataset.gallery;
    const label = track.dataset.label || "";
    (G[key] || []).forEach((item) => {
      const fig = document.createElement("figure");
      fig.className = "car__item";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "zoom";
      btn.dataset.group = key;
      btn.setAttribute("aria-label", "הגדלת התמונה");
      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = item.alt || item.caption || (item.hint ? label + ": " + item.hint : label);
      img.addEventListener("error", () => { fig.remove(); track.dispatchEvent(new Event("scroll")); });
      img.src = dirs[key] + item.file;
      btn.appendChild(img);
      fig.appendChild(btn);
      if (item.caption) {
        const cap = document.createElement("figcaption");
        cap.textContent = item.caption;
        fig.appendChild(cap);
      }
      track.appendChild(fig);
    });
  });

  /* יום לדוגמה: 5 תמונות קטנות עם שם הארוחה */
  const day = document.querySelector(".js-day");
  if (day) (G.day || []).forEach((item) => {
    const li = document.createElement("li");
    if (item.main) li.className = "is-main";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "zoom";
    btn.dataset.group = "day";
    btn.setAttribute("aria-label", "הגדלת התמונה: " + item.time);
    const img = document.createElement("img");
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = item.time + ": " + item.title;
    img.addEventListener("error", () => li.remove());
    img.src = "images/day/" + item.file;
    btn.appendChild(img);
    const t = document.createElement("span");
    t.innerHTML = "<b></b>";
    t.querySelector("b").textContent = item.time;
    t.appendChild(document.createTextNode(item.title));
    li.append(btn, t);
    day.appendChild(li);
  });
})();

/* ===== קרוסלה: חצים, החלקה, מחוון התקדמות. בלי גלילה אוטומטית ===== */
document.querySelectorAll("[data-car]").forEach((car) => {
  const track = car.querySelector(".car__track");
  if (!track) return;
  const mk = (cls, label, icon) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "car__btn " + cls;
    b.setAttribute("aria-label", label);
    b.innerHTML = '<svg aria-hidden="true"><use href="#i-back"/></svg>';
    return b;
  };
  // בעברית: "הקודם" בצד ימין, "הבא" בצד שמאל
  const prev = mk("car__btn--prev", "התמונות הקודמות");
  const next = mk("car__btn--next", "התמונות הבאות");
  const bar = document.createElement("div");
  bar.className = "car__bar";
  bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = "<span></span>";
  car.append(prev, next, bar);
  const fill = bar.firstChild;

  const step = () => {
    const item = track.querySelector(".car__item");
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const w = item ? item.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    return Math.max(w, Math.floor(track.clientWidth / w) * w);
  };
  // scrollLeft ב-RTL הוא 0 בהתחלה ושלילי כשמתקדמים
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const pos = Math.abs(track.scrollLeft);
    const noScroll = max < 4;
    car.classList.toggle("is-static", noScroll);
    prev.disabled = pos < 4;
    next.disabled = pos > max - 4;
    const vis = noScroll ? 1 : track.clientWidth / track.scrollWidth;
    fill.style.width = vis * 100 + "%";
    fill.style.marginInlineStart = (noScroll ? 0 : (pos / max) * (1 - vis) * 100) + "%";
  };
  prev.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update);
  track.querySelectorAll("img").forEach((i) => i.addEventListener("load", update));
  new MutationObserver(update).observe(track, { childList: true });
  update();
});

/* ===== הגדלת תמונה בלחיצה (קרוסלות, סל המוצרים, סדנה, יום לדוגמה) ===== */
(function () {
  const dlg = document.getElementById("lightbox");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const big = dlg.querySelector(".lb__img");
  const cap = dlg.querySelector(".lb__cap");
  let group = [];
  let idx = 0;
  let opener = null;

  const show = (i) => {
    idx = (i + group.length) % group.length;
    const b = group[idx];
    const src = b.querySelector("img");
    big.src = src.currentSrc || src.src;
    big.alt = src.alt;
    const fc = b.closest("figure") && b.closest("figure").querySelector("figcaption");
    cap.textContent = fc ? fc.textContent : "";
    dlg.classList.toggle("is-single", group.length < 2);
  };

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".zoom");
    if (!b || b.disabled || !b.querySelector("img")) return;
    group = [...document.querySelectorAll('.zoom[data-group="' + b.dataset.group + '"]')].filter((x) => x.querySelector("img"));
    opener = b;
    show(group.indexOf(b));
    dlg.showModal();
  });

  dlg.querySelector(".js-lb-close").addEventListener("click", () => dlg.close());
  dlg.querySelector(".js-lb-prev").addEventListener("click", () => show(idx - 1));
  dlg.querySelector(".js-lb-next").addEventListener("click", () => show(idx + 1));
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.classList.contains("lb__fig")) dlg.close(); });
  dlg.addEventListener("close", () => { if (opener) opener.focus({ preventScroll: true }); });
  dlg.addEventListener("keydown", (e) => {
    if (dlg.classList.contains("is-single")) return;
    if (e.key === "ArrowLeft") show(idx + 1);
    if (e.key === "ArrowRight") show(idx - 1);
  });
  let x0 = null;
  dlg.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener("touchend", (e) => {
    if (x0 === null || group.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(dx < 0 ? idx + 1 : idx - 1);
    x0 = null;
  });
})();
