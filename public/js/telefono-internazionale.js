// Telefono internazionale per le pagine HTML senza React (es. /cercacasa).
// Copia di src/lib/telefono.js: se cambi l'elenco o le regole lì, cambiale anche qui.
(function () {
  const PAESI = [
  ["IT", "Italia", "39"],
  ["SM", "San Marino", "378"],
  ["VA", "Città del Vaticano", "39"],
  ["CH", "Svizzera", "41"],
  ["FR", "Francia", "33"],
  ["DE", "Germania", "49"],
  ["ES", "Spagna", "34"],
  ["GB", "Regno Unito", "44"],
  ["IE", "Irlanda", "353"],
  ["PT", "Portogallo", "351"],
  ["BE", "Belgio", "32"],
  ["NL", "Paesi Bassi", "31"],
  ["LU", "Lussemburgo", "352"],
  ["AT", "Austria", "43"],
  ["MT", "Malta", "356"],
  ["GR", "Grecia", "30"],
  ["CY", "Cipro", "357"],
  ["SI", "Slovenia", "386"],
  ["HR", "Croazia", "385"],
  ["AL", "Albania", "355"],
  ["ME", "Montenegro", "382"],
  ["RS", "Serbia", "381"],
  ["BA", "Bosnia ed Erzegovina", "387"],
  ["MK", "Macedonia del Nord", "389"],
  ["XK", "Kosovo", "383"],
  ["BG", "Bulgaria", "359"],
  ["RO", "Romania", "40"],
  ["MD", "Moldavia", "373"],
  ["UA", "Ucraina", "380"],
  ["PL", "Polonia", "48"],
  ["CZ", "Repubblica Ceca", "420"],
  ["SK", "Slovacchia", "421"],
  ["HU", "Ungheria", "36"],
  ["DK", "Danimarca", "45"],
  ["SE", "Svezia", "46"],
  ["NO", "Norvegia", "47"],
  ["FI", "Finlandia", "358"],
  ["EE", "Estonia", "372"],
  ["LV", "Lettonia", "371"],
  ["LT", "Lituania", "370"],
  ["RU", "Russia", "7"],
  ["BY", "Bielorussia", "375"],
  ["GE", "Georgia", "995"],
  ["TR", "Turchia", "90"],
  ["IL", "Israele", "972"],
  ["LB", "Libano", "961"],
  ["AE", "Emirati Arabi Uniti", "971"],
  ["SA", "Arabia Saudita", "966"],
  ["QA", "Qatar", "974"],
  ["EG", "Egitto", "20"],
  ["MA", "Marocco", "212"],
  ["DZ", "Algeria", "213"],
  ["TN", "Tunisia", "216"],
  ["LY", "Libia", "218"],
  ["SN", "Senegal", "221"],
  ["NG", "Nigeria", "234"],
  ["GH", "Ghana", "233"],
  ["CI", "Costa d'Avorio", "225"],
  ["CM", "Camerun", "237"],
  ["ET", "Etiopia", "251"],
  ["ER", "Eritrea", "291"],
  ["KE", "Kenya", "254"],
  ["ZA", "Sudafrica", "27"],
  ["IN", "India", "91"],
  ["PK", "Pakistan", "92"],
  ["BD", "Bangladesh", "880"],
  ["LK", "Sri Lanka", "94"],
  ["CN", "Cina", "86"],
  ["JP", "Giappone", "81"],
  ["KR", "Corea del Sud", "82"],
  ["PH", "Filippine", "63"],
  ["TH", "Thailandia", "66"],
  ["VN", "Vietnam", "84"],
  ["SG", "Singapore", "65"],
  ["AU", "Australia", "61"],
  ["NZ", "Nuova Zelanda", "64"],
  ["US", "Stati Uniti", "1"],
  ["CA", "Canada", "1"],
  ["MX", "Messico", "52"],
  ["BR", "Brasile", "55"],
  ["AR", "Argentina", "54"],
  ["CL", "Cile", "56"],
  ["CO", "Colombia", "57"],
  ["PE", "Perù", "51"],
  ["VE", "Venezuela", "58"],
  ["EC", "Ecuador", "593"],
  ["UY", "Uruguay", "598"],
  ["DO", "Repubblica Dominicana", "1"],
  ["CU", "Cuba", "53"],
];

  function bandiera(iso) {
    return iso.toUpperCase().replace(/./g, function (c) { return String.fromCodePoint(127397 + c.charCodeAt(0)); });
  }
  function paese(iso) { return PAESI.find(function (p) { return p[0] === iso; }) || PAESI[0]; }
  function soloCifre(s) { return String(s || "").replace(/\D/g, ""); }

  function riconosciPrefisso(testo) {
    var t = String(testo || "").trim();
    if (!/^(\+|00)/.test(t)) return null;
    var cifre = soloCifre(t).replace(/^00/, "");
    var candidati = PAESI.slice().sort(function (a, b) { return b[2].length - a[2].length; });
    for (var i = 0; i < candidati.length; i++) {
      var pref = candidati[i][2];
      if (cifre.indexOf(pref) === 0) {
        var iso = pref === "39" ? "IT" : pref === "1" ? "US" : candidati[i][0];
        return { iso: iso, nazionale: cifre.slice(pref.length) };
      }
    }
    return null;
  }

  function e164(iso, nazionale) {
    var pref = paese(iso)[2];
    var n = soloCifre(nazionale);
    if (pref === "39") { if (!/^(3\d{8,9}|0\d{5,10})$/.test(n)) return ""; }
    else if (pref === "378") { if (!/^\d{6,10}$/.test(n)) return ""; }
    else { n = n.replace(/^0+/, ""); if (n.length < 6 || n.length + pref.length > 15) return ""; }
    return "+" + pref + n;
  }

  // Monta il selettore del prefisso davanti all'input del numero.
  // L'input resta quello della pagina; il valore E.164 si legge con TelefonoInternazionale.valore(input).
  function monta(input) {
    var box = document.createElement("span");
    box.style.cssText = "position:relative;flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;padding:4px 18px 8px 2px;border-bottom:1px solid var(--line, #ccc);font-size:14.5px;cursor:pointer;white-space:nowrap";
    var testo = document.createElement("span");
    var freccia = document.createElement("span");
    freccia.textContent = "\u25BE"; freccia.setAttribute("aria-hidden", "true");
    freccia.style.cssText = "position:absolute;right:2px;opacity:.6";
    var select = document.createElement("select");
    select.setAttribute("aria-label", "Prefisso internazionale");
    select.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px";
    PAESI.forEach(function (p) {
      var o = document.createElement("option");
      o.value = p[0]; o.textContent = bandiera(p[0]) + " " + p[1] + " (+" + p[2] + ")";
      select.appendChild(o);
    });
    select.value = "IT";
    function aggiorna() { var p = paese(select.value); testo.textContent = bandiera(p[0]) + " +" + p[2]; }
    select.addEventListener("change", aggiorna);
    aggiorna();
    box.appendChild(testo); box.appendChild(freccia); box.appendChild(select);
    var riga = document.createElement("div");
    riga.style.cssText = "display:flex;gap:10px;align-items:stretch";
    input.parentNode.insertBefore(riga, input);
    riga.appendChild(box); riga.appendChild(input);
    input.setAttribute("inputmode", "tel");
    input.setAttribute("autocomplete", "tel-national");
    input.addEventListener("input", function () {
      var r = riconosciPrefisso(input.value);
      if (r) { select.value = r.iso; aggiorna(); input.value = r.nazionale; }
    });
    input._prefisso = select;
  }

  function valore(input) {
    return input && input._prefisso ? e164(input._prefisso.value, input.value) : "";
  }

  window.TelefonoInternazionale = { PAESI: PAESI, bandiera: bandiera, e164: e164, riconosciPrefisso: riconosciPrefisso, monta: monta, valore: valore };
})();
