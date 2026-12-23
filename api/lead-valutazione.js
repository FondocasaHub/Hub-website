// Vercel Serverless Function — richieste di valutazione dalle landing di quartiere.
//
// Prima di questo endpoint, il modulo (ModuloValutazioneQuartiere.jsx / QuartiereLandingPage.jsx)
// inviava la richiesta direttamente dal browser al webhook Make, e mostrava sempre
// "Richiesta inviata!" anche quando l'invio falliva (rete, blocco del browser) - nessun log,
// nessun modo per accorgersi di una richiesta persa.
//
// Ora il browser chiama questo endpoint (stesso dominio del sito, nessun problema di CORS);
// l'endpoint inoltra a Make da server a server e, qualunque sia l'esito, registra sempre
// il tentativo in Supabase (tabella moduli_tentativi) prima di rispondere. Un bot confermato
// (campo trappola compilato) non viene inoltrato a Make/Brevo, ma resta comunque tracciato.
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://iymxkvrgkhfaqcyxjsyz.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_NBu5yxfOtUSRW-ZYFL4JgQ_QBOxIVYT';
const MAKE_WEBHOOK_VENDITORI = 'https://hook.eu1.make.com/7fqc30vc6gfaqi4vgsi9neyrwijpxg1d';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, errore: 'Metodo non supportato' });
  }

  const body = req.body || {};
  const nome = (body.nome || '').trim();
  const email = (body.email || '').trim();
  const telefono = (body.telefono || body.phone || '').trim();
  if (!nome || !email || !telefono) {
    return res.status(400).json({ ok: false, errore: 'Nome, email e telefono sono obbligatori' });
  }

  const quartiere = body.quartiere || null;
  const pagina = body.pagina || 'sconosciuta';
  const zona = body.zona || quartiere || '';
  const indirizzo = (body.indirizzo || '').trim() || null;
  const marketingConsent = body.marketing_consent === 'Sì' ? 'Sì' : 'No';
  const botConfermato = body.bot_confermato === true;

  let esito = 'bot_confermato';
  let dettaglioErrore = null;

  if (!botConfermato) {
    esito = 'inviato_make';
    try {
      const r = await fetch(MAKE_WEBHOOK_VENDITORI, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoria: body.categoria || `Vendi Casa ${quartiere || ''}`,
          nome,
          email,
          phone: telefono,
          zona,
          indirizzo,
          note: body.note || '—',
          quartiere,
          pagina,
          marketing_consent: marketingConsent,
          timestamp: new Date().toISOString(),
        }),
      });
      if (!r.ok) {
        esito = 'errore_make';
        dettaglioErrore = `Make ha risposto con stato ${r.status}`;
      }
    } catch (e) {
      esito = 'errore_make';
      dettaglioErrore = e.message;
    }
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const { error } = await supabase.from('moduli_tentativi').insert({
      pagina,
      quartiere,
      categoria: body.categoria || null,
      cliente_nome: nome,
      cliente_telefono: telefono,
      cliente_email: email,
      zona,
      indirizzo,
      messaggio: body.note || null,
      marketing_consent: marketingConsent,
      sospetto_bot: !!body.sospetto_bot,
      esito,
      dettaglio_errore: dettaglioErrore,
    });
    if (error) console.error('moduli_tentativi insert:', error.message);
  } catch (e) {
    console.error('moduli_tentativi insert:', e.message);
  }

  if (esito === 'errore_make') {
    return res.status(502).json({ ok: false, errore: 'Invio non riuscito, riprova o contattaci direttamente.' });
  }
  return res.status(200).json({ ok: true });
}
