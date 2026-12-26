const $ = (s) => document.querySelector(s),
  t = (a, b) => (document.documentElement.lang === "ar" ? b : a);
const all = [...document.querySelectorAll(".cert")],
  grid = $(".cards"),
  dialog = $("dialog"),
  view = $(".viewer"),
  files = $(".files");
let list = all,
  index = 0,
  zoom = 1,
  start,
  db;
function filter() {
  const q = $("input").value.trim().toLowerCase();
  list = all.filter((el) => {
    el.hidden =
      !(
        el.dataset.search +
        " " +
        el.textContent +
        " " +
        el.dataset.issuer +
        " " +
        el.dataset.cat
      )
        .toLowerCase()
        .includes(q) ||
      ["cat", "issuer", "years"].some(
        (k) =>
          $("#" + k).value &&
          !el.dataset[k].split(",").includes($("#" + k).value),
      );
    return !el.hidden;
  });
  const sort = $("#sort").selectedIndex;
  list.sort((a, b) =>
    sort !== 2 && !a.dataset.years
      ? 1
      : sort !== 2 && !b.dataset.years
        ? -1
        : sort === 2
          ? a
              .querySelector("strong")
              .textContent.localeCompare(b.querySelector("strong").textContent)
          : (sort === 1 ? -1 : 1) * (+a.dataset.i - +b.dataset.i),
  );
  grid.append(...list);
  $("output").textContent = list.length + " / " + all.length;
}
$("#filters").hidden = false;
$("#filters").oninput = filter;
filter();
function add(label, url, download) {
  const a = document.createElement("a");
  a.href = url;
  a.textContent = label;
  if (download) a.download = "";
  else {
    a.target = "_blank";
    a.rel = "noopener";
  }
  files.append(a);
}
function show(i, edition = 0) {
  index = (i + list.length) % list.length;
  const card = list[index],
    record = db[card.dataset.i],
    file = record.files[edition];
  const pdf = file.url.endsWith(".pdf");
  $("#caption").textContent =
    card.querySelector("strong").textContent + " · " + record.issuer;
  view.replaceChildren();
  files.replaceChildren();
  const img = new Image();
  img.src = pdf ? file.url.replace(".pdf", ".webp") : file.url;
  img.alt = $("#caption").textContent;
  view.append(img);
  zoom = 1;
  view.scrollTo(0, 0);
  record.files.forEach((f, j) => {
    const btn = document.createElement("button");
    btn.textContent = f.date || t("Undated", "بلا تاريخ");
    btn.disabled = j === edition;
    btn.onclick = () => show(index, j);
    files.append(btn);
  });
  if (pdf) add(t("Open PDF", "فتح PDF"), file.url);
  add(t("Download original", "تنزيل الأصل"), file.url, true);
  if (file.verify) add(t("Verify", "تحقّق"), file.verify);
  if (!dialog.open) dialog.showModal();
}
async function openCard(card) {
  try {
    db ??= await (await fetch("/assets/credentials.json")).json();
    show(list.indexOf(card));
  } catch {
    location.href = card.href;
  }
}
all.forEach(
  (card) =>
    (card.onclick = (e) => {
      e.preventDefault();
      openCard(card);
    }),
);
const target = all.find((c) => "#" + c.id === location.hash);
if (target) openCard(target);
function scale(delta) {
  zoom = Math.min(5, Math.max(1, zoom + delta));
  const img = view.firstChild;
  img.style.width = img.style.height = zoom * 100 + "%";
  view.scrollTo(
    ((zoom - 1) * view.clientWidth) / 2,
    ((zoom - 1) * view.clientHeight) / 2,
  );
}
$("#plus").onclick = () => scale(0.5);
$("#less").onclick = () => scale(-0.5);
$("#close").onclick = () => dialog.close();
$("#prev").onclick = () => show(index - 1);
$("#next").onclick = () => show(index + 1);
dialog.onkeydown = (e) => {
  const action = {
    ArrowRight: "next",
    ArrowLeft: "prev",
    "+": "plus",
    "-": "less",
  }[e.key];
  if (action) {
    e.preventDefault();
    $("#" + action).click();
  }
};
view.ontouchstart = (e) => (start = e.touches[0].clientX);
view.ontouchend = (e) => {
  let dx = start - e.changedTouches[0].clientX;
  if (zoom === 1 && Math.abs(dx) > 60) show(index + Math.sign(dx));
};
dialog.onclose = () => {
  history.replaceState({}, "", location.pathname);
  document.querySelector("#lang").hash = "";
};
