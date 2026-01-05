/* =========================================================
   Main JS (nav toggle + slider)
   ========================================================= */

(function(){
  const toggle = document.querySelector('[data-mobile-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  if(toggle && menu){
    toggle.addEventListener('click', () => {
      const open = menu.getAttribute('data-open') === 'true';
      menu.setAttribute('data-open', String(!open));
      menu.style.display = open ? 'none' : 'block';
      toggle.setAttribute('aria-expanded', String(!open));
    });
    // default closed on small screens (CSS shows it; we control via inline)
    menu.style.display = 'none';
    menu.setAttribute('data-open', 'false');
    toggle.setAttribute('aria-expanded', 'false');
  }

  // Slider
  const root = document.querySelector('[data-slider]');
  if(!root) return;

  const track = root.querySelector('[data-slides]');
  const slides = Array.from(root.querySelectorAll('[data-slide]'));
  const btnPrev = root.querySelector('[data-prev]');
  const btnNext = root.querySelector('[data-next]');
  const dots = Array.from(root.querySelectorAll('[data-dot]'));

  let index = 0;
  let timer = null;
  const intervalMs = 6500;

  function goTo(i, {announce=false} = {}){
    index = (i + slides.length) % slides.length;
    const x = -index * 100;
    track.style.transform = `translateX(${x}%)`;
    dots.forEach((d, di) => d.setAttribute('aria-current', di === index ? 'true' : 'false'));
    if(announce){
      const live = root.querySelector('[data-live]');
      if(live){
        const title = slides[index].querySelector('h3')?.textContent?.trim() || `Slide ${index+1}`;
        live.textContent = `Aktiv: ${title}`;
      }
    }
  }

  function start(){
    stop();
    timer = window.setInterval(() => goTo(index+1), intervalMs);
  }
  function stop(){
    if(timer) window.clearInterval(timer);
    timer = null;
  }

  btnPrev?.addEventListener('click', () => { stop(); goTo(index-1, {announce:true}); start(); });
  btnNext?.addEventListener('click', () => { stop(); goTo(index+1, {announce:true}); start(); });
  dots.forEach((d, di) => d.addEventListener('click', () => { stop(); goTo(di, {announce:true}); start(); }));

  // Pause on hover / focus
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', start);

  // Touch swipe (basic)
  let touchX = null;
  root.addEventListener('touchstart', (e) => touchX = e.touches?.[0]?.clientX ?? null, {passive:true});
  root.addEventListener('touchend', (e) => {
    if(touchX == null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchX;
    const dx = endX - touchX;
    if(Math.abs(dx) > 40){
      stop();
      goTo(index + (dx < 0 ? 1 : -1), {announce:true});
      start();
    }
    touchX = null;
  }, {passive:true});

  goTo(0);
  start();
})();
