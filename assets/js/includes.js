async function loadInclude(selector, url){
  const el = document.querySelector(selector);
  if(!el) return;

  const res = await fetch(url, { cache: "no-cache" });
  el.innerHTML = await res.text();
}

// Header laden
loadInclude("#site-header", "Modules/header.html");

async function loadInclude(selector, url){
  const el = document.querySelector(selector);
  if(!el) return;

  const res = await fetch(url, { cache: "no-cache" });
  el.innerHTML = await res.text();
}

function setActiveNavLink(){
  const path = location.pathname.split("/").pop() || "index.html"; // aktuelle Datei
  const links = document.querySelectorAll(".site-nav a, .mobile-menu a");

  links.forEach(a => {
    const href = a.getAttribute("href");
    if(!href) return;

    // nur Dateilinks vergleichen (ohne #...)
    const cleanHref = href.split("#")[0];
    const isHome = (path === "" || path === "index.html") && (cleanHref === "index.html" || cleanHref === "./" );

    if(cleanHref === path || isHome){
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    } else {
      a.classList.remove("active");
      a.removeAttribute("aria-current");
    }
  });
}

(async () => {
  await loadInclude("#site-header", "Modules/header.html");
  // falls du auch Footer lädst:
  // await loadInclude("#site-footer", "partials/footer.html");

  setActiveNavLink();
})();