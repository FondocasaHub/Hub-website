// Che cosa vede il costruttore. Usata da /area-costruttore e, come anteprima, dalla sezione «Cantieri» dell'Area Agenti.
// Riceve solo i dati di area_cantiere(): niente nomi di acquirenti, prezzo minimo, compenso o altri cantieri.
import React, { useState } from "react";
import "./cantiere.css";

const SCHEDE = ["In sintesi", "Il lavoro", "Le vendite", "Report del lunedì", "Documenti"];
const STATI = {
  fatto: ["Fatto", "fatto"], ricevuto: ["Ricevuto", "fatto"], "in corso": ["In corso", "corso"], "da fare": ["Da fare", "dopo"],
  "non previsto": ["Non previsto", "dopo"], "serve al costruttore": ["Serve a te", "serve"],
  "in attesa": ["In attesa della tua risposta", "serve"], accettata: ["Accettata, preliminare da firmare", "corso"],
  rifiutata: ["Rifiutata", "dopo"], ritirata: ["Ritirata dall'acquirente", "dopo"], "preliminare firmato": ["Preliminare firmato", "fatto"],
};
const MUTUO = { "da verificare": "Mutuo da verificare", prequalificato: "Mutuo prequalificato", "non prequalificato": "Mutuo non prequalificato", "senza mutuo": "Senza mutuo" };

const giorno = (iso, piu = 0) => { const [a, m, g] = iso.slice(0, 10).split("-").map(Number); return new Date(a, m - 1, g + piu); };
const scrivi = (d, opz) => d.toLocaleDateString("it-IT", opz).replace(/^1 /, "1° ");
const dataLunga = (iso) => (iso ? scrivi(giorno(iso), { day: "numeric", month: "long", year: "numeric" }) : "");
const dataBreve = (iso) => scrivi(giorno(iso), { day: "numeric", month: "short" });
const euro = (n) => (n == null ? "Da definire" : `${Number(n).toLocaleString("it-IT", { useGrouping: "always" })} €`);
const maiuscola = (t) => t[0].toUpperCase() + t.slice(1);
const conta = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;

const Stato = ({ s }) => <span className={`hc-s hc-${STATI[s][1]}`}>{STATI[s][0]}</span>;

function Lista({ righe, vuota }) {
  if (!righe.length) return <p className="hc-nota">{vuota}</p>;
  return (
    <ul className="hc-lista">
      {righe.map((r, i) => <li key={i}><span>{r.titolo}</span><Stato s={r.stato} />{r.testo && <small>{r.testo}</small>}</li>)}
    </ul>
  );
}

const Numeri = ({ voci }) => (
  <div className="hc-num">{voci.map(([n, t]) => <div key={t}><b>{n}</b><span>{t}</span></div>)}</div>
);

function Barre({ voci }) {
  const max = Math.max(1, ...voci.map((v) => v[1]));
  return voci.map(([t, n]) => <div className="hc-bar" key={t}><span>{t}</span><i style={{ width: `${(n / max) * 100}%` }} /><span>{n}</span></div>);
}

const rigaAttivita = (a) => ({ ...a, testo: [a.testo, a.data && dataLunga(a.data)].filter(Boolean).join(" · ") });

function Sintesi({ d }) {
  const quante = (s) => d.unita.filter((u) => u.stato === s).length;
  const serve = [
    ...d.proposte.filter((p) => p.stato === "in attesa").map((p) => ({ titolo: `Rispondere alla proposta ${p.codice} sull'unità ${p.unita}`, stato: "serve al costruttore", testo: `Ricevuta il ${dataLunga(p.ricevuta_il)}. La risposta si dà per iscritto.` })),
    ...d.attivita.filter((a) => a.stato === "serve al costruttore").map(rigaAttivita),
    ...d.documenti.filter((x) => x.stato === "serve al costruttore"),
  ];
  const fatte = d.attivita.filter((a) => a.stato === "fatto").sort((a, b) => (b.data || "").localeCompare(a.data || "")).slice(0, 3);
  const prossime = d.attivita.filter((a) => a.stato === "in corso" || a.stato === "da fare").sort((a, b) => (a.data || "9").localeCompare(b.data || "9")).slice(0, 3);
  return (
    <>
      <h2>Che cosa serve da te</h2>
      <Lista righe={serve} vuota="Per ora niente: abbiamo tutto quello che ci serve." />
      <h3>A che punto siamo</h3>
      <Numeri voci={[
        [quante("disponibile"), "unità disponibili"], [quante("riservata"), "riservate"], [quante("venduta"), "vendute"],
        [d.settimane.reduce((t, s) => t + s.contatti, 0), "contatti nei report"],
      ]} />
      <div className="hc-due">
        <div><h3>Ultime attività</h3><Lista righe={fatte.map(rigaAttivita)} vuota="Le attività concluse compariranno qui." /></div>
        <div><h3>Prossimi passi</h3><Lista righe={prossime.map(rigaAttivita)} vuota="Nessuna attività in programma." /></div>
      </div>
    </>
  );
}

function Lavoro({ d }) {
  const gruppi = [...new Set(d.attivita.map((a) => a.gruppo))];
  return (
    <>
      <h2>L'avanzamento del nostro lavoro</h2>
      <p className="hc-nota">Le attività previste dall'incarico, con lo stato e la data.</p>
      {gruppi.map((g) => <section key={g}><h3>{g}</h3><Lista righe={d.attivita.filter((a) => a.gruppo === g).map(rigaAttivita)} /></section>)}
    </>
  );
}

function Vendite({ d }) {
  const [sigla, setSigla] = useState(null);
  const u = d.unita.find((x) => x.sigla === sigla) || d.unita[0];
  return (
    <>
      <h2>Le unità</h2>
      {!u ? <p className="hc-nota">Stiamo inserendo le unità del cantiere.</p> : (
        <>
          <p className="hc-nota">Tocca un'unità per vedere i dettagli. «Riservata» vuol dire che c'è una proposta in corso.</p>
          {[...new Set(d.unita.map((x) => x.palazzina || ""))].map((p) => (
            <React.Fragment key={p}>
              {p && <h3>{p}</h3>}
              <div className="hc-unita">
                {d.unita.filter((x) => (x.palazzina || "") === p).map((x) => (
                  <button key={x.sigla} className={`hc-${x.stato}`} aria-pressed={x === u} onClick={() => setSigla(x.sigla)}>
                    <b>{x.sigla}</b><span>{x.tipologia}, {x.stato}</span>
                  </button>
                ))}
              </div>
            </React.Fragment>
          ))}
          <div className="hc-det" aria-live="polite">
            <b>Unità {u.sigla}</b>
            <dl>
              {u.palazzina && <div><dt>Palazzina</dt><dd>{u.palazzina}</dd></div>}
              <div><dt>Tipologia</dt><dd>{u.tipologia}</dd></div>
              <div><dt>Piano</dt><dd>{u.piano || "Da indicare"}</dd></div>
              {u.compreso && <div><dt>Compreso nel prezzo</dt><dd>{u.compreso}</dd></div>}
              <div><dt>Prezzo di listino</dt><dd>{euro(u.prezzo)}</dd></div>
              <div><dt>Stato</dt><dd>{maiuscola(u.stato)}</dd></div>
              <div><dt>Classe energetica di progetto</dt><dd>{d.cantiere.classe_energetica || "Da confermare"}</dd></div>
            </dl>
          </div>
        </>
      )}
      <h3>Le proposte</h3>
      <p className="hc-nota">Ogni proposta ha un codice. I dati dell'acquirente non compaiono qui: li trovi nella proposta scritta.</p>
      <Lista vuota="Non ci sono ancora proposte."
        righe={d.proposte.map((p) => ({ titolo: <><b>{p.codice}</b>, unità {p.unita}</>, stato: p.stato, testo: `${MUTUO[p.mutuo]} · ricevuta il ${dataLunga(p.ricevuta_il)}` }))} />
    </>
  );
}

function Report({ d }) {
  const [n, setN] = useState(0);
  const s = d.settimane[n];
  if (!s) return <><h2>Report del lunedì</h2><p className="hc-nota">Il primo report comparirà qui dopo la prima settimana di campagne.</p></>;
  const ultime = d.settimane.slice(n, n + 6).reverse();
  return (
    <>
      <h2>Settimana dal {scrivi(giorno(s.settimana), { day: "numeric", month: "long" })} al {scrivi(giorno(s.settimana, 6), { day: "numeric", month: "long", year: "numeric" })}</h2>
      <p className="hc-nota">Pubblicato il {scrivi(new Date(s.pubblicata_il), { day: "numeric", month: "long" })}, dopo il controllo dei numeri.</p>
      <Numeri voci={[[s.contatti, "contatti"], [s.visite, "visite"], [s.proposte, "proposte"], [`${s.richiamati} su ${s.contatti}`, "richiamati in 24 ore lavorative"]]} />
      {s.commento && <p className="hc-commento"><b>Il commento.</b> {s.commento}</p>}
      <div className="hc-due">
        <div><h3>Contatti per settimana</h3><Barre voci={ultime.map((x) => [dataBreve(x.settimana), x.contatti])} /></div>
        <div><h3>Da dove arrivano</h3><Barre voci={[["Portali", s.canali.portali], ["Meta", s.canali.meta], ["Google", s.canali.google], ["Telo e altro", s.canali.altro]]} /></div>
      </div>
      {d.settimane.length > 1 && (
        <>
          <h3>Tutti i report</h3>
          <div className="hc-sc"><table>
            <thead><tr><th>Settimana del</th><th>Contatti</th><th>Visite</th><th>Proposte</th><th /></tr></thead>
            <tbody>{d.settimane.map((x, i) => (
              <tr key={x.settimana}><td>{dataLunga(x.settimana)}</td><td>{x.contatti}</td><td>{x.visite}</td><td>{x.proposte}</td>
                <td>{i === n ? "Aperto" : <button className="hc-link" onClick={() => setN(i)}>Apri</button>}</td></tr>
            ))}</tbody>
          </table></div>
        </>
      )}
      <p className="hc-stampa"><button className="hc-btn" onClick={() => window.print()}>Salva in PDF</button></p>
    </>
  );
}

const Documenti = ({ d }) => (
  <>
    <h2>I documenti del cantiere</h2>
    <p className="hc-nota">Che cosa abbiamo ricevuto e che cosa manca per vendere.</p>
    <Lista righe={d.documenti.filter((x) => x.stato !== "non previsto")} vuota="Nessun documento in elenco." />
  </>
);

const VISTE = [Sintesi, Lavoro, Vendite, Report, Documenti];

export default function AreaCantiere({ dati, avviso, azioni }) {
  const [scheda, setScheda] = useState(0);
  const c = dati.cantiere;
  const Vista = VISTE[scheda];
  const sotto = [conta(dati.unita.length, "unità", "unità"), c.comune, c.consegna_prevista && `consegna prevista: ${scrivi(giorno(c.consegna_prevista), { month: "long", year: "numeric" })}`];
  return (
    <div className="hc">
      {avviso && <div className="hc-demo">{avviso}</div>}
      <div className="hc-testa"><div className="hc-w">
        <div className="hc-top"><img src="/images/logo-hub-development.png" alt="HUB Development" />{azioni}</div>
        <h1>{c.nome}</h1>
        <p className="hc-sub">{sotto.filter(Boolean).join(" · ")}</p>
        <nav className="hc-nav" aria-label="Sezioni del cantiere">
          {SCHEDE.map((t, i) => (
            <button key={t} aria-current={i === scheda ? "page" : undefined}
              onClick={(e) => { setScheda(i); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" }); }}>{t}</button>
          ))}
        </nav>
      </div></div>
      <div className="hc-corpo"><div className="hc-w"><Vista d={dati} /></div></div>
      <div className="hc-piede"><div className="hc-w">
        <img src="/images/immobile/piedino.png" alt="Fondocasa, WeUnit, Henia: il nostro gruppo" />
        <p>FC Punto Hub S.r.l., Via Pietro Mascagni 35, Napoli · <a href="tel:+3908118653202">081 18653202</a> · <a href="/area-costruttore?informativa" target="_blank" rel="noopener">Informativa privacy</a></p>
      </div></div>
    </div>
  );
}
