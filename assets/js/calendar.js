/* =========================================================
   Calendar Widget (one month view, navigable)
   - Provide blockedRanges from backend (or hardcoded for now)
   - Highlights blocked ranges as connected blocks
   ========================================================= */

(function(global){
  const MONTHS_DE = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
  const WEEKDAYS_DE = ["Mo","Di","Mi","Do","Fr","Sa","So"];

  function pad(n){ return String(n).padStart(2, "0"); }
  function toISODate(d){ return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
  function parseISODate(s){
    // 'YYYY-MM-DD' (local)
    const [y,m,day] = s.split("-").map(Number);
    return new Date(y, m-1, day);
  }
  function startOfMonth(year, month){ return new Date(year, month, 1); }
  function endOfMonth(year, month){ return new Date(year, month+1, 0); }
  function addDays(date, days){
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }
  function sameDay(a,b){
    return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
  }
  function clampDate(date, min, max){
    const t = date.getTime();
    return new Date(Math.min(Math.max(t, min.getTime()), max.getTime()));
  }
  function inRange(date, start, end){
    const t = date.getTime();
    return t >= start.getTime() && t <= end.getTime();
  }
  function normalizeRanges(ranges){
    // ensures start<=end, and dates parsed
    return (ranges ?? []).map(r => {
      const s = (r.start instanceof Date) ? r.start : parseISODate(r.start);
      const e = (r.end instanceof Date) ? r.end : parseISODate(r.end);
      return s.getTime() <= e.getTime()
        ? {start:s, end:e, meta:r.meta ?? null}
        : {start:e, end:s, meta:r.meta ?? null};
    });
  }
  function dayIsBlocked(date, ranges){
    for(const r of ranges){
      if(inRange(date, r.start, r.end)) return r;
    }
    return null;
  }
  function isSameRange(a,b){
    // compare by start/end time (good enough for this widget)
    if(!a || !b) return false;
    return a.start.getTime() === b.start.getTime() && a.end.getTime() === b.end.getTime();
  }

  class CalendarWidget{
    constructor(target, options = {}){
      this.el = (typeof target === 'string') ? document.querySelector(target) : target;
      if(!this.el) throw new Error("CalendarWidget: target element not found");

      this.options = {
        title: options.title ?? "Verfügbarkeit",
        subtitle: options.subtitle ?? "Ein Monat pro Ansicht • Klickbar",
        weekStartsOnMonday: true,
        disabledBeforeToday: options.disabledBeforeToday ?? false,
        blockedRanges: normalizeRanges(options.blockedRanges ?? []),
        onDateClick: typeof options.onDateClick === "function" ? options.onDateClick : null
      };

      const today = new Date();
      this.current = new Date(today.getFullYear(), today.getMonth(), 1);
      if(options.initialMonth){
        const d = (options.initialMonth instanceof Date) ? options.initialMonth : parseISODate(options.initialMonth);
        this.current = new Date(d.getFullYear(), d.getMonth(), 1);
      }

      this.render();
    }

    setBlockedRanges(ranges){
      this.options.blockedRanges = normalizeRanges(ranges);
      this.renderGrid();
    }

    prevMonth(){
      this.current = new Date(this.current.getFullYear(), this.current.getMonth()-1, 1);
      this.render();
    }

    nextMonth(){
      this.current = new Date(this.current.getFullYear(), this.current.getMonth()+1, 1);
      this.render();
    }

    render(){
      this.el.innerHTML = "";
      this.el.classList.add("calendar");

      const header = document.createElement("div");
      header.className = "calendar-header";
      header.innerHTML = `
        <div class="calendar-title">
          <strong>${this.options.title}</strong>
          <span>${this.options.subtitle}</span>
        </div>
        <div class="calendar-nav">
          <button type="button" data-cal-prev aria-label="Vorheriger Monat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
          </button>
          <button type="button" data-cal-next aria-label="Nächster Monat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>
      `;

      const weekdays = document.createElement("div");
      weekdays.className = "calendar-weekdays";
      WEEKDAYS_DE.forEach(w => {
        const d = document.createElement("div");
        d.textContent = w;
        weekdays.appendChild(d);
      });

      const grid = document.createElement("div");
      grid.className = "calendar-grid";
      grid.setAttribute("data-cal-grid","");

      const legend = document.createElement("div");
      legend.className = "legend";
      legend.innerHTML = `
        <div class="item"><span class="swatch"></span> Blockiert / Belegt</div>
        <div class="item"><span class="swatch" style="background: rgba(255,255,255,.82); border-color: rgba(11,26,42,.08)"></span> Frei</div>
      `;

      this.el.appendChild(header);
      this.el.appendChild(this.makeMonthLabel());
      this.el.appendChild(weekdays);
      this.el.appendChild(grid);
      this.el.appendChild(legend);

      header.querySelector("[data-cal-prev]")?.addEventListener("click", () => this.prevMonth());
      header.querySelector("[data-cal-next]")?.addEventListener("click", () => this.nextMonth());

      this.renderGrid();
    }

    makeMonthLabel(){
      const wrap = document.createElement("div");
      wrap.style.padding = "0 14px 8px 14px";
      wrap.style.color = "var(--muted)";
      wrap.style.fontWeight = "750";
      wrap.style.display = "flex";
      wrap.style.justifyContent = "space-between";
      wrap.style.alignItems = "center";
      wrap.style.gap = "10px";

      const label = document.createElement("div");
      label.textContent = `${MONTHS_DE[this.current.getMonth()]} ${this.current.getFullYear()}`;

      const hint = document.createElement("div");
      hint.className = "pill";
      hint.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M8 7V3m8 4V3M4 11h16M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"/>
        </svg>
        <span>Monatsansicht</span>
      `;

      wrap.appendChild(label);
      wrap.appendChild(hint);
      return wrap;
    }

    renderGrid(){
      const grid = this.el.querySelector("[data-cal-grid]");
      if(!grid) return;
      grid.innerHTML = "";

      const year = this.current.getFullYear();
      const month = this.current.getMonth();
      const first = startOfMonth(year, month);
      const last = endOfMonth(year, month);

      // Determine start offset (Monday = 1 ... Sunday = 7)
      const weekday = (d) => {
        const wd = d.getDay(); // 0 Sun..6 Sat
        return wd === 0 ? 7 : wd; // 1..7
      };
      const startOffset = weekday(first) - 1; // 0..6 (Mon=0)
      const gridStart = addDays(first, -startOffset);

      // 6 weeks grid (42 days) for stable layout
      const total = 42;

      const today = new Date();
      const disableBefore = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      for(let i=0;i<total;i++){
        const date = addDays(gridStart, i);
        const iso = toISODate(date);
        const outside = date.getMonth() !== month;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "day";
        btn.setAttribute("data-date", iso);
        btn.setAttribute("aria-label", iso);
        btn.textContent = String(date.getDate());

        if(outside){
          btn.classList.add("outside");
          btn.setAttribute("tabindex", "-1");
        }

        const isDisabled = this.options.disabledBeforeToday && date.getTime() < disableBefore.getTime();
        if(isDisabled){
          btn.classList.add("disabled");
          btn.setAttribute("aria-disabled", "true");
        }

        // blocked ranges
        const range = dayIsBlocked(date, this.options.blockedRanges);
        if(range){
          btn.classList.add("blocked","in-range");
          btn.setAttribute("aria-disabled","true");

          const prevDate = addDays(date, -1);
          const nextDate = addDays(date, 1);
          const prevRange = dayIsBlocked(prevDate, this.options.blockedRanges);
          const nextRange = dayIsBlocked(nextDate, this.options.blockedRanges);

          const prevSame = isSameRange(prevRange, range);
          const nextSame = isSameRange(nextRange, range);

          if(!prevSame && !nextSame){
            btn.classList.add("range-single");
          }else{
            if(!prevSame) btn.classList.add("range-start");
            if(!nextSame) btn.classList.add("range-end");
          }

          // optional hint for backend metadata
          if(range.meta && range.meta.label){
            const sub = document.createElement("span");
            sub.className = "sub";
            sub.textContent = range.meta.label;
            btn.appendChild(sub);
          }
        }

        btn.addEventListener("click", () => {
          if(btn.classList.contains("outside")) return;
          if(btn.classList.contains("disabled")) return;

          const info = {
            date: iso,
            isBlocked: !!range,
            range: range ? {start: toISODate(range.start), end: toISODate(range.end), meta: range.meta} : null
          };
          this.options.onDateClick?.(info);
        });

        grid.appendChild(btn);
      }
    }
  }

  global.CalendarWidget = CalendarWidget;
})(window);
