// Dati inventati per far vedere l'area senza accesso: /area-costruttore?esempio
const u = (sigla, tipologia, piano, prezzo, stato) => ({ sigla, tipologia, piano, prezzo, stato });
const a = (gruppo, titolo, stato, data = null, testo = null) => ({ gruppo, titolo, stato, data, testo });
const s = (settimana, contatti, richiamati, visite, proposte, [portali, meta, google, altro], pubblicata_il, commento) =>
  ({ settimana, contatti, richiamati, visite, proposte, canali: { portali, meta, google, altro }, pubblicata_il, commento });
const A = "Analisi e proposta", C = "Contenuti", P = "Pubblicazione e campagne";

export default {
  cantiere: { nome: "Residenza Esempio", comune: null, consegna_prevista: "2027-12-01", classe_energetica: "A3", stato: "in vendita" },
  unita: [
    u("A1", "Bilocale", "Piano terra", 198000, "venduta"), u("A2", "Trilocale", "Piano terra", 246000, "disponibile"),
    u("A3", "Bilocale", "Primo piano", 205000, "venduta"), u("A4", "Trilocale", "Primo piano", 255000, "riservata"),
    u("A5", "Bilocale", "Secondo piano", 212000, "disponibile"), u("A6", "Trilocale", "Secondo piano", 264000, "disponibile"),
    u("B1", "Trilocale", "Piano terra", 249000, "disponibile"), u("B2", "Quadrilocale", "Piano terra", 298000, "disponibile"),
    u("B3", "Trilocale", "Primo piano", 258000, "venduta"), u("B4", "Quadrilocale", "Primo piano", 309000, "riservata"),
    u("B5", "Trilocale", "Secondo piano", 267000, "disponibile"), u("B6", "Quadrilocale", "Secondo piano", 319000, "disponibile"),
  ],
  attivita: [
    a(A, "Analisi di mercato e listino consigliato", "fatto", "2027-01-12"), a(A, "Proposta di commercializzazione", "fatto", "2027-01-15"),
    a(C, "Schede delle unità e piano pagamenti", "fatto", "2027-01-27"), a(C, "Video del progetto dai render", "fatto", "2027-01-29"),
    a(C, "3 reel per i social", "in corso", null, "2 pronti su 3"), a(C, "Riprese con il drone", "da fare", "2027-03-09"),
    a(C, "Racconto del cantiere in video", "da fare", null, "Dopo le riprese"),
    a(P, "Pagina dedicata al cantiere", "fatto", "2027-02-01"), a(P, "Annunci premium su Immobiliare.it, Idealista, Casa.it e Subito", "fatto", "2027-02-02"),
    a(P, "Campagne Google e Meta", "in corso", "2027-02-08", "Attive"), a(P, "Telo in cantiere", "serve al costruttore", null, "Serve la tua autorizzazione"),
  ],
  documenti: [
    { titolo: "Titolo edilizio", stato: "ricevuto" }, { titolo: "Capitolato", stato: "ricevuto" },
    { titolo: "Listino approvato", stato: "ricevuto", testo: "Versione del 26 gennaio" }, { titolo: "Planimetrie di tutte le unità", stato: "in corso", testo: "10 di 12" },
    { titolo: "Piano dei pagamenti", stato: "ricevuto" }, { titolo: "Fideiussione sugli acconti", stato: "serve al costruttore", testo: "Prima di firmare i preliminari" },
  ],
  proposte: [
    { codice: "P-06", unita: "B4", ricevuta_il: "2027-03-04", mutuo: "prequalificato", stato: "in attesa" },
    { codice: "P-05", unita: "A4", ricevuta_il: "2027-03-01", mutuo: "prequalificato", stato: "accettata" },
    { codice: "P-04", unita: "A5", ricevuta_il: "2027-02-24", mutuo: "non prequalificato", stato: "rifiutata" },
    { codice: "P-03", unita: "B3", ricevuta_il: "2027-02-22", mutuo: "prequalificato", stato: "preliminare firmato" },
    { codice: "P-02", unita: "A3", ricevuta_il: "2027-02-16", mutuo: "prequalificato", stato: "preliminare firmato" },
    { codice: "P-01", unita: "A1", ricevuta_il: "2027-02-10", mutuo: "senza mutuo", stato: "preliminare firmato" },
  ],
  settimane: [
    s("2027-03-01", 16, 15, 5, 2, [7, 5, 3, 1], "2027-03-08T09:00:00Z", "Le richieste sui quadrilocali sono aumentate dopo il secondo reel. Chi visita chiede soprattutto i tempi di consegna: proponiamo di aggiungere una scheda dedicata."),
    s("2027-02-22", 11, 11, 4, 2, [5, 3, 2, 1], "2027-03-01T09:00:00Z", "Settimana regolare: due proposte, sulle unità B3 e A5."),
    s("2027-02-15", 14, 14, 4, 1, [6, 5, 2, 1], "2027-02-22T09:00:00Z", "Il primo reel ha portato più contatti dai social."),
    s("2027-02-08", 9, 9, 3, 1, [5, 2, 2, 0], "2027-02-15T09:00:00Z", "Prima settimana di campagne."),
  ],
};
