import React, { useEffect, useState } from "react";
import { supabase, BUCKET, CARTELLE, SOTTOCARTELLE } from "./supabase";
import { BoxComunicazioni } from "./Comunicazioni.jsx";
import { BoxAccordo } from "./Accordi.jsx";
import { quantiCopioniDaFare } from "./Copioni.jsx";
import { quantiPromemoriaRecensione } from "./RichiesteRecensione.jsx";
import { quantiLeadDaFare, apriFonte } from "./Lead.jsx";
import BrochureDevelopment, { BROCHURE_GENERICA, haBrochure } from "./BrochureDevelopment.jsx";
import { numeriMeseAgente } from "./LeadAssegnati.jsx";
import { riepilogoPresidi } from "./Presidi.jsx";
import { dataBreve } from "./cancello-regole.js";
import { PIANO_INSERIMENTO, AGENDA, GIORNI, ROUTINE_LISTING, OBIETTIVI_LISTING } from "./contenuti";

const NOMI_RUOLO = { admin: "Admin", manager: "Manager", agente: "Agente", credito: "Consulente del credito", staff: "Staff" };

function Intestazione({ occhiello, titolo, testo }) {
  return (
    <div className="aa-intestazione">
      {occhiello && <p className="aa-occhiello">{occhiello}</p>}
      <h1 className="aa-titolo">{titolo}</h1>
      {testo && <p className="aa-sottotitolo">{testo}</p>}
    </div>
  );
}


const ICONE = {
  openhouse: "M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6",
  documenti: "M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6",
  istruzioni: "M9 11l2 2 4-4 M5 4h14v16H5z",
  crm: "M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1 M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M20 19v-1a4 4 0 0 0-3-3.9 M15 4.1a3 3 0 0 1 0 5.8",
  produttivita: "M4 6h16 M4 12h16 M4 18h10 M18 16l2 2-2 2",
  richieste: "M4 4h16v12H8l-4 4z M8 9h8 M8 12h5",
  compensi: "M4 7h16v10H4z M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M7 10v4 M17 10v4",
  valutazione: "M3 21h18 M5 21V8l7-5 7 5v13 M9 21v-5h6v5 M9 10h6",
  utility: "M4 4h16v16H4z M8 8h3 M9.5 6.5v3 M13 8h3 M8 15h3 M13 14l3 3 M16 14l-3 3",
  manager: "M12 3l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.4 6.7 19.1l1-5.8L3.5 9.2l5.9-.9z",
  copioni: "M4 6h12v12H4z M16 10l4-2v8l-4-2 M7 10h6 M7 13h4",
  formazione: "M3 5h18v14H3z M10 9l5 3-5 3z",
  onetoone: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20v-1a4 4 0 0 1 4-4h2 M21 20v-1a4 4 0 0 0-4-4h-2 M10 18h4",
};
function Icona({ nome }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONE[nome].split(" M").map((d, i) => <path key={i} d={(i ? "M" : "") + d} />)}
    </svg>
  );
}

/* ---------------- HOME ---------------- */
export function Home({ profilo, vai, isManager, vedeUtility }) {
  const oggi = new Date().getDay(); // 0 domenica ... 6 sabato
  const agendaOggi = AGENDA.filter((a) => a.giorno === oggi || (a.giorno === 0 && oggi >= 1 && oggi <= 5));
  const nome = (profilo.nome || "").split(" ")[0];
  const [daLeggere, setDaLeggere] = useState(0);
  useEffect(() => { quantiCopioniDaFare().then(setDaLeggere); }, []);
  const [promemoria, setPromemoria] = useState(0);
  useEffect(() => { quantiPromemoriaRecensione(profilo.id).then(setPromemoria); }, [profilo.id]);
  const [presidi, setPresidi] = useState({});
  useEffect(() => { riepilogoPresidi(profilo.id).then(setPresidi).catch(() => {}); }, [profilo.id]);
  const [{ tutti: leadDaFare, portali: portaliDaFare }, setLeadDaFare] = useState({ tutti: 0, portali: 0 });
  const vedeLead = ["agente", "manager", "admin", "credito"].includes(profilo.ruolo);
  useEffect(() => { if (vedeLead) quantiLeadDaFare().then(setLeadDaFare); }, [vedeLead]);
  // Solo per chi lavora i propri lead (non admin e manager): numeri del mese sulla card
  const numeriPropri = vedeLead && !["admin", "manager"].includes(profilo.ruolo);
  const [mieiNumeri, setMieiNumeri] = useState(null);
  useEffect(() => { if (numeriPropri) numeriMeseAgente(profilo.id).then(setMieiNumeri); }, [numeriPropri, profilo.id]);

  const riquadri = [
    { id: "documenti", titolo: "Documenti", testo: "Modulistica, procedure e materiali del tuo ruolo", icona: "documenti" },
    { id: "istruzioni", titolo: "Istruzioni e inserimento", testo: "Piano di inserimento, agenda e regole dello store", icona: "istruzioni" },
    { id: "crm", titolo: "CRM", testo: "Accesso a Vendilo: contatti e immobili", icona: "crm" },
    { id: "richieste", titolo: "Ingaggio Marketing", testo: "Richiedi foto, video e descrizione immobile al Marketing Hub", icona: "richieste" },
    { id: "social", titolo: "Social", testo: "I tuoi copioni, immagini e testi pronti per immobili e auguri, video su come lavoriamo", icona: "openhouse" },
    { id: "immobili", titolo: "Immobili", testo: "Scheda di ogni incarico: check-list della procedura, numeri, Open House e report per la proprietà", icona: "valutazione" },
    { id: "richieste-recensione", titolo: "Richieste di recensione", testo: "Messaggio e link personale pronti per i clienti conclusi: registro e promemoria automatici", icona: "richieste" },
    { id: "compensi", titolo: "Report compensi", testo: "Invia il report provvigioni con la pro-forma all'Amministrazione", icona: "compensi" },
    { id: "valutazioni", titolo: "Valutazione immobile", testo: "Compila online la scheda di valutazione: superfici, domande al proprietario, prezzi e PDF", icona: "valutazione" },
    { id: "revisione-prezzo", titolo: "Revisione prezzo", testo: "Listing Agent: riduzione del prezzo e rinnovo della scadenza dell'incarico, da stampare e far firmare", icona: "valutazione" },
    { id: "incarichi-ricerca", titolo: "Incarico di ricerca", testo: "Buyer Agent: incarico in esclusiva 6 mesi con scheda Cercacasa, lavorazioni ed esiti", icona: "valutazione" },
    { id: "produttivita", titolo: "Produttività", testo: "Valutazioni, portali, firma digitale, posta", icona: "produttivita" },
    { id: "firma", titolo: "Firma email", testo: "La tua firma HUB già pronta: copiala e incollala nella tua casella @fondocasa.it", icona: "documenti" },
  ];
  if (!vedeUtility) riquadri.splice(riquadri.findIndex((r) => r.id === "immobili"), 1);
  riquadri.unshift({ id: "one-to-one", titolo: "One to One e presenze",
    testo: ["admin", "manager"].includes(profilo.ruolo) ? "One to One di fine mese, presenze a riunioni ed eventi, recensioni e rating agenti" : "Prenota il One to One, compila la verifica mensile e guarda il tuo rating",
    icona: "onetoone" });
  riquadri.unshift({ id: "presidi", titolo: "Presidi", testo: "Calendario dei turni, scambio con i colleghi e chiamate del giorno", icona: "istruzioni",
    numeri: presidi.prossimo && `Il tuo prossimo turno: ${dataBreve(presidi.prossimo)}` });
  if (profilo.ruolo === "admin") riquadri.splice(2, 0, { id: "conoscersi", titolo: "Conoscersi",
    testo: "Riservato a te: il percorso di ogni collaboratore, famiglia e ricorrenze, diario delle One to One", icona: "onetoone" });
  if (["agente", "manager", "admin", "credito"].includes(profilo.ruolo)) {
    riquadri.unshift({ id: "lead", titolo: ["admin", "manager"].includes(profilo.ruolo) ? "Lead del team" : "I miei lead", testo: "Lead del sito assegnati in base al rating: chiamato, appuntamento, valutazione, incarico, follow up o KO", icona: "richieste",
      numeri: mieiNumeri && (mieiNumeri.totale === 0 ? "Questo mese: nessun lead assegnato"
        : `Questo mese: ${mieiNumeri.totale} lead${mieiNumeri.perCanale.length ? " (" + mieiNumeri.perCanale.map(([n, k]) => `${k} ${n}`).join(" · ") + ")" : ""}`) });
    riquadri.unshift({ id: "lead-portali", titolo: "Richieste portali", testo: "Clienti da Immobiliare.it e Idealista: chi compra, chi vende e chi cerca un mutuo", icona: "onetoone" });
    riquadri.unshift({ id: "giornata", titolo: "La mia giornata", testo: "Contatore contatti, piano del giorno e obiettivi personali di produttività", icona: "produttivita" });
  }
  riquadri.unshift({ id: "app", titolo: "App Chirone", testo: "Diario di oggi e Chiedi a Chirone dal telefono: installala sulla schermata Home", icona: "produttivita" });
  if (vedeUtility) riquadri.push({ id: "utility", titolo: "Utility", testo: "Moduli chiavi, assegni e proroghe in PDF; calcolo imposte, mutuo, provvigioni, superfici e usufrutto", icona: "utility" });
  if (isManager) riquadri.push({ id: "lead-assegnati", titolo: "Lead assegnati", testo: "Lead ricevuti da ogni agente per canale, quota attesa e scostamento, con esportazione CSV", icona: "manager" });
  if (isManager) riquadri.push({ id: "sondaggi", titolo: "Sondaggi clienti", testo: "Customer Care: chi richiamare, risposte dei clienti ed esigenze nuove", icona: "manager" });
  if (isManager) riquadri.push({ id: "manager", titolo: "Area Manager", testo: "Obiettivi, riunione del lunedì, compensi", icona: "manager" });
  if (isManager) riquadri.push({ id: "inserimenti", titolo: "Manuale di inserimento", testo: "Compila online la scheda del nuovo collaboratore e inviala allo Store Manager", icona: "istruzioni" });

  return (
    <>
      <Intestazione
        occhiello={NOMI_RUOLO[profilo.ruolo] + (profilo.team ? ` · ${profilo.team}` : "")}
        titolo={nome ? `Ciao ${nome}` : "Benvenuto"}
        testo="Tutto quello che ti serve per lavorare, in un unico posto."
      />


      <div className="aa-griglia">
        {riquadri.map((r) => (
          <button key={r.id} className="aa-riquadro" onClick={() => { if (r.id === "lead-portali") { apriFonte("portali"); return vai("lead"); } if (r.id === "lead") apriFonte(""); vai(r.id === "social" && daLeggere > 0 ? "copioni" : r.id); }}>
            <span className="aa-riquadro-icona"><Icona nome={r.icona} /></span>
            <strong>{r.titolo}{r.id === "social" && daLeggere > 0 && <em className="cp-bollino">{daLeggere} da leggere</em>}{r.id === "richieste-recensione" && promemoria > 0 && <em className="cp-bollino">{promemoria} da ricordare</em>}{r.id === "lead" && leadDaFare > 0 && <em className="cp-bollino">{leadDaFare} da fare</em>}{r.id === "lead-portali" && portaliDaFare > 0 && <em className="cp-bollino">{portaliDaFare} da fare</em>}{r.id === "presidi" && presidi.daRispondere > 0 && <em className="cp-bollino">{presidi.daRispondere} da rispondere</em>}</strong>
            <span>{r.testo}</span>
            {r.numeri && <small className="aa-riquadro-numeri">{r.numeri}</small>}
          </button>
        ))}
      </div>

      <BoxAccordo profilo={profilo} vai={vai} />

      <div className="aa-due-colonne">
      <BoxComunicazioni profilo={profilo} vai={vai} />
      <section className="aa-card">
        <h2 className="aa-h2">Oggi in agenda</h2>
        {presidi.oggi && <p><strong>Presidio di oggi:</strong> {presidi.oggi}</p>}
        {agendaOggi.length === 0 ? (
          <p className="aa-nota">Nessun appuntamento fisso oggi.</p>
        ) : (
          <ul className="aa-agenda">
            {agendaOggi.map((a, i) => (
              <li key={i}><span>{a.ora}</span>{a.cosa}</li>
            ))}
          </ul>
        )}
      </section>
      </div>
    </>
  );
}

/* ---------------- DOCUMENTI ---------------- */
async function apriDocumento(percorso) {
  const finestra = window.open("", "_blank");
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(percorso, 300);
  if (error || !data) {
    if (finestra) finestra.close();
    alert("Impossibile aprire il documento: " + (error?.message || "errore sconosciuto"));
    return;
  }
  if (finestra) finestra.location.href = data.signedUrl;
  else window.location.href = data.signedUrl;
}

function formatoDimensione(byte) {
  if (!byte) return "";
  if (byte < 1024 * 1024) return `${Math.max(1, Math.round(byte / 1024))} KB`;
  return `${(byte / 1024 / 1024).toFixed(1)} MB`;
}

function ElencoFile({ percorso, file, cerca = "" }) {
  const visibili = (file || []).filter((f) => f.name.toLowerCase().includes(cerca.toLowerCase()));
  if (file === null) return <p className="aa-nota">Caricamento…</p>;
  if (visibili.length === 0) return <p className="aa-nota">{file.length === 0 ? "Nessun documento caricato in questa cartella." : "Nessun risultato."}</p>;
  return (
    <ul className="aa-file">
      {visibili.map((f) => (
        <li key={f.id}>
          <button onClick={() => apriDocumento(`${percorso}/${f.name}`)}>
            <span className="aa-file-nome">{f.name}</span>
            <span className="aa-file-dim">{formatoDimensione(f.metadata?.size)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const elencaFile = (percorso) =>
  supabase.storage.from(BUCKET).list(percorso, { limit: 500, sortBy: { column: "name", order: "asc" } })
    .then(({ data }) => (data || []).filter((f) => f.id && !f.name.startsWith(".")));

function Sottocartella({ madre, sotto, vai }) {
  const [aperta, setAperta] = useState(false);
  const [file, setFile] = useState(null);
  const percorso = `${madre}/${sotto.id}`;
  useEffect(() => { if (aperta && file === null) elencaFile(percorso).then(setFile); }, [aperta, percorso, file]);
  return (
    <div className="aa-sottocartella">
      <button className="aa-sottocartella-testa" onClick={() => setAperta(!aperta)} aria-expanded={aperta}>
        <span className="aa-sottocartella-icona" aria-hidden="true">{aperta ? "▾" : "▸"}</span>
        <span><strong>{sotto.nome}</strong><small>{sotto.descr}</small></span>
      </button>
      {aperta && (
        <div className="aa-sottocartella-corpo">
          {sotto.id === "LISTING AGENT" && (
            <button className="aa-card aa-cartella-link" onClick={() => vai("revisione-prezzo")}>
              <div>
                <h2 className="aa-h2">Revisione prezzo di vendita · online</h2>
                <p className="aa-nota">Riduzione del prezzo e rinnovo della scadenza dell'incarico: compilalo con il proprietario, stampalo o salvalo in PDF</p>
              </div>
              <span className="aa-link">Apri →</span>
            </button>
          )}
          {sotto.id === "BUYER AGENT" && (
            <button className="aa-card aa-cartella-link" onClick={() => vai("incarichi-ricerca")}>
              <div>
                <h2 className="aa-h2">Incarico di ricerca immobiliare · online</h2>
                <p className="aa-nota">Compilalo con il cliente, registra le lavorazioni con data ed esito, stampalo o salvalo in PDF</p>
              </div>
              <span className="aa-link">Apri →</span>
            </button>
          )}
          <ElencoFile percorso={percorso} file={file} />
        </div>
      )}
    </div>
  );
}

export function Cartella({ cartella, vai, profilo }) {
  const [file, setFile] = useState(null);
  const [cerca, setCerca] = useState("");
  useEffect(() => { elencaFile(cartella.id).then(setFile); }, [cartella.id]);
  const sotto = SOTTOCARTELLE[cartella.id] || [];
  const conBrochure = cartella.id === "06-marketing" && haBrochure(profilo);

  return (
    <section className="aa-card aa-cartella">
      <div className="aa-cartella-testa">
        <div>
          <h2 className="aa-h2">{cartella.nome}</h2>
          <p className="aa-nota">{cartella.descr}</p>
        </div>
        {file && file.length > 6 && (
          <input className="aa-cerca" placeholder="Cerca…" value={cerca} onChange={(e) => setCerca(e.target.value)} />
        )}
      </div>
      {sotto.map((s) => <Sottocartella key={s.id} madre={cartella.id} sotto={s} vai={vai} />)}
      {conBrochure && <BrochureDevelopment profilo={profilo} />}
      <ElencoFile percorso={cartella.id} file={conBrochure && file ? file.filter((f) => f.name !== BROCHURE_GENERICA) : file} cerca={cerca} />
    </section>
  );
}

const LinkValutazione = ({ vai }) => (
  <button className="aa-card aa-cartella-link" onClick={() => vai("valutazioni")}>
    <div>
      <h2 className="aa-h2">Scheda valutazione immobile · online</h2>
      <p className="aa-nota">Compilala durante il sopralluogo: si salva nell'area riservata e la scarichi in PDF</p>
    </div>
    <span className="aa-link">Apri →</span>
  </button>
);

const LinkRevisionePrezzo = ({ vai }) => (
  <button className="aa-card aa-cartella-link" onClick={() => vai("revisione-prezzo")}>
    <div>
      <h2 className="aa-h2">Revisione prezzo di vendita · online</h2>
      <p className="aa-nota">Listing Agent: riduzione del prezzo e rinnovo della scadenza dell'incarico. Compilalo con il proprietario, stampalo o salvalo in PDF</p>
    </div>
    <span className="aa-link">Apri →</span>
  </button>
);

const LinkInserimento = ({ vai }) => (
  <button className="aa-card aa-cartella-link" onClick={() => vai("inserimenti")}>
    <div>
      <h2 className="aa-h2">Manuale di inserimento · online</h2>
      <p className="aa-nota">Scheda dei 16 step per ogni nuovo collaboratore: la compila il Team Manager, la verifica lo Store Manager</p>
    </div>
    <span className="aa-link">Apri →</span>
  </button>
);

export function Documenti({ vai, isManager, profilo }) {
  const [cartelle, setCartelle] = useState(null);
  useEffect(() => {
    Promise.all(CARTELLE.map((c) =>
      supabase.rpc("posso_vedere_cartella", { cartella: c.id }).then(({ data }) => (data ? c : null))
    )).then((r) => setCartelle(r.filter(Boolean)));
  }, []);

  return (
    <>
      <Intestazione occhiello="Archivio" titolo="Documenti" testo="Vedi solo le cartelle abilitate per il tuo ruolo. I link ai file scadono dopo 5 minuti: non inoltrarli." />
      {cartelle === null ? <p className="aa-nota">Caricamento…</p> : cartelle.map((c) => (
        <React.Fragment key={c.id}>
          <Cartella cartella={c} vai={vai} profilo={profilo} />
          {c.id === "02-agenti" && <LinkRevisionePrezzo vai={vai} />}
          {c.id === "02-agenti" && <LinkValutazione vai={vai} />}
          {c.id === "04-manager" && isManager && <LinkInserimento vai={vai} />}
        </React.Fragment>
      ))}
    </>
  );
}

/* ---------------- ISTRUZIONI ---------------- */
export function Istruzioni({ strumenti }) {
  const community = strumenti.find((s) => s.url.includes("community.agentestrategico"));
  return (
    <>
      <Intestazione occhiello="Inserimento" titolo="Istruzioni e piano di inserimento" testo="I passi per diventare operativo nei primi 10 giorni e le regole che valgono per tutti." />

      <section className="aa-card">
        <h2 className="aa-h2">Piano di inserimento</h2>
        <ol className="aa-piano">
          {PIANO_INSERIMENTO.map((f) => (
            <li key={f.fase}>
              <div className="aa-piano-fase">{f.fase}</div>
              <div>
                <strong>{f.titolo}</strong>
                <ul>{f.voci.map((v) => <li key={v}>{v}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="aa-card">
        <h2 className="aa-h2">Agenda settimanale obbligatoria</h2>
        <table className="aa-tabella">
          <thead><tr><th>Giorno</th><th>Orario</th><th>Attività</th></tr></thead>
          <tbody>
            {AGENDA.map((a, i) => (
              <tr key={i}><td>{a.giorno === 0 ? "Ogni giorno" : GIORNI[a.giorno]}</td><td>{a.ora}</td><td>{a.cosa}</td></tr>
            ))}
          </tbody>
        </table>
        {community && (
          <a className="aa-btn" href={community.url} target="_blank" rel="noopener noreferrer">Vai alla Community Agente Strategico ↗</a>
        )}
      </section>

      <section className="aa-card">
        <h2 className="aa-h2">Routine e obiettivi dei listing agent</h2>
        <div className="aa-numeri">
          {OBIETTIVI_LISTING.map((o) => (
            <div key={o.etichetta}><strong>{o.valore}</strong><span>{o.etichetta}</span></div>
          ))}
        </div>
        <ul className="aa-agenda aa-agenda-larga">
          {ROUTINE_LISTING.map((r) => <li key={r.quando}><span>{r.quando}</span>{r.cosa}</li>)}
        </ul>
      </section>
    </>
  );
}

/* ---------------- CRM ---------------- */
export function Crm({ strumenti }) {
  return (
    <>
      <Intestazione occhiello="CRM" titolo="Vendilo CRM" testo="Ogni contatto, notizia e immobile va inserito in Vendilo. Ogni giorno entro le 22:00 aggiorna i dati della giornata." />
      {strumenti.map((s) => (
        <section key={s.id} className="aa-card aa-crm">
          <div>
            <h2 className="aa-h2">{s.nome}</h2>
            {s.descrizione && <p className="aa-nota">{s.descrizione}</p>}
            <p className="aa-nota">Si apre la pagina di accesso di Vendilo: entra con le tue credenziali Vendilo. Consiglio: salvale nel browser per entrare più velocemente.</p>
          </div>
          <a className="aa-btn aa-btn-pieno" href={s.url} target="_blank" rel="noopener noreferrer">Accedi a {s.nome} ↗</a>
        </section>
      ))}
    </>
  );
}

/* ---------------- PRODUTTIVITÀ ---------------- */
export function Produttivita({ strumenti }) {
  return (
    <>
      <Intestazione occhiello="Strumenti" titolo="Produttività" testo="Ogni strumento si apre in una nuova scheda sulla sua pagina di accesso." />
      <div className="aa-griglia">
        {strumenti.map((s) => (
          <a key={s.id} className="aa-riquadro aa-strumento" href={s.url} target="_blank" rel="noopener noreferrer">
            <strong>{s.nome} <span aria-hidden="true">↗</span></strong>
            <span>{s.descrizione}</span>
            <small>{new URL(s.url).hostname.replace(/^www\./, "")}</small>
          </a>
        ))}
      </div>
    </>
  );
}

/* ---------------- AREA MANAGER ---------------- */
export function AreaManager({ vai }) {
  return (
    <>
      <Intestazione occhiello="Riservato" titolo="Area Manager" testo="Obiettivi, file della riunione del lunedì, piano compensi e report di team." />
      <LinkInserimento vai={vai} />
      <Cartella cartella={CARTELLE.find((c) => c.id === "04-manager")} />
    </>
  );
}
