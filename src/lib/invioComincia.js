// «Comincia da qui»: ogni obiettivo va allo scenario Make di chi se ne occupa (26/12/2026).
// Prima finivano tutti nello scenario delle valutazioni, quindi ai consulenti che seguono i venditori.
//   comprare → Cerca casa (buyer, a turno) · mutuo e assicurazione → Mutuo (referente mutui; assicurazione: scelta di Nico, 26/12/2026) · lavoro → Lavora con noi (candidature: a turno tra i manager)
//   vendere → Valutazione (consulenti venditori)
// Ogni scenario legge nomi di campo diversi: qui si usano quelli del suo modulo principale.

const TEMPI = {
  subito: "Subito (entro 30 giorni)",
  breve: "A breve (1-3 mesi)",
  valutando: "Sto valutando (3-6 mesi)",
  info: "Solo informazioni per ora",
};

export function invioComincia(data, campagna = "") {
  const tempi = TEMPI[data.tempi] || data.tempi;
  const nota = ["Dal modulo «Comincia da qui»", campagna].filter(Boolean).join(" · ");
  const comune = {
    categoria: "Comincia Da Qui",
    nome: data.nome,
    email: data.email,
    telefono: data.telefono,
    obiettivo: data.obiettivo,
    tempi: data.tempi,
    zona: data.zona,
    note: campagna,
    marketing_consent: data.marketing ? "Sì" : "No",
    _subject: "Lead qualificato HUB Napoli – Comincia Da Qui",
    _replyto: data.email,
  };
  switch (data.obiettivo) {
    case "comprare":
      return { modulo: "acquirenti", corpo: { ...comune, zone: data.zona, tempistiche: tempi, note: nota, fonte: "Sito web /comincia" } };
    case "mutuo":
      return { modulo: "mutuo", corpo: { ...comune, tempi, messaggio: nota } };
    case "assicurazione":
      return { modulo: "mutuo", corpo: { ...comune, tempi, messaggio: `Chiede un'ASSICURAZIONE, non un mutuo · ${nota}` } };
    case "lavoro":
      return {
        modulo: "lavora",
        corpo: { ...comune, name: data.nome, phone: data.telefono, area: "Non indicata", motivazione: `${nota} · Zona: ${data.zona} · Quando: ${tempi}` },
      };
    default:
      return { modulo: "venditori", corpo: comune };
  }
}
