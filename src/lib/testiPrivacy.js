// Frasi privacy dei moduli per i clienti: un solo posto, così restano uguali in tutte le pagine.
// Ok dell'avvocato riferito da Nicola il 28/12/2026.
// La stessa frase del sondaggio è scritta a mano in public/cercacasa.html.
export const NOTA_SONDAGGIO =
  "Dopo il contatto potremmo mandarti via email un breve sondaggio sul servizio. Rispondere è facoltativo e puoi dirci in ogni momento di non riceverne.";

export const NOTA_MODULO =
  "Inviando il modulo ci chiedi di ricontattarti: usiamo i tuoi dati per rispondere alla richiesta e seguirti. " + NOTA_SONDAGGIO;

// Sezione della pagina /privacy, sopra l'informativa di iubenda (il piano attuale non ammette testi liberi).
export const PRIVACY_MODULI = [
  ["Moduli di contatto e richieste", "Quando compili un modulo raccogliamo i dati che inserisci, come nome, telefono, email e informazioni sulla casa o sul mutuo. Li usiamo per rispondere alla richiesta e seguirti."],
  ["Sondaggi sul servizio", "Dopo un contatto, un appuntamento o la conclusione di una pratica possiamo inviarti via email un breve sondaggio. Rispondere è facoltativo. Le risposte sono lette dai responsabili di FC Punto Hub S.r.l. e servono a migliorare il servizio e a richiamarti, se lo chiedi o se qualcosa non è andato bene. Dopo 12 mesi conserviamo solo voti e scelte, senza il tuo nome. Puoi chiederci in qualsiasi momento di non ricevere altri sondaggi."],
  ["HUB 24, novità e proposte", "Te le mandiamo solo se hai dato il consenso. Puoi revocarlo quando vuoi, anche dal link in fondo a ogni email."],
  ["Fornitori che trattano i dati per noi", "Vendilo (gestionale dei contatti), Make (smistamento delle richieste e degli invii), Brevo (invio delle email), Supabase (archivio delle richieste e delle risposte, con server in Irlanda)."],
];
