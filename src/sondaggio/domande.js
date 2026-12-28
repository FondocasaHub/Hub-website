// Domande dei sondaggi: le usano la pagina del cliente e l'Area Agenti.
// Campi, valori e obbligo devono restare uguali a sondaggi_domande() in supabase/area-agenti-sondaggi.sql.
// [tu|Lei] = le due forme; {c} = nome del consulente.
const SI = [["si", "Sì"], ["in_parte", "In parte"], ["no", "No"]], SINO = [["si", "Sì"], ["no", "No"]];
const voto = (campo, testo, da, a) => ({ campo, testo, tipo: "voto", estremi: [da, a] });
const scelta = (campo, testo, valori = SI) => ({ campo, testo, tipo: "scelta", valori });

const PRIMA = [
  voto("consulente", "Come [valuti|valuta] nel complesso il lavoro di {c}?", "Male", "Benissimo"),
  voto("puntualita", "Ha rispettato orari e impegni presi?", "Per niente", "Sempre"),
  scelta("informazioni", "[Hai|Ha] avuto tutte le informazioni di cui [avevi|aveva] bisogno?", [["si", "Sì, tutte"], ["in_parte", "In parte"], ["no", "No"]]),
  { campo: "mancava", testo: "Che cosa è mancato?", tipo: "testo", facoltativa: true, se: ["informazioni", ["in_parte", "no"]] },
];
const consiglio = { campo: "consiglio", testo: "Quanto [consiglieresti|consiglierebbe] HUB a un amico o a un parente?", tipo: "nps", estremi: ["Per niente", "Di sicuro"] };
const meglio = { campo: "meglio", testo: "Che cosa possiamo fare meglio?", tipo: "testo", facoltativa: true };
const richiamo = { ...scelta("richiamo", "[Vuoi|Vuole] che un responsabile [ti|La] richiami?", SINO), facoltativa: true };
const immagine = voto("immagine", "Come [valuti|valuta] la cura dell'immagine: persona, materiali, presentazione?", "Scarsa", "Ottima");
const base = (...d) => [...PRIMA, ...d, consiglio, meglio, richiamo];

export const MOMENTI = {
  G1: { percorso: "Richieste generiche", quando: "dopo il primo contatto", intro: "[Ci hai|Ci ha] scritto da poco.", domande: [
    scelta("tempi", "[Ti|Le] abbiamo risposto in tempi giusti?"),
    scelta("utile", "[Hai|Ha] avuto la risposta che [cercavi|cercava]?"),
    scelta("bisogno", "Di cosa [hai|ha] bisogno adesso?", [["comprare", "Comprare casa"], ["vendere", "Vendere casa"], ["mutuo", "Un mutuo"], ["affittare", "Affittare"], ["niente", "Niente, grazie"]])] },
  A1: { percorso: "Acquisto casa", quando: "ricerca in corso", intro: "Da due settimane cerchiamo casa con [te|Lei].", domande: base(
    scelta("proposte", "Le case che [ti|Le] abbiamo proposto corrispondono a quello che [cerchi|cerca]?", [...SI, ["non_ricevute", "Non ne ho ricevute"]]),
    scelta("cambio", "È cambiato qualcosa nella [tua|Sua] ricerca?", [["zona", "Zona"], ["prezzo", "Prezzo"], ["dimensioni", "Dimensioni"], ["tempi", "Tempi"], ["niente", "Niente"]])) },
  A2: { percorso: "Acquisto casa", quando: "dopo la visita", intro: "[Hai|Ha] visitato una casa con noi.", domande: base(immagine,
    scelta("annuncio", "L'immobile corrispondeva all'annuncio e alle informazioni ricevute prima?"),
    scelta("interesse", "Questa casa [ti|Le] interessa?", [["si", "Sì, ne parliamo"], ["ci_penso", "Ci penso"], ["no", "No"]])) },
  A3: { percorso: "Acquisto casa", quando: "dopo la proposta", intro: "[Hai|Ha] presentato con noi una proposta di acquisto.", domande: base(
    scelta("chiarezza", "[Ti|Le] sono stati chiari impegni, costi e tempi prima di firmare?")) },
  M1: { percorso: "Mutui", quando: "dopo la consulenza", intro: "[Hai|Ha] fatto una consulenza sul mutuo con noi.", domande: base(
    scelta("soluzioni", "[Hai|Ha] capito bene le soluzioni proposte e i loro costi?"),
    scelta("passi", "[Sai|Sa] quali documenti servono e qual è il prossimo passo?")) },
  M2: { percorso: "Mutui", quando: "dopo l'esito della banca", intro: "La [tua|Sua] pratica è arrivata a un esito.", domande: base(
    scelta("aggiornamenti", "[Ti|Le] abbiamo dato abbastanza aggiornamenti durante la pratica?")) },
  P1: { percorso: "Proprietari che vendono", quando: "dopo la valutazione", intro: "[Ci hai|Ci ha] aperto le porte della [tua|Sua] casa per la valutazione.", domande: base(immagine,
    scelta("stima", "[Ti|Le] è stato spiegato con chiarezza come abbiamo stimato il valore della [tua|Sua] casa?"),
    scelta("piano", "[Ti|Le] è chiaro cosa faremmo per venderla?")) },
  P2: { percorso: "Proprietari che vendono", quando: "durante la vendita", intro: "La [tua|Sua] casa è in vendita con noi da un mese e mezzo.", domande: base(
    scelta("aggiornamenti", "[Ti|Le] diamo abbastanza aggiornamenti su visite e riscontri?"),
    scelta("rivedere", "[Vuoi|Vuole] rivedere con noi il piano di vendita?", SINO)) },
  P3: { percorso: "Proprietari che vendono", quando: "dopo la proposta accettata", intro: "[Hai|Ha] accettato una proposta per la [tua|Sua] casa.", domande: base(
    scelta("aggiornamenti", "[Ti|Le] abbiamo dato abbastanza aggiornamenti durante la vendita?")) },
  F1: { percorso: "Dopo il rogito", quando: "un mese dopo", intro: "È passato un mese dal rogito.", domande: [
    voto("percorso", "Come [valuti|valuta] tutto il percorso con noi, dal primo contatto al rogito?", "Male", "Benissimo"),
    scelta("migliorare", "In quale momento potevamo [seguirti|seguirLa] meglio?", [["ricerca_vendita", "Ricerca o vendita"], ["trattativa", "Trattativa"], ["mutuo", "Mutuo"], ["documenti", "Documenti e notaio"], ["dopo_rogito", "Dopo il rogito"], ["nessuno", "Nessuno"]]),
    scelta("sospeso", "È rimasto qualcosa da sistemare?", [["si", "Sì, chiamatemi"], ["no", "No"]]), consiglio, meglio] },
  R1: { percorso: "Dopo il rogito", quando: "sei mesi dopo", intro: "Sono passati sei mesi dal rogito.", domande: [
    { ...voto("casa", "Come [ti trovi|si trova] nella nuova casa?", "Male", "Benissimo"), soloAcquirente: true },
    scelta("progetto", "Nei prossimi 12 mesi [pensi|pensa] a:", [["piu_grande", "Una casa più grande"], ["piu_piccola", "Una casa più piccola o più comoda"], ["vendere", "Vendere"], ["investire", "Investire"], ["affittare", "Affittare"], ["ristrutturare", "Ristrutturare"], ["niente", "Niente di questo"]]),
    scelta("rata", "[Hai un mutuo e vuoi|Ha un mutuo e vuole] una verifica gratuita della rata?", SINO),
    scelta("assicurazioni", "[Vuoi|Vuole] un controllo delle assicurazioni su casa e famiglia?", SINO),
    scelta("segnalazione", "[Conosci|Conosce] qualcuno che vuole vendere o comprare casa?", [["si", "Sì, chiamatemi"], ["no", "No"]])] },
};

export const domandeDi = (momento, ruolo) => MOMENTI[momento].domande.filter((d) => !(d.soloAcquirente && ruolo === "venditore"));
export const inForma = (testo, forma, consulente = "") =>
  testo.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, tu, lei) => (forma === "tu" ? tu : lei)).replace("{c}", consulente || "chi [ti|La] ha seguito".replace(/\[(.*)\|(.*)\]/, forma === "tu" ? "$1" : "$2"));
export const etichetta = (d, v) => (d.valori ? (d.valori.find((x) => x[0] === v) || [v, v])[1] : d.tipo === "nps" ? `${v} su 10` : d.tipo === "voto" ? `${v} su 5` : v);
