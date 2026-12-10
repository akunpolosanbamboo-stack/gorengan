/* CGU Glory — Liquid Glass runtime
   Memakai GSAP (stagger/floating), Motion (spring), Lenis (smooth scroll).
   Semua fitur punya fallback CSS bila library gagal dimuat. */
(function(){
  "use strict";
  var W = window, D = document, root = D.documentElement;
  var G, M, hasLenis, useG = false, useM = false;
  var reduce = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = W.matchMedia && W.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var LITE = root.classList.contains("lite");
  function detect(){
    G = W.gsap; M = W.Motion; hasLenis = typeof W.Lenis === "function";
    useG = !!(G && !reduce); useM = !!(M && M.animate && !reduce && !LITE);
    if(useG && !LITE) root.classList.add("has-gsap");
    if(useM) root.classList.add("has-motion");
  }

  function spring(el, props, o){
    o = o || {};
    if(useM){
      try{ return M.animate(el, props, { type:"spring", stiffness:o.k||420, damping:o.d||26, mass:o.m||.9, delay:o.delay||0 }); }catch(e){}
    }
    return null;
  }
  function $$(s, r){ return Array.prototype.slice.call((r||D).querySelectorAll(s)); }

  /* ---------- Lenis ---------- */
  var lenis = null;
  function initLenis(){
    if(!hasLenis || reduce || LITE) return;
    try{
      lenis = new W.Lenis({
        lerp:.085, smoothWheel:true, wheelMultiplier:1,
        prevent:function(n){ return !!(n.closest && n.closest(".modal-bg,.notice-modal-bg,.jxe-pop-bg,.premium-load,.overlay,#adm-pop-bg,.scroll,.logs,.gsel-menu,.dock,textarea")); }
      });
      if(useG){ G.ticker.add(function(t){ lenis.raf(t*1000); }); G.ticker.lagSmoothing(0); }
      else { (function r(t){ lenis.raf(t); requestAnimationFrame(r); })(0); }
    }catch(e){ lenis = null; }
  }

  /* ---------- latar orb mengambang (GSAP) ---------- */
  function initOrbs(){
    var o = D.createElement("div"); o.className = "orbs"; o.innerHTML = "<i></i><i></i><i></i>";
    D.body.insertBefore(o, D.body.firstChild);
    if(!useG || LITE) return;
    $$("i", o).forEach(function(el, i){
      (function loop(){
        G.to(el, { x:(Math.random()-.5)*160, y:(Math.random()-.5)*130, scale:.9+Math.random()*.35,
          duration:12+Math.random()*10, ease:"sine.inOut", onComplete:loop });
      })();
    });
    $$(".logo,.lg-ic,.tb-logo,.notice-check").forEach(function(el){
      G.to(el, { y:-4, duration:2.6, ease:"sine.inOut", yoyo:true, repeat:-1 });
    });
  }

  /* ---------- reveal bertingkat (stagger) ---------- */
  var REVEAL = ".card,.panel,.stat,.stat-box,.buy-banner,.admin-intro,.adm-bulk-bar,.guild-analytics>*,.tx-row,.top,.glass-block";
  function reveal(els, o){
    o = o || {};
    els = els.filter(Boolean); if(!els.length || reduce) return;
    if(LITE || (!useG && !useM)){
      /* HP / tanpa library: hanya opacity + transform lewat WAAPI (jalan di compositor) */
      els.slice(0, 8).forEach(function(el, i){
        if(!el.animate) return;
        el.animate([{ opacity:0, transform:"translate3d(0,14px,0)" }, { opacity:1, transform:"none" }],
          { duration:380, delay:i*40, easing:"cubic-bezier(.22,1,.36,1)", fill:"backwards" });
      });
      return;
    }
    if(useG){
      G.killTweensOf(els);
      G.fromTo(els, { y:o.y==null?22:o.y, opacity:0 },
        { y:0, opacity:1, duration:.7, ease:"power3.out", stagger:o.stagger||.06, delay:o.delay||0, clearProps:"transform,opacity", force3D:true });
    }else if(useM){
      try{ M.animate(els, { opacity:[0,1], y:[26,0], scale:[.975,1] }, { type:"spring", stiffness:260, damping:24, delay:M.stagger ? M.stagger(o.stagger||.06, {startDelay:o.delay||0}) : 0 }); }catch(e){}
    }else{
      els.forEach(function(el, i){ el.style.animation = "pageIn .55s var(--ease) both"; el.style.animationDelay = (i*60)+"ms"; });
    }
  }
  function enter(page){
    if(!page) return;
    var list = $$(REVEAL, page).filter(function(el){ return el.offsetParent !== null; });
    if(list.length > 26) list = list.slice(0, 26);
    reveal(list);
  }

  /* daftar dinamis: animasikan hanya saat konten pertama kali muncul */
  function isSkeleton(el){ return !el || el.classList.contains("skel-wrap") || el.classList.contains("empty") || el.classList.contains("empty-groups"); }
  function watchList(c){
    if(c._wl) return; c._wl = 1;
    c._had = !isSkeleton(c.firstElementChild);
    new MutationObserver(function(){
      var has = !isSkeleton(c.firstElementChild);
      if(has && !c._had){
        c._had = true;
        var items = $$(".clan-hero,.clan-map-wrap,.glory-chart-card,.guild-card,.gi-card,.account,.row,.tx-row,.log", c);
        if(!items.length) items = $$(":scope > *", c);
        reveal(items.slice(0, 24), { y:18, stagger:.055 });
      }else if(!has){ c._had = false; }
    }).observe(c, { childList:true });
  }

  /* ---------- indikator kaca cair (dock, segmented, chip) ---------- */
  function place(c, animate){
    var ind = c._ind, a = c.querySelector(":scope > .active:not(.ind)");
    if(!a || !a.offsetWidth){ ind.style.opacity = 0; c._placed = false; return; }
    var x = a.offsetLeft, w = a.offsetWidth, h = a.offsetHeight, y = a.offsetTop;
    ind.style.opacity = 1; ind.style.top = y+"px"; ind.style.height = h+"px";
    if(!animate || !c._placed){
      ind.style.width = w+"px"; ind.style.transform = "translateX("+x+"px)";
      if(useM){ try{ M.animate(ind, { x:x }, { duration:0 }); }catch(e){} }
      c._placed = true; c._x = x; return;
    }
    if(useM){
      spring(ind, { x:x, width:w }, { k:380, d:30, m:.9 });
    }else{
      ind.style.width = w+"px"; ind.style.transform = "translateX("+x+"px)";
    }
    /* efek cairan: lensa meregang sebentar saat berpindah */
    if(!reduce && ind.animate && Math.abs(x - (c._x||0)) > 4){
      try{ ind.animate({ scale:["1 1","1.16 .86","1 1"] }, { duration:520, easing:"cubic-bezier(.3,.7,.3,1)" }); }catch(e){}
    }
    c._x = x;
  }
  function seg(c){
    if(c._ind) return;
    var ind = D.createElement("i"); ind.className = "ind"; c.insertBefore(ind, c.firstChild); c._ind = ind;
    var raf = 0, up = function(anim){ cancelAnimationFrame(raf); raf = requestAnimationFrame(function(){ place(c, anim); }); };
    new MutationObserver(function(m){
      for(var i=0;i<m.length;i++){ if(m[i].target !== ind){ up(true); break; } }
    }).observe(c, { subtree:true, attributes:true, attributeFilter:["class"], childList:true });
    if(W.ResizeObserver) new ResizeObserver(function(){ up(false); }).observe(c);
    W.addEventListener("resize", function(){ up(false); });
    D.fonts && D.fonts.ready && D.fonts.ready.then(function(){ up(false); });
    up(false);
    if(c.dataset.seg === "dock" && fine) magnify(c);
  }
  /* pembesaran ikon ala dock iOS (desktop) */
  function magnify(dock){
    var items = function(){ return $$(".dock-item", dock); };
    dock.addEventListener("pointermove", function(e){
      items().forEach(function(it){
        var ic = it.querySelector("i"); if(!ic) return;
        var r = it.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width/2));
        var s = 1 + Math.max(0, 1 - d/120) * .32;
        if(useM) spring(ic, { scale:s, y:-(s-1)*14 }, { k:520, d:26 }); else ic.style.transform = "scale("+s+")";
      });
    });
    dock.addEventListener("pointerleave", function(){
      items().forEach(function(it){ var ic = it.querySelector("i"); if(!ic) return;
        if(useM) spring(ic, { scale:1, y:0 }, { k:420, d:20 }); else ic.style.transform = ""; });
    });
  }

  /* ---------- efek tekan (spring) ---------- */
  var PRESS = "button:not(:disabled),.btn,.buy-banner,.map-grp-node,a.dock-item";
  function initPress(){
    if(!useM) return;
    D.addEventListener("pointerdown", function(e){
      var t = e.target.closest && e.target.closest(PRESS);
      if(!t || t.classList.contains("gsel-opt") || t.classList.contains("password-toggle")) return;
      t._pr = true;
      spring(t, { scale:t.classList.contains("dock-item") ? .88 : .94 }, { k:700, d:30 });
    }, true);
    var rel = function(){
      $$(PRESS).forEach(function(t){ if(t._pr){ t._pr = false; spring(t, { scale:1 }, { k:380, d:13 }); } });
    };
    D.addEventListener("pointerup", rel, true); D.addEventListener("pointercancel", rel, true); D.addEventListener("pointerleave", rel, true);
  }

  /* ---------- kilau kaca mengikuti pointer ---------- */
  var GL = ".card,.panel,.stat,.stat-box,.gi-card,.account,.guild-card,.clan-hero,.buy-banner,.glory-chart-card,.clan-map-wrap,.row,.glass";
  function initGlare(){
    if(LITE || !fine) return;
    var raf = 0, ev;
    D.addEventListener("pointermove", function(e){
      ev = e; if(raf) return;
      raf = requestAnimationFrame(function(){
        raf = 0; var t = ev.target.closest && ev.target.closest(GL); if(!t) return;
        var r = t.getBoundingClientRect();
        t.style.setProperty("--mx", (ev.clientX - r.left)+"px"); t.style.setProperty("--my", (ev.clientY - r.top)+"px");
      });
    }, { passive:true });
  }

  /* ---------- select ala iOS ---------- */
  function gsel(sel){
    if(sel._g) return; sel._g = 1;
    var w = D.createElement("div"); w.className = "gsel"; sel.parentNode.insertBefore(w, sel); w.appendChild(sel);
    var b = D.createElement("button"); b.type = "button"; b.className = "gsel-btn"; b.innerHTML = "<span></span><i class=\"fa-solid fa-chevron-down\"></i>";
    var m = D.createElement("div"); m.className = "gsel-menu"; m.setAttribute("data-lenis-prevent", "");
    w.appendChild(b); w.appendChild(m);
    function sync(){ b.firstChild.textContent = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : "";
      $$(".gsel-opt", m).forEach(function(o){ o.classList.toggle("sel", o.dataset.v === sel.value); }); }
    $$("option", sel).forEach(function(op){
      var o = D.createElement("button"); o.type = "button"; o.className = "gsel-opt"; o.dataset.v = op.value; o.textContent = op.text;
      o.onclick = function(){ sel.value = op.value; sel.dispatchEvent(new Event("change", { bubbles:true })); sync(); close(); };
      m.appendChild(o);
    });
    function open(){
      w.classList.add("open");
      if(useM) spring(m, { opacity:[0,1], scale:[.92,1], y:[-8,0] }, { k:520, d:28 });
      var s = m.querySelector(".sel"); if(s) m.scrollTop = s.offsetTop - 60;
    }
    function close(){ w.classList.remove("open"); }
    b.onclick = function(e){ e.stopPropagation(); w.classList.contains("open") ? close() : open(); };
    D.addEventListener("click", function(e){ if(!w.contains(e.target)) close(); });
    D.addEventListener("keydown", function(e){ if(e.key === "Escape") close(); });
    sel.addEventListener("change", sync); sync();
  }

  /* ---------- modal: pop spring ---------- */
  function initModals(){
    var SEL = ".modal-bg,.notice-modal-bg,.jxe-pop-bg,.premium-load,.overlay,#adm-pop-bg";
    $$(SEL).forEach(function(bg){
      var was = false;
      new MutationObserver(function(){
        var on = bg.classList.contains("active") || bg.classList.contains("show") || bg.classList.contains("open");
        if(on && !was){
          var card = bg.querySelector(".modal,.notice-modal,.jxe-pop-card,.launch-modal-box,.dialog,#adm-pop-card");
          if(card && useM && !reduce){ spring(card, { y:[40,0], scale:[.9,1] }, { k:360, d:22 }); }
          if(lenis) lenis.stop();
        }
        if(!on && was && lenis && !D.querySelector(".modal-bg.active,.notice-modal-bg.active,.jxe-pop-bg.active,.premium-load.active,.overlay.show,.overlay.open,#adm-pop-bg.open")) lenis.start();
        was = on;
      }).observe(bg, { attributes:true, attributeFilter:["class"] });
    });
  }

  /* ---------- API publik ---------- */
  var Glass = W.Glass = {
    enter: enter, reveal: reveal, seg: seg, spring: spring,
    /* ganti halaman dengan transisi: from & to adalah elemen halaman */
    swap: function(from, to, after){
      if(from === to) return;
      var go = function(){
        if(from){ from.classList.remove("active"); }
        to.classList.add("active");
        if(lenis){ lenis.scrollTo(0, { immediate:true }); } else { W.scrollTo(0, 0); }
        enter(to);
        after && after();
      };
      if(from && useG && !LITE && !reduce){ G.to(from, { opacity:0, y:-10, duration:.16, ease:"power1.in", onComplete:function(){ G.set(from, { clearProps:"opacity,transform" }); go(); } }); }
      else go();
    },
    scrollTop: function(){ lenis ? lenis.scrollTo(0) : W.scrollTo({ top:0, behavior:"smooth" }); }
  };

  function boot(){
    detect();
    initLenis(); initOrbs(); initPress(); initGlare();
    $$("[data-seg]").forEach(seg);
    $$("[data-stagger]").forEach(watchList);
    $$(".field select").forEach(gsel);
    initModals();
    /* masuk: header turun, dock naik, konten bertingkat */
    var hdr = D.querySelector(".topbar,.top"), dock = D.querySelector(".dock");
    if(!reduce){
      if(hdr && useM) spring(hdr, { y:[-70,0], opacity:[0,1] }, { k:240, d:22 });
      if(dock && useM) spring(dock, { y:[110,0], opacity:[0,1] }, { k:230, d:21, delay:.12 });
      var first = D.querySelector(".tab-page.active,.page.active"); if(first) enter(first);
      var lc = D.querySelector(".login-card"); if(lc) reveal([lc], { y:40 });
    }
  }
  if(D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();
})();
