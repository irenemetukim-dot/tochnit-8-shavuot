/* ===== הגדרות: לעדכן כאן ===== */
const CONFIG = {
  // מספר הוואטסאפ של אירן בפורמט בינלאומי, בלי + ובלי מקפים. למשל: 972501234567
  whatsappNumber: "972542559279",
  // מספר הטלפון להצגה בראש הדף ובתחתית. למשל: 050-1234567
  phoneDisplay: "054-2559279",
  // השם של הדף בכתובת, כדי לזהות מעבר פנימי לעמוד הפרטיות
  sitePath: "/tochnit-8-shavuot/",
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
const hero = document.querySelector(".hero");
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

    const base = CONFIG.whatsappNumber ? `https://wa.me/${CONFIG.whatsappNumber}` : "https://wa.me/";
    const url = `${base}?text=${encodeURIComponent(message)}`;

    steps.forEach((s) => { s.hidden = true; });
    top.hidden = true;
    bar.hidden = true;
    done.hidden = false;
    done.querySelector(".js-wa-link").href = url;
    done.focus();

    // פיקסל מטא: אירוע "יצירת קשר" אחד לכל שליחה תקינה של השאלון.
    // זה לא ליד מאומת: עדיין לא ידוע אם ההודעה נשלחה בוואטסאפ.
    // בלי שום פרט מהשאלון (שם/תשובות) - רק שם האירוע.
    // המעבר לוואטסאפ מחכה עד שהאירוע יצא למטא (לכל היותר 0.7 שניות),
    // כי בטלפון וואטסאפ נפתח מיד כאפליקציה והדף "קופא" לפני שהאירוע נשלח.
    let left = false;
    const goToWhatsApp = () => { if (!left) { left = true; window.location.href = url; } };

    if (!form.dataset.contactSent && typeof window.fbq === "function") {
      form.dataset.contactSent = "1";
      try {
        const po = new PerformanceObserver((list) => {
          if (list.getEntries().some((en) => /facebook\.com\/tr/.test(en.name) && /ev=Contact/.test(en.name))) {
            po.disconnect();
            goToWhatsApp();
          }
        });
        po.observe({ type: "resource" });
      } catch (err) { /* דפדפן ישן: נשען על הטיימר */ }
      window.fbq("track", "Contact");
      setTimeout(goToWhatsApp, 700);
    } else {
      goToWhatsApp();
    }
  });
}
