const $ = (s) => document.querySelector(s),
  root = document.documentElement,
  ar = root.lang === "ar",
  t = (a, b) => (ar ? b : a);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lang = $("#lang"),
  drawer = $("#drawer"),
  menu = $("#menu");
function sync() {
  lang.hash = location.hash;
  lang.search = location.search;
}
sync();
addEventListener("hashchange", sync);
lang.onclick = () => {
  try {
    localStorage.lang = ar ? "en" : "ar";
  } catch {}
};
const theme = $("#theme");
theme.setAttribute("aria-pressed", root.classList.contains("light"));
theme.onclick = () => {
  const on = root.classList.toggle("light");
  theme.setAttribute("aria-pressed", on);
  try {
    localStorage.theme = on ? "light" : "dark";
  } catch {}
};
function toggle(show) {
  drawer.hidden = !show;
  menu.setAttribute("aria-expanded", show);
}
menu.onclick = () => toggle(drawer.hidden);
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !drawer.hidden) {
    toggle(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) toggle(false);
});
const clock = $("time"),
  progress = $(".progress"),
  pic = $("picture");
if (clock) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
  });
  const tick = () => (clock.textContent = fmt.format(new Date()) + " GMT+1");
  tick();
  setInterval(tick, 15000);
}
let x = 0,
  y = 0;
function scroll() {
  progress.style.transform =
    "scaleX(" + scrollY / Math.max(1, root.scrollHeight - innerHeight) + ")";
  if (pic && !reduce && innerWidth > 720 && scrollY < innerHeight * 1.3)
    pic.style.transform =
      "scale(1.025) translate3d(" + x + "px," + (y + scrollY * 0.045) + "px,0)";
}
addEventListener("scroll", scroll, { passive: true });
scroll();
if (!reduce && matchMedia("(pointer:fine)").matches) {
  if (pic)
    $(".hero").onpointermove = (e) => {
      x = 10 * (e.clientX / innerWidth - 0.5);
      y = 10 * (e.clientY / innerHeight - 0.5);
      scroll();
    };
  document.querySelectorAll(".btn").forEach((el) => {
    el.onpointermove = (e) => {
      const b = el.getBoundingClientRect();
      el.style.transform =
        "translate(" +
        (e.clientX - b.left - b.width / 2) * 0.055 +
        "px," +
        (e.clientY - b.top - b.height / 2) * 0.12 +
        "px)";
    };
    el.onpointerleave = () => (el.style.transform = "");
  });
}
const obj = $(".object");
if (obj && !reduce && innerWidth > 720 && !navigator.connection?.saveData) {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      observer.disconnect();
      import("./model.js").then((m) => m.mount(obj)).catch(() => {});
    }
  });
  observer.observe(obj);
}
if ($(".diagram")) $(".diagram details").open = true;
if ($("#filters")) import("./gallery.js");
const form = $("form");
if (form) {
  const copy = $("#copy"),
    email = "amenallah@benibrahim.tn";
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      copy.textContent = t("Email copied", "نُسخ البريد");
    } catch {
      copy.textContent = email;
    }
  };
  form.hidden = false;
  const service = Number(new URLSearchParams(location.search).get("service"));
  if (Number.isInteger(service) && service >= 0 && service <= 6)
    form.elements.service.selectedIndex = service;
  const status = $("form output");
  form.onsubmit = (e) => {
    e.preventDefault();
    const values = [];
    for (const field of form.querySelectorAll("input,select,textarea")) {
      field.removeAttribute("aria-invalid");
      const value = field.value.trim();
      if (
        !field.validity.valid ||
        (field.required && !value) ||
        (field.name === "description" &&
          form.elements.pref.selectedIndex === 1 &&
          !/\d(?:[\s-]*\d){7}/.test(value))
      ) {
        field.setAttribute("aria-invalid", "true");
        field.focus();
        status.textContent =
          field.parentNode.firstChild.textContent +
          " — " +
          t(
            "Check this field and try again.",
            "تحقّق من هذا الحقل وحاول مجدّدًا.",
          );
        return;
      }
      if (value)
        values.push(field.parentNode.firstChild.textContent + " — " + value);
    }
    const button = form.querySelector("button");
    button.disabled = true;
    status.textContent = t("Preparing draft…", "جارٍ إعداد المسوّدة…");
    const draft = values.join("\n\n");
    location.href =
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(form.elements.service.value) +
      "&body=" +
      encodeURIComponent(draft);
    setTimeout(() => {
      button.disabled = false;
      status.textContent = t(
        "Send the draft in your email app. If it didn’t open, copy the text below and email it directly.",
        "أرسل المسوّدة من تطبيق البريد. إن لم يفتح، انسخ النص أدناه وأرسله مباشرة.",
      );
      const pre = document.createElement("div");
      pre.style.whiteSpace = "pre-wrap";
      pre.textContent = draft;
      status.append(pre);
    }, 600);
  };
}
