import React, { useState, useEffect } from "react";
import { ORG_AUTORE, AUTORE_PERSONA } from '../config/azienda';
import NavLink from '../components/NavLink';
import { ZONE as PZ, fonte as fonteEmq, riga as rigaEmq, NOTA_METODO as NOTA_EMQ, dataEstesa as dataEmq } from '../utils/prezziQuartieri';

// Meta della pagina elenco /blog (uguali a PAGE_META['blog'] in scripts/postbuild.js)
const BLOG_META = {
  title: "Blog Immobiliare Napoli | FondoCasa Hub",
  desc: "Guide pratiche su casa, mutui e mercato immobiliare a Napoli: consigli per vendere, comprare o scegliere il quartiere giusto. Leggi gli articoli del blog.",
};

export const ARTICLES = [
  {
    slug: "bonus-casa-2027-cosa-cambia-napoli",
    metaTitle: "Bonus casa 2027: 50% sulla prima casa, cosa cambia a Napoli",
    title: "Bonus casa 2027: detrazione al 50% sulla prima casa, mobili e mutui, cosa cambia a Napoli",
    excerpt: "Bonus casa 2027: 50% sulla prima casa e 36% sulle altre fino a 96.000 euro, bonus mobili senza elettrodomestici e più tempo per la prima casa a Napoli.",
    date: "2026-12-29",
    publishedAt: "2026-12-29T08:30:00+01:00",
    category: "Fisco & Casa",
    readTime: "5 min",
    image: "https://www.fondocasahub.com/images/blog/bonus-casa-2027-cosa-cambia-napoli.jpg",
    imageAlt: "Copertina: Bonus casa 2027, 50% sulla prima casa, cosa cambia a Napoli",
    keywords: "bonus casa 2027, bonus ristrutturazione 2027, detrazione 50% prima casa 2027, bonus 36% seconda casa, bonus mobili 2027, agevolazioni prima casa 2027 residenza 24 mesi, fondo garanzia prima casa 2029, legge di bilancio 2027 casa, ristrutturare casa Napoli, comprare casa Vomero",
    luoghi: [
      "Napoli",
      "Vomero",
      "Arenella"
    ],
    content: "<p><strong>In breve:</strong> con la Legge di Bilancio 2027 la detrazione per ristrutturare resta al 50% sulla casa in cui si vive e al 36% sugli altri immobili, con un tetto di 96.000 euro di spesa e recupero in dieci anni. Il bonus mobili resta al 50% fino a 5.000 euro ma, secondo il testo approvato dalla Camera, non copre più gli elettrodomestici. Per chi compra la prima casa ci sono due anni, invece di 18 mesi, per spostare la residenza e la garanzia pubblica sui mutui è prorogata fino al 2029.</p>\n<p>Il testo è stato approvato dalla Camera il 22 dicembre 2026 e il voto finale del Senato, con la fiducia posta dal Governo, è in calendario oggi, 29 dicembre. Le misure diventano legge con la pubblicazione in Gazzetta Ufficiale e valgono dal 1° gennaio 2027.</p>\n<h2>Quanto vale il bonus ristrutturazione nel 2027?</h2>\n<p>La regola del 2026 viene confermata per un altro anno. Chi è proprietario o titolare di un diritto reale (usufrutto, nuda proprietà, abitazione) e ristruttura la propria abitazione principale detrae il 50% della spesa. In tutti gli altri casi, cioè seconda casa, casa data in affitto o lavori pagati dall'inquilino, la detrazione è del 36%. Il limite resta di 96.000 euro per unità immobiliare e la detrazione si divide in dieci quote annuali uguali.</p>\n<p>Qualche esempio in euro. Lavori per 40.000 euro sulla casa in cui si vive valgono 20.000 euro di detrazione, cioè 2.000 euro l'anno per dieci anni. Gli stessi lavori su una seconda casa valgono 14.400 euro, 1.440 euro l'anno. Al tetto massimo di 96.000 euro la differenza tra le due aliquote supera i 13.000 euro. Attenzione: la detrazione si recupera solo se si pagano abbastanza tasse ogni anno.</p>\n<p>Le stesse aliquote valgono, secondo il testo approvato dalla Camera, per ecobonus e sismabonus. L'ecobonus ha un proprio tetto di 96.000 euro, separato da quello delle ristrutturazioni, e i due si possono sommare se riguardano lavori diversi.</p>\n<h2>Cosa cambia per il bonus mobili e gli elettrodomestici?</h2>\n<p>Chi ristruttura può ancora detrarre il 50% della spesa per arredare l'immobile, fino a 5.000 euro: al massimo 2.500 euro di sconto, cioè 250 euro l'anno per dieci anni. I lavori devono essere di recupero edilizio (la manutenzione ordinaria di un singolo appartamento non basta), devono essere iniziati prima dell'acquisto dei mobili, e il pagamento va fatto con bonifico o carta, mai in contanti.</p>\n<p>La novità è che gli elettrodomestici escono dal bonus mobili. Al loro posto torna un buono con sconto del 30% direttamente in fattura, fino a 100 o 200 euro in base all'ISEE, per un solo apparecchio per famiglia e con ritiro di quello vecchio. Il dato va confermato sul testo pubblicato in Gazzetta.</p>\n<h2>Cosa cambia per chi compra la prima casa nel 2027?</h2>\n<p>Le agevolazioni prima casa (imposta di registro al 2% o IVA al 4%) diventano meno rigide. Chi compra in un Comune diverso da quello di residenza avrà 2 anni, e non più 18 mesi, per trasferirvi la residenza. Chi rivende entro cinque anni la casa comprata con l'agevolazione avrà 2 anni, invece di uno, per riacquistarne un'altra e non perdere il beneficio; lo stesso termine vale per il credito d'imposta sul riacquisto. Le nuove scadenze si applicano anche a chi ha già comprato o venduto, purché i vecchi termini non siano già scaduti al 1° gennaio 2027.</p>\n<p>Sul mutuo, il Fondo di garanzia per la prima casa gestito da Consap è prorogato al 31 dicembre 2029 con 400 milioni di euro in più. Per under 36, giovani coppie, genitori soli con figli minori e inquilini delle case popolari con ISEE fino a 40.000 euro, lo Stato può garantire fino all'80% della quota capitale quando il mutuo supera l'80% del prezzo. Su un mutuo da 180.000 euro per una casa da 200.000, la garanzia arriva a 144.000 euro. Non è un contributo a fondo perduto: il mutuo resta da restituire per intero.</p>\n<h2>Cosa significa per chi vende, compra o affitta a Napoli?</h2>\n<p>A Napoli il prezzo medio richiesto a novembre 2026 era di circa 3.050 euro al metro quadro (Immobiliare.it), con valori molto più alti nelle zone collinari: al Vomero, nelle nostre elaborazioni sui dati euromq, il valore centrale delle vendite di appartamenti è intorno ai 4.360 euro al metro quadro. Su prezzi di questo livello, per chi compra una casa da rinnovare per andarci a vivere il 50% sui lavori pesa in modo concreto sul costo totale.</p>\n<ul>\n<li><strong>Chi compra</strong> una casa da ristrutturare dovrebbe mettere nel budget, insieme al prezzo, il costo dei lavori al netto della detrazione e verificare subito i requisiti per la garanzia Consap: una <a href=\"/consulente-mutuo-napoli\">consulenza mutuo</a> prima della proposta evita sorprese.</li>\n<li><strong>Chi vende</strong> una casa su cui sta ancora recuperando una detrazione deve sapere che, salvo un accordo diverso scritto nel rogito, le quote non ancora usate passano all'acquirente. Va deciso prima, insieme al prezzo: una <a href=\"/valuta-il-tuo-immobile\">valutazione gratuita</a> aiuta a capire quanto valgono la casa e i lavori fatti.</li>\n<li><strong>Chi affitta</strong> una seconda casa e la rinnova detrae il 36%: conviene programmare i lavori tra un inquilino e l'altro, e valutare il canone concordato, che dal 2027 ha una cedolare più bassa.</li>\n</ul>\n<p>Se vuoi capire come queste regole si applicano alla tua casa, passa dalla nostra <a href=\"/agenzia-immobiliare-vomero-napoli\">agenzia al Vomero</a> in via Pietro Mascagni 35 o prenota una consulenza gratuita. E per ricevere ogni domenica le notizie su casa, mutui e prezzi di Napoli, <a href=\"/hub24\">iscriviti a HUB 24</a>, il nostro settimanale gratuito.</p>",
    faq: [
      {
        "q": "Quanto è il bonus ristrutturazione nel 2027?",
        "a": "Il 50% della spesa per l'abitazione principale di proprietari e titolari di diritti reali, il 36% negli altri casi. Il tetto è di 96.000 euro per unità immobiliare e la detrazione si recupera in dieci rate annuali."
      },
      {
        "q": "Il bonus mobili 2027 vale anche per gli elettrodomestici?",
        "a": "Secondo il testo approvato dalla Camera no: il bonus mobili resta al 50% su 5.000 euro di spesa solo per gli arredi, mentre per gli elettrodomestici torna un buono con sconto in fattura fino a 100 o 200 euro in base all'ISEE. Il dato va confermato sul testo in Gazzetta Ufficiale."
      },
      {
        "q": "Quanto tempo ho per spostare la residenza dopo l'acquisto della prima casa nel 2027?",
        "a": "Dal 1° gennaio 2027 i mesi diventano 24 invece di 18. La regola vale anche per chi ha comprato prima, se il vecchio termine di 18 mesi non era ancora scaduto al 1° gennaio 2027."
      },
      {
        "q": "La garanzia Consap sul mutuo prima casa c'è ancora nel 2027?",
        "a": "Sì, il Fondo di garanzia prima casa è prorogato al 31 dicembre 2029 con 400 milioni di euro in più. Per under 36, giovani coppie e altre categorie con ISEE fino a 40.000 euro la garanzia può arrivare all'80% della quota capitale."
      },
      {
        "q": "Se vendo casa perdo la detrazione per i lavori fatti?",
        "a": "Di norma le rate non ancora usate passano all'acquirente, a meno che nel rogito non sia scritto che restano al venditore. Conviene decidere il punto durante la trattativa, insieme al prezzo."
      }
    ],
    fonti: [
      {
        "titolo": "Sky TG24 – Legge di Bilancio, oggi il voto finale al Senato (29/12/2026)",
        "url": "https://tg24.sky.it/politica/2026/12/29/manovra-legge-di-bilancio-voto-senato-oggi-diretta"
      },
      {
        "titolo": "Ediltecnico – Bonus edilizi 2027: le novità della Manovra (28/12/2026)",
        "url": "https://ediltecnico.it/bonus-edilizi-2027/"
      },
      {
        "titolo": "QuiFinanza – Bonus prima casa 2027, le nuove scadenze per residenza e riacquisto",
        "url": "https://quifinanza.it/fisco-tasse/bonus-fiscali/bonus-prima-casa-2027-nuove-scadenze/1026232/"
      },
      {
        "titolo": "idealista – Legge di bilancio 2027, Fondo garanzia prima casa prorogato a fine 2029",
        "url": "https://www.idealista.it/news/node/495794"
      },
      {
        "titolo": "Quotidiano.net – Mutui, 400 milioni per il Fondo di garanzia (26/12/2026)",
        "url": "https://www.quotidiano.net/economia/mutui-400-milioni-per-il-fondo-di-garanzia-i-beneficiari-possono-finanziare-fino-a-180000-euro-su-case-da-200000-euro-cwaujnxs"
      },
      {
        "titolo": "Immobiliare.it – Prezzi case Vomero-Arenella e Napoli (novembre 2026)",
        "url": "https://www.immobiliare.it/mercato-immobiliare/campania/napoli/vomero-arenella/"
      }
    ],
  },
  {
    slug: "bce-tassi-2-75-rata-mutuo-surroga-napoli",
    metaTitle: "BCE al 2,75%: rata del mutuo e surroga a Napoli",
    title: "BCE al 2,75%: quanto sale la rata del mutuo e quando conviene la surroga a Napoli",
    excerpt: "La BCE porta i depositi al 2,75% dal 23 dicembre: quanto sale la rata del mutuo variabile, cosa succede al fisso e quando conviene la surroga a Napoli.",
    date: "2026-12-22",
    publishedAt: "2026-12-22T08:30:00+01:00",
    category: "Mutui & Credito",
    readTime: "5 min",
    image: "https://www.fondocasahub.com/images/blog/bce-tassi-2-75-rata-mutuo-surroga-napoli.jpg",
    imageAlt: "Copertina: BCE al 2,75%, quanto sale la rata del mutuo e quando conviene la surroga",
    keywords: "tassi BCE dicembre 2026, BCE 2,75%, rata mutuo variabile aumento, surroga mutuo 2027, mutuo tasso fisso Eurirs, Euribor dicembre 2026, mutuo Napoli, comprare casa Vomero mutuo",
    luoghi: [
      "Napoli",
      "Vomero",
      "Arenella"
    ],
    content: "<p><strong>In breve:</strong> il 17 dicembre 2026 la BCE ha alzato di 0,25 punti tutti i tassi ufficiali: quello sui depositi passa al 2,75% dal 23 dicembre. Per un mutuo variabile significa circa 13-14 euro in più al mese ogni 100.000 euro di debito residuo; le rate dei mutui a tasso fisso già firmati non cambiano. Chi ha un variabile sottoscritto con tassi alti può valutare la surroga, che per il cliente è gratuita.</p>\n<h2>Cosa ha deciso la BCE il 17 dicembre 2026?</h2>\n<p>È il terzo aumento dell'anno. Dal 23 dicembre il tasso sui depositi sale al 2,75%, quello sulle operazioni di rifinanziamento principali al 2,90% e quello sui prestiti marginali al 3,15%. Il motivo è un'inflazione più alta del previsto: le nuove proiezioni dell'Eurosistema la stimano al 3,1% sia nel 2026 sia nel 2027, prima di scendere al 2,3% nel 2028. Francoforte non si è impegnata su mosse future e deciderà di volta in volta, in base ai dati.</p>\n<h2>Quanto sale la rata di un mutuo a tasso variabile?</h2>\n<p>La rata del variabile segue l'Euribor, che si era già mosso prima della decisione: il 17 dicembre l'Euribor a 3 mesi era al 2,93% e quello a 1 mese al 2,66% (Facile.it). Un esempio con i numeri di oggi: mutuo da 150.000 euro in 25 anni con spread dell'1%. Con il tasso che passa dal 3,93% al 4,18%, la rata sale da circa 786 a circa 807 euro, cioè 21 euro al mese e circa 250 euro all'anno.</p>\n<ul>\n<li><strong>Codacons:</strong> da 15 a 25 euro in più al mese per mutui tra 125.000 e 150.000 euro in 25 anni.</li>\n<li><strong>MutuiOnline:</strong> su un nuovo variabile da 180.000 euro in 20 anni la rata passa da 997 a 1.020 euro, con circa 5.400 euro di interessi in più sull'intera durata.</li>\n<li><strong>Quando arriva in rata:</strong> alla prima revisione del tasso prevista dal contratto, quindi per molti tra gennaio e marzo 2027.</li>\n</ul>\n<h2>E il mutuo a tasso fisso?</h2>\n<p>Chi ha già un fisso paga la stessa rata fino all'ultima. Per i nuovi mutui il riferimento è l'Eurirs, che il 17 dicembre è salito: il 20 anni al 3,37% (dal 3,30% del giorno prima) e il 25 anni al 3,32%. Secondo MutuiOnline il vantaggio medio del variabile sul fisso si riduce da 52 a 27 punti base, e oltre il 90% di chi chiede un mutuo sceglie comunque il fisso. Con un margine così stretto, per chi compra la stabilità della rata pesa più del piccolo risparmio iniziale.</p>\n<h2>Quando conviene la surroga del mutuo?</h2>\n<p>La surroga trasferisce il mutuo a un'altra banca senza spese per il cliente: niente notaio a carico, niente penali, nessuna nuova imposta. Conviene soprattutto a chi ha firmato un variabile, oppure un fisso tra il 2023 e l'inizio del 2024, a tassi sopra il 4%. A inizio dicembre le migliori surroghe a tasso fisso su Facile.it partivano da circa il 3,3% di Tan (offerte del 2/12, da riverificare dopo il rialzo). Prima di muoversi conviene confrontare tre cose: il tasso attuale, il debito residuo e gli anni che mancano, perché allungare la durata abbassa la rata ma può far pagare più interessi in totale.</p>\n<h2>Cosa significa per chi compra e chi vende casa a Napoli?</h2>\n<p><strong>Chi compra</strong> perde un po' di potere d'acquisto. Con una rata massima di 1.000 euro al mese in 25 anni, il prestito possibile scende da circa 190.800 a circa 185.900 euro (calcolo con Euribor 3 mesi più spread dell'1%): quasi 5.000 euro in meno, circa un metro quadro al Vomero, dove a novembre 2026 il prezzo medio richiesto era di 4.852 euro al metro quadro secondo Immobiliare.it (4.021 euro all'Arenella). Prima di fare una proposta conviene farsi dire dalla banca quanto è disposta a finanziare: <a href=\"/consulente-mutuo-napoli\">la consulenza mutuo dell'Hub</a> è gratuita e confronta più banche. La pre-delibera chiarisce il budget ma non blocca il tasso, che si fissa alla stipula.</p>\n<p><strong>Chi vende</strong> troverà acquirenti con un budget più stretto e più attenti al prezzo. Quando quasi tutti gli acquirenti dipendono dal mutuo, partire da un prezzo allineato al venduto reale della zona è il modo più rapido per non restare mesi sul mercato: si può partire da una <a href=\"/valuta-il-tuo-immobile\">valutazione gratuita dell'immobile</a>.</p>\n<h2>Cosa fare adesso?</h2>\n<ul>\n<li>Se hai un variabile, controlla quando scatta la prossima revisione del tasso e simula la nuova rata.</li>\n<li>Se il tuo tasso supera il 4%, chiedi almeno due preventivi di surroga.</li>\n<li>Se stai comprando, fai la pre-delibera e calcola la rata con un margine di sicurezza.</li>\n</ul>\n<p>Avevamo spiegato <a href=\"/blog/mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli\">come scegliere tra fisso e variabile prima della decisione</a>: ora il rialzo è ufficiale. Per seguire ogni settimana tassi, mutui e prezzi a Napoli iscriviti gratis a <a href=\"/hub24\">HUB 24</a>, il settimanale dell'Hub, oppure prenota una consulenza gratuita nella nostra <a href=\"/agenzia-immobiliare-vomero-napoli\">agenzia al Vomero</a>.</p>",
    faq: [
      {
        "q": "Di quanto ha alzato i tassi la BCE a dicembre 2026?",
        "a": "Di 0,25 punti il 17 dicembre 2026, con effetto dal 23 dicembre: il tasso sui depositi è al 2,75%, quello sulle operazioni di rifinanziamento principali al 2,90% e quello sui prestiti marginali al 3,15%."
      },
      {
        "q": "Quanto aumenta la rata di un mutuo variabile dopo il rialzo?",
        "a": "In media circa 13-14 euro al mese ogni 100.000 euro di debito residuo. Su un mutuo da 150.000 euro in 25 anni l'aumento è di circa 20 euro al mese, cioè circa 250 euro all'anno."
      },
      {
        "q": "Il rialzo della BCE cambia la rata del mutuo a tasso fisso?",
        "a": "No, la rata di un mutuo a tasso fisso già firmato resta uguale fino alla fine. Il rialzo può invece rendere più cari i nuovi mutui fissi, che dipendono dall'Eurirs."
      },
      {
        "q": "La surroga del mutuo ha costi?",
        "a": "Per il cliente la surroga è gratuita: non paga notaio, penali né imposte per trasferire il mutuo a un'altra banca. Conviene soprattutto a chi ha un tasso sopra il 4%."
      },
      {
        "q": "Conviene comprare casa a Napoli con i tassi in rialzo?",
        "a": "Dipende dal budget: con lo stesso reddito la banca finanzia un po' meno, circa 5.000 euro in meno su una rata da 1.000 euro al mese in 25 anni. Una pre-delibera prima della proposta aiuta a capire il prezzo che ci si può permettere."
      }
    ],
    fonti: [
      {
        "titolo": "BCE – Decisioni di politica monetaria del 17 dicembre 2026 (Banca d'Italia)",
        "url": "https://www.bancaditalia.it/media/bce-comunicati/documenti/2026/ecb-mp261217-it.pdf"
      },
      {
        "titolo": "QuiFinanza – Tassi BCE, di quanto sale la rata del mutuo (17/12/2026)",
        "url": "https://quifinanza.it/mercato-immobiliare/mutui-e-prestiti/tassi-bce-dicembre-2026/1028341/"
      },
      {
        "titolo": "Facile.it – La BCE alza i tassi al 2,75% (17/12/2026)",
        "url": "https://www.facile.it/mutui/news/bce-rialzo-tassi-2-75-dicembre-2026.html"
      },
      {
        "titolo": "Facile.it – Tassi Eurirs ed Euribor del 17 dicembre 2026",
        "url": "https://www.facile.it/mutui/news/aggiornamento-tassi-eurirs-euribor-17-dicembre-2026.html"
      },
      {
        "titolo": "Facile.it – Mutui surroga, offerte di dicembre 2026 (2/12/2026)",
        "url": "https://www.facile.it/mutui/news/mutui-surroga-dicembre-2026.html"
      },
      {
        "titolo": "Immobiliare.it – Prezzi case Vomero-Arenella (novembre 2026)",
        "url": "https://www.immobiliare.it/mercato-immobiliare/campania/napoli/vomero-arenella/"
      }
    ],
  },
  {
    slug: "prezzo-reale-rogito-sanzioni-plusvalenza-napoli",
    metaTitle: "Prezzo nel rogito: sanzioni fino al 100% dal 2027",
    metaDescription: "Chi dichiara nel rogito meno di quanto incassa e paga la plusvalenza al 26% rischia dal 2027 sanzioni fino al 100%. Cosa cambia a Napoli e un esempio.",
    title: "Prezzo nel rogito più basso del reale: dal 2027 sanzioni fino al 100% per chi vende casa a Napoli",
    excerpt: "Chi dichiara nel rogito meno di quanto incassa e paga la plusvalenza al 26% rischia dal 2027 sanzioni fino al 100%. Cosa cambia a Napoli e un esempio.",
    date: "2026-12-20",
    publishedAt: "2026-12-20T08:30:00+01:00",
    category: "Fisco & Casa",
    readTime: "5 min",
    image: "https://www.fondocasahub.com/images/blog/prezzo-reale-rogito-sanzioni-plusvalenza-napoli.jpg",
    imageAlt: "Copertina: prezzo nel rogito, sanzioni fino al 100% a chi lo dichiara più basso",
    keywords: "prezzo rogito, prezzo dichiarato atto di vendita, sanzioni prezzo rogito 2027, plusvalenza vendita casa, imposta sostitutiva 26% plusvalenza, decreto correttivo riforma fiscale, vendere casa entro 5 anni, prezzo-valore, vendere casa Napoli, vendere casa Vomero",
    luoghi: [
      "Napoli",
      "Vomero"
    ],
    content: "<p><strong>In breve:</strong> il 3 dicembre 2026 il Consiglio dei ministri ha approvato in via definitiva il decreto correttivo della riforma fiscale. Chi vende casa entro cinque anni dall'acquisto, sceglie l'imposta sostitutiva del 26% sulla plusvalenza e scrive nel rogito un prezzo più basso di quello incassato rischierà una sanzione dal 50% al 100% dell'imposta evasa, oltre all'imposta stessa. Secondo Money.it la regola vale dal 1° gennaio 2027, ma il decreto deve ancora uscire in Gazzetta Ufficiale.</p>\n<h2>Cosa cambia con il decreto correttivo approvato il 3 dicembre?</h2>\n<p>Il decreto di coordinamento e correzione della delega fiscale aggiunge un nuovo articolo, il 29-bis, al testo unico delle sanzioni tributarie. Finora la sanzione dal 50% al 100% per il prezzo nascosto colpiva soprattutto l'acquirente che usa il prezzo-valore, cioè registro e imposte ipocatastali calcolati sul valore catastale. Con il correttivo lo stesso meccanismo arriva anche dal lato di chi vende: se il venditore paga l'imposta sostitutiva sulla plusvalenza tramite il notaio e dichiara nell'atto un corrispettivo inferiore, anche solo in parte, la sanzione si calcola sulla differenza tra l'imposta dovuta e quella versata.</p>\n<p>Il testo non ha ancora numero né data: li avrà con la pubblicazione in Gazzetta Ufficiale. Per le vendite già firmate restano le regole in vigore al momento dell'atto, perché una sanzione più severa non è retroattiva.</p>\n<h2>Chi paga la plusvalenza quando vende casa?</h2>\n<p>La plusvalenza è la differenza tra il prezzo di vendita e il costo d'acquisto, aumentato delle spese documentate come imposte, notaio e lavori che hanno aumentato il valore della casa. È tassata solo in alcuni casi:</p>\n<ul>\n<li>quando si vende entro cinque anni dall'acquisto o dalla costruzione;</li>\n<li>quando sulla casa sono stati fatti lavori con il Superbonus conclusi da meno di dieci anni.</li>\n</ul>\n<p>Non si paga sulle case ricevute in eredità né su quelle che sono state abitazione principale del venditore o dei familiari per la maggior parte del periodo di possesso. Chi deve pagare può sommare la plusvalenza al reddito Irpef oppure chiedere al notaio, al rogito, l'imposta sostitutiva del 26%, che il notaio trattiene e versa all'Erario. La nuova sanzione riguarda proprio quest'ultima scelta.</p>\n<h2>Quanto costa dichiarare un prezzo più basso? Un esempio al Vomero</h2>\n<p>Prendiamo un appartamento di 80 metri quadri al Vomero, comprato nel 2023 a 300.000 euro più 25.000 euro di imposte e notaio, e rivenduto nel 2027 a 350.000 euro, una cifra in linea con il valore centrale di 4.360 euro al metro quadro che abbiamo rilevato nel quartiere.</p>\n<ul>\n<li>Con il prezzo reale la plusvalenza è di 25.000 euro e l'imposta sostitutiva di 6.500 euro.</li>\n<li>Se nell'atto si scrivono 330.000 euro, la plusvalenza dichiarata scende a 5.000 euro e l'imposta a 1.300 euro: il \"risparmio\" è di 5.200 euro.</li>\n<li>Se l'Agenzia delle Entrate lo scopre, il venditore deve versare i 5.200 euro di imposta più una sanzione da 2.600 a 5.200 euro, oltre agli interessi: fino a 10.400 euro in tutto.</li>\n</ul>\n<p>Scoprirlo non è difficile. Nel rogito le parti dichiarano come è stato pagato il prezzo, con assegni e bonifici indicati uno per uno, e i dati dell'eventuale agenzia con il compenso pagato. Una dichiarazione incompleta o falsa costa già oggi da 500 a 10.000 euro di sanzione, secondo la guida dell'Agenzia delle Entrate, e fa decadere il prezzo-valore per chi compra.</p>\n<h2>Cosa significa per chi vende e compra casa a Napoli?</h2>\n<p>A Napoli il mercato è vivo: nel secondo trimestre 2026, secondo l'Osservatorio dell'Agenzia delle Entrate, le compravendite di abitazioni sono cresciute del 4,2% sull'anno, il dato migliore tra le grandi città, contro il +0,1% nazionale. Con prezzi al Vomero sopra i 4.000 euro al metro quadro, anche una piccola differenza tra prezzo vero e prezzo scritto vale migliaia di euro di imposta.</p>\n<ul>\n<li><strong>Chi vende</strong> entro cinque anni deve mettere in conto la plusvalenza fin dalla scelta del prezzo e farsi calcolare prima l'imposta netta, con tutte le spese deducibili.</li>\n<li><strong>Chi compra</strong> non ha alcun vantaggio da un prezzo ridotto: perde il prezzo-valore, paga imposte e sanzioni sulla differenza e, se rivende entro cinque anni, parte da un costo d'acquisto più basso e paga più plusvalenza.</li>\n<li><strong>Chi chiede un mutuo</strong> ottiene un finanziamento commisurato al prezzo dichiarato e alla perizia: una parte non dichiarata va pagata tutta in contanti, che oltre i limiti di legge non si possono usare.</li>\n</ul>\n<h2>Come vendere casa in regola senza pagare più del dovuto?</h2>\n<p>Il modo più semplice per pagare meno è usare bene le regole: conservare fatture e ricevute delle spese che riducono la plusvalenza, verificare se la casa è stata abitazione principale per la maggior parte del tempo e confrontare imposta sostitutiva e tassazione Irpef. Se vuoi sapere quanto vale oggi la tua casa e quanto ti resta in tasca dopo tasse e spese, parti da una <a href=\"/valuta-il-tuo-immobile\">valutazione gratuita dell'immobile</a> e leggi la nostra guida su <a href=\"/blog/tasse-costi-vendita-casa-napoli-2026\">tasse e costi della vendita a Napoli</a>.</p>\n<p>Per una consulenza gratuita sulla tua vendita o sul tuo acquisto puoi passare nella nostra <a href=\"/agenzia-immobiliare-vomero-napoli\">agenzia immobiliare al Vomero</a>, in via Pietro Mascagni 35. E se vuoi ricevere ogni domenica le novità su fisco, tassi e prezzi della casa a Napoli, iscriviti gratis a <a href=\"/hub24\">HUB 24</a>, il settimanale dell'Hub.</p>",
    faq: [
      {
        "q": "Cosa rischia chi scrive nel rogito un prezzo più basso di quello reale?",
        "a": "Con il decreto correttivo approvato il 3 dicembre 2026, chi vende pagando l'imposta sostitutiva del 26% sulla plusvalenza e occulta parte del prezzo rischia una sanzione dal 50% al 100% della differenza tra imposta dovuta e versata, oltre all'imposta evasa e agli interessi."
      },
      {
        "q": "Da quando si applica la nuova sanzione sul prezzo nel rogito?",
        "a": "Secondo Money.it le nuove sanzioni si applicano dal 1° gennaio 2027. Il decreto però deve ancora essere pubblicato in Gazzetta Ufficiale e non vale per le vendite già concluse."
      },
      {
        "q": "Quando si paga la plusvalenza sulla vendita di una casa?",
        "a": "Quando si vende entro cinque anni dall'acquisto o, per le case con lavori Superbonus, entro dieci anni dalla fine dei lavori. Non si paga sulle case ereditate né su quelle usate come abitazione principale per la maggior parte del periodo di possesso."
      },
      {
        "q": "Come si calcola l'imposta sostitutiva sulla plusvalenza?",
        "a": "Si sottrae dal prezzo di vendita il costo d'acquisto aumentato delle spese documentate, come imposte, notaio e lavori, e si applica il 26% alla differenza. L'imposta va chiesta al notaio al momento del rogito, che la trattiene e la versa."
      },
      {
        "q": "Chi compra casa rischia qualcosa se il prezzo nell'atto è più basso?",
        "a": "Sì. Chi compra con il prezzo-valore perde l'agevolazione e paga le imposte sul prezzo reale con una sanzione dal 50% al 100% della differenza; una dichiarazione falsa sui pagamenti costa inoltre da 500 a 10.000 euro."
      }
    ],
    fonti: [
      {
        "titolo": "ANCE – Consiglio dei Ministri n. 201 del 3 dicembre 2026",
        "url": "https://ance.it/2026/12/consiglio-dei-ministri-n-201-del-3-dicembre-2026/"
      },
      {
        "titolo": "Money.it – Riforma fiscale, ok definitivo al correttivo: sanzioni su plusvalenze immobiliari e forfettari",
        "url": "https://www.money.it/riforma-fiscale-decreto-correttivo-nuove-sanzioni-su-plusvalenze-immobiliari-e-forfettari"
      },
      {
        "titolo": "Fiscal Focus – Riforma fiscale, approvato in via definitiva il decreto correttivo dei Testi unici",
        "url": "https://www.fiscal-focus.it/quotidiano/il-quotidiano/articoli-fisco/riforma-fiscale-approvato-in-via-definitiva-il-decreto-correttivo-dei-testi-unici,3,190978"
      },
      {
        "titolo": "Notaio Online – Plusvalenza sulla vendita della casa prima di 5 anni (agg. 24/09/2026)",
        "url": "https://notaionline.it/guida/plusvalenza-vendita-casa-prima-5-anni/"
      },
      {
        "titolo": "Agenzia delle Entrate – Guida L'acquisto della casa: le imposte e le agevolazioni",
        "url": "https://www.agenziaentrate.gov.it/portale/documents/20143/3949367/Guida_acquisto__Casa_imposte_e_agevolazioni.pdf/2acccb92-af1e-e9ed-1cb8-754a3b8c5a1e"
      },
      {
        "titolo": "LavoriPubblici.it – Mercato immobiliare 2026: dati OMI del II trimestre",
        "url": "https://www.lavoripubblici.it/news/mercato-immobiliare-2026-compravendite-mutui-locazioni-38699"
      }
    ],
  },
  {
    slug: "condono-pratiche-pendenti-silenzio-assenso-napoli",
    metaTitle: "Condono, pratiche pendenti: silenzio-assenso e costi",
    metaDescription: "Condono e pratiche pendenti: cosa prevede il testo depositato alla Camera, quanto si paga, quando scatta il silenzio-assenso e cosa cambia a Napoli.",
    title: "Condono, pratiche pendenti: silenzio-assenso e costi, cosa cambia per chi vende casa a Napoli",
    excerpt: "Condono e pratiche pendenti: cosa prevede il testo depositato alla Camera, quanto si paga, quando scatta il silenzio-assenso e cosa cambia a Napoli.",
    date: "2026-12-16",
    publishedAt: "2026-12-16T08:30:00+01:00",
    category: "Fisco & Casa",
    readTime: "5 min",
    image: "https://www.fondocasahub.com/images/blog/condono-pratiche-pendenti-silenzio-assenso-napoli.jpg",
    imageAlt: "Copertina: condono, pratiche pendenti, il silenzio-assenso e quanto si paga",
    keywords: "condono pratiche pendenti, condono silenzio-assenso, condono edilizio 2027, contributo straordinario condono, emendamento 119-bis, condono 1985 1994 2003, vendere casa con condono in corso, condono Napoli, pratiche condono Comune di Napoli",
    luoghi: [
      "Napoli",
      "Vomero",
      "Arenella"
    ],
    content: "<p><strong>In breve:</strong> il 14 dicembre 2026 è stato depositato alla Camera l'emendamento che vuole chiudere le vecchie domande di condono del 1985, 1994 e 2003. Chi ha una pratica ferma potrebbe riattivarla entro il 31 dicembre 2027 pagando un contributo; se il Comune non risponde in 12 o 24 mesi scatterebbe il silenzio-assenso. Al 16 dicembre non risulta ancora votato: oggi per chi vende casa a Napoli le regole non cambiano.</p>\n<h2>Cosa prevede l'emendamento sulle pratiche di condono pendenti?</h2>\n<p>Rispetto a quando <a href=\"/blog/condono-edilizio-2027-manovra-napoli\">ne abbiamo scritto a novembre</a> c'è finalmente un testo: l'emendamento 119.050 dei relatori alla Manovra 2027, che introduce l'articolo 119-bis. Riguarda solo le domande già presentate con i tre condoni e mai definite, circa 4,26 milioni in Italia secondo la relazione tecnica. Non riapre i termini e non sana abusi nuovi: la riapertura del condono 2003, chiesta soprattutto per la Campania, è oggetto di emendamenti separati.</p>\n<p>L'adesione sarebbe facoltativa. Il proprietario, o l'erede, confermerebbe al Comune il proprio interesse via PEC o raccomandata, allegando la vecchia domanda, le prove dei pagamenti già fatti e quella del nuovo contributo.</p>\n<h2>Dopo quanto tempo scatta il silenzio-assenso?</h2>\n<ul>\n<li><strong>12 mesi</strong> dalla conferma di interesse per le pratiche semplici, senza pareri né verifiche (nella bozza precedente erano 6);</li>\n<li><strong>24 mesi</strong> se servono verifiche statiche o sismiche, o il parere di chi tutela un vincolo. La Soprintendenza avrebbe 12 mesi effettivi per rispondere; anche il suo silenzio varrebbe come assenso.</li>\n</ul>\n<p>Il titolo non sarebbe però blindato: secondo la relazione resta possibile l'annullamento d'ufficio da parte del Comune.</p>\n<h2>Quanto costa chiudere un vecchio condono?</h2>\n<p>Il contributo straordinario si calcola sull'oblazione già versata, rivalutata, e si aggiunge a eventuali conguagli. Ecco tre esempi indicativi, calcolati da noi con i coefficienti del testo depositato:</p>\n<ul>\n<li><strong>condono 1985</strong> (50%, coefficiente 3,011): su 1 milione di lire versato, circa <strong>778 euro</strong>;</li>\n<li><strong>condono 1994</strong> (30%, coefficiente 1,785): su 2 milioni di lire, circa <strong>553 euro</strong>;</li>\n<li><strong>condono 2003</strong> (20%, coefficiente 1,478): su 1.500 euro, circa <strong>443 euro</strong>.</li>\n</ul>\n<p>La media stimata nella relazione è di 2.023 euro a domanda. Nelle zone sismiche 1 e 2 servirebbe anche una polizza contro i danni da terremoto di almeno un anno, e Napoli è classificata in zona 2: è un costo da mettere in conto.</p>\n<h2>Quali pratiche restano escluse?</h2>\n<p>Il silenzio-assenso non scatterebbe, tra gli altri casi, per:</p>\n<ul>\n<li>opere in aree a inedificabilità assoluta o con vincoli a tutela dal rischio idrogeologico, anche se imposti dopo i lavori;</li>\n<li>immobili non accatastati;</li>\n<li>domande senza i versamenti dovuti o prive dei dati essenziali;</li>\n<li>pratiche con parere negativo dell'autorità che tutela il vincolo.</li>\n</ul>\n<h2>Cosa significa per chi vende o compra casa a Napoli?</h2>\n<p>Il tema in città è concreto: al Comune di Napoli le pratiche arretrate sarebbero oltre 42.000, con sette dipendenti addetti alle istruttorie, secondo Federproprietà Napoli (12 dicembre). Non è un dato ufficiale del Comune, ma dà l'idea dei tempi.</p>\n<p><strong>Chi vende.</strong> Una domanda pendente non impedisce di per sé la vendita, ma va dichiarata con i suoi estremi e i versamenti fatti, e può pesare su prezzo, mutuo dell'acquirente e tempi. A novembre 2026 il prezzo medio richiesto tra Vomero e Arenella era di 4.477 euro al metro quadro (Immobiliare.it): per 80 mq sono circa 358.000 euro. Su cifre simili una trattativa che si blocca costa di solito più del contributo.</p>\n<p><strong>Chi compra.</strong> Se la norma passerà, al rogito andrà allegata l'attestazione del Comune sul titolo formato per silenzio-assenso. Se il Comune non la rilascia entro 30 giorni dalla richiesta, basterà una dichiarazione del venditore: un motivo in più per far controllare la pratica da un tecnico prima della proposta.</p>\n<h2>Cosa conviene fare adesso?</h2>\n<ol>\n<li><strong>Recupera i documenti</strong>: copia della domanda con protocollo, ricevute dell'oblazione e degli oneri, eventuali richieste di integrazione del Comune.</li>\n<li><strong>Controlla vincoli e catasto</strong> con un tecnico di fiducia: sono i due punti che possono escluderti.</li>\n<li><strong>Non pagare nulla ora</strong>: il contributo non esiste finché la Manovra non è legge. Va approvata entro il 31 dicembre 2026 e il testo può ancora cambiare.</li>\n</ol>\n<p>Se stai pensando di vendere, parti da una <a href=\"/valuta-il-tuo-immobile\">valutazione gratuita dell'immobile</a>: guardiamo insieme anche i documenti che servono per arrivare al rogito. Per una consulenza gratuita ci trovi in via Pietro Mascagni 35, nella nostra <a href=\"/agenzia-immobiliare-vomero-napoli\">agenzia immobiliare al Vomero</a>. E per sapere come finisce il voto, iscriviti gratis a <a href=\"/hub24\">HUB 24</a>, il settimanale dell'Hub che esce ogni domenica.</p>",
    faq: [
      {
        "q": "Il silenzio-assenso sulle pratiche di condono è già in vigore?",
        "a": "No. Al 16 dicembre 2026 è un emendamento alla Manovra 2027 depositato in commissione Bilancio alla Camera e non risulta ancora votato. Diventerebbe legge solo con l'approvazione definitiva, attesa entro il 31 dicembre 2026."
      },
      {
        "q": "Quanto si paga per chiudere una vecchia domanda di condono?",
        "a": "Il testo depositato prevede un contributo pari al 50% dell'oblazione versata e rivalutata per il condono 1985, al 30% per il 1994 e al 20% per il 2003, oltre a eventuali conguagli. La media stimata nella relazione è di 2.023 euro a domanda."
      },
      {
        "q": "Entro quando si potrebbe riattivare la pratica?",
        "a": "Entro il 31 dicembre 2027, con una comunicazione al Comune via PEC o raccomandata con ricevuta di ritorno. Potrebbero farlo anche gli eredi di chi presentò la domanda."
      },
      {
        "q": "Posso vendere casa a Napoli con un condono ancora in corso?",
        "a": "In genere sì: la domanda pendente va dichiarata nell'atto con i suoi estremi e i versamenti effettuati. Prima del preliminare conviene far verificare la pratica da un tecnico e dal notaio, perché può incidere su prezzo, mutuo e tempi."
      },
      {
        "q": "L'emendamento permette di sanare abusi nuovi?",
        "a": "No. Riguarda solo le domande già presentate con le leggi del 1985, 1994 e 2003 e ancora senza risposta. La riapertura del condono 2003 è oggetto di proposte separate."
      }
    ],
    fonti: [
      {
        "titolo": "LavoriPubblici – Condono edilizio 2027: testo depositato e silenzio-assenso (15/12/2026)",
        "url": "https://www.lavoripubblici.it/news/condono-edilizio-2027-emendamento-depositato-119-bis-silenzio-assenso-39338"
      },
      {
        "titolo": "Studio tecnico Pagliai – Il testo integrale dell'articolo 119-bis depositato (15/12/2026)",
        "url": "https://www.studiotecnicopagliai.it/emendamento-salva-condoni-art-119-bis-del-governo-testo-depositato/"
      },
      {
        "titolo": "Quotidiano Nazionale – Condono 2027, come funziona e quanto si paga (15/12/2026)",
        "url": "https://www.quotidiano.net/economia/laccordo-sul-condono-restano-i-vincoli-ce-il-silenzio-assenso-9bd3e264"
      },
      {
        "titolo": "ANSA – Manovra, lavori in commissione Bilancio (16/12/2026)",
        "url": "https://www.ansa.it/sito/notizie/politica/2026/12/16/manovra-2027-emendamenti-_7aacee87-2724-4fd1-bd03-a1765654d7ed.html"
      },
      {
        "titolo": "Gazzetta di Napoli – Al Comune di Napoli oltre 42.000 pratiche arretrate (12/12/2026)",
        "url": "https://www.gazzettadinapoli.it/economia-2/condono-edilizio-schifone-al-comune-di-napoli-oltre-42-000-pratiche-arretrate/"
      },
      {
        "titolo": "Immobiliare.it – Mercato immobiliare Napoli (novembre 2026)",
        "url": "https://www.immobiliare.it/mercato-immobiliare/campania/napoli/"
      }
    ],
  },
  {
    slug: "mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli",
    metaTitle: "Mutuo fisso o variabile? Il rialzo BCE di dicembre",
    metaDescription: "La BCE verso il rialzo al 2,75% il 17 dicembre: quanto sale la rata del variabile, quanto costa il fisso e cosa conviene a chi compra casa a Napoli.",
    title: "Mutuo fisso o variabile prima del rialzo BCE di dicembre: cosa conviene a Napoli",
    excerpt: "La BCE verso il rialzo al 2,75% il 17 dicembre: quanto sale la rata del variabile, quanto costa il fisso e cosa conviene a chi compra casa a Napoli.",
    date: "2026-12-01",
    publishedAt: "2026-12-01T08:30:00+01:00",
    category: "Mutui & Credito",
    readTime: "5 min",
    image: "https://www.fondocasahub.com/images/blog/mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli.jpg",
    imageAlt: "Copertina: mutuo fisso o variabile prima del rialzo BCE di dicembre 2026, cosa conviene a Napoli",
    keywords: "mutuo fisso o variabile, rialzo BCE dicembre 2026, tassi mutui dicembre 2026, BCE 17 dicembre, Euribor oggi, Eurirs oggi, rata mutuo variabile, surroga mutuo, mutuo Napoli, mutuo Vomero",
    luoghi: [
      "Napoli",
      "Vomero",
      "Arenella"
    ],
    content: "<p><strong>In breve:</strong> il 17 dicembre 2026 la BCE dovrebbe alzare il tasso sui depositi dal 2,50% al 2,75%, un rialzo che i mercati danno al 91%. Chi sceglie oggi un mutuo variabile deve mettere in conto una rata più alta già dai primi mesi del 2027, mentre il fisso costa solo pochi decimali in più. Per chi compra a Napoli con un budget stretto il fisso resta la scelta più prudente; il variabile ha senso solo con margini di reddito ampi.</p>\n<h2>Cosa decide la BCE il 17 dicembre 2026?</h2>\n<p>Dopo i due rialzi di giugno e settembre, il 29 ottobre la Banca centrale europea ha lasciato il tasso sui depositi al 2,50%. Per la riunione del 17 dicembre le rilevazioni LSEG sui mercati monetari, riportate da Money.it il 1° dicembre, indicano una probabilità del 91% di un aumento di 25 punti base, al 2,75%. Nel sondaggio Reuters di metà novembre tutti i 71 economisti interpellati si aspettano la stessa mossa.</p>\n<p>Il motivo è l'inflazione, ancora lontana dall'obiettivo del 2%: nell'area euro era al 4% a ottobre (Eurostat) e in Italia la stima preliminare Istat di novembre, diffusa il 30 novembre, la conferma al 5,5% annuo. Sul 2027 gli analisti sono divisi: la maggioranza vede il 2,75% come punto d'arrivo, una parte (tra cui Nordea) prevede un ultimo ritocco al 3% a marzo. A febbraio, intanto, Christine Lagarde lascerà la presidenza allo spagnolo Pablo Hernández de Cos.</p>\n<h2>Quanto sale la rata di un mutuo variabile?</h2>\n<p>Il variabile segue l'Euribor, che a sua volta si muove con i tassi BCE. Il 30 novembre l'Euribor a 1 mese era al 2,45% e quello a 3 mesi al 2,79% (MutuiOnline): una parte del rialzo è quindi già nei prezzi, ma se la BCE conferma la stretta gli indici tenderanno a salire ancora.</p>\n<p>Un esempio concreto con le offerte censite da Facile.it a inizio dicembre, calcolato su 170.000 euro in 30 anni:</p>\n<ul>\n<li>variabile al 2,74% (Banco BPM, Euribor 1 mese + 0,30%): rata di circa <strong>693 euro</strong>;</li>\n<li>lo stesso mutuo dopo un aumento dell'Euribor di 0,25 punti, al 2,99%: circa <strong>716 euro</strong>, 23 euro in più al mese;</li>\n<li>fisso al 3,20% (Banco Desio, offerta green): circa <strong>735 euro</strong>, bloccati per 30 anni.</li>\n</ul>\n<p>In altre parole, con un solo rialzo il variabile di oggi si avvicina molto al fisso; con un secondo ritocco nel 2027 lo supererebbe.</p>\n<h2>Il mutuo a tasso fisso conviene ancora?</h2>\n<p>I fissi dipendono dall'Eurirs, che riflette le attese sui tassi a lungo termine. Il 30 novembre l'Eurirs a 20 anni era al 3,39% e quello a 30 anni al 3,26%, in leggero calo rispetto a una settimana prima (3,43% e 3,28% il 20 novembre). Per questo le migliori offerte a tasso fisso di inizio dicembre restano tra il 3,1% e il 3,2% di Tan (Facile.it, 1° dicembre), con una differenza rispetto al variabile di circa 35-45 centesimi.</p>\n<p>Il tasso medio dei nuovi mutui per la casa, secondo l'ABI, era al 3,67% a ottobre: le offerte più basse sono spesso legate a classe energetica alta, under 36 o polizze abbinate. Conviene sempre confrontare il Taeg, che include le spese, e non solo il Tan.</p>\n<h2>Cosa significa per chi compra a Napoli?</h2>\n<p>A ottobre 2026 il prezzo medio richiesto a Napoli era di 3.044 euro al metro quadro, mentre nella zona Vomero-Arenella si arrivava a 4.436 euro (Immobiliare.it). Un appartamento di 80 mq al Vomero vale quindi intorno ai 355.000 euro: con un mutuo all'80%, circa 284.000 euro in 30 anni, la rata passa da circa 1.158 euro al 2,74% a circa 1.196 euro al 2,99%. Sono circa 455 euro in più all'anno per ogni quarto di punto.</p>\n<p>Per chi vende, un rialzo dei tassi riduce il budget di chi compra: prezzi realistici fin dall'inizio e acquirenti con un mutuo già valutato dalla banca accorciano i tempi. Per chi affitta, il mercato resta teso: a Napoli i canoni richiesti sono saliti dell'8% in un anno.</p>\n<h2>Cosa fare prima del 17 dicembre?</h2>\n<ul>\n<li>Chi deve ancora chiedere il mutuo può farsi fare subito una simulazione con fisso e variabile e verificare quale rata regge anche con tassi più alti di mezzo punto.</li>\n<li>Chi ha già un variabile e una rata pesante può valutare la surroga verso un fisso, che non costa nulla in commissioni bancarie.</li>\n<li>Chi vende può far partire la vendita con una <a href=\"/valuta-il-tuo-immobile\">valutazione gratuita dell'immobile</a>, per fissare un prezzo coerente con quanto le banche finanziano oggi.</li>\n</ul>\n<p>Per confrontare le offerte di più banche puoi chiedere una consulenza gratuita al nostro <a href=\"/consulente-mutuo-napoli\">consulente mutuo a Napoli</a> o passare in agenzia al Vomero, in via Pietro Mascagni 35 (<a href=\"/agenzia-immobiliare-vomero-napoli\">agenzia immobiliare Vomero</a>). E se vuoi ricevere ogni domenica tassi, prezzi e novità fiscali sulla casa, iscriviti gratis a <a href=\"/hub24\">HUB 24</a>, il settimanale dell'Hub.</p>",
    faq: [
      {
        "q": "La BCE alzerà i tassi il 17 dicembre 2026?",
        "a": "È lo scenario più probabile ma non è ancora deciso. Al 1° dicembre i mercati monetari stimano al 91% un rialzo del tasso sui depositi dal 2,50% al 2,75%, e tutti gli economisti del sondaggio Reuters di novembre lo prevedono."
      },
      {
        "q": "Quanto aumenta la rata del mutuo variabile con un rialzo di 0,25 punti?",
        "a": "Su un mutuo di 170.000 euro in 30 anni la rata sale da circa 693 a circa 716 euro al mese. Su 284.000 euro, l'importo tipico per un appartamento di 80 mq al Vomero, l'aumento è di circa 38 euro al mese."
      },
      {
        "q": "Meglio il mutuo fisso o variabile a dicembre 2026?",
        "a": "Con tassi BCE in salita e una differenza di soli 35-45 centesimi, il fisso è la scelta più prudente per chi ha un budget stretto. Il variabile può avere senso per chi ha margini di reddito ampi e conta su un calo dei tassi nei prossimi anni."
      },
      {
        "q": "Il rialzo BCE fa salire anche i mutui a tasso fisso già firmati?",
        "a": "No. La rata di un mutuo a tasso fisso resta la stessa per tutta la durata. Il rialzo può invece rendere più care le nuove offerte a tasso fisso, se salgono anche gli indici Eurirs."
      },
      {
        "q": "Posso passare da un mutuo variabile a uno fisso?",
        "a": "Sì, con la surroga si trasferisce il mutuo a un'altra banca a condizioni diverse, senza commissioni né spese notarili a carico del cliente. In alternativa si può chiedere una rinegoziazione alla propria banca."
      }
    ],
    fonti: [
      {
        "titolo": "Money.it – Tassi BCE verso il 2,75% a dicembre (01/12/2026)",
        "url": "https://www.money.it/tassi-bce-verso-il-275-a-dicembre-conviene-restare-corti-o-bloccare-i-rendimenti-dei-btp"
      },
      {
        "titolo": "MutuiOnline – Aggiornamento tassi Euribor e IRS del 30/11/2026",
        "url": "https://www.mutuionline.it/news/aggiornamento-tassi/00049030-aggiornamento-tassi-lunedi-30-novembre-2026.asp"
      },
      {
        "titolo": "Facile.it – Mutui prima casa dicembre 2026: fisso e variabile a confronto (01/12/2026)",
        "url": "https://www.facile.it/mutui/news/mutui-prima-casa-dicembre-2026.html"
      },
      {
        "titolo": "Facile.it – Tassi dei mutui a fine novembre 2026",
        "url": "https://www.facile.it/mutui/news/mutui-tassi-fine-novembre-2026.html"
      },
      {
        "titolo": "ANSA – Istat, l'inflazione a novembre stabile al 5,5% (30/11/2026)",
        "url": "https://www.ansa.it/sito/notizie/economia/pmi/2026/11/30/-istat-linflazione-a-novembre-stabile-al-55-_4bc4003e-0bbe-4b4a-b893-ba780795ef6b.html"
      },
      {
        "titolo": "Immobiliare.it – Mercato immobiliare Vomero-Arenella, Napoli",
        "url": "https://www.immobiliare.it/mercato-immobiliare/campania/napoli/vomero-arenella/"
      },
      {
        "titolo": "Immobiliare.it – Mercato immobiliare Napoli",
        "url": "https://www.immobiliare.it/mercato-immobiliare/campania/napoli/"
      }
    ],
  },
  {
    slug: "condono-edilizio-2027-manovra-napoli",
    metaTitle: "Condono edilizio 2027 in Campania: cosa cambia a Napoli",
    metaDescription: "Condono edilizio 2027 in Campania: pratiche pendenti, riapertura del 2003, piccole difformità. Cosa è proposta e cosa vale oggi per chi vende casa a Napoli.",
    title: "Condono edilizio 2027 nella Manovra: cosa cambia per chi vende casa a Napoli",
    excerpt: "Condono edilizio nella Manovra 2027: pratiche pendenti, riapertura del 2003 e piccole difformità. Cosa è solo proposta e cosa vale oggi per chi vende a Napoli.",
    date: "2026-11-24",
    publishedAt: "2026-11-24T08:30:00+01:00",
    category: "Fisco & Casa",
    readTime: "5 min",
    image: "https://www.fondocasahub.com/images/blog/condono-edilizio-2027-manovra-napoli.jpg",
    imageAlt: "Copertina: condono edilizio 2027 nella Manovra, cosa cambia per chi vende casa a Napoli",
    keywords: "condono edilizio 2027, condono edilizio manovra 2027, riapertura condono 2003, condono Campania, sanatoria piccole difformità, Salva Casa tolleranze, vendere casa con abusi Napoli, conformità urbanistica Napoli",
    luoghi: [
      "Napoli",
      "Vomero",
      "Campania"
    ],
    content: "<p><strong>In breve:</strong> nella Manovra 2027 non c'è (ancora) un nuovo condono edilizio. Ci sono emendamenti della maggioranza che propongono di chiudere le vecchie pratiche di condono rimaste ferme, di riaprire quello del 2003 per gli abusi ultimati entro il 31 marzo 2003 e di sanare piccole difformità. Al 24 novembre 2026 sono solo proposte: chi vende casa a Napoli oggi deve continuare a verificare la conformità urbanistica prima del preliminare.</p>\n<h2>Cosa prevede il condono edilizio nella Manovra 2027?</h2>\n<p>Il disegno di legge di Bilancio presentato dal governo non contiene sanatorie. Il tema è entrato con gli emendamenti depositati in commissione Bilancio della Camera entro il 17 novembre, tra 6.600 e circa 7.000 in tutto. Sulla casa le proposte della maggioranza sono tre filoni diversi, spesso confusi tra loro:</p>\n<ul>\n<li><strong>pratiche pendenti</strong>: chiudere le domande di condono del 1985, del 1994 e del 2003 mai definite, con un termine per i Comuni (giugno 2027 o giugno 2028, secondo le versioni) e, in un'ipotesi della Lega, il silenzio-assenso se il Comune non risponde;</li>\n<li><strong>riapertura del condono 2003</strong>: proposta da deputati campani di Fratelli d'Italia, solo per opere ultimate entro il 31 marzo 2003 e con una legge attuativa di ogni Regione entro 60 giorni;</li>\n<li><strong>piccole difformità</strong>: Forza Italia propone di regolarizzare verande, chiusure di balconi, tettoie e piccoli ampliamenti senza aumento di volume, realizzati entro il 2025.</li>\n</ul>\n<p>Secondo la stampa nella maggioranza c'è un'intesa di massima, ma i testi definitivi non sono pubblici e le cifre dell'oblazione non sono ancora note. Le opposizioni e associazioni come Legambiente contestano la misura.</p>\n<h2>Perché il condono del 2003 riguarda soprattutto la Campania?</h2>\n<p>Nel 2003 il condono nazionale lasciava alle Regioni il compito di definire i dettagli. La Campania approvò la sua legge (L.R. 10/2004) fuori tempo e la Corte costituzionale, con la sentenza 49/2006, la dichiarò in gran parte illegittima. Risultato: molti cittadini campani non hanno potuto usare quel condono come nel resto d'Italia. I promotori dell'emendamento parlano di circa 50.000 ordinanze di demolizione in Campania, un dato che è una loro stima. Un'altra proposta prevede di sospendere per 24 mesi gli abbattimenti nella regione.</p>\n<p>Restano comunque esclusi, nelle ipotesi in discussione, le opere in aree con vincoli paesaggistici, idrogeologici o ambientali e gli edifici che non possono essere messi in sicurezza dal punto di vista sismico. E anche se la norma passasse, in Campania servirebbe poi una legge del Consiglio regionale.</p>\n<h2>Quando si saprà se il condono passa davvero?</h2>\n<p>Il calendario della commissione Bilancio prevedeva il 23 novembre la comunicazione degli emendamenti inammissibili e il 26 novembre la scelta dei \"segnalati\", gli unici che vengono davvero discussi e votati. Le votazioni in commissione sono attese da metà dicembre e l'approvazione definitiva entro il 31 dicembre 2026. Alla data di oggi non risultano comunicazioni ufficiali sull'esito per le norme sul condono. Va ricordato che proposte simili sono già state fermate nella Manovra 2026 e nel Milleproroghe.</p>\n<h2>Cosa si può già sanare oggi con il Salva Casa?</h2>\n<p>Molti problemi che bloccano una vendita non richiedono un condono. Il decreto Salva Casa (DL 69/2024, convertito con la legge 105/2024) è in vigore e prevede:</p>\n<ul>\n<li><strong>tolleranze costruttive più ampie</strong> per i lavori eseguiti entro il 24 maggio 2024: dal 2% per le unità oltre 500 mq fino al 6% per quelle sotto i 60 mq. Su un appartamento di 80 mq al Vomero, uno scostamento fino al 5%, cioè 4 mq, non è considerato abuso;</li>\n<li><strong>accertamento di conformità semplificato</strong> per difformità parziali e variazioni essenziali, con il pagamento di una sanzione;</li>\n<li><strong>CILA tardiva</strong> per lavori interni non strutturali, come lo spostamento di un tramezzo, con sanzione pecuniaria.</li>\n</ul>\n<p>Per gli abusi più gravi resta la sanatoria ordinaria con doppia conformità. Prima di sperare in un condono, quindi, conviene far verificare da un tecnico se la difformità si risolve già con le regole attuali.</p>\n<h2>Cosa significa per chi vende o compra casa a Napoli?</h2>\n<p>A Napoli molte trattative si fermano davanti a una veranda non autorizzata, a una planimetria catastale che non corrisponde allo stato dei luoghi o a una vecchia domanda di condono mai chiusa. Il valore in gioco è alto: secondo Immobiliare.it a ottobre 2026 il prezzo medio richiesto al Vomero è di 4.797 euro al metro quadro, quindi un appartamento di 80 mq vale circa 384.000 euro. Se l'immobile non è conforme, la banca può non erogare il mutuo e il rogito slitta.</p>\n<p>Il mercato inoltre premia chi arriva pronto. Nel sondaggio di Banca d'Italia sul terzo trimestre 2026 lo sconto medio sul prezzo chiesto è salito all'8% e i tempi di vendita sono di circa cinque mesi. Chi vende con le carte in regola tratta da una posizione più forte; chi compra deve chiedere prima della proposta la verifica urbanistica e catastale.</p>\n<p>Il consiglio pratico: non rimandare la vendita in attesa del condono. Se c'è una pratica pendente, raccogli la documentazione e fai verificare la situazione al Comune. Puoi partire da una <a href=\"/valuta-il-tuo-immobile\">valutazione gratuita dell'immobile</a>, in cui controlliamo anche i documenti che servono per vendere, e se compri con mutuo da una consulenza con il nostro <a href=\"/consulente-mutuo-napoli\">consulente mutuo a Napoli</a>.</p>\n<p>Seguiremo ogni passaggio della Manovra fino al voto finale. Per ricevere gli aggiornamenti ogni domenica <a href=\"/hub24\">iscriviti gratis a HUB 24</a>, il settimanale immobiliare dell'Hub. Se hai un dubbio sulla conformità della tua casa, prenota una consulenza gratuita con la nostra <a href=\"/agenzia-immobiliare-vomero-napoli\">agenzia immobiliare al Vomero</a>.</p>",
    faq: [
      {
        "q": "Il condono edilizio 2027 è già in vigore?",
        "a": "No. Al 24 novembre 2026 esistono solo emendamenti alla Legge di Bilancio 2027 depositati alla Camera. Diventerebbero legge solo se approvati dal Parlamento entro il 31 dicembre 2026, e il testo può cambiare."
      },
      {
        "q": "Quali abusi riguarderebbe la riapertura del condono 2003?",
        "a": "Secondo le proposte, solo le opere ultimate entro il 31 marzo 2003, con i limiti del condono originario. Resterebbero escluse le opere in aree vincolate e quelle non adeguabili sismicamente, e ogni Regione dovrebbe approvare una legge attuativa."
      },
      {
        "q": "Perché in Campania il condono 2003 non è stato applicato come altrove?",
        "a": "La legge regionale campana 10/2004 fu approvata fuori termine e la Corte costituzionale, con la sentenza 49/2006, la dichiarò in gran parte illegittima. Per questo molte situazioni in Campania sono rimaste senza una soluzione."
      },
      {
        "q": "Posso vendere casa a Napoli se c'è una piccola difformità?",
        "a": "Dipende dal tipo di difformità. Molte si risolvono già oggi con le tolleranze del Salva Casa, la CILA tardiva o l'accertamento di conformità. Conviene farla verificare da un tecnico prima di firmare il preliminare."
      },
      {
        "q": "Conviene aspettare il condono prima di vendere?",
        "a": "In genere no: il condono è incerto e, anche se approvato, richiederebbe leggi regionali e tempi tecnici. È meglio verificare subito la situazione e valutare con un tecnico le sanatorie già possibili."
      }
    ],
    fonti: [
      {
        "titolo": "Edilportale – Condono edilizio 2027, le proposte nella Manovra (18/11/2026)",
        "url": "https://www.edilportale.com/news/2026/11/normativa/condono-edilizio-2027-le-proposte-nella-manovra_112840_15.html"
      },
      {
        "titolo": "LavoriPubblici – Condono edilizio 2027: proposte in manovra e nodi irrisolti (18/11/2026)",
        "url": "https://www.lavoripubblici.it/news/condono-edilizio-2027-manovra-sanatoria-emendamenti-39145"
      },
      {
        "titolo": "ItaliaOggi – Manovra, rispunta il condono edilizio: vecchie sanatorie e mini-abusi (18/11/2026)",
        "url": "https://www.italiaoggi.it/diritto-e-fisco/fisco/manovra-rispunta-il-condono-edilizio-e-si-fa-in-due-vecchie-sanatorie-e-mini-abusi-wf3vf3vx"
      },
      {
        "titolo": "QuiFinanza – Condono edilizio nella Manovra 2027, le proposte dei partiti (23/11/2026)",
        "url": "https://quifinanza.it/politica/emendamenti-condono-edilizio-manovra-2027/1025418/"
      },
      {
        "titolo": "Ministero delle Infrastrutture – Salva Casa, semplificazione delle procedure per sanare o regolarizzare",
        "url": "https://www.mit.gov.it/nfsmitgov/files/media/basic/2025-01/Semplificazione%20delle%20procedure%20finalizzate%20a%20sanare%20o%20regolarizzare.pdf"
      },
      {
        "titolo": "Immobiliare.it – Mercato immobiliare Vomero-Arenella, Napoli",
        "url": "https://www.immobiliare.it/mercato-immobiliare/campania/napoli/vomero-arenella/"
      }
    ],
  },
  {
    slug: "cedolare-secca-5-canone-concordato-2027-napoli",
    metaTitle: "Cedolare 5% canone concordato 2027: cosa cambia a Napoli",
    metaDescription: "Dal 2027 la cedolare sul canone concordato potrebbe scendere al 5%, all'1% con inquilino under 36. Chi ne beneficia, quanto si risparmia e cosa cambia a Napoli.",
    title: "Cedolare secca al 5% sul canone concordato nel 2027: cosa cambia per chi affitta a Napoli",
    excerpt: "Dal 2027 la cedolare sul canone concordato potrebbe scendere al 5%, all'1% con inquilino under 36. Chi ne beneficia, quanto si risparmia e cosa cambia a Napoli.",
    date: "2026-11-17",
    publishedAt: "2026-11-17T08:30:00+01:00",
    category: "Fisco & Casa",
    readTime: "4 min",
    image: "https://www.fondocasahub.com/images/blog/cedolare-secca-5-canone-concordato-2027-napoli.jpg",
    imageAlt: "Copertina: cedolare secca al 5% sul canone concordato 2027, cosa cambia a Napoli",
    keywords: "cedolare secca 5%, canone concordato 2027, cedolare secca 1% under 36, legge di bilancio 2027 affitti, canone concordato Napoli, affittare casa Napoli, cedolare secca Napoli",
    luoghi: [
      "Napoli",
      "Vomero"
    ],
    content: "<p><strong>In breve:</strong> il disegno di legge di Bilancio 2027 porta la cedolare secca sui contratti a canone concordato dal 10% al 5%, e all'1% se l'inquilino ha meno di 36 anni quando firma. Lo sconto vale solo per i contratti stipulati nel corso del 2027, e Napoli, come Comune ad alta tensione abitativa, rientra pienamente nella misura. Per ora è una proposta: il testo deve essere approvato dal Parlamento entro il 31 dicembre 2026.</p>\n<h2>Cosa prevede la Manovra 2027 per la cedolare sul canone concordato?</h2>\n<p>Il governo ha approvato il disegno di legge di Bilancio il 28 ottobre 2026 e il testo è ora all'esame della Camera, dove il termine per gli emendamenti scade il 17 novembre. Tra le misure per la casa c'è il taglio della cedolare secca sui contratti a canone concordato: oggi chi affitta con un concordato in un Comune ad alta tensione abitativa paga il 10% sul canone, dal 2027 pagherebbe il 5%.</p>\n<p>C'è poi un'aliquota ancora più bassa, l'1%, se al momento della firma l'inquilino non ha ancora compiuto 36 anni. Conta l'età di chi prende in affitto, non quella del proprietario, e il beneficio resta anche se l'inquilino compie gli anni durante il contratto. Nel testo attuale non ci sono limiti di reddito. Alcune fonti parlano ancora di soglia under 35: la versione definitiva andrà verificata dopo l'approvazione.</p>\n<h2>Quali contratti possono avere il 5% o l'1%?</h2>\n<p>Solo i contratti a canone concordato firmati tra il 1° gennaio e il 31 dicembre 2027. I contratti già in corso restano al 10% fino alla scadenza, e lo stesso vale per proroghe e rinnovi che cadono nel 2027. L'aliquota ridotta copre i canoni fino al 2031, compreso il primo rinnovo dei contratti nati nel 2027.</p>\n<p>Il testo contiene una norma antielusiva: non si può chiudere in anticipo un contratto e rifirmarlo con lo stesso inquilino solo per agganciare lo sconto. Resta da chiarire se la misura riguardi anche i contratti transitori e quelli per studenti universitari a canone concordato: la relazione illustrativa cita solo il classico 3+2, quindi serviranno il testo finale o un chiarimento dell'Agenzia delle Entrate.</p>\n<h2>Quanto si risparmia davvero, in euro?</h2>\n<p>Facciamo un esempio con un canone concordato di 750 euro al mese, cioè 9.000 euro l'anno:</p>\n<ul>\n<li>con la cedolare ordinaria al 21% (canone libero) le imposte sarebbero 1.890 euro;</li>\n<li>con il concordato oggi, al 10%, sono 900 euro;</li>\n<li>con il concordato firmato nel 2027, al 5%, scendono a 450 euro;</li>\n<li>con inquilino under 36, all'1%, si pagano 90 euro.</li>\n</ul>\n<p>Rispetto a oggi il risparmio è di 450 euro l'anno, oppure 810 euro con un inquilino giovane. Su un 3+2 sono fino a circa 4.000 euro in cinque anni, a cui si aggiunge lo sconto IMU del 25% già previsto per i concordati. Il canone concordato è più basso di quello libero, quindi la convenienza va calcolata caso per caso: con il nuovo prelievo la distanza tra le due formule si riduce parecchio.</p>\n<h2>Cosa significa per chi affitta a Napoli?</h2>\n<p>Napoli è un Comune ad alta tensione abitativa e ha accordi territoriali aggiornati nel 2025, che dividono la città in zone e fissano per ognuna i valori minimi e massimi del canone al metro quadro. Per avere l'agevolazione il contratto deve rispettare queste fasce ed essere accompagnato dall'attestazione di una delle associazioni firmatarie.</p>\n<p>Il momento è favorevole per chi ha un appartamento libero. Secondo Immobiliare.it Insights, a ottobre 2026 gli affitti richiesti al Sud sono cresciuti del 7,4% in un anno, più dei prezzi di vendita. Al Vomero, dove la domanda di famiglie, studenti e lavoratori resta alta, un concordato firmato nel 2027 può diventare un'alternativa concreta all'affitto breve, che a Napoli è sempre più controllato tra codice CIN e nuove regole comunali.</p>\n<p>Per chi cerca casa in affitto, soprattutto sotto i 36 anni, lo sconto fiscale può tradursi in proprietari più disponibili al concordato e in canoni più sostenibili. Chi invece valuta se vendere o mettere a reddito un immobile può partire da una <a href=\"/valuta-il-tuo-immobile\">valutazione gratuita dell'immobile</a> e confrontare le due strade con i numeri reali.</p>\n<h2>Conviene aspettare il 2027 per firmare?</h2>\n<p>Se il contratto può partire a gennaio, aspettare ha senso: un concordato firmato a dicembre 2026 resterebbe al 10% per tutta la durata. Nel frattempo conviene preparare tutto: verificare la fascia di canone della propria zona, la classe energetica e la conformità dell'appartamento. Fino al voto finale il testo può ancora cambiare, per questo seguiremo ogni passaggio.</p>\n<p>Per ricevere gli aggiornamenti sulla Manovra ogni domenica, <a href=\"/hub24\">iscriviti gratis a HUB 24</a>, il settimanale immobiliare dell'Hub. E se vuoi capire quanto renderebbe il tuo appartamento con un concordato, prenota una consulenza gratuita con la nostra <a href=\"/agenzia-immobiliare-vomero-napoli\">agenzia immobiliare al Vomero</a>.</p>",
    faq: [
      {
        "q": "La cedolare secca al 5% sul canone concordato è già in vigore?",
        "a": "No. È prevista dal disegno di legge di Bilancio 2027, che deve essere approvato dal Parlamento entro il 31 dicembre 2026. Fino al voto finale il testo può cambiare."
      },
      {
        "q": "Chi può avere la cedolare secca all'1%?",
        "a": "Il proprietario che firma nel 2027 un contratto a canone concordato con un inquilino che, alla data della firma, ha meno di 36 anni. Il testo attuale non prevede limiti di reddito."
      },
      {
        "q": "I contratti a canone concordato già in corso passano al 5%?",
        "a": "No. I contratti in corso, e le proroghe o i rinnovi che cadono nel 2027, restano al 10%. Lo sconto vale solo per i nuovi contratti firmati dal 1° gennaio al 31 dicembre 2027."
      },
      {
        "q": "Posso disdire il contratto attuale e rifirmarlo nel 2027 per avere il 5%?",
        "a": "No, se il nuovo contratto è con lo stesso inquilino: una norma antielusiva esclude chi chiude in anticipo un contratto e lo rifirma solo per ottenere l'aliquota ridotta."
      },
      {
        "q": "Napoli rientra nella cedolare agevolata sul canone concordato?",
        "a": "Sì. Napoli è un Comune ad alta tensione abitativa e ha accordi territoriali aggiornati nel 2025: il canone deve rispettare le fasce della zona e serve l'attestazione di un'associazione firmataria."
      }
    ],
    fonti: [
      {
        "titolo": "Confabitare Roma – Legge di bilancio 2027: le novità per i proprietari (31/10/2026)",
        "url": "https://www.confabitareroma.it/legge-di-bilancio-2027-novita-proprietari/"
      },
      {
        "titolo": "Money.it – Affitti più bassi nel 2027? La cedolare secca scende al 5% e all'1% (11/11/2026)",
        "url": "https://www.money.it/affitti-piu-bassi-nel-2027-la-cedolare-secca-scende-al-5-e-all-1-ma-non-per-tutti"
      },
      {
        "titolo": "DokiCasa – Cedolare secca canone concordato 2027 (agg. 12/11/2026)",
        "url": "https://dokicasa.it/approfondimenti/cedolare-secca-canone-concordato-2027"
      },
      {
        "titolo": "DokiCasa – Canone concordato a Napoli: accordi territoriali 2025",
        "url": "https://dokicasa.it/servizi/calcolo-canone-concordato-napoli"
      },
      {
        "titolo": "QuiFinanza – Mercato immobiliare novembre 2026, dati Immobiliare.it Insights (4/11/2026)",
        "url": "https://quifinanza.it/mercato-immobiliare/mercato-immobiliare-novembre-2026/1022728/"
      },
      {
        "titolo": "Fiscal Focus – Cedolare secca 2027, aliquote ridotte per gli affitti concordati (5/11/2026)",
        "url": "https://www.fiscal-focus.it/quotidiano/il-quotidiano/articoli-fisco/cedolare-secca-2027-aliquote-ridotte-per-gli-affitti-concordati-e-apertura-alle-locazioni-commerciali,3,189708"
      }
    ],
  },
  {
    slug: "bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli",
    metaTitle: "BCE ferma al 2,50% a ottobre: cosa cambia per i mutui",
    metaDescription: "Il 29 ottobre la BCE ha confermato i tassi al 2,50%. Cosa significa per chi vuole acquistare casa a Napoli con il mutuo. Analisi WeUnit + HUB.",
    title: "BCE ferma al 2,50%: cosa cambia davvero per chi vuole il mutuo a Napoli",
    excerpt: "Il 29 ottobre la BCE ha confermato i tassi al 2,50%. Cosa significa per chi vuole acquistare casa a Napoli con il mutuo. Analisi WeUnit + HUB.",
    date: "2026-11-06",
    publishedAt: "2026-11-06T09:00:00+01:00",
    category: "Mutui & Credito",
    readTime: "3 min",
    image: "https://www.fondocasahub.com/images/blog/bce-ottobre-2026.jpg",
    imageAlt: "BCE Francoforte - decisione tassi ottobre 2026 e impatto sui mutui per acquisto casa a Napoli",
    keywords: "BCE, mutui Napoli, tassi di interesse, WeUnit, consulenza mutuo, mutui green, ottobre 2026",
    content: `
      <p>Il 29 ottobre la Banca Centrale Europea ha lasciato i tassi fermi al 2,50%, dopo i due rialzi di giugno e settembre. Ecco cosa ha deciso, perché, e cosa significa per chi vuole comprare casa a Napoli con un mutuo.</p>

      <h2>La decisione della BCE</h2>
      <p>Giovedì 29 ottobre il Consiglio direttivo della BCE, riunito a Francoforte, ha confermato i tassi di riferimento:</p>
      <ul>
        <li><strong>Tasso sui depositi:</strong> 2,50%</li>
        <li><strong>Tasso di rifinanziamento principale:</strong> 2,65%</li>
        <li><strong>Tasso sui prestiti marginali:</strong> 2,90%</li>
      </ul>
      <p>Nessuna novità rispetto a settembre. È la prima pausa dopo i due rialzi di quest'anno, a giugno e a settembre, di 0,25 punti ciascuno.</p>

      <h3>Perché la BCE non ha toccato i tassi</h3>
      <p>L'inflazione nell'area euro si è assestata intorno all'obiettivo del 2%, ma restano due incognite: i prezzi dell'energia e le tensioni commerciali internazionali. Per questo la BCE ha scelto di decidere "riunione per riunione", senza impegnarsi su un percorso già scritto. La stabilità di oggi può trasformarsi in un nuovo rialzo a dicembre, oppure no.</p>
      <p>La prossima e ultima riunione del 2026 è fissata per il <strong>17 dicembre</strong>.</p>

      <h2>Cosa significa per chi vuole un mutuo</h2>
      <p>Il tasso BCE non è il tasso che paghi sul mutuo: la banca aggiunge il proprio <strong>spread</strong>, quindi il tuo tasso non coincide con il 2,50% fissato a Francoforte. Conta anche la classe energetica della casa: per gli immobili in <strong>classe A e B</strong> le banche offrono i cosiddetti <strong>mutui green</strong>, a condizioni migliori.</p>
      <p>Questi sono i tassi di partenza a fine ottobre 2026:</p>
      <ul>
        <li><strong>Fisso 30 anni:</strong> TAN dal <strong>2,99%</strong> per i mutui green, dal <strong>3,19%</strong> per gli altri</li>
        <li><strong>Variabile:</strong> TAN dal <strong>2,46%</strong> per i mutui green, dal <strong>2,86%</strong> per gli altri</li>
      </ul>
      <p>Con la BCE in pausa, per i prossimi mesi questi valori dovrebbero restare stabili. Chi sta pensando di comprare casa al <a href="/agenzia-immobiliare-vomero-napoli">Vomero</a> o in un altro quartiere di Napoli ha una finestra per decidere con calma, almeno fino alla riunione di dicembre.</p>

      <h2>Cosa conviene fare</h2>
      <ol>
        <li><strong>Non guardare solo il TAN</strong>: confronta il <strong>TAEG</strong> (comprensivo di spese) e la <strong>rata reale</strong> sul tuo profilo.</li>
        <li><strong>Verifica le agevolazioni under 36</strong>: la garanzia Consap è ancora attiva e permette LTV fino al 100%.</li>
        <li><strong>Prequalifica il mutuo prima di fare l'offerta</strong>: ti dà potere contrattuale sul venditore e tempi certi al rogito.</li>
      </ol>
      <p>Il nostro <strong>consulente del credito WeUnit</strong> lavora con <strong>20 banche partner</strong> e confronta per te le offerte reali, non le vetrine. Se vuoi sapere quanto costa davvero il mutuo che puoi ottenere oggi, la consulenza è gratuita.</p>
      <p><a href="/consulente-mutuo-napoli">Prenota la consulenza mutuo gratuita →</a></p>
      <p>Se invece devi <strong>vendere</strong> per poi ricomprare, parti dalla valutazione del tuo immobile attuale: in 5 domande ti diamo una stima reale basata sulle vendite comparabili della tua zona, entro 24 ore lavorative.</p>
      <p><a href="/valuta-il-tuo-immobile">Valuta il tuo immobile gratis →</a></p>

      <p>La prossima riunione BCE è fissata per il <strong>17 dicembre 2026</strong>. Fino ad allora, la finestra è aperta. In <a href="/chi-siamo">HUB</a> siamo qui per aiutarti a leggere i numeri e trasformarli in una decisione di cui non ti pentirai.</p>
    `
  },
  {
    slug: "zero-vincoli-60-prorogata-31-dicembre-2026",
    metaTitle: "Zero Vincoli 60 per i primi 100 clienti | HUB Napoli",
    metaDescription: "Vendi casa a Napoli senza restare vincolato: Zero Vincoli 60 è riservata ai primi 100 clienti. Recesso senza penali dopo 60 giorni.",
    title: "Zero Vincoli 60 è riservata ai primi 100 clienti",
    excerpt: "Vendi casa a Napoli senza restare vincolato: Zero Vincoli 60 è riservata ai primi 100 clienti. Recesso senza penali dopo 60 giorni.",
    date: "2026-09-23",
    category: "Vendere Casa",
    readTime: "3 min",
    content: `
      <p><strong>Aggiornamento di dicembre 2026:</strong> Zero Vincoli 60 non ha più la scadenza del 31 dicembre 2026 annunciata a settembre. Ora è riservata ai primi 100 clienti che aderiscono a partire dal 3 dicembre 2026, se l'immobile ha le caratteristiche richieste.</p>

      <h2>Perché l'abbiamo creata</h2>
      <p>Il motivo principale per cui molti proprietari non firmano un incarico in esclusiva è la paura di restare bloccati per mesi con un'agenzia che non lavora davvero sull'immobile. <a href="/zero-vincoli-60">Zero Vincoli 60</a> nasce per togliere questo rischio: ti chiediamo l'esclusiva, ma ti diamo 60 giorni per giudicare il nostro lavoro.</p>

      <h2>Come funziona</h2>
      <p>Firmi un mandato in esclusiva con una clausola di uscita anticipata. Pubblichiamo l'annuncio entro 15 giorni dalla firma. Nei 60 giorni dalla pubblicazione seguiamo un piano di attività scritto nel contratto:</p>
      <ul>
        <li>verifica documentale dell'immobile prima della pubblicazione;</li>
        <li>valutazione basata sulle vendite reali della zona, non sulle quotazioni medie;</li>
        <li>servizio fotografico professionale;</li>
        <li>annuncio pubblicato sui principali portali;</li>
        <li>piano di promozione dedicato.</li>
      </ul>
      <p>Al termine dei 60 giorni decidi tu. Se sei soddisfatto proseguiamo fino alla vendita alle stesse condizioni. Se non lo sei, o se non abbiamo svolto tutte le attività previste, puoi recedere senza penali, come scritto nell'allegato all'incarico.</p>

      <h2>Cosa non promettiamo</h2>
      <p>Non garantiamo la vendita in 60 giorni: nessuna agenzia seria può farlo, perché dipende da mercato, prezzo e immobile. Garantiamo per iscritto una cosa diversa e verificabile: l'applicazione completa del nostro metodo e del nostro processo, come da capitolato, e la libertà di andartene se il servizio non è all'altezza.</p>

      <h2>Quanto costa</h2>
      <p>Non ci sono costi di attivazione né penali in caso di recesso nei termini previsti. Le condizioni economiche sono scritte nell'incarico: te le spieghiamo prima della firma. La provvigione di mediazione è dovuta all'accettazione della proposta di acquisto, quando l'affare è concluso (art. 1755 del Codice civile).</p>

      <h2>Chi può aderire</h2>
      <p>L'accesso dipende dall'immobile: non tutti rientrano. Il nostro team vendita valuta prezzo, condizioni manutentive, esposizione e zona. Lo facciamo durante la <a href="/comincia">valutazione gratuita</a> e te lo diciamo subito, prima di qualsiasi firma. Lavoriamo in tutta Napoli, con sede in Via Pietro Mascagni 35 al Vomero; la fase iniziale si può gestire anche da remoto.</p>

      <h2>Come richiederla</h2>
      <p>Compila la richiesta su <a href="/zero-vincoli-60">/zero-vincoli-60</a> oppure chiamaci allo <a href="tel:+3908118653202">081 18653202</a> o scrivici su WhatsApp al <a href="https://wa.me/393924579047">392 457 9047</a>. La promozione è riservata ai primi 100 clienti a partire dal 3 dicembre 2026, per gli immobili idonei.</p>
    `
  },
  {
    slug: "come-vendere-casa-napoli-guida-completa",
    metaTitle: "Come Vendere Casa a Napoli: Guida Completa | FondoCasa Hub",
    metaDescription: "Guida completa per vendere casa a Napoli: preparazione, annuncio, gestione delle visite e chiusura della trattativa. I consigli pratici di FondoCasa Hub.",
    title: "Come vendere casa a Napoli: guida completa per vender velocemente",
    excerpt: "Guida definitiva per vendere casa a Napoli. Dalla preparazione all'annuncio, dalla gestione delle visite alla chiusura della vendita: tutti i passi per vendere velocemente e al miglior prezzo.",
    date: "2026-06-14",
    category: "Vendere Casa",
    readTime: "12 min",
    content: `
      <h2>Come vendere casa a Napoli: la guida definitiva</h2>
      <p>Vendere una casa a Napoli non è solo una questione di prezzo. È una strategia che richiede preparazione, conoscenza del mercato locale e decisioni intelligenti in ogni fase. Questa guida ti porterà passo dopo passo attraverso il processo di vendita, dalle scelte iniziali fino al rogito.</p>
      <p>HUB, guidata dal CEO e fondatore nel mercato napoletano dal 1999, ha assistito 3.500 famiglie. Ecco il metodo dei 7 pilastri che abbiamo sviluppato.</p>

      <h3>Fase 1: La preparazione - Rendere la casa pronta alla vendita</h3>
      <p>La prima impressione è cruciale. Gli acquirenti decidono se una casa "piace" nei primi 15 secondi di visita. Prima di metterla sul mercato:</p>
      <ul>
        <li><strong>Pulizia profonda:</strong> una casa pulita e ordinata vale il 10-15% in più. Non è un dettaglio, è un fattore decisivo.</li>
        <li><strong>Depersonalizzazione:</strong> rimuovi foto di famiglia, oggetti personali e decorazioni eccessive. L'acquirente deve vedersi vivere in quella casa, non in casa tua.</li>
        <li><strong>Piccoli lavori di manutenzione:</strong> rubinetti che gocciolano, vernici scrostate, porte che cigolano. Risolvili: costano poco ma creano un'impressione di proprietà trascurata.</li>
        <li><strong>Illuminazione:</strong> massimizza la luce naturale. Se necessario, usa luci calde in serata per rendere gli spazi più accoglienti.</li>
        <li><strong>Odori:</strong> elimina odori di cucina o animali. Un odore gradevole (ma non di deodorante artificiale) aiuta l'atmosfera.</li>
      </ul>

      <h3>Fase 2: La valutazione accurata - Non esagerare il prezzo</h3>
      <p>L'errore più comune è sopravvalutare la casa per "avere margine di trattativa". Non funziona così:</p>
      <ul>
        <li><strong>Un prezzo gonfiato allontana gli acquirenti reali</strong> dal primo annuncio. Le visite diminuiscono, la casa rimane in vendita più a lungo e alla fine la abbassi comunque.</li>
        <li><strong>Una casa con il prezzo giusto tende a vendersi prima.</strong> Una casa sopravvalutata tende a restare più a lungo sul mercato, e questo può abbassarne il valore percepito.</li>
        <li><strong>Come calcolare il prezzo giusto:</strong> non usare annunci gonfiati sui portali. Usa comparabili recenti di vendite reali (negli ultimi 6 mesi) nella tua zona, in condizioni simili alla tua casa.</li>
      </ul>
      <p><strong>Consiglio:</strong> HUB offre valutazioni gratuite basate su dati reali di vendita nel tuo quartiere e nel tuo mese. Richiedi una stima senza impegno.</p>

      <h3>Fase 3: Documentazione - Raccogli tutto prima di iniziare</h3>
      <p>La documentazione corretta accelera le trattative e evita problemi legali. Preparala prima di iniziare:</p>
      <ul>
        <li><strong>Atto di proprietà (rogito catastale)</strong> - verifica la conformità catastale</li>
        <li><strong>Visura catastale aggiornata</strong> - deve corrispondere allo stato effettivo dell'immobile</li>
        <li><strong>Planimetria catastale</strong> - consegna una copia stampata agli acquirenti</li>
        <li><strong>Certificato di agibilità</strong> - indispensabile per chi compra con mutuo</li>
        <li><strong>Dichiarazione di conformità impianti</strong> (elettrico, gas, idraulico)</li>
        <li><strong>Attestato di Prestazione Energetica (APE)</strong> - obbligatorio per legge</li>
        <li><strong>Certificato di non iscrizione di ipoteca</strong> - dal notaio o agenzia delle entrate</li>
        <li><strong>Documentazione condominiale</strong> - budget annuale, verbali ultimi 3 anni, regolamento</li>
        <li><strong>Comunicazione al catasto se ci sono state modifiche</strong> - divani, bagni, cucine non contano; pareti, finestre sì</li>
      </ul>
      <p><strong>Importante:</strong> se la documentazione ha difetti o mancanze, risolvili PRIMA di mettere la casa in vendita. Un difetto scoperto dopo una lunga trattativa affossa la vendita.</p>

      <h3>Fase 4: Il marketing - Come attirare gli acquirenti giusti</h3>
      <p>Oggi la maggior parte degli acquirenti inizia cercando online. La visibilità è tutto:</p>
      <ul>
        <li><strong>Foto professionali:</strong> foto scattate con smartphone non vendono case. Foto professionali, ben illuminate e ben inquadrate, possono aumentare l'interesse del 40%. Vale la pena investirci.</li>
        <li><strong>Descrizione accurata:</strong> non dire "comodo" o "ben tenuto" (parole vuote). Descrivi specificamente: "Vomero, via XX, piano 4°, 120mq, 4 camere, ristrutturato 2020, affaccio su parco, parcheggio in garage".</li>
        <li><strong>Multichannel:</strong> non affidarti a un solo portale (Immobiliare.it, Subito, ecc.). Sii su tutti, e aggiorna frequentemente gli annunci.</li>
        <li><strong>Video virtuale o tour 3D:</strong> aiutano chi cerca casa a capire gli spazi prima della visita, così arrivano persone più interessate.</li>
        <li><strong>Annunci locali e circoli di vicini:</strong> molti venditori trovano acquirenti tra amici e circoli. Comunica che stai vendendo.</li>
      </ul>

      <h3>Fase 5: Le visite - Gestiscile strategicamente</h3>
      <p>Come si comporta durante la visita fa la differenza tra vendere e non vendere:</p>
      <ul>
        <li><strong>Non stare sempre presente:</strong> l'agente immobiliare sappia condurre la visita; la tua presenza intimorisce l'acquirente e impedisce al suo agente di negoziare liberamente.</li>
        <li><strong>Tieni la casa immacolata prima di ogni visita:</strong> aria fresca (apri le finestre prima), niente odori di cucina, toilette pulito al 100%.</li>
        <li><strong>Permetti agli acquirenti di "sentirsi a casa":</strong> lascia che tocchino, che si muovano, che si immaginino. Non fare tour guidati serrati; dai spazio.</li>
        <li><strong>Raccogli feedback da ogni visita:</strong> chiedi all'agente cosa ha detto l'acquirente. Il prezzo è giusto? La casa è "troppo piccola"? Mancano garage? Questi feedback sono preziosi.</li>
      </ul>

      <h3>Fase 6: La negoziazione - Come arrivare all'accordo</h3>
      <p>Raramente un acquirente offre il prezzo chiesto. La negoziazione è normale:</p>
      <ul>
        <li><strong>Un ribasso di 2-5% è aspettato:</strong> se chiedi 250.000 € e ricevi offerta di 240.000 €, non è un insulto. È il mercato.</li>
        <li><strong>Non scendere emotivamente:</strong> decidi il prezzo minimo che accetti PRIMA di ricevere offerte. Se scendere sotto quel prezzo non conviene, rifiuta.</li>
        <li><strong>La velocità ha valore:</strong> un acquirente che offre 245.000 € ma chiude in 30 giorni è migliore di uno che ne offre 250.000 € ma richiede 4 mesi. Il tempo = denaro.</li>
        <li><strong>Offerte multiple?</strong> Se ricevi più offerte, puoi farle "competere" educatamente. A volte gli acquirenti salgono se sanno che ce ne sono altri interessati.</li>
      </ul>

      <h3>Fase 7: La chiusura - Dal compromesso al rogito</h3>
      <p>Una volta raggiunto l'accordo, sei nella fase finale:</p>
      <ul>
        <li><strong>Compromesso (o contratto preliminare):</strong> vincolante per entrambi. Se l'acquirente si ritira, perde la caparra (di solito il 10% del prezzo). Se tu ti ritiri, devetti il doppio della caparra.</li>
        <li><strong>Verifiche dell'acquirente:</strong> avrà diritto a fare ispezioni tecniche (strutture, impianti, infiltrazioni). Coopera e sii trasparente.</li>
        <li><strong>Approvazione mutuo:</strong> se l'acquirente compra con mutuo, la banca farà ispezione e valutazione. Se il valore è inferiore alle aspettative della banca, il mutuo scende. Questo è un rischio che corre l'acquirente, non tu.</li>
        <li><strong>Rogito (atto ufficiale):</strong> firmato davanti al notaio, è il trasferimento ufficiale della proprietà. A questo punto la casa è dell'acquirente.</li>
      </ul>

      <h3>Gli errori più comuni che rallentano la vendita</h3>
      <p>In base all'esperienza maturata dal 1999, ecco i 5 errori che le persone commettono più spesso:</p>
      <ol>
        <li><strong>Prezzo non realistico:</strong> il 40% delle case che restano sul mercato sono sopravvalutate di 10-20%.</li>
        <li><strong>Documentazione incompleta:</strong> un documento mancante può bloccare tutto per mesi.</li>
        <li><strong>Foto scadenti:</strong> gli annunci con foto mediocri ricevono il 60% di visite in meno.</li>
        <li><strong>Non sapere quand'è il "momento di scendere":</strong> aspettare una cifra precisa quando il mercato non la offre spreca mesi di opportunità.</li>
        <li><strong>Fare da soli, senza professionisti:</strong> vendere una casa è complesso legalmente e fiscalmente. Un agente esperto recupera facilmente il suo compenso (che è di solito il 3-4% condiviso tra i due agenti).</li>
      </ol>

      <h3>Il metodo HUB: i 7 pilastri per vendere velocemente</h3>
      <p>Nel 2026, il mercato napoletano è saturo di annunci. Per distinguerti e vendere PRIMA e MEGLIO, usiamo il metodo dei 7 Pilastri:</p>
      <ol>
        <li><strong>Analisi documentale completa:</strong> risolviamo problemi prima di iniziare. Niente sorprese.</li>
        <li><strong>Valutazione di mercato precisa:</strong> il prezzo giusto, non gonfiato. Attira buyer seri dal primo giorno.</li>
        <li><strong>Piano di marketing dedicato:</strong> foto professionali, video, multichannel, social. La tua casa si vede.</li>
        <li><strong>Qualificazione degli acquirenti:</strong> gestiamo le visite per attirare buyer certi di affetto, non curiosi.</li>
        <li><strong>Negoziazione protetta:</strong> mediamo tra le parti con esperienza. Niente errori.</li>
        <li><strong>Gestione mutuo e assicurazione in parallelo:</strong> mentre tu vendi, WeUnit (nostro ramo creditizio) prepara il finanziamento per l'acquirente. Meno impedimenti, più velocità.</li>
        <li><strong>Assistenza fino al rogito e oltre:</strong> supporto legale e fiscale fino a che il trasferimento non è ufficiale.</li>
      </ol>

      <h3>Zero Vincoli 60: se vuoi vendere senza restare vincolato</h3>
      <p>Se temi di restare bloccato per mesi con un'agenzia che non lavora davvero sull'immobile, abbiamo una soluzione specifica:</p>
      <p><a href="/zero-vincoli-60">Zero Vincoli 60</a> è riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei. Non garantiamo la vendita in 60 giorni, ma garantiamo l'applicazione completa del nostro metodo e del nostro processo, come da capitolato. Se al termine dei 60 giorni dalla pubblicazione dell'annuncio non sei soddisfatto del servizio, o se non abbiamo svolto tutte le attività previste, recedi senza penali e senza costi. Come funziona? Lo spieghiamo di persona.</p>

      <h3>Domande frequenti</h3>
      <p><strong>Quanto tempo ci vuole a vendere una casa a Napoli?</strong><br/>Dipende da prezzo, zona, condizioni dell'immobile e documenti. Un prezzo realistico e una documentazione completa aumentano le probabilità di vendere prima. Nessuna agenzia può garantire una data.</p>
      <p><strong>Posso vendere senza agenzia?</strong><br/>Sì. In quel caso valutazione, documenti, visite e trattativa restano a tuo carico. Trovi vantaggi e rischi nell'articolo su come <a href="/blog/vendere-casa-senza-agenzia-napoli">vendere casa senza agenzia a Napoli</a>.</p>
      <p><strong>Che documenti devo avere?</strong><br/>Leggi la sezione Fase 3. Se manca anche uno, risolvi prima.</p>
      <p><strong>Se ho una casa con difformità catastale, posso venderla?</strong><br/>Sì, ma sarà più complicato e potrai vendere solo a chi non ha bisogno di mutuo (contanti). Meglio regularizzarla prima se è semplice.</p>

      <h3>Contatta HUB per una consulenza gratuita</h3>
      <p>Se stai considerando di vendere la tua casa a Napoli, contattaci per una <strong>valutazione gratuita</strong> e una consulenza personalizzata. Non aspettare il momento "perfetto": il momento migliore è quando hai deciso che è ora di farlo.</p>
      <p><strong>Via Pietro Mascagni 35 - Vomero, Napoli</strong><br/>
      <strong>Tel. 081 18653202</strong><br/>
      <strong>WhatsApp</strong> - scrivici direttamente per una risposta veloce</p>
      <p>Il nostro CEO e fondatore segue compravendite a Napoli dal 1999. Aiutiamo le famiglie napoletane a vendere proteggendo i loro diritti ogni passo del cammino.</p>
      <div style="background:#0A1628;color:#F5EFE4;border-radius:16px;padding:24px;margin:36px 0 8px">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#C9A15A;font-weight:600">Gratis, in PDF</p>
        <p style="margin:0 0 8px;font-size:20px;font-weight:700;line-height:1.3;color:#F5EFE4">Vuoi provarci da solo? Scarica la lista completa per vendere casa a Napoli</p>
        <p style="margin:0 0 16px;color:#F5EFE4;opacity:.85">Sette cose in ordine, dalla planimetria al rogito: 39 controlli da spuntare e le domande da fare a chi chiama.</p>
        <a href="/vendo?utm_source=sito&amp;utm_medium=riquadro&amp;utm_campaign=regalo-vendo&amp;utm_content=blog-come-vendere-casa-napoli-guida-completa" style="display:inline-block;background:#C9A15A;color:#0A1628;padding:12px 22px;border-radius:999px;font-weight:700;text-decoration:none">Scarica la lista</a>
      </div>
    `
  },
  {
    slug: "tasse-costi-vendita-casa-napoli-2026",
    metaTitle: "Tasse e Costi per Vendere Casa a Napoli 2026 | FondoCasa Hub",
    metaDescription: "Plusvalenza, imposta di registro, agenzia e notaio: scopri quanto costa davvero vendere casa a Napoli nel 2026 e quanto ti resta in tasca. Leggi l'analisi.",
    title: "Quanto costa vendere una casa a Napoli: tasse, spese e detrazioni 2026",
    excerpt: "Analisi completa dei costi di vendita immobile: plusvalenza, imposta di registro, agenzia, notaio. Quanto te ne rimarrà realmente in tasca.",
    date: "2026-06-14",
    category: "Fiscalità & Costi",
    readTime: "11 min",
    content: `
      <h2>Quanto costa vendere casa a Napoli: la vera matematica</h2>
      <p>Quando vendi una casa, il prezzo concordato non è quello che finisce nel tuo conto. Tasse, commissioni, spese notarili, e in alcuni casi plusvalenza, riducono l'importo netto. Questa guida ti mostra esattamente cosa aspettarti.</p>

      <h3>Esempio concreto: vendita di 250.000 €</h3>
      <p>Supponiamo tu venda una casa al prezzo di <strong>250.000 €</strong>. Ecco cosa viene sottratto:</p>

      <table style="border-collapse: collapse; width: 100%;">
        <tr style="border-bottom: 2px solid #333;">
          <td style="padding: 10px;"><strong>Voce di spesa</strong></td>
          <td style="padding: 10px; text-align: right;"><strong>Importo</strong></td>
          <td style="padding: 10px; text-align: right;"><strong>% sul prezzo</strong></td>
        </tr>
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 10px;">Prezzo lordo di vendita</td>
          <td style="padding: 10px; text-align: right;"><strong>250.000 €</strong></td>
          <td style="padding: 10px; text-align: right;">100%</td>
        </tr>
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 10px;">Commissione agenzia (divisa tra buyer e seller agente)*</td>
          <td style="padding: 10px; text-align: right;">-7.500 €</td>
          <td style="padding: 10px; text-align: right;">-3%</td>
        </tr>
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 10px;">Spese notarili (rogito + atto di vendita)</td>
          <td style="padding: 10px; text-align: right;">-1.500 €</td>
          <td style="padding: 10px; text-align: right;">-0,6%</td>
        </tr>
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 10px;">Imposta di registro</td>
          <td style="padding: 10px; text-align: right;">-7.500 €</td>
          <td style="padding: 10px; text-align: right;">-3%</td>
        </tr>
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 10px;">Tassa ipotecaria e catastale (stima)</td>
          <td style="padding: 10px; text-align: right;">-300 €</td>
          <td style="padding: 10px; text-align: right;">-0,12%</td>
        </tr>
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 10px;">Plusvalenza (se la casa è stata presa prima del 2011)</td>
          <td style="padding: 10px; text-align: right;">-VARIABILE</td>
          <td style="padding: 10px; text-align: right;">-VARIABILE</td>
        </tr>
        <tr style="background-color: #f0f0f0; border-bottom: 2px solid #333;">
          <td style="padding: 10px;"><strong>NETTO CHE RICEVI (senza plusvalenza)</strong></td>
          <td style="padding: 10px; text-align: right;"><strong>233.200 €</strong></td>
          <td style="padding: 10px; text-align: right;">-6,72%</td>
        </tr>
      </table>

      <p><em>*La commissione viene solitamente pagata al 50% dal buyer e al 50% dal seller. L'importo totale (3-4%) è condiviso.</em></p>

      <h3>Analisi dettagliata di ogni costo</h3>

      <p><strong>1. Commissione dell'agente (0-4% del prezzo)</strong></p>
      <ul>
        <li>Solitamente <strong>3-4% split</strong> (metà pagata dall'acquirente, metà dal venditore)</li>
        <li>Se vendi senza agenzia: risparmi la commissione, ma spesso il prezzo finale è inferiore (l'agente dell'acquirente negozia più forte)</li>
        <li>Nel nostro esempio: 3% = 7.500 € totali, di cui 3.750 € a carico del venditore</li>
        <li><strong>Negoziabile?</strong> Per vendite di prestigio o grandi volumi, sì. Per una casa normale: no, è il standard di mercato</li>
      </ul>

      <p><strong>2. Imposta di registro (3-9% del prezzo, a seconda del caso)</strong></p>
      <ul>
        <li><strong>3%</strong> se è la tua prima casa ceduta (esenzione parziale)</li>
        <li><strong>9%</strong> se è una seconda casa o una proprietà da investimento</li>
        <li>Nel nostro esempio, assumendo prima casa: 3% = 7.500 €</li>
        <li>Questa è la tassa più importante e non è negoziabile</li>
      </ul>

      <p><strong>3. Spese notarili (800-2.000 €)</strong></p>
      <ul>
        <li>Il notaio redige l'atto di vendita e lo registra. È una spesa obbligatoria</li>
        <li>Varia in base al prezzo della casa e alla complessità dell'operazione</li>
        <li>Per una casa di 250.000 €: circa 1.200-1.500 €</li>
      </ul>

      <p><strong>4. Tassa ipotecaria e catastale</strong></p>
      <ul>
        <li><strong>Tassa ipotecaria:</strong> se la casa è gravata da ipoteca, la cancellazione costa circa 50-150 €</li>
        <li><strong>Tassa catastale:</strong> per l'iscrizione al catasto, circa 50-100 €</li>
        <li>Nel nostro esempio: circa 300 € totali</li>
      </ul>

      <p><strong>5. Imposta sulla plusvalenza (se applicabile)</strong></p>
      <p>Questa è la parte più complessa. Non sempre paghi la plusvalenza, dipende da quando hai comprato la casa:</p>

      <ul>
        <li><strong>Casa comprata prima del 1° gennaio 2011:</strong> Plusvalenza tassata al 26% sul guadagno (solo se realizzi utile)</li>
        <li><strong>Esempio:</strong> Se hai comprato a 150.000 € nel 2010 e vendi a 250.000 €, guadagno = 100.000 €. Tasse sulla plusvalenza = 26.000 €</li>
        <li><strong>Casa comprata dopo il 1° gennaio 2011:</strong> Esentasse se è tua prima casa. Se è seconda casa, plusvalenza al 26%</li>
        <li><strong>Casa ereditata:</strong> Base di calcolo è il valore al momento dell'eredità, non il prezzo di acquisto originale. Spesso non c'è plusvalenza.</li>
        <li><strong>Importante:</strong> Non tutti gli immobili hanno plusvalenza. Se vendi al prezzo di acquisto (o meno), non paghi tasse sulla plusvalenza</li>
      </ul>

      <h3>Scenario A: Prima casa, nessuna plusvalenza</h3>
      <p>Comprata a 200.000 €, venduta a 250.000 € nel 2026 (dopo il 2011):</p>
      <ul>
        <li>Prezzo di vendita: 250.000 €</li>
        <li>Commissione: -3.750 € (il tuo 50%)</li>
        <li>Imposta registro (3%): -7.500 €</li>
        <li>Spese notarili: -1.500 €</li>
        <li>Tasse ipotecaria/catastale: -300 €</li>
        <li>Plusvalenza: € 0 (esentasse su prima casa)</li>
        <li><strong>NETTO: 235.450 €</strong></li>
      </ul>

      <h3>Scenario B: Prima casa, con plusvalenza pre-2011</h3>
      <p>Comprata a 150.000 € nel 2010, venduta a 250.000 € nel 2026:</p>
      <ul>
        <li>Prezzo di vendita: 250.000 €</li>
        <li>Commissione: -3.750 €</li>
        <li>Imposta registro (3%): -7.500 €</li>
        <li>Spese notarili: -1.500 €</li>
        <li>Tasse ipotecaria/catastale: -300 €</li>
        <li>Plusvalenza: 100.000 € × 26% = -26.000 €</li>
        <li><strong>NETTO: 209.950 €</strong></li>
      </ul>

      <h3>Scenario C: Seconda casa</h3>
      <p>Comprata a 200.000 €, venduta a 250.000 € nel 2026:</p>
      <ul>
        <li>Prezzo di vendita: 250.000 €</li>
        <li>Commissione: -3.750 €</li>
        <li>Imposta registro (9% per seconda casa): -22.500 €</li>
        <li>Spese notarili: -1.500 €</li>
        <li>Tasse ipotecaria/catastale: -300 €</li>
        <li>Plusvalenza: 50.000 € × 26% = -13.000 €</li>
        <li><strong>NETTO: 208.450 €</strong></li>
      </ul>

      <h3>Come risparmiare sui costi di vendita</h3>
      <ul>
        <li><strong>Non sopravvalutare la casa:</strong> Se la vendi a prezzo realistico, la vendi velocemente e risparmi mesi di mutuo + spese di mantenimento</li>
        <li><strong>Documentazione in ordine:</strong> Evita spese legali per sanare irregolarità. Una visura catastale conforme vale più che correggere dopo</li>
        <li><strong>Manutenzione preventiva:</strong> Un piccolo intervento prima di vendere (€500) evita che l'acquirente chieda uno sconto di €5.000</li>
        <li><strong>Scegli il notaio con cura:</strong> I costi notarili variano di 300-500 €. Chiedi preventivi a 2-3 notai</li>
        <li><strong>Pianifica il timing:</strong> Se hai fretta, spesso devi scendere sul prezzo. Dai tempo al mercato di assorbire la vendita</li>
      </ul>

      <h3>Il ruolo del commercialista</h3>
      <p>Se hai dubbi sulla plusvalenza o sulla tassazione della tua specifica casa, consulta un commercialista prima di firmare il compromesso. Costa 200-300 € e ti evita sorprese di migliaia di euro. È un investimento che si ripaga subito.</p>

      <h3>HUB: trasparenza su tutti i costi</h3>
      <p>Quando vendi con HUB, ti spieghiamo esattamente:</p>
      <ul>
        <li>Quale sarà il tuo netto (dopo commissione e tasse)</li>
        <li>Se ci sono rischi di plusvalenza</li>
        <li>Quale notaio scegliere (con preventivi)</li>
        <li>Quale agente fiscale consultare se necessario</li>
      </ul>
      <p>Nessuna sorpresa. Nessun costo nascosto. Trasparenza totale dal primo colloquio.</p>
    `
  },
  {
    slug: "trovare-agente-immobiliare-napoli",
    metaTitle: "Come Trovare un Agente Immobiliare a Napoli | FondoCasa Hub",
    metaDescription: "Quali domande fare e cosa controllare per scegliere un agente immobiliare serio a Napoli. La guida di FondoCasa Hub per non sbagliare la scelta giusta.",
    title: "Come trovare un bravo agente immobiliare a Napoli: criteri di scelta",
    excerpt: "Guida per scegliere il miglior agente immobiliare a Napoli. Quali domande fare, cosa controllare, come riconoscere i professionisti dai dilettanti.",
    date: "2026-06-14",
    category: "Scelta dell'Agente",
    readTime: "9 min",
    content: `
      <h2>Come scegliere un bravo agente immobiliare a Napoli</h2>
      <p>L'agente immobiliare che scegli farà la differenza tra una vendita veloce e profittevole, e mesi di frustrazione. Questa guida ti aiuterà a identificare i professionisti dai dilettanti.</p>

      <h3>I criteri per scegliere bene</h3>
      <p><strong>1. Esperienza specifica nel tuo quartiere</strong></p>
      <ul>
        <li>Non tutti gli agenti conoscono tutti i quartieri di Napoli.</li>
        <li>Un agente che vende principalmente al Vomero sa dove sono i comparabili, quali sono i prezzi reali, quali sono i tempi medi di vendita.</li>
        <li><strong>Domanda chiave:</strong> "Quante case hai venduto nel mio quartiere negli ultimi 12 mesi?" Se la risposta è vaga, passa oltre.</li>
      </ul>

      <p><strong>2. Presence fisica nel territorio</strong></p>
      <ul>
        <li>Un agente che ha un ufficio nel tuo quartiere conosce meglio il mercato locale rispetto a uno che lavora da casa o lontano.</li>
        <li>Chiedi se hanno un ufficio nel tuo quartiere e quanto tempo trascorrono lì.</li>
      </ul>

      <p><strong>3. Track record verificabile</strong></p>
      <ul>
        <li>Chiedi referenze di proprietari che hanno venduto con loro. Parla direttamente con loro.</li>
        <li>Cerca recensioni su Google, Facebook, portali immobiliari. Leggi sia le positive che le negative.</li>
        <li>Attenzione: le agenzie piccole spesso hanno poche recensioni. Non è per forza negativo; può significare che lavorano più per passaparola.</li>
      </ul>

      <p><strong>4. Competenza tecnica e legale</strong></p>
      <ul>
        <li>Un bravo agente deve parlare fluentemente di documentazione, conformità catastale, APE, certificazioni impianti.</li>
        <li>Se durante il colloquio non sa cosa significa "certificato di agibilità", è un campanello d'allarme.</li>
        <li>Deve essere in grado di guidarti su documentazione mancante o irregolarità.</li>
      </ul>

      <p><strong>5. Professionalità nella comunicazione</strong></p>
      <ul>
        <li>Comunica in modo chiaro e trasparente sui costi (percentuale di commissione, spese aggiuntive)?</li>
        <li>Ti spiega il processo di vendita passo per passo?</li>
        <li>Ascolta le tue priorità (velocità vs massimo prezzo) e adatta la strategia?</li>
        <li>O è tutto "voi dovete scendere sul prezzo" e "accettate ogni offerta"?</li>
      </ul>

      <h3>Le domande critiche da porre</h3>
      <p>Quando parli con un agente, fai queste domande:</p>
      <ol>
        <li><strong>"Quante case avete venduto nel mio quartiere negli ultimi 12 mesi?"</strong> → Vuoi sentire numeri concreti, non "molte".</li>
        <li><strong>"Qual è il tempo medio di vendita per case come la mia?"</strong> → Deve dirti su quante vendite e su quale periodo si basa la sua risposta.</li>
        <li><strong>"Come determinate il prezzo di un immobile?"</strong> → Se dicono "al feeling" o "decidiamo noi", passa oltre. Deve basarsi su comparabili recenti.</li>
        <li><strong>"Come vi comunico feedback durante il processo?"</strong> → Devono offrire comunicazione frequente (almeno settimanale).</li>
        <li><strong>"Se la casa non si vende entro 90 giorni, qual è il piano B?"</strong> → Se non hanno un piano B, non sono professionisti.</li>
        <li><strong>"Mi farete foto professionali e video?"</strong> → Un agente professionista investe in foto e video di qualità.</li>
        <li><strong>"Come gestite le visite e gli acquirenti? Sarò sempre presente?"</strong> → Un bravo agente sa quando mandarti fuori per permettere negoziazione libera.</li>
        <li><strong>"Qual è la vostra commissione e cosa include?"</strong> → Deve essere trasparente su costi e che cosa fa per quel costo.</li>
      </ol>

      <h3>Le agenzie grandi vs quelle piccole</h3>
      <p><strong>Agenzia grande (catena nazionale):</strong></p>
      <ul>
        <li>✅ Risorse tecniche: foto professionali, video, siti internet, marketing</li>
        <li>✅ Rete ampia: contatti con altri agenti per portare buyer</li>
        <li>❌ Spesso meno personalizzate, più standardizzate</li>
        <li>❌ Agente turnover alto (molti agenti impreparati)</li>
      </ul>

      <p><strong>Agenzia piccola o locale:</strong></p>
      <ul>
        <li>✅ Conosce il territorio in profondità</li>
        <li>✅ Rapporto più personale con il proprietario</li>
        <li>✅ Flessibilità nelle strategie</li>
        <li>❌ Meno risorse tecniche (foto meno professionali, siti semplici)</li>
        <li>❌ Rete potenzialmente più piccola di buyer</li>
      </ul>

      <p><strong>Il nostro consiglio:</strong> Non è questione di grande vs piccolo. È questione di professionista vs dilettante. Una piccola agenzia con agenti esperti è meglio di una grande con agenti impreparati, e viceversa.</p>

      <h3>I segnali di allerta: evita questi agenti</h3>
      <ul>
        <li>✋ Ti spinge a sopravvalutare la casa ("ha il potenziale, chiediamo il massimo")</li>
        <li>✋ Non sa spiegare il processo di vendita</li>
        <li>✋ Non ha foto professionali da mostrati di case precedenti vendute</li>
        <li>✋ Non vuole mettere per iscritto commissioni e accordi</li>
        <li>✋ Non ha ufficio, non ha numero telefonico fisso</li>
        <li>✋ Non può darti referenze di vendite recenti</li>
        <li>✋ Promette garantie impossibili ("vendiamo in 30 giorni sicuro")</li>
        <li>✋ Non ascolta le tue priorità; propone sempre la stessa tattica a tutti</li>
      </ul>

      <h3>L'importanza del mandato di vendita</h3>
      <p>Una volta scelto l'agente, firmerai un "mandato di vendita" (accordo di rappresentanza). Leggi bene:</p>
      <ul>
        <li><strong>Mandato esclusiva:</strong> solo questo agente vende la casa. Più vincolante, ma significa più lavoro dedicato.</li>
        <li><strong>Mandato pluriagenzia:</strong> più agenti vendono contemporaneamente. Meno vincolante, ma meno focalizzato.</li>
        <li><strong>Durata del mandato:</strong> solitamente 3-4 mesi. Se nessuno la compra, rinegozia o scuoti l'agente.</li>
        <li><strong>Commissione:</strong> solitamente 2-4% condiviso tra agente del venditore e agente dell'acquirente. Che sia scritto in nero su bianco.</li>
      </ul>

      <h3>HUB: esperienza dal 1999 nel tuo quartiere</h3>
      <p>Il team di HUB riunisce 21 professionisti e collaboratori che vivono e lavorano a Napoli, guidati da Nicola Nigido, nel settore dal 1999. Conosciamo ogni microzona, ogni costruttore, ogni tipo di immobile.</p>
      <p>Se cerchi un agente che conosce davvero il tuo quartiere e sa come vendere velocemente, <a href="/agenzia-immobiliare-napoli">scopri come lavoriamo in tutta Napoli</a> e contattaci per una consulenza gratuita. Ti spiegheremo come funzioniamo e cosa faremo per la TUA casa specifica.</p>
      <p>Non promettiamo miracoli. Promettiamo trasparenza, professionalità e risultati basati sull'esperienza nel mercato napoletano maturata dal 1999.</p>
    `
  },
  {
    slug: "documenti-vendita-immobile-napoli",
    metaTitle: "Documenti per Vendere Casa a Napoli | FondoCasa Hub",
    metaDescription: "La checklist completa dei documenti necessari per vendere un immobile a Napoli, dal rogito all'APE. Scopri come prepararli con la guida di FondoCasa Hub.",
    title: "Documenti necessari per vendere una casa a Napoli: checklist completa",
    excerpt: "Lista completa di tutti i documenti richiesti per vendere un immobile a Napoli. Dal rogito all'APE, dalla visura catastale alle certificazioni di impianti: non dimenticare nulla.",
    date: "2026-06-14",
    category: "Legale & Documenti",
    readTime: "10 min",
    content: `
      <h2>Documenti per vendere casa a Napoli: la lista definitiva</h2>
      <p>La documentazione è il fondamento di una vendita immobiliare sicura e veloce. Un documento mancante può bloccare la chiusura a pochi giorni dal rogito. Questa è la lista completa e aggiornata di tutti i documenti che devi avere per vendere una casa a Napoli nel 2026.</p>

      <h3>Documenti di proprietà e catastali</h3>
      <p><strong>1. Rogito di compravendita originale (o copia notarile)</strong></p>
      <ul>
        <li>L'atto ufficiale che prova la tua proprietà</li>
        <li>Richiedilo al notaio che l'ha stipulato, oppure vai dall'Agenzia delle Entrate con un documento di identità</li>
        <li>Essenziale: senza questo non puoi provare che la casa è tua</li>
      </ul>

      <p><strong>2. Visura catastale aggiornata</strong></p>
      <ul>
        <li>Documento che attesta i dati catastali della proprietà: superficie, categoria, rendita</li>
        <li>Dove ottenerla: portale AgenziaEntrateEntratel oppure da un geometra</li>
        <li>Deve essere attuale (non più di 3 mesi vecchia). Stampane una copia per l'acquirente.</li>
        <li>Costo: circa €5-10 se la richiedi online</li>
      </ul>

      <p><strong>3. Planimetria catastale aggiornata</strong></p>
      <ul>
        <li>Il disegno tecnico della casa con le stanze, le misure, le uscite</li>
        <li>Se la planimetria in catasto non corrisponde allo stato effettivo (pareti abbattute, stanze combinate), devi regolarizzarla PRIMA di vendere</li>
        <li>Per regolarizzarla: affidati a un geometra, il quale farà una comunicazione al catasto</li>
        <li>Scarica la planimetria dal sito dell'Agenzia delle Entrate</li>
      </ul>

      <h3>Certificazioni di agibilità e conformità</h3>
      <p><strong>4. Certificato di agibilità</strong></p>
      <ul>
        <li>Documento che certifica che l'immobile è conforme alle norme di sicurezza e igiene ed è idoneo all'abitazione</li>
        <li>Fondamentale: se l'acquirente ha un mutuo, la banca lo richiede</li>
        <li>Se non ce l'hai, richiedi al Comune di Napoli (Ufficio Edilizia) una copia dell'originale, oppure rivolgiti a un geometra per ottenerlo</li>
        <li>Costo: circa €50-150 a seconda se è copia storica o nuova</li>
      </ul>

      <p><strong>5. Attestato di Prestazione Energetica (APE)</strong></p>
      <ul>
        <li>Obbligatorio dal 2009. Certifica l'efficienza energetica della casa (classe A, B, C, ecc.)</li>
        <li>Redatto da un certificatore energetico abilitato (geometra, ingegnere, architetto specializzato)</li>
        <li>Deve contenere: dati dell'edificio, consumi stimati, classe energetica, consigli di miglioramento</li>
        <li>Costo: €150-400 a seconda della dimensione della casa</li>
        <li>Validità: 10 anni dalla data di rilascio</li>
        <li>Importante per il 2026: classi F e G (molto inefficienti) stanno diventando invendibili. Se la tua casa è in classe F/G, considera interventi di efficientamento prima della vendita</li>
      </ul>

      <p><strong>6. Dichiarazione di conformità degli impianti (o Certificato di Conformità)</strong></p>
      <ul>
        <li><strong>Impianto elettrico:</strong> certificato di conformità dell'impianto, rilasciato dall'ultimo installatore o da un elettricista certificato</li>
        <li><strong>Impianto gas:</strong> certificato di conformità dell'impianto di riscaldamento/cucina a gas</li>
        <li><strong>Impianto idraulico e fognario:</strong> pur non essendo sempre "certificato", documenta lo stato dell'impianto</li>
        <li>Se gli impianti sono vecchi (>20 anni), considera una manutenzione profonda prima di vendere</li>
        <li>Costo certificati: €50-150 ciascuno</li>
      </ul>

      <h3>Documenti di regolarità urbanistica</h3>
      <p><strong>7. Autorizzazione edilizia (Concessione edilizia / CILA / SCIA)</strong></p>
      <ul>
        <li>Se hai fatto lavori strutturali (ampliamento, veranda, sopraelevazione), devi avere il permesso originale del Comune</li>
        <li>Piccoli lavori (porte, finestre, bagni): richiedono CILA (Comunicazione Inizio Lavori Asseverata)</li>
        <li>Lavori strutturali: richiedono SCIA (Segnalazione Certificata di Inizio Attività) o vecchia Concessione Edilizia</li>
        <li>Richiedila al Comune di Napoli (Sportello Unico per l'Edilizia)</li>
      </ul>

      <p><strong>8. Certificato di conformità urbanistica (o Attestato di Conformità Urbanistica)</strong></p>
      <ul>
        <li>Documenta che l'edificio è costruito conformemente al progetto autorizzato e alle norme urbanistiche</li>
        <li>Se la casa ha difformità (es. un muro costruito in 10 cm in più rispetto al progetto), deve essere sanabile</li>
        <li>Per ottenerlo: affidati a un geometra che farà ispezione e documentazione</li>
        <li>Costo: €100-300</li>
      </ul>

      <h3>Documenti condominiali (se in condominio)</h3>
      <p><strong>9. Documentazione condominiale</strong></p>
      <ul>
        <li><strong>Ultimo bilancio preventivo:</strong> spese condominiali annuali previste</li>
        <li><strong>Verbali assemblea ultimi 3 anni:</strong> decisioni prese dai condomini (lavori in corso, delibere)</li>
        <li><strong>Regolamento condominiale:</strong> norme su uso degli spazi comuni, animali domestici, orari lavori</li>
        <li><strong>Certificato dell'amministratore:</strong> attestante che la proprietà è in regola con il pagamento delle spese condominiali</li>
        <li><strong>Copia della polizza assicurazione condominio:</strong> per responsabilità civile dell'edificio</li>
        <li>L'amministratore di condominio ha l'obbligo di fornirti tutti questi documenti su richiesta entro 30 giorni</li>
      </ul>

      <h3>Documenti fiscali e ipotecari</h3>
      <p><strong>10. Certificato di non iscrizione di ipoteca</strong></p>
      <ul>
        <li>Prova che la casa non è gravata da mutuo o altri debiti garantiti sull'immobile</li>
        <li>Se hai ancora un mutuo, devi estinguerlo al rogito (con i soldi della vendita) oppure informare l'acquirente</li>
        <li>Richiedi questo certificato dal notaio oppure dall'Agenzia delle Entrate</li>
      </ul>

      <p><strong>11. Documento di identità del proprietario</strong></p>
      <ul>
        <li>Patente, passaporto o carta d'identità validi</li>
        <li>Necessari per il rogito</li>
      </ul>

      <p><strong>12. Codice fiscale</strong></p>
      <ul>
        <li>Necessario per le operazioni catastali e il rogito</li>
      </ul>

      <h3>Documenti per l'acquirente (che dovrebbe verificare)</h3>
      <p>Questi documenti l'acquirente probabilmente farà verificare da suo conto, ma è bene che tu sia trasparente:</p>
      <ul>
        <li><strong>Planimetria conforme allo stato effettivo:</strong> se non corrisponde, la casa potrebbe non essere finanziabile con mutuo</li>
        <li><strong>Regolarità catastale:</strong> assenza di discrepanze tra il catasto e lo stato reale</li>
        <li><strong>Assenza di vincoli (archeologico, paesaggistico, storico):</strong> che potrebbero limitare future ristrutturazioni</li>
        <li><strong>Assenza di servitù o diritti di terzi:</strong> es. diritto di passaggio sulla tua proprietà</li>
      </ul>

      <h3>Checklist pre-vendita: stampa e verifica</h3>
      <p>Crea questa lista e spunta man mano:</p>
      <ol>
        <li>☐ Rogito originale o copia notarile</li>
        <li>☐ Visura catastale aggiornata</li>
        <li>☐ Planimetria catastale aggiornata e conforme</li>
        <li>☐ Certificato di agibilità</li>
        <li>☐ APE (Attestato Prestazione Energetica)</li>
        <li>☐ Certificato conformità impianto elettrico</li>
        <li>☐ Certificato conformità impianto gas</li>
        <li>☐ Autorizzazione edilizia (se lavori fatti)</li>
        <li>☐ Certificato conformità urbanistica</li>
        <li>☐ Documentazione condominiale (se condominio)</li>
        <li>☐ Certificato non iscrizione ipoteca</li>
        <li>☐ Documento di identità valido</li>
        <li>☐ Codice fiscale</li>
      </ol>

      <h3>Se manca un documento: cosa fare</h3>
      <p><strong>Documento semplice da ottenere (visura, planimetria, certificato agibilità):</strong> Ottienilo prima di iniziare a vendere. Piccolo ritardo, grande beneficio.</p>
      <p><strong>Documento complesso (regolarità urbanistica, conformità impianti):</strong> Se la casa ha irregolarità, affidati a un geometra o a un avvocato specializzato in diritto immobiliare. È un investimento che alla fine protegge il valore della casa.</p>
      <p><strong>Documento introvabile (vecchio rogito, licenza edilizia storica):</strong> Il notaio o un geometra possono aiutarti a rintracciarlo negli archivi comunali o presso l'Agenzia delle Entrate.</p>

      <h3>Quanto tempo per raccogliere tutto?</h3>
      <p>Se la documentazione è in ordine: <strong>1-2 settimane</strong>.</p>
      <p>Se ci sono irregolarità da risolvere: <strong>4-8 settimane</strong> (dipende dalla complessità).</p>
      <p><strong>Consiglio:</strong> Non aspettare il momento della vendita per raccogliere documenti. Raccoglili oggi, verifica con un geometra, risolvi i problemi. Quando deciderai di vendere, sarai pronto in 24 ore.</p>

      <h3>HUB ti aiuta nella documentazione</h3>
      <p>La documentazione è il nostro pane quotidiano. Dal 1999 il nostro CEO e fondatore segue anche pratiche con irregolarità documentali a Napoli. Se hai domande su quali documenti servono per la TUA casa specifica, contattaci per una consulenza gratuita.</p>
      <p>Non sottovalutare questa fase: una vendita veloce parte da una documentazione completa e regolare.</p>
      <div style="background:#0A1628;color:#F5EFE4;border-radius:16px;padding:24px;margin:36px 0 8px">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#C9A15A;font-weight:600">Gratis, in PDF</p>
        <p style="margin:0 0 8px;font-size:20px;font-weight:700;line-height:1.3;color:#F5EFE4">Vuoi provarci da solo? Scarica la lista completa per vendere casa a Napoli</p>
        <p style="margin:0 0 16px;color:#F5EFE4;opacity:.85">Sette cose in ordine, dalla planimetria al rogito: 39 controlli da spuntare e le domande da fare a chi chiama.</p>
        <a href="/vendo?utm_source=sito&amp;utm_medium=riquadro&amp;utm_campaign=regalo-vendo&amp;utm_content=blog-documenti-vendita-immobile-napoli" style="display:inline-block;background:#C9A15A;color:#0A1628;padding:12px 22px;border-radius:999px;font-weight:700;text-decoration:none">Scarica la lista</a>
      </div>
    `
  },
  {
    slug: "tassi-bce-giugno-2026-mutui",
    metaTitle: "Tassi BCE 2026: Effetto sui Mutui a Napoli | FondoCasa Hub",
    metaDescription: "Come l'aumento dei tassi BCE di giugno 2026 impatta le rate dei mutui a Napoli. Analisi e consigli pratici del team FondoCasa Hub per orientarti meglio.",
    title: "Tassi BCE giugno 2026: come l'aumento dei tassi influenza i mutui a Napoli",
    excerpt: "La BCE ha nuovamente aumentato i tassi di riferimento a giugno. Scopri come questo impatta le rate dei mutui, cosa significa per chi compra casa e quali strategie conviene adottare nel 2026.",
    date: "2026-06-12",
    category: "Credito & Mutui",
    readTime: "7 min",
    content: `
      <p><strong>Aggiornamento di novembre 2026:</strong> dopo un secondo rialzo a settembre, il 29 ottobre la BCE ha lasciato i tassi fermi al 2,50%. Leggi <a href="/blog/bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli">cosa cambia oggi per i mutui</a>.</p>
      <h2>Rialzo BCE di giugno 2026: cosa significa per i tuoi mutui</h2>
      <p>Dal 17 giugno 2026, la Banca Centrale Europea ha nuovamente aumentato i tassi di riferimento di <strong>0,25%</strong>. Questa decisione avrà un impatto diretto su chi sta valutando un mutuo per comprare casa a Napoli. Ecco cosa devi sapere.</p>

      <h3>Il rialzo dei tassi BCE dal 17 giugno 2026</h3>
      <p>A partire dal 17 giugno, i tassi di riferimento della BCE sono aumentati di <strong>0,25%</strong>:</p>
      <ul>
        <li><strong>Tasso di rifinanziamento principale:</strong> 2,40% (precedente: 2,15%)</li>
        <li><strong>Tasso sui depositi:</strong> 2,25% (precedente: 2,00%)</li>
      </ul>
      <p>Sebbene l'incremento sia contenuto (0,25%), ha un impatto concreto sui mutui, soprattutto per chi sta pensando di accenderne uno nei prossimi mesi.</p>

      <h3>Come funziona il tasso del mutuo: BCE + Spread</h3>
      <p>È importante capire come viene calcolato il tasso del tuo mutuo:</p>
      <p><strong>Tasso del mutuo = Tasso BCE + Spread bancario</strong></p>
      <p>Lo spread è il margine che la banca aggiunge al tasso di riferimento BCE per coprire i costi operativi e i rischi. Lo spread varia da banca a banca.</p>

      <h3>Mutui a tasso variabile: aumenteranno subito di 0,25%</h3>
      <p>Se hai un mutuo a tasso variabile, la tua rata <strong>aumenterà di 0,25%</strong> a partire da giugno. Questo significa:</p>
      <ul>
        <li>Una rata che era di 1.000 € aumenterà di circa 50-60 € al mese (dipende dall'importo finanziato)</li>
        <li>Chi vuole accendere un nuovo mutuo variabile pagherà subito il tasso più alto</li>
        <li>Se prevedi ulteriori aumenti dei tassi BCE, il variabile può diventare costoso nel tempo</li>
      </ul>

      <h3>Mutui a tasso fisso: i NUOVI saranno più cari</h3>
      <p>Se hai già un mutuo a tasso fisso sottoscritto prima del 17 giugno, la tua rata <strong>non cambia</strong>. Tuttavia:</p>
      <ul>
        <li><strong>I NUOVI mutui a tasso fisso saranno più cari</strong> perché le banche li quotano includendo il nuovo tasso BCE più alto</li>
        <li>Chi sottoscrive un mutuo fisso dopo il 17 giugno pagherà un tasso di partenza superiore rispetto a prima</li>
      </ul>

      <h3>A parità di rata: meno denaro finanziato</h3>
      <p>Questo è un punto fondamentale che pochi comprendono:</p>
      <p><strong>Se fissi una rata mensile massima, con i tassi più alti potrai finanziare meno denaro.</strong></p>
      <p>Esempio illustrativo:</p>
      <ul>
        <li>Prima del rialzo: con una rata di 1.000 € potevi finanziare (ipotesi illustrativa) 240.000 € a 25 anni</li>
        <li>Dopo il rialzo: con la stessa rata di 1.000 € potrai finanziare meno (es. 235.000 €) perché il tasso è salito dello 0,25%</li>
      </ul>
      <p>Se vuoi mantenere lo stesso importo finanziato (240.000 €), la tua rata mensile sarà più alta di circa 50-60 €.</p>

      <h3>Cosa scegliere: fisso o variabile?</h3>
      <p><strong>Tasso fisso:</strong> Protegge da futuri aumenti BCE, ma il tasso di partenza ora è più alto dopo il rialzo del 17 giugno. Se prevedi di restare nella casa a lungo, è una scelta di protezione.</p>
      <p><strong>Tasso variabile:</strong> Inizia più basso rispetto al fisso, ma rischia di crescere ulteriormente se la BCE continua a salire. Scegli questa opzione solo se sei sicuro che i tassi caleranno nei prossimi anni.</p>

      <h3>Consigli pratici per chi vuole un mutuo a Napoli</h3>
      <ul>
        <li><strong>Se vuoi il tasso fisso, agisci velocemente:</strong> prima sottoscrivi, meglio è, perché ogni ulteriore rialzo BCE farà salire i nuovi tassi fissi</li>
        <li><strong>Valuta bene la rata che puoi sostenere:</strong> non prendere il massimo che le banche ti offrono; scegli una rata che ti lasci spazio per le emergenze</li>
        <li><strong>Confronta gli spread bancari:</strong> possono variare di 0,3-0,5% da banca a banca; una differenza che costa migliaia di euro nel corso del mutuo</li>
        <li><strong>Chiedi una consulenza a WeUnit:</strong> il ramo creditizio di HUB offre una pre-analisi gratuita per capire quale soluzione (fisso, variabile, cap) conviene alla tua situazione specifica</li>
      </ul>

      <h3>Conclusione</h3>
      <p>L'aumento dei tassi BCE di giugno rende i nuovi mutui più costosi, sia a tasso fisso che variabile. Ma per chi ha una buona situazione finanziaria, è ancora possibile accendere un mutuo e comprare casa a Napoli, dove i prezzi restano competitivi.</p>
      <p>La chiave è: (1) capire bene cosa puoi permetterti, (2) scegliere consapevolmente tra fisso e variabile, (3) confrontare le offerte bancarie, (4) farsi consigliare da un esperto di credito.</p>
      <p>Contatta WeUnit per una consulenza gratuita: analizzeremo la tua capacità di mutuo e ti guideremo nella scelta migliore.</p>
    `
  },
  {
    slug: "prezzi-case-napoli-2026",
    metaTitle: "Prezzi delle Case a Napoli nel 2026 | FondoCasa Hub",
    metaDescription: "Analisi aggiornata dei prezzi al metro quadro per quartiere a Napoli: Vomero, Chiaia, Posillipo e non solo. Scopri i valori di mercato con FondoCasa Hub.",
    title: "Prezzi delle case a Napoli: andamento del mercato immobiliare 2026",
    excerpt: "Analisi aggiornata dei prezzi al metro quadro per quartiere a Napoli nel 2026. Vomero, Chiaia, Posillipo, Centro Storico: dove conviene comprare e cosa aspettarsi.",
    date: "2026-05-19",
    dateModified: PZ.posillipo[0].rilevato,
    category: "Mercato Immobiliare",
    readTime: "7 min",
    content: `
      <h2>Il mercato immobiliare napoletano nel 2026</h2>
      <p>Il 2026 conferma la solidità del mercato immobiliare napoletano. Dopo anni di crescita moderata, Napoli si posiziona come una delle città italiane con il miglior rapporto qualità/prezzo per gli immobili residenziali, attirando sia acquirenti locali sia investitori nazionali e internazionali.</p>

      <h3>Prezzi per quartiere a Napoli nel 2026</h3>
      <p>Ecco i prezzi di vendita reali al metro quadro, presi dagli atti di compravendita di appartamenti, strada per strada (metà centrale delle vendite, case in ogni stato):</p>
      <ul>
        <li><strong>Posillipo:</strong> ${PZ.posillipo.map(rigaEmq).join("; ")}. Le ville si valutano caso per caso.</li>
        <li><strong>Chiaia:</strong> ${PZ.chiaia.map(rigaEmq).join("; ")}</li>
        <li><strong>Vomero:</strong> ${PZ.vomero.map(rigaEmq).join("; ")}</li>
        <li><strong>Mergellina:</strong> ${PZ.mergellina.map(rigaEmq).join("; ")}</li>
        <li><strong>Arenella:</strong> ${PZ.arenella.map(rigaEmq).join("; ")}</li>
        <li><strong>Centro Storico:</strong> ${PZ["centro-storico"].map(rigaEmq).join("; ")}</li>
        <li><strong>Fuorigrotta:</strong> ${PZ.fuorigrotta.map(rigaEmq).join("; ")}</li>
        <li><strong>Colli Aminei:</strong> ${PZ["colli-aminei"].map(rigaEmq).join("; ")}</li>
        <li><strong>Soccavo:</strong> ${PZ.soccavo.map(rigaEmq).join("; ")}</li>
      </ul>
      <p><small>${fonteEmq()} (Chiaia e Mergellina: rilevazione del ${dataEmq(PZ.chiaia[0].rilevato)}; Posillipo: rilevazione del ${dataEmq(PZ.posillipo[0].rilevato)}). ${NOTA_EMQ}</small></p>

      <h3>Tendenze 2026: cosa sta succedendo</h3>
      <p>Il mercato napoletano nel 2026 mostra alcune tendenze chiare:</p>
      <ul>
        <li><strong>Stabilizzazione dei tassi:</strong> dopo il ciclo di rialzi BCE, i tassi sui mutui si sono stabilizzati, riattivando la domanda di acquirenti con mutuo</li>
        <li><strong>Crescita del Centro Storico:</strong> il quartiere UNESCO continua ad attrarre investitori per affitti brevi e B&B; la domanda supera l'offerta di qualità</li>
        <li><strong>Pressione al Vomero:</strong> il quartiere più richiesto mantiene prezzi solidi; la domanda eccede l'offerta disponibile</li>
        <li><strong>Rivalutazione di Fuorigrotta:</strong> il completamento della metro linea 6 ha riportato interesse su quest'area con prezzi ancora accessibili</li>
      </ul>

      <h3>Conviene comprare casa a Napoli nel 2026?</h3>
      <p>Per chi acquista per abitare: sì, soprattutto con mutuo a tasso fisso. I prezzi napoletani restano competitivi rispetto a Roma, Milano e alle principali città europee affacciate sul Mediterraneo.</p>
      <p>Per chi investe: il rendimento di un affitto va calcolato sul singolo immobile, con i costi, le tasse e le regole sugli affitti brevi.</p>

      <h3>Ottieni una valutazione precisa</h3>
      <p>I dati medi sono utili come orientamento, ma il valore reale di un immobile dipende da decine di variabili specifiche. HUB offre valutazioni gratuite basate su dati reali di vendita nella stessa zona e nello stesso periodo.</p>
    `
  },
  {
    slug: "valutazione-immobile-napoli",
    metaTitle: "Come si Valuta un Immobile a Napoli | FondoCasa Hub",
    metaDescription: "Comparativo di mercato, stato dell'immobile e altri criteri: scopri come viene calcolato il valore di una casa a Napoli con la guida di FondoCasa Hub.",
    title: "Come si valuta un immobile a Napoli: metodi e criteri professionali",
    excerpt: "Scopri come viene calcolato il valore di una casa a Napoli: comparativo di mercato, stato dell'immobile, piano, esposizione e tutti i fattori che incidono sul prezzo.",
    date: "2026-05-12",
    category: "Consigli Pratici",
    readTime: "8 min",
    content: `
      <h2>Come si calcola il valore di una casa a Napoli</h2>
      <p>La domanda più comune che riceviamo da chi vuole vendere o comprare casa a Napoli è: "quanto vale questo immobile?" La risposta non è mai semplice, perché il valore dipende da molteplici fattori che solo chi conosce bene il mercato locale sa pesare correttamente.</p>

      <h3>Il metodo comparativo di mercato (CMA)</h3>
      <p>Il metodo più affidabile è il <strong>Comparative Market Analysis</strong>: confronto con immobili simili venduti nella stessa zona negli ultimi 6-12 mesi. Non annunci di vendita (che possono essere gonfiati), ma prezzi reali di transazioni concluse.</p>

      <h3>I fattori che incidono sul valore</h3>
      <ul>
        <li><strong>Zona e microzona:</strong> a parità di piano e metratura, due appartamenti nello stesso quartiere possono valere il 20-40% di differenza in base alla via specifica</li>
        <li><strong>Piano:</strong> al Vomero un piano alto con vista vale il 15-25% in più rispetto al piano basso senza affaccio</li>
        <li><strong>Esposizione e luminosità:</strong> gli appartamenti esposti a sud e luminosi valgono mediamente il 10-15% in più</li>
        <li><strong>Stato conservativo:</strong> un immobile ristrutturato ottimamente vale il 30-40% più di uno da ristrutturare nelle stesse condizioni strutturali</li>
        <li><strong>Efficienza energetica (classe APE):</strong> dal 2024 la classe energetica incide sempre di più sulle trattative; una classe A o B può valere 5-10% in più rispetto alla stessa unità in classe F o G</li>
        <li><strong>Regolarità urbanistica e catastale:</strong> un immobile con difformità documentali vale meno e si vende più lentamente</li>
        <li><strong>Dotazioni condominiali:</strong> ascensore, portineria, posto auto, terrazzo condominiale</li>
      </ul>

      <h3>L'errore più comune: basarsi sui prezzi degli annunci</h3>
      <p>Gli annunci pubblicati sui portali riflettono il <em>prezzo richiesto</em>, non quello di vendita. In media, in Italia, lo scarto tra prezzo richiesto e prezzo di vendita è del 10-20%. A Napoli, nelle zone più liquide come il Vomero, lo scarto è più contenuto (5-12%), mentre in zone con meno transazioni può essere superiore.</p>

      <h3>La valutazione gratuita di HUB</h3>
      <p>HUB offre valutazioni gratuite e senza impegno per immobili a Napoli. La valutazione viene elaborata dai nostri agenti con accesso ai dati reali di vendita del quartiere, non da algoritmi automatici. Contattaci per ricevere una stima precisa entro 24 ore lavorative.</p>
    `
  },
  {
    slug: "acquisto-prima-casa-napoli-guida",
    metaTitle: "Comprare la Prima Casa a Napoli: Guida 2026 | FondoCasa Hub",
    metaDescription: "Dalla ricerca al rogito: tutto quello che devi sapere per comprare la prima casa a Napoli. La guida passo dopo passo di FondoCasa Hub per non sbagliare.",
    title: "Acquistare la prima casa a Napoli: guida passo dopo passo per il 2026",
    excerpt: "Dalla ricerca al rogito: tutto quello che devi sapere per comprare casa a Napoli per la prima volta. Agevolazioni, mutuo, documenti e consigli pratici di HUB.",
    date: "2026-05-05",
    category: "Comprare Casa",
    readTime: "10 min",
    content: `
      <h2>Comprare la prima casa a Napoli nel 2026: guida completa</h2>
      <p>Acquistare la prima casa è uno dei momenti più importanti della vita. A Napoli, con le sue particolarità di mercato, è ancora più importante essere preparati. Ecco la guida completa di HUB per chi acquista per la prima volta.</p>

      <h3>Step 1: definisci il budget reale</h3>
      <p>Prima di cercare casa, calcola il budget effettivo considerando:</p>
      <ul>
        <li>Risparmio disponibile per l'anticipo (le banche finanziano solitamente l'80% del valore)</li>
        <li>Rata mensile sostenibile (non più del 30-35% del reddito netto)</li>
        <li>Spese accessorie: imposta di registro, notaio, agenzia, trasloco, eventuali lavori</li>
      </ul>
      <p>Con WeUnit, il ramo creditizio di HUB, puoi ottenere una pre-analisi gratuita della tua capacità di mutuo prima ancora di iniziare a cercare casa.</p>

      <h3>Step 2: scegli il quartiere giusto</h3>
      <p>Napoli è una città di quartieri: la scelta della zona deve bilanciare qualità della vita, servizi, collegamenti e budget. I quartieri più richiesti (Vomero, Chiaia, Posillipo) hanno prezzi più alti ma maggiore liquidità del mercato; zone come Fuorigrotta o Arenella offrono prezzi più accessibili con buoni servizi.</p>

      <h3>Step 3: la ricerca dell'immobile</h3>
      <p>Usa più canali: portali immobiliari, agenzie locali con mandati in esclusiva, e il passaparola. Un'agenzia immobiliare con conoscenza profonda della zona, come HUB al Vomero, ha spesso accesso a immobili non ancora pubblicati.</p>

      <h3>Step 4: proposta d'acquisto e trattativa</h3>
      <p>Una volta trovata la casa giusta, si presenta una proposta d'acquisto scritta con caparra confirmatoria. Attenzione: verifica sempre la documentazione dell'immobile prima di versare qualsiasi cifra.</p>

      <h3>Step 5: verifiche documentali essenziali</h3>
      <ul>
        <li>Conformità catastale (planimetria = stato reale)</li>
        <li>Conformità urbanistica (nessun abuso edilizio)</li>
        <li>Assenza di ipoteche o pignoramenti (visura ipotecaria)</li>
        <li>Situazione condominiale (eventuali morosità del venditore)</li>
        <li>APE aggiornato</li>
      </ul>

      <h3>Step 6: compromesso e rogito</h3>
      <p>Il compromesso (contratto preliminare) è un passo vincolante: dopo la firma, in caso di recesso del venditore, si ha diritto al doppio della caparra. Al rogito (atto definitivo dal notaio) si completa il trasferimento di proprietà.</p>

      <h3>Le agevolazioni prima casa 2026</h3>
      <ul>
        <li>Imposta di registro al 2% (invece del 9%) sul valore catastale</li>
        <li>IVA al 4% se si acquista dal costruttore</li>
        <li>Garanzia CONSAP per under 36 (garanzia statale all'80% del mutuo)</li>
        <li>Detrazione interessi mutuo fino a 4.000€/anno in dichiarazione dei redditi</li>
      </ul>

      <h3>HUB: un unico punto per tutto il percorso</h3>
      <p>Con HUB trovi la casa, verifichi i documenti, ottieni il mutuo con WeUnit e assicuri l'immobile con Henia. Un percorso completo, senza sorprese, in un unico punto di riferimento a Napoli.</p>
    `
  },
  {
    slug: "mutuo-prima-casa-napoli",
    metaTitle: "Mutuo Prima Casa a Napoli: la Guida | FondoCasa Hub",
    metaDescription: "Tassi, requisiti e documenti per ottenere il mutuo prima casa a Napoli. La guida aggiornata di WeUnit e FondoCasa Hub per scegliere la banca giusta.",
    title: "Mutuo prima casa a Napoli 2026: tutto quello che devi sapere",
    excerpt: "Tassi, requisiti, documenti e consigli per ottenere il mutuo prima casa a Napoli. La guida aggiornata a novembre 2026 di WeUnit (HUB).",
    date: "2025-05-08",
    dateModified: "2026-11-08",
    category: "Mutui",
    readTime: "7 min",
    content: `
      <h2>Mutuo prima casa a Napoli nel 2026</h2>
      <p>Ottenere un mutuo per comprare la prima casa a Napoli è più semplice se si sa da dove partire. Nel 2026 la BCE ha alzato i tassi due volte, a giugno e a settembre, e a ottobre li ha lasciati fermi al 2,50%: le offerte restano accessibili, ma confrontarle bene fa la differenza sulla rata.</p>

      <h3>Requisiti per il mutuo prima casa</h3>
      <ul>
        <li>Non essere proprietario di altri immobili (o averne uno inagibile)</li>
        <li>Reddito dimostrabile e stabile</li>
        <li>Rata non superiore al 30-35% del reddito mensile netto</li>
        <li>Immobile da adibire ad abitazione principale</li>
      </ul>

      <h3>Agevolazioni prima casa 2026</h3>
      <p>Per la prima casa esistono importanti agevolazioni fiscali:</p>
      <ul>
        <li><strong>Imposta di registro agevolata:</strong> 2% invece del 9% sul valore catastale</li>
        <li><strong>IVA ridotta:</strong> 4% per acquisti da costruttore</li>
        <li><strong>Garanzia CONSAP:</strong> per under 36 con ISEE fino a 40.000€, garanzia statale all'80% del mutuo</li>
      </ul>

      <h3>Quanto vale il tuo mutuo?</h3>
      <p>Con un reddito netto di 2.000€/mese, una rata sostenibile si aggira sui 600-700€. Questo corrisponde a un mutuo di circa 130.000-150.000€ a 25 anni ai tassi attuali.</p>

      <h3>WeUnit: il mediatore creditizio di HUB</h3>
      <p>WeUnit confronta le offerte di oltre 20 banche per trovare il mutuo più adatto alla tua situazione. La consulenza è gratuita e la pratica viene seguita fino all'erogazione.</p>
    `
  },
  {
    slug: "migliori-quartieri-abitare-napoli",
    metaTitle: "Migliori Quartieri dove Abitare a Napoli | FondoCasa Hub",
    metaDescription: "Vomero, Posillipo, Chiaia o Centro Storico? Confronto tra i quartieri di Napoli per qualità della vita. Scopri quale scegliere con la guida di FondoCasa Hub.",
    title: "Migliori quartieri dove abitare a Napoli nel 2026",
    excerpt: "Vomero, Posillipo, Chiaia, Centro Storico: confronto tra i quartieri di Napoli per qualità della vita, prezzi e servizi. Guida completa di HUB.",
    date: "2025-04-28",
    dateModified: PZ.posillipo[0].rilevato,
    category: "Mercato Immobiliare",
    readTime: "10 min",
    content: `
      <h2>I migliori quartieri di Napoli per vivere nel 2026</h2>
      <p>Napoli è una città di quartieri, ognuno con la sua identità, i suoi prezzi e la sua qualità della vita. Scegliere dove abitare è una decisione fondamentale che dipende da molti fattori: budget, stile di vita, vicinanza al lavoro e ai servizi.</p>

      <h3>Vomero: il quartiere più richiesto</h3>
      <p>Il Vomero è il quartiere residenziale per eccellenza di Napoli: alto sul mare, con aria fresca, ottimi collegamenti (funicolare e metro) e una vasta offerta di negozi e ristoranti. Sul venduto: ${PZ.vomero.map(rigaEmq).join("; ")} (${fonteEmq()}).</p>

      <h3>Posillipo: lusso e vista mare</h3>
      <p>Il quartiere più esclusivo di Napoli. Case con vista sul Golfo, ville panoramiche e residenze di pregio. Sul venduto degli appartamenti: ${PZ.posillipo.map(rigaEmq).join("; ")} (${fonteEmq(PZ.posillipo[0].rilevato)}). Le ville si valutano caso per caso.</p>

      <h3>Chiaia: eleganza e vivibilità</h3>
      <p>Chiaia è il quartiere più elegante di Napoli, con la Riviera e i negozi di lusso. Molto richiesto da giovani professionisti e famiglie. Sul venduto: ${PZ.chiaia.map(rigaEmq).join("; ")} (${fonteEmq(PZ.chiaia[0].rilevato)}).</p>

      <h3>Centro Storico: opportunità e cultura</h3>
      <p>Per chi ama la vita urbana intensa e non disdegna la ristrutturazione, il Centro Storico UNESCO offre opportunità interessanti a prezzi più accessibili. Sul venduto: ${PZ["centro-storico"].map(rigaEmq).join("; ")} (${fonteEmq()}), a seconda delle condizioni.</p>

      <h3>Fuorigrotta e Bagnoli: qualità a prezzi contenuti</h3>
      <p>Zone in evoluzione, con buoni collegamenti (metro linea 6) e progetti di riqualificazione in corso. A Fuorigrotta, sul venduto: ${PZ.fuorigrotta.map(rigaEmq).join("; ")} (${fonteEmq()}).</p>
      <p><small>Le fasce sono la metà centrale delle compravendite di appartamenti intorno alla strada indicata. Sono valori indicativi: non sostituiscono la valutazione del singolo immobile e non sono una promessa di prezzo.</small></p>

      <h3>Come scegliere il quartiere giusto?</h3>
      <p>HUB offre una consulenza gratuita per orientarti nella scelta del quartiere più adatto alle tue esigenze e al tuo budget. Contattaci per parlare con un consulente esperto del mercato napoletano.</p>
    `
  },
  {
    slug: "vendere-casa-senza-agenzia-napoli",
    metaTitle: "Vendere Casa senza Agenzia a Napoli | FondoCasa Hub",
    metaDescription: "Vendita privata o tramite agenzia? Costi, rischi e opportunità per chi vuole vendere casa a Napoli senza intermediari. Leggi l'analisi di FondoCasa Hub.",
    title: "Vendere casa senza agenzia a Napoli: conviene davvero?",
    excerpt: "Analisi costi-benefici della vendita privata vs agenzia a Napoli. Rischi, opportunità e tutto quello che devi sapere prima di decidere.",
    date: "2025-04-15",
    category: "Consigli Pratici",
    readTime: "9 min",
    content: `
      <h2>Vendere casa da soli a Napoli: è davvero conveniente?</h2>
      <p>Sempre più proprietari si chiedono se ha senso affidarsi a un'agenzia immobiliare o vendere direttamente. La risposta non è semplice e dipende da molti fattori.</p>

      <h3>I rischi della vendita privata</h3>
      <ul>
        <li><strong>Prezzo sbagliato:</strong> senza dati di mercato reali, il rischio di sovrastimare (e bloccare la vendita) o sottostimare (e perdere soldi) è alto</li>
        <li><strong>Problemi documentali:</strong> difformità catastali, ipoteche, mancanza di APE: se vengono fuori dopo il compromesso, possono bloccare o annullare la vendita</li>
        <li><strong>Acquirenti non qualificati:</strong> chi non ha un mutuo approvato può bloccarti per mesi</li>
        <li><strong>Trappole contrattuali:</strong> un compromesso mal redatto può costare molto caro</li>
        <li><strong>Tempo e stress:</strong> gestire visite, trattative e burocrazia richiede tempo e competenze specifiche</li>
      </ul>

      <h3>Quanto costa un'agenzia immobiliare?</h3>
      <p>Le provvigioni tipiche a Napoli variano tra il 2% e il 4% sul prezzo di vendita per parte (venditore e acquirente). Su un immobile da 200.000€, la provvigione è di 4.000-8.000€ per il venditore.</p>

      <h3>Cosa ottieni con un'agenzia professionale?</h3>
      <ul>
        <li>Valutazione precisa basata su dati reali</li>
        <li>Due diligence documentale preventiva</li>
        <li>Marketing professionale (foto, portali, social)</li>
        <li>Qualificazione degli acquirenti</li>
        <li>Negoziazione professionale</li>
        <li>Assistenza legale e notarile</li>
      </ul>

      <h3>Zero Vincoli 60 di HUB</h3>
      <p><a href="/zero-vincoli-60">Zero Vincoli 60</a> è riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei. Affidi l'incarico in esclusiva e, al termine dei 60 giorni dalla pubblicazione dell'annuncio, se non sei soddisfatto del servizio o se non abbiamo svolto tutte le attività previste dal contratto, puoi recedere senza penali e senza costi. Non è una garanzia di vendita in 60 giorni.</p>

      <h3>Conclusione</h3>
      <p>La vendita privata può sembrare conveniente sulla carta, ma i rischi e il tempo richiesto spesso superano il risparmio sulla provvigione. Con HUB hai la certezza di un metodo applicato per intero, come da capitolato, e la tranquillità di un servizio professionale.</p>
      <div style="background:#0A1628;color:#F5EFE4;border-radius:16px;padding:24px;margin:36px 0 8px">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#C9A15A;font-weight:600">Gratis, in PDF</p>
        <p style="margin:0 0 8px;font-size:20px;font-weight:700;line-height:1.3;color:#F5EFE4">Vuoi provarci da solo? Scarica la lista completa per vendere casa a Napoli</p>
        <p style="margin:0 0 16px;color:#F5EFE4;opacity:.85">Sette cose in ordine, dalla planimetria al rogito: 39 controlli da spuntare e le domande da fare a chi chiama.</p>
        <a href="/vendo?utm_source=sito&amp;utm_medium=riquadro&amp;utm_campaign=regalo-vendo&amp;utm_content=blog-vendere-casa-senza-agenzia-napoli" style="display:inline-block;background:#C9A15A;color:#0A1628;padding:12px 22px;border-radius:999px;font-weight:700;text-decoration:none">Scarica la lista</a>
      </div>
    `
  }
];

export default function BlogPage({ navigate, colors, initialSlug = null }) {
  const { NAVY, NAVY_DEEP, GOLD, GOLD_BRIGHT, CREAM } = colors;
  const [selectedArticle, setSelectedArticle] = useState(initialSlug);

  // Ogni articolo ha il suo URL (/blog/<slug>): i link sono <a href> veri,
  // il click normale resta navigazione interna e aggiorna la barra degli indirizzi.
  const isClickNormale = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  const apriArticolo = (e, slug) => {
    if (e && !isClickNormale(e)) return;
    if (e) e.preventDefault();
    setSelectedArticle(slug);
    const url = slug ? `/blog/${slug}` : '/blog';
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== url) window.history.pushState({ page: 'blog' }, '', url);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };
  useEffect(() => {
    // Indietro/avanti del browser tra /blog e /blog/<slug>
    const onPop = () => {
      const path = window.location.pathname;
      if (path.startsWith('/blog/')) setSelectedArticle(path.replace('/blog/', '').replace(/\/$/, ''));
      else if (path === '/blog') setSelectedArticle(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const AUTORE = AUTORE_PERSONA;

  const articoloCorrente = ARTICLES.find((a) => a.slug === selectedArticle);

  // Meta tag della pagina: ogni articolo ha titolo, description e canonical propri
  // (gli stessi dell'HTML statico di scripts/postbuild.js). updateMeta() di App.jsx
  // non tocca il blog: con il canonical su /blog Google ignorerebbe gli articoli.
  useEffect(() => {
    const title = articoloCorrente ? (articoloCorrente.metaTitle || articoloCorrente.title) : BLOG_META.title;
    const desc = articoloCorrente ? (articoloCorrente.metaDescription || articoloCorrente.excerpt) : BLOG_META.desc;
    const url = `https://www.fondocasahub.com/blog${articoloCorrente ? `/${articoloCorrente.slug}` : ''}`;
    const imposta = (sel, attr, val) => {
      const el = document.querySelector(sel);
      if (el) el.setAttribute(attr, val);
    };
    document.title = title;
    imposta('meta[name="description"]', 'content', desc);
    imposta('meta[property="og:title"]', 'content', title);
    imposta('meta[property="og:description"]', 'content', desc);
    imposta('link[rel="canonical"]', 'href', url);
    imposta('meta[property="og:url"]', 'content', url);
  }, [articoloCorrente]);
  const schema = articoloCorrente
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": articoloCorrente.title,
        "description": articoloCorrente.excerpt,
        "datePublished": articoloCorrente.publishedAt || articoloCorrente.date,
        "dateModified": articoloCorrente.dateModified || articoloCorrente.publishedAt || articoloCorrente.date,
        "author": AUTORE,
        "publisher": ORG_AUTORE,
        "mainEntityOfPage": `https://www.fondocasahub.com/blog/${articoloCorrente.slug}`,
        "articleSection": articoloCorrente.category,
        ...(articoloCorrente.image && { "image": articoloCorrente.image }),
        ...(articoloCorrente.keywords && { "keywords": articoloCorrente.keywords }),
        ...(articoloCorrente.luoghi && {
          "contentLocation": articoloCorrente.luoghi.map((l) => ({ "@type": "Place", "name": l })),
        }),
        ...(articoloCorrente.fonti && {
          "citation": articoloCorrente.fonti.map((f) => ({ "@type": "CreativeWork", "name": f.titolo, "url": f.url })),
        }),
        "inLanguage": "it-IT",
      }
    : {
        "@context": "https://schema.org",
        "@type": "Blog",
        "name": "Blog Immobiliare HUB Napoli",
        "description": "Articoli e guide pratiche sul mercato immobiliare di Napoli: vendere casa, mutui, quartieri e molto altro.",
        "url": "https://www.fondocasahub.com/blog",
        "publisher": ORG_AUTORE,
        "blogPost": ARTICLES.map((a) => ({
          "@type": "BlogPosting",
          "headline": a.title,
          "description": a.excerpt,
          "datePublished": a.publishedAt || a.date,
          "author": AUTORE,
          "url": `https://www.fondocasahub.com/blog/${a.slug}`,
        })),
      };

  // Domande frequenti dell'articolo (facoltative): sezione visibile + FAQPage JSON-LD
  const faqSchema = articoloCorrente && articoloCorrente.faq && articoloCorrente.faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": articoloCorrente.faq.map((f) => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": f.a.replace(/<[^>]+>/g, "") },
        })),
      }
    : null;

  if (selectedArticle) {
    const art = ARTICLES.find(a => a.slug === selectedArticle);
    return (
      <div style={{ background: CREAM, color: NAVY, fontFamily: "'Jost', sans-serif", paddingTop: 80 }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        {faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
          />
        )}
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "64px 32px" }}>
          <a
            href="/blog"
            onClick={(e) => apriArticolo(e, null)}
            style={{ background: "none", border: "none", color: GOLD, cursor: "pointer", fontSize: 14, letterSpacing: 1, fontWeight: 600, marginBottom: 32, display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}
          >
            ← Torna al blog
          </a>
          <div style={{ fontSize: 12, letterSpacing: 2, color: GOLD, textTransform: "uppercase", fontWeight: 600, marginBottom: 8 }}>{art.category} · {art.readTime} di lettura</div>
          <h1 style={{ fontSize: "clamp(1.6rem,4vw,2.4rem)", fontWeight: 700, color: NAVY, lineHeight: 1.3, marginBottom: 16 }}>{art.title}</h1>
          {art.image && (
            <img src={art.image.replace("https://www.fondocasahub.com", "")} alt={art.imageAlt} width="1200" height="630" style={{ width: "100%", height: "auto", borderRadius: 4, marginBottom: 24, display: "block" }} />
          )}
          <div style={{ fontSize: 13, color: "rgba(10,31,61,0.5)", marginBottom: 40 }}>
            Di <a href="/chi-siamo" onClick={(e) => { e.preventDefault(); navigate('chi-siamo'); }} style={{ color: "inherit", textDecoration: "underline" }}>Nicola Nigido</a>
            {" · "}{art.dateModified ? 'Aggiornato il' : 'Pubblicato il'} {new Date(art.dateModified || art.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })} · HUB Napoli
          </div>
          <div
            style={{ fontSize: 16, lineHeight: 1.9, color: NAVY }}
            dangerouslySetInnerHTML={{ __html: art.content
              .replace(/<h2>/g, `<h2 style="font-size:1.5rem;font-weight:700;color:${NAVY};margin:40px 0 16px">`)
              .replace(/<h3>/g, `<h3 style="font-size:1.15rem;font-weight:700;color:${NAVY};margin:32px 0 12px">`)
              .replace(/<ul>/g, `<ul style="padding-left:24px;margin-bottom:20px">`)
              .replace(/<ol>/g, `<ol style="padding-left:24px;margin-bottom:20px">`)
              .replace(/<li>/g, `<li style="margin-bottom:8px">`)
              .replace(/<p>/g, `<p style="margin-bottom:20px">`)
              .replace(/<a href=/g, `<a style="color:${GOLD};font-weight:600;text-decoration:underline" href=`)
            }}
          />
          {art.faq && art.faq.length > 0 && (
            <section style={{ marginTop: 48 }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: NAVY, margin: "0 0 16px" }}>Domande frequenti</h2>
              {art.faq.map((f, i) => (
                <div key={i} style={{ borderTop: "1px solid rgba(10,31,61,0.12)", padding: "16px 0" }}>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: NAVY, margin: "0 0 8px" }}>{f.q}</h3>
                  <p style={{ fontSize: 16, lineHeight: 1.8, color: NAVY, margin: 0 }} dangerouslySetInnerHTML={{ __html: f.a }} />
                </div>
              ))}
            </section>
          )}
          {art.fonti && art.fonti.length > 0 && (
            <section style={{ marginTop: 40, fontSize: 14, lineHeight: 1.7, color: "rgba(10,31,61,0.7)" }}>
              <div style={{ fontSize: 12, letterSpacing: 2, color: GOLD, textTransform: "uppercase", fontWeight: 600, marginBottom: 8 }}>Fonti</div>
              <ul style={{ paddingLeft: 20, margin: 0 }}>
                {art.fonti.map((f, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>
                    <a href={f.url} target="_blank" rel="noopener" style={{ color: "inherit", textDecoration: "underline" }}>{f.titolo}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div style={{ marginTop: 48, padding: 32, background: NAVY_DEEP, borderRadius: 4, color: CREAM, textAlign: "center" }}>
            <div style={{ fontSize: 12, letterSpacing: 2, color: GOLD, textTransform: "uppercase", fontWeight: 600, marginBottom: 12 }}>Hai bisogno di una consulenza?</div>
            <p style={{ marginBottom: 24, opacity: 0.85 }}>HUB offre consulenze gratuite per vendere, comprare o trovare il mutuo giusto a Napoli.</p>
            <NavLink to="comincia" navigate={navigate} style={{ display: "inline-block", background: GOLD, color: NAVY, border: "none", padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>
              Consulenza gratuita
            </NavLink>
          </div>
          {/* Altri articoli: i 3 successivi nell'elenco (circolare), così ogni
              articolo riceve link interni anche dagli altri articoli. */}
          <nav aria-label="Altri articoli del blog" style={{ marginTop: 48 }}>
            <div style={{ fontSize: 12, letterSpacing: 2, color: GOLD, textTransform: "uppercase", fontWeight: 600, marginBottom: 16 }}>Altri articoli</div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {(() => {
                const i = ARTICLES.findIndex(a => a.slug === art.slug);
                return [1, 2, 3].map(k => ARTICLES[(i + k) % ARTICLES.length]).filter(a => a.slug !== art.slug);
              })().map(a => (
                <li key={a.slug} style={{ borderBottom: "1px solid rgba(10,31,61,0.1)", padding: "12px 0" }}>
                  <a href={`/blog/${a.slug}`} onClick={(e) => apriArticolo(e, a.slug)} style={{ color: NAVY, fontWeight: 600, textDecoration: "none", fontSize: 16, lineHeight: 1.4 }}>{a.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: CREAM, color: NAVY, fontFamily: "'Jost', sans-serif", paddingTop: 80 }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      {/* Hero */}
      <section style={{ background: NAVY_DEEP, color: CREAM, padding: "64px 32px 56px", textAlign: "center" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, textTransform: "uppercase", marginBottom: 16, fontWeight: 600 }}>Blog Immobiliare</div>
          <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.8rem)", fontWeight: 700, lineHeight: 1.2, marginBottom: 16 }}>
            Guide pratiche sul mercato<br />
            <span style={{ color: GOLD }}>immobiliare di Napoli</span>
          </h1>
          <p style={{ fontSize: 17, opacity: 0.8, lineHeight: 1.7 }}>
            Articoli, consigli e analisi di mercato da chi vive il settore immobiliare napoletano ogni giorno.
          </p>
        </div>
      </section>

      {/* Articles grid */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "64px 32px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 32 }}>
          {ARTICLES.map(art => (
            <article
              key={art.slug}
              onClick={(e) => apriArticolo(e, art.slug)}
              style={{
                background: "#fff",
                borderRadius: 4,
                overflow: "hidden",
                cursor: "pointer",
                boxShadow: "0 2px 16px rgba(10,31,61,0.08)",
                transition: "transform 0.2s, box-shadow 0.2s",
                border: `1px solid rgba(10,31,61,0.06)`
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(10,31,61,0.14)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 16px rgba(10,31,61,0.08)"; }}
            >
              <div style={{ background: NAVY_DEEP, height: 6 }} />
              <div style={{ padding: "28px 28px 32px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <span style={{ fontSize: 11, letterSpacing: 1.5, color: GOLD, textTransform: "uppercase", fontWeight: 600 }}>{art.category}</span>
                  <span style={{ fontSize: 12, color: "rgba(10,31,61,0.45)" }}>{art.readTime}</span>
                </div>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: NAVY, lineHeight: 1.4, marginBottom: 12 }}>
                  <a href={`/blog/${art.slug}`} onClick={(e) => { e.stopPropagation(); apriArticolo(e, art.slug); }} style={{ color: "inherit", textDecoration: "none" }}>{art.title}</a>
                </h2>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: "rgba(10,31,61,0.7)", marginBottom: 20 }}>{art.excerpt}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: "rgba(10,31,61,0.45)" }}>
                    {new Date(art.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  <a href={`/blog/${art.slug}`} onClick={(e) => { e.stopPropagation(); apriArticolo(e, art.slug); }} aria-label={`Leggi: ${art.title}`} style={{ fontSize: 13, color: GOLD, fontWeight: 600, textDecoration: "none" }}>Leggi →</a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* CTA */}
        <div style={{ marginTop: 64, textAlign: "center", padding: 48, background: NAVY_DEEP, borderRadius: 4, color: CREAM }}>
          <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, textTransform: "uppercase", fontWeight: 600, marginBottom: 16 }}>Hai una domanda?</div>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: 16, lineHeight: 1.3 }}>Parla con un consulente HUB Napoli</h2>
          <p style={{ opacity: 0.8, marginBottom: 32, maxWidth: 500, margin: "0 auto 32px" }}>Ogni situazione è unica. I nostri consulenti rispondono alle tue domande gratuitamente, senza impegno.</p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <NavLink to="comincia" navigate={navigate} style={{ display: "inline-block", background: GOLD, color: NAVY, border: "none", padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>Consulenza gratuita</NavLink>
            <NavLink to="contatti" navigate={navigate} style={{ display: "inline-block", background: "transparent", color: CREAM, border: `2px solid rgba(255,255,255,0.3)`, padding: "14px 32px", fontWeight: 700, cursor: "pointer", borderRadius: 3, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>Contattaci</NavLink>
          </div>
        </div>
      </section>
    </div>
  );
}
