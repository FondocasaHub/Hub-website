// Pubblicità mensili che si aprono sopra la home (una al mese, richiesta di Nico del 27/12/2026).
// Per aggiungerne una basta una voce qui sotto: il riquadro compare e sparisce da solo alle date indicate.
// dal = primo istante in cui si vede; al = primo istante in cui NON si vede più (ora italiana, attenzione all'ora legale: +02:00).
// telefono = versione compatta in basso per gli schermi piccoli: Google penalizza i riquadri a tutto schermo da telefono.
// Senza "telefono" anche lì si apre l'immagine intera (solo per periodi brevi, come gli auguri).
// Calendario 2027 approvato da Nico il 27/12/2026: gen Porta un talento, feb Valutazione gratuita, mar Zero Vincoli 60,
// apr Cerca casa, mag Mutuo WeUnit, giu HUB Development, lug Guida Venditori, ago HUB 24, set Lavora con noi,
// ott Assicurazioni Henia, nov 2 anni di HUB, dic Auguri di Natale.
// azione è facoltativa: senza azione resta solo il pulsante "Entra nel sito".
export const CAMPAGNE_HOME = [
  {
    id: "auguri-natale-2026",
    dal: "2026-12-19T00:00:00+01:00",
    al: "2027-01-02T00:00:00+01:00",
    img: "/images/auguri/natale-2026/HUB_Natale_2026_POST_META_Instagram_Facebook_1080x1440.jpg",
    alt: "Buon Natale e felice 2027 da FC Punto Hub · FondoCasa Hub",
  },
  {
    id: "porta-un-talento-2027",
    dal: "2027-01-02T00:00:00+01:00",
    al: "2027-02-01T00:00:00+01:00",
    img: "/images/campagne/2027/01-porta-un-talento.jpg",
    alt: "Porta un talento in Hub. Conosci un futuro agente immobiliare? Presentacelo: se entra in squadra, c'è un premio per te.",
    telefono: {
      img: "/images/campagne/2027/01-porta-un-talento-mini.jpg",
      titolo: "Porta un talento in Hub",
      testo: "Conosci un futuro agente immobiliare? Se entra in squadra, c'è un premio per te.",
    },
    azione: {
      testo: "Segnala un talento",
      link: `https://wa.me/393924579047?text=${encodeURIComponent("Ciao, vorrei segnalare un talento per la campagna Porta un talento in Hub.")}`,
    },
  },
  {
    id: "valutazione-gratuita-2027",
    dal: "2027-02-01T00:00:00+01:00",
    al: "2027-03-01T00:00:00+01:00",
    img: "/images/campagne/2027/02-valutazione-gratuita.jpg",
    alt: "Quanto vale casa tua? Valutazione gratuita: rispondi a 5 domande, un consulente ti contatta entro 24 ore lavorative.",
    telefono: {
      img: "/images/campagne/2027/02-valutazione-gratuita-mini.jpg",
      titolo: "Quanto vale casa tua?",
      testo: "Valutazione gratuita: 5 domande e un consulente ti contatta entro 24 ore lavorative.",
    },
    azione: { testo: "Valuta casa tua", link: "/valuta-il-tuo-immobile" },
  },
  {
    // Promo riservata ai primi 100 clienti: se i posti finiscono prima, togliere questa voce.
    id: "zero-vincoli-60-2027",
    dal: "2027-03-01T00:00:00+01:00",
    al: "2027-04-01T00:00:00+02:00",
    img: "/images/campagne/2027/03-zero-vincoli-60.jpg",
    alt: "Vendi casa senza vincoli. Zero Vincoli 60: se dopo 60 giorni dalla pubblicazione dell'annuncio non sei soddisfatto del servizio, esci senza penali. 100 nuovi posti per il 2027, solo immobili idonei. Incarico in esclusiva di 6 mesi, condizioni sul sito.",
    telefono: {
      img: "/images/campagne/2027/03-zero-vincoli-60-mini.jpg",
      titolo: "Vendi casa senza vincoli",
      testo: "Non sei soddisfatto dopo 60 giorni di annuncio? Esci senza penali. 100 nuovi posti per il 2027, immobili idonei.",
    },
    azione: { testo: "Scopri come", link: "/zero-vincoli-60" },
  },
];

export function campagnaAttiva(ora = new Date()) {
  return CAMPAGNE_HOME.find((c) => ora >= new Date(c.dal) && ora < new Date(c.al)) || null;
}
