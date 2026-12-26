try {
  const root = document.documentElement;
  root.classList.toggle("light", localStorage.theme === "light");
  if (
    location.pathname === "/" &&
    localStorage.lang === "ar" &&
    !document.referrer &&
    !location.search
  )
    location.replace("/ar/" + location.hash);
} catch {}
