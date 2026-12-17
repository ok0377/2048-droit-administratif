/* Mode iPhone Duo — chargé uniquement sur cet appareil (voir le script de détection dans index.html).
   Safari ne signale pas la pliure à la page : le passage en semi-ouvert se fait donc avec le bouton « Mode iPhone Duo ».
   Mode éteint : une colonne (titre, barre d'outils, plateau, panthéon).
   Mode allumé, paysage : titre + plateau d'un côté de la pliure, le reste de l'autre ; bouton « ⇄ Inverser ».
   Mode allumé, portrait : plateau au-dessus de la pliure, le reste en dessous.
   Aucune écoute d'événement ni minuterie : seulement du CSS, et un clic sur le bouton. */
(function () {
  var R = document.documentElement, ls;
  try { ls = localStorage; } catch (e) {}
  var lire = function (k) { try { return ls.getItem(k) === "1"; } catch (e) { return false; } };
  var ecrire = function (k, v) { try { ls.setItem(k, v ? "1" : "0"); } catch (e) {} };

  // svh (et non dvh) : la hauteur ne bouge pas quand les barres de Safari apparaissent ou se replient
  var css =
    '#plateau{width:min(100%,calc(100svh - 24px));margin-inline:auto}' +
    '.duo-btns{gap:6px;align-items:center}' +
    '.duo-btns button{display:flex;align-items:center;gap:6px;font-size:12px;padding:4px 9px;background:transparent;color:var(--bleu);border:1px solid var(--bleu2)}' +
    '.duo-btns button[aria-pressed=true]{background:var(--bleu2);color:#fff}' +
    '.duo-btns .duo-inv{display:none}' +
    '.duo-btns{display:flex}' +
    '@media(max-width:559px),(max-height:479px){.duo-btns{display:none}}' +  // écran extérieur (fermé) : pas de bouton
    '@media(min-width:560px) and (min-height:480px){.plie header{display:contents}' +
    '.plie h1{grid-area:t}.plie .droite{grid-area:d}.plie .bar{grid-area:b}.plie #plateau{grid-area:p}.plie .legende{grid-area:l}.plie footer{grid-area:f}}' +
    // pliure verticale : 36 px vides de part et d'autre du milieu de l'écran
    '@media(min-width:560px) and (min-height:480px) and (orientation:landscape){' +
    // colonne de droite = moitié de l'écran (--m, voir plus bas) : la barre latérale d'iOS 27.3 est à gauche et décale la page, pas la pliure
    '.plie main{max-width:none;margin:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,var(--m,1fr));grid-template-rows:auto auto auto 1fr;grid-template-areas:"t d" "p b" "p l" "p f";column-gap:36px;align-items:start}' +
    '.plie.inverse main{grid-template-areas:"d t" "b p" "l p" "f p"}' +
    '.plie h1{margin-bottom:12px}' +
    '.plie #plateau{width:min(100%,calc(100svh - 118px));justify-self:center}' +
    '.plie .droite{flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:8px 14px}' +
    '.plie .duo-btns .duo-inv{display:flex}' +
    // barre de droite (moitié droite de l'écran) aux couleurs de la photo de fond : ciel sable, pierre, ombre
    '.plie body::after{content:"";position:fixed;z-index:-1;top:0;bottom:0;right:0;width:475.5px;background:linear-gradient(rgba(200,183,157,.32),rgba(169,155,133,.28) 45%,rgba(110,106,98,.22) 80%,rgba(74,74,73,.15));box-shadow:inset 1px 0 0 rgba(255,255,255,.55);pointer-events:none}' +
    '.plie.inverse body::after{right:auto;left:0;width:calc(100vw - 475.5px);box-shadow:inset -1px 0 0 rgba(255,255,255,.55)}}' +
    // pliure horizontale : position estimée (la barre de Safari la décale)
    '@media(min-width:560px) and (min-height:480px) and (orientation:portrait){' +
    '.plie main{--haut:calc(100svh - 475.5px - 16px);display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"p p" "t d" "b b" "l l" "f f";grid-template-rows:var(--haut) auto auto auto auto;column-gap:10px;align-content:start}' +
    '.plie #plateau{width:min(100%,calc(var(--haut) - 8px));align-self:start}' +
    '.plie h1,.plie .droite{margin-top:36px}' +
    // moitié basse (sous la pliure, au milieu de l'écran) aux couleurs de la photo de fond
    '.plie body::after{content:"";position:fixed;z-index:-1;left:0;right:0;bottom:0;top:calc(100svh - 475.5px);background:linear-gradient(rgba(200,183,157,.32),rgba(169,155,133,.28) 40%,rgba(110,106,98,.22) 75%,rgba(74,74,73,.15));box-shadow:inset 0 1px 0 rgba(255,255,255,.55);pointer-events:none}}';
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // `screen` reste à 466×678 quel que soit l'écran : on reconnaît l'écran intérieur à la taille de la fenêtre.
  // L = grand côté de l'écran intérieur (951 px) ; la pliure est à L/2.
  var L = 951;
  // barre latérale des onglets (iOS 27.3, à gauche) : elle réduit la fenêtre sans bouger la pliure, qui reste au milieu de l'écran.
  // En paysage, la colonne de droite prend donc exactement la moitié de l'écran (moins marge 14 px et demi-espace 18 px).
  var calage = function () {
    var w = innerWidth, h = innerHeight, d = L - w; // innerWidth : valable dès l'en-tête (clientWidth peut y valoir 0)
    if (w > h && d > 24 && d < L * 0.6) R.style.setProperty("--m", (L / 2 - 32) + "px");
    else R.style.removeProperty("--m");
  };
  calage();
  addEventListener("resize", calage); addEventListener("pageshow", calage); document.addEventListener("DOMContentLoaded", calage); // ne se déclenche qu'à l'ouverture/fermeture de la barre ou à la rotation

  // état mémorisé appliqué tout de suite, avant le premier affichage
  R.classList.toggle("plie", lire("pli2048droit"));
  R.classList.toggle("inverse", lire("inverse2048droit"));

  document.addEventListener("DOMContentLoaded", function () {
    var w = document.createElement("div");
    w.className = "duo-btns";
    w.innerHTML =
      '<button type="button" aria-pressed="' + R.classList.contains("plie") + '" title="Écran semi-ouvert : répartit le contenu de part et d\'autre de la pliure">' +
      '<svg viewBox="0 0 24 16" width="22" height="15" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="1" y="1" width="9.6" height="14" rx="2.2"/><rect x="13.4" y="1" width="9.6" height="14" rx="2.2"/></svg>Mode iPhone Duo</button>' +
      '<button type="button" class="duo-inv" title="Intervertir la gauche et la droite">⇄ Inverser</button>';
    document.querySelector(".droite").appendChild(w);
    w.firstChild.onclick = function () {
      var v = R.classList.toggle("plie");
      this.setAttribute("aria-pressed", v);
      ecrire("pli2048droit", v);
    };
    w.lastChild.onclick = function () { ecrire("inverse2048droit", R.classList.toggle("inverse")); };
  });
})();
