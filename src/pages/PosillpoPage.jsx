import React from "react";
import { PREZZI, NOTA_PREZZI } from "../utils/prezziPosillipo";

const PHONE = "+3908118653202";
const PHONE_DISPLAY = "081 18653202";

const FAQ_ITEMS = [
  { q: "È possibile comprare casa a Posillipo con mutuo?", a: "Sì, anche per immobili di pregio è possibile ottenere un mutuo. WeUnit valuta le migliori soluzioni tra oltre 20 istituti bancari, anche per importi elevati e per seconde case." },
  { q: "HUB gestisce anche compravendite di lusso?", a: "Sì. HUB ha esperienza nella gestione di trattative immobiliari nel segmento premium con assoluta riservatezza e un approccio su misura per ogni cliente." },
];

export default function PosillpoPage({ navigate, colors }) {
  const { NAVY, NAVY_DEEP, GOLD, GOLD_BRIGHT, CREAM } = colors;

  const schema = {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness"],
    "name": "HUB – Agenzia Immobiliare Posillipo Napoli",
    "description": "Agenzia immobiliare per il quartiere Posillipo di Napoli. HUB offre compravendita ville e appartamenti con vista mare, mutui e assicurazioni.",
    "url": "https://www.fondocasahub.com/posillipo",
    "telephone": PHONE,
    "address": { "@type": "PostalAddress", "streetAddress": "Via Pietro Mascagni, 35", "addressLocality": "Napoli", "addressRegion": "NA", "postalCode": "80128", "addressCountry": "IT" },
    "hasMap": "https://www.google.com/maps/place/?q=place_id:ChIJ9QSKiKcJOxMRO3--jorfbQw",
    "areaServed": [{ "@type": "Place", "name": "Posillipo" }, { "@type": "Place", "name": "Mergellina" }, { "@type": "Place", "name": "Capo Posillipo" }]
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.fondocasahub.com/" },
      { "@type": "ListItem", "position": 2, "name": "Agenzia Immobiliare Posillipo Napoli", "item": "https://www.fondocasahub.com/posillipo" }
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
          <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, textTransform: "uppercase", marginBottom: 16, fontWeight: 600 }}>Agenzia Immobiliare Posillipo · Napoli</div>
          <h1 style={{ fontSize: "clamp(2rem,5vw,3.2rem)", fontWeight: 700, lineHeight: 1.2, marginBottom: 24 }}>
            Compra e vendi casa a Posillipo<br />
            <span style={{ color: GOLD }}>con chi conosce il mercato</span>
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.8, opacity: 0.85, marginBottom: 40 }}>
            Posillipo è il quartiere più esclusivo di Napoli. HUB ti accompagna nell'acquisto o nella vendita
            di ville con vista mare, appartamenti di pregio e residenze esclusive sul mare di Napoli.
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
          Il mercato immobiliare a Posillipo Napoli
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 20 }}>
          <strong>Posillipo</strong> rappresenta il segmento premium del mercato immobiliare napoletano.
          Nelle vendite di appartamenti degli ultimi 24 mesi la metà centrale va da circa <strong>3.000 a 5.200 €/mq</strong>.
          Le ville e le case con affaccio diretto sul mare possono superare questa fascia e si valutano caso per caso.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 20 }}>
          HUB opera in questo segmento esclusivo con discrezione, competenza e una rete di acquirenti qualificati.
          Il nostro approccio integrato include la gestione del finanziamento tramite WeUnit e la copertura assicurativa tramite Henia,
          per garantire transazioni sicure e complete.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 40 }}>
          Dalla villetta a schiera a Mergellina all'appartamento panoramico a Capo Posillipo,
          HUB gestisce ogni trattativa con riservatezza professionale e massima tutela per venditore e acquirente.
        </p>

        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: NAVY, marginBottom: 20 }}>
          Prezzi case Posillipo Napoli
        </h2>
        <ul style={{ fontSize: 16, lineHeight: 2, paddingLeft: 24, marginBottom: 12 }}>
          {PREZZI.map(([zona, vendite, fascia]) => <li key={zona}><strong>{zona}:</strong> {fascia} ({vendite} vendite)</li>)}
        </ul>
        <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 40 }}>{NOTA_PREZZI}</p>

        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: NAVY, marginBottom: 20 }}>
          Domande frequenti – Immobiliare Posillipo
        </h2>
        <div style={{ borderLeft: `3px solid ${GOLD}`, paddingLeft: 24, marginBottom: 24 }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}>È possibile comprare casa a Posillipo con mutuo?</h3>
          <p style={{ fontSize: 15, lineHeight: 1.8, opacity: 0.85 }}>
            Sì, anche per immobili di pregio è possibile ottenere un mutuo. WeUnit valuta le migliori soluzioni
            tra oltre 20 istituti bancari, anche per importi elevati e per seconde case.
          </p>
        </div>
        <div style={{ borderLeft: `3px solid ${GOLD}`, paddingLeft: 24, marginBottom: 40 }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}>HUB gestisce anche compravendite di lusso?</h3>
          <p style={{ fontSize: 15, lineHeight: 1.8, opacity: 0.85 }}>
            Sì. HUB ha esperienza nella gestione di trattative immobiliari nel segmento premium con
            assoluta riservatezza e un approccio su misura per ogni cliente.
          </p>
        </div>

        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <button onClick={() => navigate("comincia")} style={{ background: GOLD, color: NAVY, border: "none", padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>Richiedi valutazione</button>
          <button onClick={() => navigate("contatti")} style={{ background: "transparent", color: NAVY, border: `2px solid ${NAVY}`, padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>Contattaci</button>
          <a href={`tel:${PHONE}`} style={{ background: "transparent", color: NAVY, border: `2px solid ${NAVY}`, padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, lineHeight: "16px", letterSpacing: 1, textTransform: "uppercase", textDecoration: "none", display: "inline-block" }}>
            Chiama {PHONE_DISPLAY}
          </a>
        </div>
      </section>
    </div>
  );
}
