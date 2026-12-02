import { Helmet } from 'react-helmet-async';
import { ORG_REF, SITE } from '../config/azienda';
import NavLink from '../components/NavLink';

// Pagina servizi per le locazioni (Fase 2A, dicembre 2026).
// Regole dei contenuti: nessun canone, rendimento, tempo, provvigione,
// disponibilità o garanzia; si descrive solo l'intermediazione per la
// locazione e la promozione dell'immobile. Confermato dal titolare (2/12/2026):
// nessuna gestione continuativa (incasso canoni, manutenzioni); la registrazione
// del contratto è un servizio a pagamento a parte. Locazioni residenziali e
// commerciali (titolare, 2/12/2026); affitti brevi/turistici non citati.
// Nessun form nuovo: le CTA portano a /contatti, al telefono e a WhatsApp,
// così endpoint e automazioni esistenti restano invariati.

export const AFFITTI = {
  slug: 'affitti-vomero-napoli',
  servizio: 'Intermediazione per la locazione',
  title: 'Affitti al Vomero e a Napoli | FondoCasa Hub',
  desc: 'Affitti di case e locali commerciali al Vomero e a Napoli: FondoCasa Hub segue la locazione dalla promozione dell\'immobile alla firma del contratto.',
  h1: 'Affitti al Vomero e a Napoli: i servizi di FondoCasa Hub',
};

const ZONE = [
  ['vomero', 'Vomero'],
  ['arenella', 'Arenella'],
  ['chiaia', 'Chiaia'],
  ['posillipo', 'Posillipo'],
  ['fuorigrotta', 'Fuorigrotta'],
  ['colli-aminei', 'Colli Aminei'],
  ['centro-storico', 'Centro Storico'],
  ['soccavo', 'Soccavo'],
];

const FAQ = [
  {
    q: 'Come posso affittare casa al Vomero?',
    a: "Contatta FondoCasa Hub in Via Pietro Mascagni 35 o per telefono. Un consulente vede con te l'immobile, ti aiuta a definire un canone coerente con il mercato della zona e il tipo di contratto più adatto (abitativo o commerciale), cura la promozione dell'immobile e organizza le visite con le persone interessate, fino alla firma del contratto.",
  },
  {
    q: 'Quali documenti servono?',
    a: "Per il proprietario servono, tra gli altri, il documento d'identità, i dati catastali e la planimetria dell'immobile e l'attestato di prestazione energetica (APE), obbligatorio per affittare e da indicare già negli annunci. Il contratto va poi registrato presso l'Agenzia delle Entrate: se vuoi, la registrazione la seguiamo noi, come servizio a pagamento a parte. Ti indichiamo l'elenco completo dei documenti in base al tuo immobile e al tipo di contratto.",
  },
  {
    q: "Come si organizza la ricerca di un inquilino?",
    a: "Si parte dalla presentazione dell'immobile: descrizione accurata, foto e pubblicazione sui canali dell'agenzia. Raccogliamo le richieste, organizziamo le visite e mettiamo a disposizione del proprietario le informazioni e i documenti che le persone interessate forniscono, perché sia il proprietario a scegliere l'inquilino.",
  },
  {
    q: 'Come posso affidare il mio immobile?',
    a: "Fissa un appuntamento in agenzia o chiamaci: dopo aver visto l'immobile ti presentiamo per iscritto come lavoriamo, che cosa comprende l'incarico e le condizioni economiche, prima di iniziare.",
  },
  {
    q: 'FondoCasa Hub segue le locazioni a Napoli?',
    a: 'Sì. Oltre alla compravendita, FondoCasa Hub segue le locazioni residenziali e commerciali al Vomero e nelle altre zone di Napoli in cui opera: Arenella, Chiaia, Posillipo, Fuorigrotta, Colli Aminei, Centro Storico e Soccavo.',
  },
];

export default function AffittiVomeroNapoli({ navigate, colors }) {
  const { NAVY, NAVY_DEEP, GOLD, CREAM } = colors;
  const url = `${SITE}/${AFFITTI.slug}`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      'name': 'Affitti al Vomero e a Napoli',
      'serviceType': AFFITTI.servizio,
      'description': "Intermediazione per la locazione di immobili residenziali e commerciali al Vomero e a Napoli: promozione dell'immobile, visite con le persone interessate, raccolta della documentazione e accompagnamento fino alla firma del contratto; registrazione del contratto su richiesta, come servizio a pagamento a parte.",
      'url': url,
      'areaServed': [
        { '@type': 'City', 'name': 'Napoli' },
        ...ZONE.map(([, nome]) => ({ '@type': 'Place', 'name': `${nome}, Napoli` })),
      ],
      'provider': ORG_REF,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': FAQ.map((f) => ({ '@type': 'Question', 'name': f.q, 'acceptedAnswer': { '@type': 'Answer', 'text': f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${SITE}/` },
        { '@type': 'ListItem', 'position': 2, 'name': 'Affitti al Vomero e a Napoli', 'item': url },
      ],
    },
  ];

  const h2 = { fontSize: 28, fontWeight: 700, color: NAVY, marginBottom: 20, fontFamily: 'Jost', lineHeight: 1.25 };
  const testo = { fontSize: 16, lineHeight: 1.8, color: '#333', marginBottom: 16 };
  const lista = { fontSize: 16, lineHeight: 1.8, color: '#333', paddingLeft: 22, marginBottom: 16 };
  const link = { color: NAVY, fontWeight: 600, textDecoration: 'underline', textDecorationColor: GOLD };
  const btn = { padding: '16px 30px', borderRadius: 4, fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'Jost', textDecoration: 'none', display: 'inline-block', border: 'none' };
  const sezione = { padding: '60px 20px', maxWidth: 900, margin: '0 auto' };

  return (
    <>
      <Helmet>
        <title>{AFFITTI.title}</title>
        <meta name="description" content={AFFITTI.desc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={AFFITTI.title} />
        <meta property="og:description" content={AFFITTI.desc} />
        <meta property="og:url" content={url} />
      </Helmet>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: CREAM }}>
        <section style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${NAVY_DEEP} 100%)`, color: CREAM, padding: '150px 20px 80px', textAlign: 'center' }}>
          <nav aria-label="Percorso" style={{ fontSize: 13, marginBottom: 20, opacity: 0.85 }}>
            <NavLink to="home" navigate={navigate} style={{ color: GOLD }}>Home</NavLink>
            <span aria-hidden="true"> › </span>
            <span aria-current="page">Affitti al Vomero e a Napoli</span>
          </nav>
          <p style={{ fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', color: GOLD, fontWeight: 600, marginBottom: 16 }}>Locazioni · Vomero e Napoli</p>
          <h1 style={{ fontSize: 'clamp(30px, 5vw, 44px)', fontWeight: 700, marginBottom: 20, fontFamily: 'Jost', lineHeight: 1.15, maxWidth: 900, marginLeft: 'auto', marginRight: 'auto' }}>{AFFITTI.h1}</h1>
          <p style={{ fontSize: 18, maxWidth: 720, margin: '0 auto', opacity: 0.9, lineHeight: 1.6 }}>
            Per chi vuole affittare il proprio immobile, abitazione o locale commerciale, e per chi cerca casa in affitto: un interlocutore in agenzia, dal primo contatto alla firma del contratto.
          </p>
        </section>

        <section style={{ ...sezione, paddingBottom: 20 }}>
          <p style={testo}>
            FondoCasa Hub, in Via Pietro Mascagni 35 al Vomero, non segue solo la compravendita: si occupa anche di locazioni, residenziali e commerciali, al Vomero e nelle altre zone di Napoli in cui opera.
          </p>
          <p style={testo}>
            Affittare un immobile richiede le stesse attenzioni di una vendita: documenti in ordine, un canone coerente con il mercato, una presentazione chiara e la scelta consapevole delle persone con cui firmare il contratto. Qui trovi come lavoriamo, sia con i proprietari sia con chi cerca casa.
          </p>
        </section>

        <section style={sezione}>
          <h2 style={h2}>Affittare un immobile</h2>
          <p style={testo}>Se sei proprietario di un appartamento o di un locale commerciale e vuoi affittarlo, ti affianchiamo in questi passaggi:</p>
          <ul style={lista}>
            <li>sopralluogo e analisi dell'immobile, per capire a chi può interessare;</li>
            <li>indicazione di un canone coerente con il mercato della zona e del tipo di contratto più adatto;</li>
            <li>promozione dell'immobile: descrizione, foto e pubblicazione sui canali dell'agenzia;</li>
            <li>gestione delle richieste e delle visite con le persone interessate;</li>
            <li>raccolta della documentazione e accompagnamento fino alla firma del contratto;</li>
            <li>su richiesta, registrazione del contratto presso l'Agenzia delle Entrate, come servizio a pagamento a parte.</li>
          </ul>
          <p style={testo}>La scelta dell'inquilino e le condizioni del contratto restano sempre del proprietario. Il nostro lavoro si conclude con la firma (e, se richiesta, la registrazione) del contratto: non offriamo la gestione continuativa dell'immobile, come l'incasso dei canoni o le manutenzioni.</p>
        </section>

        <section style={{ background: NAVY, color: CREAM, padding: '60px 20px' }}>
          <div style={{ maxWidth: 900, margin: '0 auto' }}>
            <h2 style={{ ...h2, color: CREAM }}>Cercare casa in affitto</h2>
            <p style={{ ...testo, color: CREAM, opacity: 0.9 }}>
              Se cerchi un appartamento in affitto al Vomero o a Napoli, raccontaci cosa ti serve: zona, numero di locali, budget, tempi e tipo di contratto. Lo stesso vale se cerchi un locale commerciale per la tua attività. Ti diciamo se tra gli immobili che seguiamo c'è qualcosa in linea con la tua ricerca e ti spieghiamo quali documenti ti verranno chiesti per presentare la tua candidatura al proprietario.
            </p>
            <p style={{ ...testo, color: CREAM, opacity: 0.9, marginBottom: 0 }}>
              Per scriverci o fissare un appuntamento usa la pagina <NavLink to="contatti" navigate={navigate} style={{ color: GOLD, fontWeight: 600 }}>Contatti</NavLink>.
            </p>
          </div>
        </section>

        <section style={sezione}>
          <h2 style={h2}>Zone servite</h2>
          <p style={testo}>Seguiamo le locazioni al Vomero, dove ha sede l'agenzia, e nelle zone di Napoli in cui operiamo:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 14px' }}>
            {ZONE.map(([slug, nome]) => (
              <NavLink
                key={slug}
                to={`agenzia-immobiliare-${slug}-napoli`}
                navigate={navigate}
                style={{ padding: '8px 16px', border: `1px solid ${GOLD}`, borderRadius: 3, color: NAVY, fontSize: 15, background: 'white' }}
              >
                {nome}
              </NavLink>
            ))}
          </div>
        </section>

        <section style={{ ...sezione, paddingTop: 20 }}>
          <h2 style={h2}>Il metodo</h2>
          <ol style={lista}>
            <li><strong>Ascolto.</strong> Capiamo cosa ti serve: affittare un immobile o trovarne uno.</li>
            <li><strong>Verifica.</strong> Controlliamo con te la documentazione prima di partire.</li>
            <li><strong>Promozione e ricerca.</strong> Presentiamo l'immobile alle persone giuste, o cerchiamo quello adatto a te.</li>
            <li><strong>Visite.</strong> Organizziamo gli appuntamenti e raccogliamo le richieste.</li>
            <li><strong>Contratto.</strong> Ti accompagniamo fino alla firma.</li>
          </ol>
          <p style={testo}>
            È lo stesso approccio con cui seguiamo le compravendite, descritto nella pagina <NavLink to="metodo" navigate={navigate} style={link}>Il nostro metodo</NavLink>: un consulente di riferimento e verifiche documentali prima di ogni passo.
          </p>
        </section>

        <section style={{ ...sezione, paddingTop: 20 }}>
          <h2 style={h2}>Documentazione e verifiche</h2>
          <p style={testo}>Prima di affittare è bene avere a disposizione:</p>
          <ul style={lista}>
            <li>i dati catastali e la planimetria dell'immobile;</li>
            <li>l'attestato di prestazione energetica (APE): la classe energetica va indicata negli annunci e l'attestato va consegnato all'inquilino;</li>
            <li>i documenti d'identità delle parti;</li>
            <li>le informazioni sul condominio utili all'inquilino, come le spese a suo carico.</li>
          </ul>
          <p style={testo}>
            Il contratto di locazione va registrato presso l'Agenzia delle Entrate: possiamo occuparcene noi, come servizio a pagamento a parte. La scelta tra le diverse formule (ad esempio canone libero o canone concordato) incide anche sul regime fiscale: per le novità sul canone concordato leggi la nostra guida sulla{' '}
            <a href="/blog/cedolare-secca-5-canone-concordato-2027-napoli" style={link}>cedolare secca al 5% nel 2027</a>.
          </p>
          <p style={{ ...testo, fontSize: 14, color: '#666' }}>
            Le informazioni di questa pagina sono di carattere generale: i documenti necessari dipendono dall'immobile e dal tipo di contratto.
          </p>
        </section>

        <section style={{ padding: '60px 20px', maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ ...h2, textAlign: 'center', marginBottom: 40 }}>Domande frequenti</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            {FAQ.map((f, i) => (
              <div key={i}>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: NAVY, marginBottom: 8, fontFamily: 'Jost' }}>{f.q}</h3>
                <p style={{ fontSize: 15, color: '#555', lineHeight: 1.7 }}>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ background: `linear-gradient(135deg, ${NAVY_DEEP} 0%, ${NAVY} 100%)`, color: CREAM, padding: '70px 20px', textAlign: 'center' }}>
          <h2 style={{ ...h2, color: CREAM, marginBottom: 14 }}>Vuoi affittare un immobile o ne cerchi uno in affitto?</h2>
          <p style={{ fontSize: 16, opacity: 0.85, maxWidth: 620, margin: '0 auto 30px', lineHeight: 1.6 }}>
            Vieni in agenzia in Via Pietro Mascagni 35 al Vomero, chiamaci o scrivici: ti spieghiamo come possiamo seguirti.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <NavLink to="contatti" navigate={navigate} style={{ ...btn, background: GOLD, color: NAVY }}>Contattaci</NavLink>
            <a href="tel:+3908118653202" style={{ ...btn, background: 'transparent', color: CREAM, border: `1px solid ${GOLD}` }}>Chiama 081 18653202</a>
            <a href="https://wa.me/393924579047" target="_blank" rel="noopener noreferrer" style={{ ...btn, background: 'transparent', color: CREAM, border: `1px solid ${GOLD}` }}>WhatsApp</a>
          </div>
          <p style={{ fontSize: 14, opacity: 0.75, marginTop: 28 }}>
            Vuoi invece vendere? <NavLink to="valuta-il-tuo-immobile" navigate={navigate} style={{ color: GOLD, fontWeight: 600 }}>Richiedi una valutazione gratuita</NavLink>.
          </p>
        </section>
      </div>
    </>
  );
}
