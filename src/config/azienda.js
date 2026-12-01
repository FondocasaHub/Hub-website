// Dati aziendali usati nei dati strutturati (JSON-LD), nel sito e negli script
// di build. Confermati dal titolare il 1/12/2026: non cambiarli senza conferma.
//
// Attenzione a non confondere due date diverse:
//  - 1999: inizio dell'attività professionale dell'amministratore Nicola Nigido
//    nel settore immobiliare e creditizio;
//  - 2025-05-28: costituzione di FC Punto Hub Srl.
export const SITE = 'https://www.fondocasahub.com';

// Identificativo unico dell'azienda: tutte le pagine rimandano a questa entità
// (definita per intero in index.html) invece di dichiararne una propria.
export const ORG_ID = `${SITE}/#organizzazione`;
export const WEBSITE_ID = `${SITE}/#sito`;
export const ORG_REF = { '@id': ORG_ID };

export const NOME_PUBBLICO = 'FondoCasa Hub';
export const RAGIONE_SOCIALE = 'FC Punto Hub Srl';

// Per author/publisher (BlogPosting, Blog, schede immobile), dove Google vuole
// tipo e nome espliciti: stesso @id dell'entità principale.
export const ORG_AUTORE = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: NOME_PUBBLICO,
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/logo-hub.png` },
};

export const TITOLARE = 'Nicola Nigido';
export const ANNO_INIZIO_TITOLARE = 1999;

export const TEAM = { totale: 18, immobiliare: 14, marketing: 2, legale: 1, credito: 1 };
export const FAMIGLIE_ASSISTITE = '3.500';
