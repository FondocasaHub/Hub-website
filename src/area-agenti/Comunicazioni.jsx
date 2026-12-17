import React, { useEffect, useState, useCallback } from "react";
import { supabase, BUCKET, RUOLI } from "./supabase";

// Le comunicazioni sono salvate nella tabella "avvisi"; gli allegati nel bucket
// "documenti" sotto 00-comunicazioni/<id>/ (li vede solo chi vede la comunicazione).
export const CARTELLA_COMUNICAZIONI = "00-comunicazioni";

const oggiISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const dataBreve = (iso) => new Date(iso).toLocaleDateString("it-IT", { day: "2-digit", month: "short" });
const dataLunga = (iso) => new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
const isNuova = (iso) => Date.now() - new Date(iso).getTime() < 7 * 24 * 3600 * 1000;
const inEvidenza = (c) => !c.scade_il || c.scade_il >= oggiISO();
const nomeSicuro = (n) => n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.\- ()]/g, "_");

/* ---------- Ricevute di lettura (tabella "avvisi_letture") ---------- */
// Valgono dalla comunicazione del 3/12/2026 sera in poi: le precedenti non chiedono conferma.
const RICEVUTE_DAL = Date.parse("2026-12-03T20:00:00Z");
const chiedeRicevuta = (c) => Date.parse(c.pubblicato_il) >= RICEVUTE_DAL;
const oraBreve = (iso) => new Date(iso).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

// null = ricevute non disponibili (in caricamento o errore): in quel caso non si chiede nulla.
function useRicevute() {
  const [righe, setRighe] = useState(null);
  const carica = useCallback(async () => {
    const tutte = [];
    for (let da = 0; ; da += 1000) { // Supabase restituisce al massimo 1000 righe per volta
      const { data, error } = await supabase.from("avvisi_letture").select("avviso_id, user_id, letta_il")
        .order("avviso_id").order("user_id").range(da, da + 999);
      if (error) return setRighe(null);
      tutte.push(...data);
      if (data.length < 1000) return setRighe(tutte);
    }
  }, []);
  useEffect(() => { carica(); }, [carica]);
  return [righe, carica];
}
const miaRicevuta = (righe, c, profilo) => righe?.find((r) => r.avviso_id === c.id && r.user_id === profilo.id);
const daConfermare = (righe, c, profilo) => !!righe && profilo.ruolo !== "admin" && chiedeRicevuta(c) && !miaRicevuta(righe, c, profilo);

function ConfermaLettura({ c, righe, ricarica, profilo }) {
  const [stato, setStato] = useState({ invio: false, errore: "" });
  if (!righe || profilo.ruolo === "admin" || !chiedeRicevuta(c)) return null;
  const mia = miaRicevuta(righe, c, profilo);
  if (mia) return <p className="aa-ricevuta-ok" role="status">✓ Lettura confermata il {oraBreve(mia.letta_il)}</p>;
  const conferma = async () => {
    setStato({ invio: true, errore: "" });
    const { error } = await supabase.from("avvisi_letture").insert({ avviso_id: c.id });
    // 23505 = già confermata da un altro dispositivo
    if (error && error.code !== "23505") return setStato({ invio: false, errore: "Conferma non registrata. Riprova." });
    await ricarica();
    setStato({ invio: false, errore: "" });
  };
  return (
    <div className="aa-ricevuta">
      <button className="aa-btn aa-btn-pieno" onClick={conferma} disabled={stato.invio}>{stato.invio ? "Registrazione…" : "Confermo di aver letto"}</button>
      {stato.errore && <p className="aa-errore" role="alert">{stato.errore}</p>}
    </div>
  );
}

// Solo Admin: chi ha letto e chi manca, tra i collaboratori attivi che vedono la comunicazione.
function RiepilogoRicevute({ c, righe, profili }) {
  if (!righe || !profili.length || !chiedeRicevuta(c)) return null;
  const attesi = profili.filter((p) => p.attivo && p.ruolo !== "admin" && c.ruoli.includes(p.ruolo)
    && (!c.destinatari?.length || c.destinatari.includes(p.id)));
  if (!attesi.length) return null;
  const nome = (p) => p.nome || p.email;
  const quando = Object.fromEntries(righe.filter((r) => r.avviso_id === c.id).map((r) => [r.user_id, r.letta_il]));
  const letti = attesi.filter((p) => quando[p.id]).sort((a, b) => quando[a.id].localeCompare(quando[b.id]));
  const mancano = attesi.filter((p) => !quando[p.id]).sort((a, b) => nome(a).localeCompare(nome(b)));
  return (
    <details className="aa-ricevute">
      <summary>Letta da {letti.length} su {attesi.length}</summary>
      {mancano.length > 0 && <p><strong>Mancano:</strong> {mancano.map(nome).join(", ")}</p>}
      {letti.length > 0 && <p><strong>Hanno confermato:</strong> {letti.map((p) => `${nome(p)} (${oraBreve(quando[p.id])})`).join(", ")}</p>}
    </details>
  );
}

// Contatore per il menu in alto: comunicazioni ancora da leggere e confermare.
// Si ricarica a ogni cambio pagina, così il numero scende appena si conferma.
export function useComunicazioniDaLeggere(profilo, pagina) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!profilo || profilo.ruolo === "admin") return setN(0);
    let vivo = true;
    Promise.all([
      supabase.from("avvisi").select("id, pubblicato_il, destinatari").order("pubblicato_il", { ascending: false }).limit(200),
      supabase.from("avvisi_letture").select("avviso_id").eq("user_id", profilo.id),
    ]).then(([a, l]) => {
      if (!vivo || a.error || l.error) return;
      const lette = new Set((l.data || []).map((r) => r.avviso_id));
      setN((a.data || []).filter((c) => chiedeRicevuta(c) && !lette.has(c.id)
        && (!c.destinatari?.length || c.destinatari.includes(profilo.id))).length);
    });
    return () => { vivo = false; };
  }, [profilo, pagina]);
  return n;
}

async function apriAllegato(percorso) {
  const w = window.open("", "_blank");
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(percorso, 300);
  if (error || !data) { if (w) w.close(); return alert("Impossibile aprire l'allegato."); }
  if (w) w.location.href = data.signedUrl; else window.location.href = data.signedUrl;
}

function Allegati({ lista }) {
  if (!lista?.length) return null;
  return (
    <div className="aa-com-allegati">
      {lista.map((a) => (
        <button key={a.percorso} className="aa-chip" onClick={() => apriAllegato(a.percorso)}>
          <span aria-hidden="true">📎</span> {a.nome}
        </button>
      ))}
    </div>
  );
}

/* ---------- Riquadro in home (come "Oggi in agenda") ---------- */
export function BoxComunicazioni({ profilo, vai }) {
  const [righe] = useRicevute();
  const [lista, setLista] = useState(null);
  useEffect(() => {
    // In home ognuno vede le comunicazioni generali e quelle riservate a sé (l'admin non vede quelle personali degli altri)
    supabase.auth.getUser().then(({ data: u }) => {
      const mio = u?.user?.id;
      supabase.from("avvisi").select("*").order("pubblicato_il", { ascending: false }).limit(40)
        // Le personali (un solo destinatario) degli altri non affollano la home dell'admin; quelle di gruppo sì
        .then(({ data }) => setLista((data || []).filter((c) => !c.destinatari || c.destinatari.length > 1 || c.destinatari.includes(mio)).slice(0, 20)));
    });
  }, []);
  if (lista === null) return null;
  const aperte = lista.filter((c) => daConfermare(righe, c, profilo));
  const evidenza = lista.filter(inEvidenza).slice(0, 4);
  // Quelle da confermare stanno sempre in cima, anche se non sono più in evidenza
  const mostra = [...aperte, ...(evidenza.length ? evidenza : lista.slice(0, 3)).filter((c) => !aperte.includes(c))].slice(0, Math.max(4, aperte.length));

  return (
    <section className="aa-card">
      <div className="aa-card-testa">
        <h2 className="aa-h2">Comunicazioni</h2>
        <button className="aa-link" onClick={() => vai("comunicazioni")}>Vedi tutte →</button>
      </div>
      {aperte.length > 0 && <p className="aa-ricevuta-avviso">{aperte.length === 1 ? "Hai 1 comunicazione da leggere e confermare." : `Hai ${aperte.length} comunicazioni da leggere e confermare.`}</p>}
      {mostra.length === 0 ? <p className="aa-nota">Nessuna comunicazione.</p> : (
        <ul className="aa-agenda aa-com-lista">
          {mostra.map((c) => (
            <li key={c.id} onClick={() => vai(`comunicazioni/${c.id}`)}>
              <span>{dataBreve(c.pubblicato_il)}</span>
              <div>
                <strong>{c.titolo}</strong>
                {aperte.includes(c) ? <em className="aa-nuova aa-da-leggere">Da confermare</em> : isNuova(c.pubblicato_il) && <em className="aa-nuova">Nuova</em>}
                {c.allegati?.length > 0 && <small className="aa-nota"> · 📎 {c.allegati.length}</small>}
                {c.testo && <p className="aa-com-anteprima">{c.testo}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------- Archivio ---------- */
export function PaginaComunicazioni({ profilo, id }) {
  const [lista, setLista] = useState(null);
  const [righe, ricarica] = useRicevute();
  const [profili, setProfili] = useState([]);
  useEffect(() => {
    supabase.from("profiles").select("id, nome, email, ruolo, attivo").then(({ data }) => setProfili(data || []));
  }, []);
  const nomi = Object.fromEntries(profili.map((p) => [p.id, p.nome || p.email]));
  const riservata = (c) => {
    if (!c.destinatari?.length) return "";
    if (c.destinatari.length === 1) return ` · riservata a ${nomi[c.destinatari[0]] || "un collaboratore"}`;
    return ` · riservata a ${c.destinatari.length} collaboratori`;
  };
  useEffect(() => {
    supabase.from("avvisi").select("*").order("pubblicato_il", { ascending: false })
      .then(({ data }) => setLista(data || []));
  }, []);
  useEffect(() => {
    if (id && lista) document.getElementById(`com-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [id, lista]);

  return (
    <>
      <div className="aa-intestazione">
        <p className="aa-occhiello">Store Napoli Vomero</p>
        <h1 className="aa-titolo">Comunicazioni</h1>
        <p className="aa-sottotitolo">Circolari, avvisi e novità dello store, con i relativi allegati. A ogni nuova comunicazione ricevi un'email di avviso.</p>
      </div>
      {lista === null ? <p className="aa-nota">Caricamento…</p> : lista.length === 0 ? (
        <section className="aa-card"><p className="aa-nota">Nessuna comunicazione pubblicata.</p></section>
      ) : lista.map((c) => (
        <article key={c.id} id={`com-${c.id}`} className={`aa-card aa-com ${String(c.id) === String(id) ? "aa-com-attiva" : ""}`}>
          <p className="aa-occhiello">
            {dataLunga(c.pubblicato_il)}{c.autore ? ` · ${c.autore}` : ""}{riservata(c)}
            {isNuova(c.pubblicato_il) && <em className="aa-nuova">Nuova</em>}
          </p>
          <h2 className="aa-h2">{c.titolo}</h2>
          {c.testo && <p className="aa-com-testo">{c.testo}</p>}
          <Allegati lista={c.allegati} />
          {profilo.ruolo === "admin" ? <RiepilogoRicevute c={c} righe={righe} profili={profili} /> : <ConfermaLettura c={c} righe={righe} ricarica={ricarica} profilo={profilo} />}
        </article>
      ))}
    </>
  );
}

/* ---------- Gestione (solo Admin) ---------- */
const VUOTA = () => ({ titolo: "", testo: "", scade_il: "", ruoli: RUOLI.map((r) => r.id) });

export function GestioneComunicazioni({ profilo }) {
  const [lista, setLista] = useState([]);
  const [righe] = useRicevute();
  const [profili, setProfili] = useState([]);
  useEffect(() => {
    supabase.from("profiles").select("id, nome, email, ruolo, attivo").then(({ data }) => setProfili(data || []));
  }, []);
  const nomi = Object.fromEntries(profili.map((p) => [p.id, p.nome || p.email]));
  const [nuova, setNuova] = useState(VUOTA());
  const [file, setFile] = useState([]);
  const [stato, setStato] = useState({ invio: false, msg: "", errore: false });

  const carica = useCallback(() => {
    supabase.from("avvisi").select("*").order("pubblicato_il", { ascending: false })
      .then(({ data }) => setLista(data || []));
  }, []);
  useEffect(carica, [carica]);

  const avvisa = (msg, errore = false) => { setStato({ invio: false, msg, errore }); setTimeout(() => setStato((s) => ({ ...s, msg: "" })), 4000); };

  const pubblica = async (e) => {
    e.preventDefault();
    if (!nuova.ruoli.length) return avvisa("Scegli almeno un ruolo che vede la comunicazione.", true);
    setStato({ invio: true, msg: "Pubblicazione…", errore: false });
    const { data: c, error } = await supabase.from("avvisi")
      .insert({ titolo: nuova.titolo, testo: nuova.testo, scade_il: nuova.scade_il || null, ruoli: nuova.ruoli, autore: profilo.nome || profilo.email })
      .select("id").single();
    if (error) return avvisa(error.message, true);

    const allegati = [];
    for (let i = 0; i < file.length; i++) {
      setStato({ invio: true, msg: `Caricamento allegati ${i + 1} di ${file.length}…`, errore: false });
      const percorso = `${CARTELLA_COMUNICAZIONI}/${c.id}/${nomeSicuro(file[i].name)}`;
      const { error: errUp } = await supabase.storage.from(BUCKET).upload(percorso, file[i], { upsert: true });
      if (errUp) { avvisa(`${file[i].name}: ${errUp.message}`, true); continue; }
      allegati.push({ percorso, nome: file[i].name, dimensione: file[i].size });
    }
    if (allegati.length) await supabase.from("avvisi").update({ allegati }).eq("id", c.id);

    // Ogni comunicazione parte sempre con la notifica email (deciso da Nicola il 17/12/2026)
    setStato({ invio: true, msg: "Invio email di avviso…", errore: false });
    const r = await inviaEmail(c.id, false);
    setNuova(VUOTA()); setFile([]);
    avvisa(`Comunicazione pubblicata${r.errore ? ` — email non inviata: ${r.errore}. Usa "Invia email" qui sotto per riprovare` : ` — email inviata a ${r.inviate} collaboratori`}`, !!r.errore);
    carica();
  };

  const inviaEmail = async (id, forza) => {
    const { data, error } = await supabase.functions.invoke("notifica-comunicazione", { body: { id, forza } });
    if (error) {
      let msg = error.message;
      try { const b = await error.context?.json(); if (b?.errore) msg = b.errore; } catch { /* risposta non JSON */ }
      return { errore: msg };
    }
    if (data?.errore) return { errore: data.errore };
    const falliti = data?.falliti?.length ? ` (non recapitate: ${data.falliti.join(", ")})` : "";
    return { inviate: (data?.inviate ?? 0) + falliti };
  };

  const reinvia = async (c) => {
    const gia = c.email_inviata_il ? ` L'avviso è già stato inviato il ${new Date(c.email_inviata_il).toLocaleDateString("it-IT")}.` : "";
    const chi = c.destinatari?.length ? `ai ${c.destinatari.length} destinatari della comunicazione` : "a tutti i collaboratori dei ruoli scelti";
    if (!window.confirm(`Inviare l'email di avviso per "${c.titolo}" ${chi}?${gia}`)) return;
    setStato({ invio: true, msg: "Invio email di avviso…", errore: false });
    const r = await inviaEmail(c.id, true);
    avvisa(r.errore ? `Email non inviata: ${r.errore}` : `Email inviata a ${r.inviate} collaboratori`, !!r.errore);
    carica();
  };

  const elimina = async (c) => {
    if (!window.confirm(`Eliminare la comunicazione "${c.titolo}", i suoi allegati e le conferme di lettura?`)) return;
    if (c.allegati?.length) await supabase.storage.from(BUCKET).remove(c.allegati.map((a) => a.percorso));
    const { error } = await supabase.from("avvisi").delete().eq("id", c.id);
    if (error) return avvisa(error.message, true);
    carica();
  };

  return (
    <section className="aa-card">
      <p className="aa-nota">La comunicazione compare subito nel riquadro Comunicazioni della home di chi ha uno dei ruoli scelti, fino alla data "In evidenza fino al". Dopo resta nell'archivio Comunicazioni. Gli allegati confluiscono nella cartella Comunicazioni (voce Comunicazioni nel menu in alto). Ogni pubblicazione invia sempre l'email di avviso. A ogni destinatario viene chiesta la conferma di lettura: qui sotto vedi chi ha confermato e chi manca.</p>
      {stato.msg && <p className={stato.errore ? "aa-errore" : "aa-info"}>{stato.msg}</p>}
      <form className="aa-form" onSubmit={pubblica}>
        <label>Titolo<input value={nuova.titolo} onChange={(e) => setNuova({ ...nuova, titolo: e.target.value })} required /></label>
        <label>Testo<textarea rows={4} value={nuova.testo} onChange={(e) => setNuova({ ...nuova, testo: e.target.value })} /></label>
        <div className="aa-form aa-form-riga">
          <label>In evidenza in home fino al (facoltativo)<input type="date" value={nuova.scade_il} onChange={(e) => setNuova({ ...nuova, scade_il: e.target.value })} /></label>
          <label className="aa-btn aa-upload">+ Allegati (PDF, immagini, documenti)
            <input type="file" multiple onChange={(e) => { setFile([...file, ...Array.from(e.target.files || [])]); e.target.value = ""; }} />
          </label>
        </div>
        {file.length > 0 && (
          <ul className="aa-lista-avvisi">
            {file.map((x, i) => (
              <li key={i}><span>📎 {x.name} <span className="aa-nota">{(x.size / 1024 / 1024).toFixed(1)} MB</span></span>
                <button type="button" className="aa-link aa-link-rosso" onClick={() => setFile(file.filter((_, j) => j !== i))}>togli</button></li>
            ))}
          </ul>
        )}
        <div className="aa-form-campo">Visibile a
          <div className="aa-ruoli">
            {RUOLI.map((r) => (
              <label key={r.id}>
                <input type="checkbox" checked={nuova.ruoli.includes(r.id)}
                  onChange={(e) => setNuova({ ...nuova, ruoli: e.target.checked ? [...nuova.ruoli, r.id] : nuova.ruoli.filter((x) => x !== r.id) })} />
                {r.nome}
              </label>
            ))}
          </div>
        </div>
        <p className="aa-nota">✉ Alla pubblicazione parte sempre l'email di avviso a tutti i collaboratori dei ruoli scelti.</p>
        <button className="aa-btn aa-btn-pieno" disabled={stato.invio}>{stato.invio ? stato.msg : "Pubblica comunicazione"}</button>
      </form>

      <h2 className="aa-h2">Pubblicate</h2>
      <ul className="aa-lista-avvisi">
        {lista.map((c) => (
          <li key={c.id}>
            <div>
              <strong>{c.titolo}</strong>
              <span className="aa-nota">
                {new Date(c.pubblicato_il).toLocaleDateString("it-IT")}
                {c.scade_il ? ` · in evidenza fino al ${new Date(c.scade_il).toLocaleDateString("it-IT")}` : ""}
                {c.destinatari?.length ? ` · riservata a ${c.destinatari.length === 1 ? (nomi[c.destinatari[0]] || "1 collaboratore") : `${c.destinatari.length} collaboratori`}` : ` · ${c.ruoli.join(", ")}`}
                {c.allegati?.length ? ` · 📎 ${c.allegati.length}` : ""}
                {c.email_inviata_il ? ` · ✉ email inviata il ${new Date(c.email_inviata_il).toLocaleDateString("it-IT")} a ${c.email_destinatari ?? "?"}` : " · ✉ email non inviata"}
              </span>
              <RiepilogoRicevute c={c} righe={righe} profili={profili} />
            </div>
            <div>
              <button className="aa-link" onClick={() => reinvia(c)} disabled={stato.invio}>{c.email_inviata_il ? "Reinvia email" : "Invia email"}</button>
              {" "}
              <button className="aa-link aa-link-rosso" onClick={() => elimina(c)}>Elimina</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
