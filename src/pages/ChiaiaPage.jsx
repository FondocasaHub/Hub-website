import React from "react";

const PHONE = "+3908118653202";
const PHONE_DISPLAY = "081 18653202";

const FAQ_ITEMS = [
  { q: "Come vendere casa a Chiaia rapidamente?", a: "Il nostro marketing dedicato e la rete di acquirenti pre-qualificati accelerano ogni trattativa. Con il programma Zero Vincoli 60 non resti vincolato: se entro 60 giorni non sei soddisfatto del servizio, o se non abbiamo svolto tutte le attività previste dal contratto, puoi recedere dall'incarico senza penali." },
  { q: "Quale documentazione serve per vendere a Chiaia?", a: "Servono: atto di provenienza, visura e planimetria catastale, APE, conformità urbanistica e documenti condominiali. HUB verifica gratuitamente tutta la documentazione prima di avviare la vendita." },
];

export default function ChiaiaPage({ navigate, colors }) {
  const { NAVY, NAVY_DEEP, GOLD, GOLD_BRIGHT, CREAM } = colors;

  const schema = {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness"],
    "name": "HUB – Agenzia Immobiliare Chiaia Napoli",
    "description": "Agenzia immobiliare nel quartiere Chiaia di Napoli. HUB segue compravendite, mutui e assicurazioni per immobili a Chiaia e Mergellina.",
    "url": "https://www.fondocasahub.com/chiaia",
    "telephone": PHONE,
    "address": { "@type": "PostalAddress", "streetAddress": "Via Pietro Mascagni, 35", "addressLocality": "Napoli", "addressRegion": "NA", "postalCode": "80128", "addressCountry": "IT" },
    "hasMap": "https://www.google.com/maps/place/?q=place_id:ChIJ9QSKiKcJOxMRO3--jorfbQw",
    "areaServed": [{ "@type": "Place", "name": "Chiaia" }, { "@type": "Place", "name": "Riviera di Chiaia" }, { "@type": "Place", "name": "Via dei Mille" }]
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.fondocasahub.com/" },
      { "@type": "ListItem", "position": 2, "name": "Agenzia Immobiliare Chiaia Napoli", "item": "https://www.fondocasahub.com/chiaia" }
    ]
  };

  return (
    <div style={{ background: CREAM, color: NAVY, fontFamily: "'Jost', sans-serif", paddingTop: 80 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([schema, breadcrumb, { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": FAQ_ITEMS.map((f) => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })) }]) }}
      />
      <section style={{ background: NAVY_DEEP, color: CREAM, padding: "80px 32px 64px", textAlign: "center" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, textTransform: "uppercase", marginBottom: 16, fontWeight: 600 }}>Agenzia Immobiliare Chiaia · Napoli</div>
          <h1 style={{ fontSize: "clamp(2rem,5vw,3.2rem)", fontWeight: 700, lineHeight: 1.2, marginBottom: 24 }}>
            Casa a Chiaia Napoli:<br />
            <span style={{ color: GOLD }}>il tuo consulente di fiducia</span>
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.8, opacity: 0.85, marginBottom: 40 }}>
            Chiaia è il cuore elegante di Napoli. HUB ti accompagna nella compravendita di appartamenti
            sulla Riviera di Chiaia, in Via dei Mille e nelle vie più ambite del quartiere.
          </p>
          <button onClick={() => navigate("comincia")} style={{ background: GOLD, color: NAVY, border: "none", padding: "16px 40px", fontSize: 14, letterSpacing: 1.5, fontWeight: 700, cursor: "pointer", borderRadius: 3, textTransform: "uppercase" }}>
            Valutazione gratuita
          </button>
          <a
            href={`tel:${PHONE}`}
            style={{ display: "inline-block", marginLeft: 12, marginTop: 12, background: "transparent", color: GOLD, border: `2px solid ${GOLD}`, padding: "14px 38px", fontSize: 14, lineHeight: "16px", letterSpacing: 1.5, fontWeight: 700, cursor: "pointer", borderRadius: 3, textTransform: "uppercase", textDecoration: "none" }}
          >
            Chiama ora
          </a>
        </div>
      </section>

      <section style={{ maxWidth: 900, margin: "0 auto", padding: "64px 32px" }}>
        <h2 style={{ fontSize: "1.8rem", fontWeight: 700, color: NAVY, marginBottom: 24 }}>
          Il mercato immobiliare a Chiaia Napoli
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 20 }}>
          Il quartiere <strong>Chiaia</strong> è sinonimo di eleganza e qualità della vita a Napoli.
          La Riviera di Chiaia, Via dei Mille e Piazza dei Martiri ospitano alcune delle abitazioni
          più ricercate della città, con valori tra <strong>4.000 e 7.000 €/mq</strong> per le posizioni più pregiate.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 20 }}>
          HUB segue compravendite a Chiaia con la stessa professionalità che porta avanti nella sede del Vomero.
          Il modello integrato immobiliare + mutuo + assicurazione garantisce al cliente un percorso completo
          e privo di sorprese, dalla visita al rogito.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 40 }}>
          Che tu voglia vendere il tuo appartamento a Chiaia o acquistare la casa dei tuoi sogni sulla Riviera,
          HUB è il partner giusto: competenza locale, rete di acquirenti qualificati e supporto legale e finanziario.
        </p>

        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: NAVY, marginBottom: 20 }}>
          Prezzi case Chiaia Napoli
        </h2>
        <ul style={{ fontSize: 16, lineHeight: 2, paddingLeft: 24, marginBottom: 40 }}>
          <li><strong>Riviera di Chiaia / fronte mare:</strong> 5.500 – 7.500 €/mq</li>
          <li><strong>Via dei Mille / Via Filangieri:</strong> 4.500 – 6.500 €/mq</li>
          <li><strong>Zone limitrofe Chiaia:</strong> 3.500 – 5.000 €/mq</li>
        </ul>

        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: NAVY, marginBottom: 20 }}>
          Domande frequenti – Immobiliare Chiaia
        </h2>
        <div style={{ borderLeft: `3px solid ${GOLD}`, paddingLeft: 24, marginBottom: 24 }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}>Come vendere casa a Chiaia rapidamente?</h3>
          <p style={{ fontSize: 15, lineHeight: 1.8, opacity: 0.85 }}>
            Il nostro marketing dedicato e la rete di acquirenti pre-qualificati accelerano ogni trattativa.
            Con il programma Zero Vincoli 60 non resti vincolato: se entro 60 giorni non sei soddisfatto del servizio,
            o se non abbiamo svolto tutte le attività previste dal contratto, puoi recedere dall'incarico senza penali.
          </p>
        </div>
        <div style={{ borderLeft: `3px solid ${GOLD}`, paddingLeft: 24, marginBottom: 40 }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}>Quale documentazione serve per vendere a Chiaia?</h3>
          <p style={{ fontSize: 15, lineHeight: 1.8, opacity: 0.85 }}>
            Servono: atto di provenienza, visura e planimetria catastale, APE, conformità urbanistica e
            documenti condominiali. HUB verifica gratuitamente tutta la documentazione prima di avviare la vendita.
          </p>
        </div>

        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <button onClick={() => navigate("comincia")} style={{ background: GOLD, color: NAVY, border: "none", padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>Richiedi valutazione</button>
          <button onClick={() => navigate("contatti")} style={{ background: "transparent", color: NAVY, border: `2px solid ${NAVY}`, padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>Contattaci</button>
          <a href={`tel:${PHONE}`} style={{ background: "transparent", color: NAVY, border: `2px solid ${NAVY}`, padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, lineHeight: "16px", letterSpacing: 1, textTransform: "uppercase", textDecoration: "none", display: "inline-block" }}>
            Chiama {PHONE_DISPLAY}
          </a>
          <button onClick={() => navigate("zero-vincoli-60")} style={{ background: "transparent", color: GOLD, border: `2px solid ${GOLD}`, padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>Zero Vincoli 60</button>
        </div>
      </section>
    </div>
  );
}
