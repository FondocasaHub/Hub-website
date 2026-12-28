// Pagina del sondaggio per il cliente. Legge e scrive solo con due funzioni del database (sondaggio_apri, sondaggio_rispondi).
import { MOMENTI, domandeDi, inForma } from "./domande.js";

const URL_DB = "https://iymxkvrgkhfaqcyxjsyz.supabase.co/rest/v1/rpc/";
const CHIAVE = "sb_publishable_NBu5yxfOtUSRW-ZYFL4JgQ_QBOxIVYT"; // pubblica per design, come in area-agenti/supabase.js
const box = document.getElementById("contenuto");
const codice = window.location.hash.slice(1);

async function chiama(funzione, corpo) {
  const r = await fetch(URL_DB + funzione, { method: "POST", headers: { apikey: CHIAVE, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
const nodo = (tag, attr = {}, ...figli) => {
  const n = Object.assign(document.createElement(tag), attr);
  n.append(...figli);
  return n;
};
const messaggio = (titolo, testo) => box.replaceChildren(nodo("h1", { textContent: titolo }), nodo("p", { textContent: testo }));

const FINE = {
  risposto: ["Abbiamo già la risposta", "Questo sondaggio risulta compilato. Grazie."],
  scaduto: ["Il link è scaduto", "Il sondaggio non è più aperto. Per qualsiasi cosa: 081 18653202."],
  inesistente: ["Link non valido", "Controlla di aver aperto il link intero, così come è nell'email."],
};

function domanda(d, forma, consulente) {
  const legenda = nodo("legend", { textContent: inForma(d.testo, forma, consulente) });
  if (d.facoltativa) legenda.append(" ", nodo("small", { textContent: "(facoltativa)" }));
  const f = nodo("fieldset", {}, legenda);
  f.dataset.campo = d.campo;
  if (d.tipo === "testo") {
    const t = nodo("textarea", { name: d.campo, maxLength: 1000 });
    t.setAttribute("aria-label", legenda.textContent);
    f.append(t);
  } else {
    const valori = d.valori || Array.from({ length: d.tipo === "nps" ? 11 : 5 }, (_, i) => { const v = String(d.tipo === "nps" ? i : i + 1); return [v, v]; });
    f.append(nodo("div", { className: "scelte" + (d.tipo === "nps" ? " nps" : d.valori && valori.length > 3 ? " lunghe" : "") },
      ...valori.map(([v, nome]) => nodo("label", {}, nodo("input", { type: "radio", name: d.campo, value: v }), nodo("span", { textContent: nome })))));
    if (d.estremi) f.append(nodo("div", { className: "estremi" }, nodo("span", { textContent: d.estremi[0] }), nodo("span", { textContent: d.estremi[1] })));
  }
  return f;
}

function mostra(s, prova) {
  const domande = domandeDi(s.momento, s.ruolo), tu = s.forma === "tu", consulente = s.consulente.trim().split(/\s+/)[0];
  const errore = nodo("p", { className: "errore", hidden: true });
  errore.setAttribute("role", "alert");
  const invia = nodo("button", { type: "submit", textContent: "Invia" });
  const campi = domande.map((d) => domanda(d, s.forma, consulente));
  const form = nodo("form", { noValidate: true }, ...campi, errore, invia);
  const valore = (campo) => String(new FormData(form).get(campo) ?? "").trim();
  const condizioni = () => domande.forEach((d, i) => { if (d.se) campi[i].hidden = !d.se[1].includes(valore(d.se[0])); });
  form.addEventListener("change", condizioni);
  condizioni();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const i = domande.findIndex((d) => !d.facoltativa && !valore(d.campo));
    if (i >= 0) {
      errore.textContent = tu ? "Manca una risposta: ti abbiamo riportato alla domanda." : "Manca una risposta: L'abbiamo riportata alla domanda.";
      errore.hidden = false;
      campi[i].scrollIntoView({ block: "center" });
      campi[i].querySelector("input")?.focus({ preventScroll: true });
      return;
    }
    errore.hidden = true; invia.disabled = true; invia.textContent = "Invio…";
    const risposte = Object.fromEntries(domande.filter((d, k) => !campi[k].hidden && valore(d.campo)).map((d) => [d.campo, valore(d.campo)]));
    try {
      const esito = prova ? "ok" : await chiama("sondaggio_rispondi", { p_codice: codice, p_risposte: risposte });
      if (FINE[esito]) return messaggio(...FINE[esito]);
      if (esito !== "ok") throw new Error(esito);
      messaggio(tu ? "Grazie, ci aiuti a migliorare" : "Grazie, ci aiuta a migliorare",
        risposte.richiamo === "si" || risposte.sospeso === "si" ? (tu ? "Un responsabile ti richiama entro 24 ore lavorative." : "Un responsabile La richiama entro 24 ore lavorative.")
          : prova ? "Era una prova: non è stato salvato nulla." : "Abbiamo ricevuto le risposte.");
      window.scrollTo(0, 0);
    } catch {
      errore.textContent = tu ? "Non siamo riusciti a salvare. Le risposte sono ancora qui: riprova tra poco." : "Non siamo riusciti a salvare. Le risposte sono ancora qui: riprovi tra poco.";
      errore.hidden = false; invia.disabled = false; invia.textContent = "Invia";
    }
  });
  box.replaceChildren(
    ...(prova ? [nodo("p", { className: "prova", textContent: "Prova: nomi di esempio, non viene salvato nulla." })] : []),
    nodo("h1", { textContent: `${s.nome ? s.nome + ", c" : "C"}om'è andata finora?` }),
    nodo("p", { textContent: `${inForma(MOMENTI[s.momento].intro, s.forma)} ${tu ? "Ti bastano" : "Le bastano"} un paio di minuti. Le risposte le leggono il responsabile e la direzione, non il consulente.` }),
    form);
}

const prova = codice.match(/^prova-([A-Z]\d)(?:-(tu|lei))?(?:-(venditore))?$/);
if (prova && MOMENTI[prova[1]]) mostra({ momento: prova[1], forma: prova[2] || "lei", ruolo: prova[3] || "acquirente", nome: "Maria", consulente: "Laura" }, true);
else if (!/^[0-9a-f]{64}$/.test(codice)) messaggio(...FINE.inesistente);
else chiama("sondaggio_apri", { p_codice: codice })
  .then((s) => (s.stato === "aperto" ? mostra(s, false) : messaggio(...FINE[s.stato])))
  .catch(() => messaggio("Pagina non disponibile", "C'è un problema momentaneo: il link resta valido, basta riaprirlo tra poco."));
window.addEventListener("hashchange", () => window.location.reload());
