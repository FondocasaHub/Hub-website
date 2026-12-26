// Vercel Serverless Function — invio dei moduli del sito a Make con copia di ogni richiesta
// (relazione sui lead, punto 6: «salvare una copia di ogni richiesta», ok di Nicola del 27/12/2026).
//
// Il browser manda { modulo, pagina, dati, sospetto_bot }: l'endpoint inoltra «dati» così com'è allo scenario
// Make del modulo e registra sempre il tentativo in Supabase (moduli_tentativi), qualunque sia l'esito.
// Se Make non risponde il cliente vede l'errore e lead-riassegnazione avvisa lo store entro 15 minuti.
// Le landing di quartiere passano ancora da api/lead-valutazione.js, che fa la stessa cosa.
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://iymxkvrgkhfaqcyxjsyz.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_NBu5yxfOtUSRW-ZYFL4JgQ_QBOxIVYT';
const HOOK = 'https://hook.eu1.make.com/';
// Stessi indirizzi in src/lib/inviaModulo.js (riserva se questo endpoint non è raggiungibile)
const MODULI = {
  venditori: '7fqc30vc6gfaqi4vgsi9neyrwijpxg1d',
  acquirenti: 'lkvlgk1e2yr78s3o2nt2l24h2qbt8f56',
  mutuo: 'pqbst79ud4fhpi7b64wcvmsleh1sj9hz',
  lavora: 'h4ao1l1gmh9v3yhx8kb4mdoj3gve87t9',
  contatti: 'vxi6kpwrhgfruxdf9bddsy7gjf5apxy8',
  partner: '507vkzxdwhzarldhimpglnqj8jqnoax5',
  costruttori: 'f5y10qwk1czp77a9vbgk9e2vxqpoyycg',
  zv60: 'b6m4govnf6kvwdigs3kqdffpjm3asoxv',
};
const testo = (v, n) => (v === undefined || v === null || v === '' ? null : String(v).slice(0, n));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, errore: 'Metodo non supportato' });
  const { modulo, pagina, dati: d, sospetto_bot } = req.body || {};
  if (!Object.hasOwn(MODULI, String(modulo)) || !d || typeof d !== 'object' || Array.isArray(d)) {
    return res.status(400).json({ ok: false, errore: 'Modulo non valido' });
  }
  const nome = testo(d.nome || d.name, 120);
  const email = testo(d.email, 200);
  const telefono = testo(d.telefono || d.phone, 40);
  if (!nome || (!email && !telefono) || JSON.stringify(d).length > 30000) {
    return res.status(400).json({ ok: false, errore: 'Servono nome e un recapito' });
  }

  let esito = 'inviato_make';
  let errore = null;
  try {
    const r = await fetch(HOOK + MODULI[modulo], {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(d),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) { esito = 'errore_make'; errore = `Make ha risposto con stato ${r.status}`; }
  } catch (e) {
    esito = 'errore_make';
    errore = String(e.message || e).slice(0, 300);
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const { error } = await supabase.from('moduli_tentativi').insert({
      pagina: testo(pagina, 200) || modulo,
      categoria: testo(d.categoria, 120) || modulo,
      cliente_nome: [nome, testo(d.cognome, 80)].filter((x, i) => x && (i === 0 || !nome.includes(x))).join(' '),
      cliente_telefono: telefono,
      cliente_email: email,
      zona: testo(d.zona || d.zone || d.citta, 200),
      indirizzo: testo(d.indirizzo_immobile || d.indirizzo, 200),
      messaggio: testo(d.messaggio || d.message || d.motivazione || d.note, 4000),
      marketing_consent: d.marketing_consent === 'Sì' ? 'Sì' : 'No',
      sospetto_bot: !!sospetto_bot,
      esito,
      dettaglio_errore: errore,
      dati: { ...d, modulo },
    });
    if (error) console.error('moduli_tentativi insert:', error.message);
  } catch (e) {
    console.error('moduli_tentativi insert:', e.message);
  }

  if (esito === 'errore_make') return res.status(502).json({ ok: false, errore: 'Invio non riuscito' });
  return res.status(200).json({ ok: true });
}
