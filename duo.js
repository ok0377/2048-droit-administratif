/* Adaptations propres à l'iPhone Duo — chargé uniquement sur cet appareil (voir le script de détection dans index.html).
   Écran déplié : une colonne (titre, barre d'outils, plateau, panthéon).
   Écran plié (semi-ouvert) : titre + plateau d'un côté de la pliure, scores + panthéon de l'autre ; bouton « Inverser ».
   La posture est lue automatiquement quand l'appareil la signale ; sinon un bouton « Semi-ouvert » permet de la régler à la main. */
(function () {
  "use strict";
  var R = document.documentElement, ls = null;
  try { ls = window.localStorage; } catch (e) {}
  var duo = R.classList.contains("duo"), diag = /[?&]diag=1/.test(location.search);
  var mm = function (q) { try { return window.matchMedia(q); } catch (e) { return { matches: false }; } };

  if (duo) {
    var st = document.createElement("style");
    // svh (et non dvh) : la hauteur ne bouge pas quand les barres de Safari apparaissent ou se replient, donc aucun recalcul pendant le jeu
    st.textContent =
      'html.duo main{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"t d" "b b" "p p" "l l" "f f";column-gap:10px;align-content:start}' +
      'html.duo .gauche,html.duo .cote{display:contents}' +
      'html.duo h1{grid-area:t;align-self:start}html.duo .droite{grid-area:d}html.duo .bar{grid-area:b}html.duo .legende{grid-area:l}html.duo footer{grid-area:f}' +
      'html.duo #plateau{grid-area:p;width:min(100%,calc(100svh - 24px));margin-inline:auto}' +
      'button.duo-b{display:none;font-size:12px;padding:4px 9px;background:transparent;color:var(--bleu);border:1px solid var(--bleu2)}' +
      'button.duo-b[aria-pressed=true]{background:var(--bleu2);color:#fff}' +
      '@media(min-width:640px){html.duo-manuel button.duo-man{display:block}}' +
      /* pliure verticale (paysage) : titre + plateau à gauche, le reste à droite ; 36 px vides de part et d'autre de la pliure */
      '@media(min-width:640px) and (orientation:landscape){' +
      'html.duo.plie main{max-width:none;margin:0;grid-template-columns:1fr 1fr;grid-template-areas:none;column-gap:0;align-items:start}' +
      'html.duo.plie .gauche,html.duo.plie .cote{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;min-width:0}' +
      'html.duo.plie .gauche{padding-right:18px}html.duo.plie .cote{padding-left:18px}' +
      'html.duo.plie.inverse .gauche{order:2;padding:0 0 0 18px}html.duo.plie.inverse .cote{order:1;padding:0 18px 0 0}' +
      'html.duo.plie h1,html.duo.plie .droite,html.duo.plie .bar,html.duo.plie #plateau,html.duo.plie .legende,html.duo.plie footer{grid-area:auto}' +
      'html.duo.plie .gauche h1{margin-bottom:12px}' +
      'html.duo.plie #plateau{width:min(100%,calc(100svh - 118px));justify-self:center}' +
      'html.duo.plie .cote .droite{flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:8px 14px}' +
      'html.duo.plie button.duo-inv{display:block}}' +
      /* pliure horizontale (portrait) : plateau au-dessus de la pliure, le reste en dessous (position estimée : la barre de Safari décale la pliure) */
      '@media(min-width:640px) and (orientation:portrait){' +
      'html.duo.plie main{--haut:calc(41svh - 16px);grid-template-areas:"p p" "t d" "b b" "l l" "f f";grid-template-rows:var(--haut) auto auto auto auto}' +
      'html.duo.plie #plateau{width:min(100%,calc(var(--haut) - 8px));align-self:start}' +
      'html.duo.plie h1,html.duo.plie .droite{margin-top:36px}}';
    document.head.appendChild(st);

    var init = function () {
      var main = document.querySelector("main"), h = main.querySelector("header");
      if (!h) return;
      var el = function (c) { var e = document.createElement("div"); e.className = c; return e; };
      var g = el("gauche"), c = el("cote"), d = h.querySelector(".droite");
      g.appendChild(h.querySelector("h1")); g.appendChild(document.getElementById("plateau"));
      c.appendChild(d); c.appendChild(main.querySelector(".bar")); c.appendChild(main.querySelector(".legende")); c.appendChild(main.querySelector("footer"));
      main.insertBefore(g, h); main.insertBefore(c, h); h.parentNode.removeChild(h);

      var btn = function (txt, cls, titre) { var b = document.createElement("button"); b.className = "duo-b " + cls; b.textContent = txt; b.title = titre; d.appendChild(b); return b; };
      var bm = btn("Semi-ouvert", "duo-man", "Écran plié : répartit le contenu de part et d'autre de la pliure");
      bm.setAttribute("aria-pressed", "false");
      var bi = btn("⇄ Inverser", "duo-inv", "Intervertir la gauche et la droite");

      var lire = function () { // true = plié (semi-ouvert), false = à plat ou fermé, null = l'appareil ne le signale pas
        var p = window.navigator.devicePosture;
        if (p && p.type) return p.type === "folded";
        if (mm("(device-posture: folded)").matches) return true;
        if (mm("(device-posture: continuous)").matches || mm("(device-posture: folded-over)").matches) return false;
        if (mm("(horizontal-viewport-segments: 2)").matches || mm("(vertical-viewport-segments: 2)").matches) return true;
        if (mm("(horizontal-viewport-segments: 1)").matches) return false;
        return null;
      };
      var manuel = false;
      try { manuel = ls && ls.getItem("pli2048droit") === "1"; } catch (e) {}
      var maj = function () {
        var s = lire(), auto = s !== null, plie = auto ? s : manuel;
        R.classList.toggle("plie", plie);
        R.classList.toggle("duo-manuel", !auto);
        bm.setAttribute("aria-pressed", String(manuel));
      };
      bm.onclick = function () { manuel = !manuel; try { ls.setItem("pli2048droit", manuel ? "1" : "0"); } catch (e) {} maj(); };
      var inv = false;
      try { inv = ls && ls.getItem("inverse2048droit") === "1"; } catch (e) {}
      R.classList.toggle("inverse", inv);
      bi.onclick = function () { inv = !inv; R.classList.toggle("inverse", inv); try { ls.setItem("inverse2048droit", inv ? "1" : "0"); } catch (e) {} };
      // se réadapte dès que l'appareil change de posture, de taille ou d'orientation (événements uniquement : aucune interrogation périodique)
      ["(device-posture: folded)", "(device-posture: continuous)", "(device-posture: folded-over)", "(horizontal-viewport-segments: 2)", "(vertical-viewport-segments: 2)", "(horizontal-viewport-segments: 1)"].forEach(function (q) {
        var m = mm(q); if (m.addEventListener) m.addEventListener("change", maj);
      });
      var dp = window.navigator.devicePosture; if (dp && dp.addEventListener) dp.addEventListener("change", maj);
      window.addEventListener("resize", maj); window.addEventListener("orientationchange", maj); window.addEventListener("pageshow", maj);
      if (window.visualViewport) window.visualViewport.addEventListener("resize", maj);
      if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", maj);
      maj();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  }

  if (diag) { // ?diag=1 : affiche ce que l'appareil indique, et journalise ce qui change quand on plie / déplie
    var journal = [], Q = ["(device-posture: continuous)", "(device-posture: folded)", "(device-posture: folded-over)", "(horizontal-viewport-segments: 2)", "(vertical-viewport-segments: 2)", "(orientation: landscape)"];
    var o = null, hms = function () { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + ":" + ("0" + d.getSeconds()).slice(-2); };
    var inset = function (c) { var e = document.createElement("div"); e.style.cssText = "position:absolute;visibility:hidden;width:env(safe-area-inset-" + c + ",-1px)"; R.appendChild(e); var w = getComputedStyle(e).width; R.removeChild(e); return w; };
    var show = function () {
      var p = window.navigator.devicePosture, v = window.visualViewport, mq = function (q) { return mm(q).matches ? "OUI" : "non"; };
      var t = "— événements reçus (récent en bas) —\n" + (journal.join("\n") || "(aucun : pliez ou dépliez l'appareil)") +
        "\n— état —\nDuo détecté " + (duo ? "OUI" : "non") + " | écran " + screen.width + "×" + screen.height + " | fenêtre " + innerWidth + "×" + innerHeight + " | dpr " + devicePixelRatio +
        "\nexterne " + outerWidth + "×" + outerHeight + " | dispo " + screen.availWidth + "×" + screen.availHeight + " | visualViewport " + (v ? Math.round(v.width) + "×" + Math.round(v.height) + " déc." + Math.round(v.offsetLeft) + "," + Math.round(v.offsetTop) + " éch." + v.scale : "absent") +
        "\nangle " + (screen.orientation ? screen.orientation.type + " " + screen.orientation.angle : "?") + " | marges sûres h/d/b/g " + inset("top") + " " + inset("right") + " " + inset("bottom") + " " + inset("left") +
        "\ndevicePosture " + (p ? p.type : "absent") + " | continuous " + mq("(device-posture: continuous)") + " folded " + mq("(device-posture: folded)") + " over " + mq("(device-posture: folded-over)") + " | segments h2 " + mq("(horizontal-viewport-segments: 2)") + " v2 " + mq("(vertical-viewport-segments: 2)") +
        "\nmise en page pliée : " + R.classList.contains("plie");
      if (!o) { o = document.createElement("pre"); o.id = "duo-diag"; o.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:99999;margin:0;padding:6px 8px;background:#fff;color:#000;font:10.5px/1.3 monospace;white-space:pre-wrap;border-top:2px solid #c00"; (document.body || R).appendChild(o); }
      o.textContent = t;
    };
    var note = function (nom) { return function () { var p = window.navigator.devicePosture; journal.push(hms() + " " + nom + " → fenêtre " + innerWidth + "×" + innerHeight + (p ? ", posture " + p.type : "")); if (journal.length > 7) journal.shift(); show(); }; };
    var go = function () {
      show();
      ["resize", "orientationchange", "pageshow", "visibilitychange"].forEach(function (n) { addEventListener(n, note(n)); });
      if (window.visualViewport) window.visualViewport.addEventListener("resize", note("visualViewport.resize"));
      if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", note("screen.orientation"));
      var dp = window.navigator.devicePosture; if (dp && dp.addEventListener) dp.addEventListener("change", note("devicePosture"));
      Q.forEach(function (q) { var m = mm(q); if (m.addEventListener) m.addEventListener("change", note("media " + q)); });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  }
})();
