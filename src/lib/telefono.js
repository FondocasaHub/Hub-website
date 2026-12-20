// Telefono internazionale: elenco dei prefissi, controllo e formato E.164 (+393331234567).
// Usato da src/components/TelefonoInternazionale.jsx.
// Copia della stessa logica, senza React, in public/js/telefono-internazionale.js (pagina /cercacasa):
// se cambi l'elenco o le regole qui, cambiale anche lì.

// [codice paese ISO, nome, prefisso]
export const PAESI = [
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

export const PAESE_PREDEFINITO = "IT";

// Bandierina dal codice paese (due lettere → simboli regionali Unicode).
export function bandiera(iso) {
  if (iso === "XK") return "🇽🇰";
  return iso.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

export function paese(iso) {
  return PAESI.find((p) => p[0] === iso) || PAESI[0];
}

const soloCifre = (s) => String(s || "").replace(/\D/g, "");

// Se la persona scrive il numero già con +39 / 0039, riconosce il paese.
// Restituisce { iso, nazionale } oppure null.
export function riconosciPrefisso(testo) {
  const t = String(testo || "").trim();
  if (!/^(\+|00)/.test(t)) return null;
  const cifre = soloCifre(t).replace(/^00/, "");
  const candidati = [...PAESI].sort((a, b) => b[2].length - a[2].length);
  for (const [iso, , pref] of candidati) {
    if (cifre.startsWith(pref)) {
      // Prefissi condivisi: +39 → Italia, +1 → Stati Uniti, +7 → Russia.
      const scelto = pref === "39" ? "IT" : pref === "1" ? "US" : iso;
      return { iso: scelto, nazionale: cifre.slice(pref.length) };
    }
  }
  return null;
}

// Numero nazionale valido per il paese? Restituisce il numero E.164 oppure "".
export function e164(iso, nazionale) {
  const [, , pref] = paese(iso);
  let n = soloCifre(nazionale);
  if (pref === "39") {
    // Italia (e Vaticano): cellulari 3xx, fissi 0x con lo zero, numeri da 6 a 11 cifre.
    if (!/^(3\d{8,9}|0\d{5,10})$/.test(n)) return "";
  } else if (pref === "378") {
    if (!/^\d{6,10}$/.test(n)) return "";
  } else {
    // Altri paesi: si toglie lo zero iniziale nazionale (es. 07… nel Regno Unito).
    n = n.replace(/^0+/, "");
    if (n.length < 6 || n.length + pref.length > 15) return "";
  }
  return "+" + pref + n;
}

export const MESSAGGIO_ERRORE = "Inserisci un numero di telefono valido per il paese scelto.";
