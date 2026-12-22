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
// Costituzione di FC Punto Hub Srl (stessa data di foundingDate in index.html).
export const DATA_COSTITUZIONE = '2025-05-28';
export const DATA_COSTITUZIONE_TESTO = '28 maggio 2025';
// @id della persona Nicola Nigido, definita come founder in index.html.
export const TITOLARE_ID = `${SITE}/#nicola-nigido`;

// Autore reale (Person) per gli articoli del blog, invece della sola Organization:
// Google e i motori AI valutano E-E-A-T anche su chi scrive, non solo su chi pubblica.
// Stesso @id usato in index.html, così le due dichiarazioni si riferiscono alla stessa entità.
export const AUTORE_PERSONA = {
  '@type': 'Person',
  '@id': TITOLARE_ID,
  name: TITOLARE,
  jobTitle: 'Amministratore',
  description: `Nel settore immobiliare e creditizio dal ${ANNO_INIZIO_TITOLARE}.`,
  url: `${SITE}/chi-siamo`,
  worksFor: ORG_REF,
};

// Composizione del team (confermata dal titolare, dicembre 2026): 21 professionisti
// e collaboratori, NON 21 dipendenti. Non usare mai "dipendenti" né numberOfEmployees
// nel JSON-LD: molte persone non hanno un rapporto di lavoro subordinato con la Srl.
export const TEAM = { totale: 21, immobiliare: 14, marketing: 2, legale: 1, credito: 2, amministrazione: 2 };
export const TEAM_AREE = [
  { area: 'Area immobiliare', numero: TEAM.immobiliare },
  { area: 'Marketing', numero: TEAM.marketing },
  { area: 'Area legale', numero: TEAM.legale },
  { area: 'Consulenza del credito', numero: TEAM.credito },
  { area: 'Area amministrativa', numero: TEAM.amministrazione },
];
export const TEAM_FRASE = `Un team di ${TEAM.totale} professionisti e collaboratori, con competenze nell'area immobiliare, nel marketing, nell'ambito legale, nella consulenza creditizia e nell'amministrazione.`;
export const FAMIGLIE_ASSISTITE = '3.500';
