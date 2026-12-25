import re, base64, sys, html
sys.path.insert(0, '/home/claude/n10')
from contenuti import *

REPO = '/home/claude/hub-website'
src = open(f'{REPO}/public/hub24/2026-12-20.html', encoding='utf-8').read()

def between(s, a, b):
    i = s.index(a); j = s.index(b, i)
    return i, j

# immagini riusate
nat_i, nat_j = between(src, '<!-- natale:inizio -->', '<!-- natale:fine -->')
nat = src[nat_i:nat_j]
imgs = re.findall(r'<img src="(data:[^"]+)"[^>]*alt="([^"]*)"', nat)
IMG_GOLFO, IMG_HUB, IMG_PIEDINO = imgs[0][0], imgs[1][0], imgs[2][0]
cos_i, cos_j = between(src, '<!-- costruttori:inizio -->', '<!-- costruttori:fine -->')
cos = src[cos_i:cos_j]
cimgs = re.findall(r'<img src="(data:[^"]+)"[^>]*alt="([^"]*)"', cos)
IMG_OGGI = [u for u, a in cimgs if 'ponteggi' in a][0]
IMG_SARA = [u for u, a in cimgs if 'render' in a][0]
LOGO_DEV = 'data:image/png;base64,' + base64.b64encode(open(f'{REPO}/public/images/logo-hub-development.png', 'rb').read()).decode()

s = src
# titolo e meta
s = re.sub(r'<title>.*?</title>', '<title>HUB 24 · n. 10 · Speciale fine anno · 27 dicembre 2026</title>', s, flags=re.S)
s = re.sub(r'(<meta name="description" content=")[^"]*(")', r'\1Speciale fine anno: il 2026 di tassi, mutui e prezzi, cosa cambia per la casa con la Manovra 2027, Napoli quartiere per quartiere, le recensioni dell\'anno e HUB Development.\2', s)
for prop in ['og:title', 'twitter:title']:
    s = re.sub(r'(<meta (?:property|name)="%s" content=")[^"]*(")' % prop, r'\1HUB 24 n. 10 · Speciale fine anno\2', s)
s = s.replace('2026-12-20-og.jpg', '2026-12-27-og.jpg').replace('/hub24/2026-12-20', '/hub24/2026-12-27')

# testata
s = re.sub(r'<div class="mast-top">.*?</div>', f'<div class="mast-top">{MAST_TOP}</div>', s, count=1, flags=re.S)
s = re.sub(r'<div class="dateline">.*?</div>', f'<div class="dateline">{DATELINE}</div>', s, count=1, flags=re.S)
s = re.sub(r'(<nav class="nav"[^>]*>\s*<div class="wrap">)<ul>.*?</ul>', lambda m: m.group(1) + NAV, s, count=1, flags=re.S)
s = re.sub(r'<div class="ticker".*?</div>\s*</div>\s*\n</div>', TICKER + '\n</div>', s, count=1, flags=re.S)

BODY_SECTIONS=None
# ---------- pagine intere dopo </main> ----------
FULL_CSS_BASE = 'height:1450px;padding:0;margin:0;break-before:page;break-after:page;break-inside:avoid'

auguri = f'''<!-- auguri:inizio -->
<section class="wrap nat" id="auguri" aria-label="Auguri di buon anno">
<style>
.nat{{padding-block:22px 6px;break-before:page;break-inside:avoid}}
.nat-box{{background:var(--navy,#0A1628);color:#FCFDFD;border:3px solid #C9A84C;outline:1px solid #C9A84C;outline-offset:4px;margin:6px 5px 0;overflow:hidden}}
.nat-img{{position:relative;line-height:0}}
.nat-img img{{width:100%;height:auto;display:block}}
.nat-hub{{position:absolute;top:18px;left:20px;height:64px!important;width:auto!important}}
.nat-tit{{position:absolute;left:0;right:0;bottom:0;padding:60px 26px 18px;background:linear-gradient(transparent,rgba(10,22,40,.92));line-height:1.05}}
.nat-tit h2{{font-family:var(--f-display);font-weight:400;font-size:clamp(40px,7vw,72px);margin:0;color:#FCFDFD}}
.nat-tit h2 i{{color:#C9A84C}}
.nat-txt{{padding:22px 30px 8px}}
.nat-txt p{{font-family:var(--f-head);font-size:18px;line-height:1.55;margin:0 0 12px;max-width:none;color:rgba(252,253,253,.92)}}
.nat-firma{{font-family:var(--f-ui);font-size:15px;letter-spacing:.04em;color:#C9A84C;border-top:1px solid rgba(201,168,76,.5);padding-top:12px;margin-top:6px}}
.nat-pie{{text-align:center;padding:14px 20px 20px}}
.nat-pie img{{max-width:100%;width:560px;height:auto}}
@media screen and (min-width:900px), print{{
.nat{{{FULL_CSS_BASE}}}
.nat .adv-tag{{margin:0 0 6px}}
.nat-box{{height:calc(100% - 34px);display:flex;flex-direction:column}}
.nat-img{{flex:1 1 auto;min-height:0}}
.nat-img>img:first-child{{height:100%;object-fit:cover;object-position:72% 50%}}
.nat-tit h2{{font-size:86px}}
.nat-txt{{padding:26px 40px 6px}}.nat-txt p{{font-size:22px}}.nat-firma{{font-size:18px}}
.nat-pie img{{width:640px}}
}}
@media (max-width:640px){{.nat-txt{{padding:18px 16px 6px}}.nat-txt p{{font-size:16.5px}}.nat-hub{{height:46px!important}}}}
</style>
  <p class="adv-tag">Auguri</p>
  <div class="nat-box">
    <div class="nat-img"><img src="{IMG_GOLFO}" alt="Il Golfo di Napoli e il Vesuvio di notte, visti da una terrazza illuminata" width="1400" height="788"><img src="{IMG_HUB}" alt="HUB Immobiliare Creditizio Assicurativo" class="nat-hub">
      <div class="nat-tit"><h2>Buon <i>2027</i></h2></div></div>
    <div class="nat-txt">
      <p>Grazie a chi nel 2026 ci ha affidato la propria casa, un mutuo, una polizza, o anche solo una domanda. Ogni famiglia che abbiamo accompagnato è il motivo per cui ogni mattina apriamo lo Store di via Mascagni.</p>
      <p>Nel 2027 continueremo a fare quello che sappiamo fare: dire le cose come stanno, con i numeri veri del mercato, e restare accanto a voi fino al rogito e anche dopo.</p>
      <p>Vi auguriamo un anno sereno, pieno di salute e di progetti. Se tra questi c'è una casa nuova, noi ci siamo.</p>
      <p class="nat-firma">Nicola Nigido e tutto il team FC Punto Hub · FondoCasa Hub</p>
    </div>
    <div class="nat-pie"><img src="{IMG_PIEDINO}" alt="Fondocasa, WeUnit, Henia"></div>
  </div>
</section>
<!-- auguri:fine -->'''

stelle = '★★★★★'
cards = []
for nome, serv, testo in RECENSIONI:
    cards.append(f'<figure class="rv-card"><div class="rv-st" aria-label="5 stelle su 5">{stelle}</div><blockquote>“{html.escape(testo, quote=False)}”</blockquote><figcaption><b>{html.escape(nome)}</b><span>{serv} · Recensione Google</span></figcaption></figure>')

recensioni = f'''<!-- recensioni:inizio -->
<section class="wrap adv rv" id="recensioni" data-formato="pagina-intera" aria-label="Le recensioni dell'anno">
<style>
.rv{{padding-block:22px 6px;break-before:page;break-inside:avoid}}
.rv .adv-box{{padding:28px 30px 22px;display:flex;flex-direction:column}}
.rv-top{{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid rgba(201,168,76,.5);padding-bottom:14px;margin-bottom:16px}}
.rv-hub{{height:72px;width:auto}}
.rv-voto{{display:flex;align-items:center;gap:14px;font-family:var(--f-ui)}}
.rv-voto strong{{font-family:var(--f-display);font-weight:400;font-size:64px;line-height:1;color:#C9A84C}}
.rv-voto span{{font-size:14px;letter-spacing:.06em;line-height:1.35}}
.rv-voto em{{display:block;font-style:normal;color:#C9A84C;font-size:20px;letter-spacing:3px}}
.rv h2{{margin-bottom:8px}}
.rv-grid{{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:6px 0 4px}}
.rv-card{{margin:0;border:1px solid rgba(201,168,76,.55);border-left:4px solid #C9A84C;padding:14px 16px 12px;display:flex;flex-direction:column;gap:8px;break-inside:avoid}}
.rv-st{{color:#C9A84C;letter-spacing:3px;font-size:16px;line-height:1}}
.rv-card blockquote{{margin:0;font-family:var(--f-head);font-style:italic;font-size:15.5px;line-height:1.5;color:rgba(252,253,253,.93)}}
.rv-card figcaption{{margin-top:auto;font-family:var(--f-ui);font-size:13px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1px solid rgba(201,168,76,.3);padding-top:8px}}
.rv-card figcaption b{{color:#FCFDFD;font-size:14px}}
.rv-card figcaption span{{color:#C9A84C;letter-spacing:.04em}}
.rv-pie{{margin-top:14px;text-align:center}}
.rv-pie img{{max-width:100%;width:560px;height:auto}}
.rv .adv-legal{{margin-top:10px}}
@media screen and (min-width:900px), print{{
.rv{{{FULL_CSS_BASE}}}
.rv .adv-tag{{margin:0 0 6px}}
.rv .adv-box{{height:calc(100% - 34px);padding:30px 34px 22px}}
.rv h2{{font-size:56px}}.rv .adv-deck{{font-size:20px;margin-bottom:12px}}
.rv-grid{{flex:1 1 auto;grid-template-rows:repeat(4,1fr);gap:16px}}
.rv-card{{padding:16px 20px 12px}}
.rv-card blockquote{{font-size:17.5px}}
.rv .adv-cta strong{{font-size:21px}}.rv .adv-cta span{{font-size:15.5px}}
.rv-pie img{{width:640px}}
}}
@media (max-width:640px){{.rv .adv-box{{padding:20px 16px 16px}}.rv-grid{{grid-template-columns:1fr}}.rv-hub{{height:54px}}.rv-voto strong{{font-size:48px}}}}
</style>
  <p class="adv-tag">Speciale fine anno</p>
  <div class="adv-box">
    <div class="rv-top"><img src="{IMG_HUB}" alt="HUB Immobiliare Creditizio Assicurativo" class="rv-hub"><div class="rv-voto"><strong>4,9</strong><span><em>{stelle}</em>su 56 recensioni Google<br>al 25 dicembre 2026</span></div></div>
    <h2>Le recensioni <i>dell'anno</i></h2>
    <p class="adv-deck">Le parole di chi nel 2026 ha venduto, comprato casa o ottenuto un mutuo con noi. Testi originali pubblicati su Google; […] indica una parte omessa.</p>
    <div class="rv-grid">
      {''.join(cards)}
    </div>
    <div class="adv-cta"><strong>Leggi tutte le recensioni o lascia la tua</strong><span>Cerca "FC Punto Hub Napoli Vomero" su Google · fondocasahub.com</span></div>
    <div class="rv-pie"><img src="{IMG_PIEDINO}" alt="Fondocasa, WeUnit, Henia"></div>
  </div>
</section>
<!-- recensioni:fine -->'''

dev = f'''<!-- development:inizio -->
<section class="wrap adv cos" id="hub-development" data-formato="pagina-intera" aria-label="Messaggio pubblicitario HUB Development">
<style>
.cos{{break-before:page}}
.cos .adv-box{{padding:28px 30px 22px}}
.cos-top{{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid rgba(201,168,76,.5);padding-bottom:14px;margin-bottom:18px}}
.cos-hub{{height:72px;width:auto}}
.cos-dev{{height:84px;width:auto}}
.cos-pair{{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 18px}}
.cos-pair figure{{margin:0;position:relative;line-height:0}}
.cos-pair img{{width:100%;height:auto;display:block;border:1px solid rgba(201,168,76,.6)}}
.cos-pair figcaption{{position:absolute;left:8px;top:8px;line-height:1.2;font-family:var(--f-ui);font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;background:#0A1628;color:#C9A84C;padding:5px 9px}}
.cos-steps{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:6px}}
.cos-steps div{{border-top:3px solid #C9A84C;padding-top:10px}}
.cos-steps b{{font-family:var(--f-ui);font-size:16px;color:#C9A84C}}
.cos-steps p{{margin:6px 0 0;font-size:15px;color:rgba(252,253,253,.9);max-width:none}}
.cos-pie{{margin-top:16px;text-align:center}}
.cos-pie img{{max-width:100%;width:560px;height:auto}}
@media screen and (min-width:900px), print{{
.cos{{{FULL_CSS_BASE}}}
.cos .adv-tag{{margin:0 0 6px}}
.cos .adv-box{{height:calc(100% - 34px);display:flex;flex-direction:column;padding:30px 34px 22px}}
.cos h2{{font-size:54px}}.cos .adv-deck{{font-size:20px}}
.cos-pair{{flex:1 1 auto;min-height:0}}
.cos-pair figure,.cos-pair img{{height:100%}}.cos-pair img{{object-fit:cover}}
.cos-steps b{{font-size:18px}}.cos-steps p{{font-size:16px}}
.cos .adv-cta strong{{font-size:22px}}.cos .adv-cta span{{font-size:16px}}
.cos-pie img{{width:640px}}
}}
@media (max-width:640px){{.cos .adv-box{{padding:20px 16px 16px}}.cos-steps{{grid-template-columns:1fr}}.cos-hub{{height:54px}}.cos-dev{{height:60px}}}}
</style>
  <p class="adv-tag">Messaggio pubblicitario</p>
  <div class="adv-box">
    <div class="cos-top"><img src="{LOGO_DEV}" alt="HUB Development" class="cos-dev"><img src="{IMG_HUB}" alt="HUB Immobiliare Creditizio Assicurativo" class="cos-hub"></div>
    <h2>Il partner commerciale per la vendita <i>dei tuoi progetti immobiliari.</i></h2>
    <p class="adv-deck">HUB Development è la divisione di FondoCasa Hub dedicata a imprese edili, costruttori e sviluppatori. Segue la commercializzazione dell'intero cantiere, su tutto il territorio nazionale, con sede a Napoli.</p>
    <div class="cos-pair">
      <figure><img src="{IMG_OGGI}" alt="Edificio in costruzione con i ponteggi" width="700" height="473"><figcaption>Oggi</figcaption></figure>
      <figure><img src="{IMG_SARA}" alt="Lo stesso edificio finito, con terrazzi e parapetti in vetro, in un render" width="700" height="473"><figcaption>Come sarà</figcaption></figure>
    </div>
    <div class="cos-steps">
      <div><b>Analisi e prodotto</b><p>Analisi del progetto, del mercato e della concorrenza, piano di commercializzazione. Rendering, video, foto, brochure e schede delle singole unità.</p></div>
      <div><b>Marketing e vendita</b><p>Pagina del cantiere, campagne Meta e Google, portali immobiliari in posizione premium. Contatti qualificati, visite, trattative e proposte gestite dalla stessa squadra.</p></div>
      <div><b>Credito e controllo</b><p>Prequalifica mutuo degli acquirenti con WeUnit. Ogni lunedì ricevi i numeri; prezzi, testi e uscite partono solo dopo la tua approvazione.</p></div>
    </div>
    <div class="adv-cta"><strong>Presenta il tuo cantiere</strong><span>fondocasahub.com/costruttori · Tel. 081 18653202 · WhatsApp 392 457 9047</span></div>
    <p class="adv-legal">Immagini realizzate con l'intelligenza artificiale a scopo illustrativo: non ritraggono un cantiere reale. Le attività comprese nel singolo incarico sono elencate nel contratto.</p>
    <div class="cos-pie"><img src="{IMG_PIEDINO}" alt="Fondocasa, WeUnit, Henia"></div>
  </div>
</section>
<!-- development:fine -->'''

# fonti
fonti = '\n'.join(f'    <li><a href="{u}" target="_blank" rel="noopener">{html.escape(t, quote=False)}</a></li>' for u, t in FONTI)
fi = s.index('<footer'); fj = s.index('</footer>') + len('</footer>')
foot = s[fi:fj]
foot = re.sub(r'(<p><strong>Fonti della settimana</strong></p>\s*<ol>).*?(</ol>)', lambda m: m.group(1) + '\n' + fonti + '\n  ' + m.group(2), foot, count=1, flags=re.S)
foot = foot.replace('<p><strong>Fonti della settimana</strong></p>', '<p><strong>Fonti di questo numero</strong></p>').replace('<footer class="wrap">', '<footer class="fonti-n10">', 1)

bi = s.index('<header class="mast">'); be = s.index('</body>')
head_html = s[s.index('<header class="mast">'):s.index('</header>')+len('</header>')]
nav_html = s[s.index('<nav class="nav"'):s.index('</nav>')+len('</nav>')]
tick_html = TICKER

def foglio(inner, extra=''):
    return f'<div class="foglio{extra}">\n{inner}\n</div>'
fogli = [
  foglio(head_html + '\n' + nav_html + '\n<div class="wrap">' + tick_html + '\n' + PRIMA + '\n</div>', ' f1'),
  foglio('<div class="wrap">' + ECONOMIA + '\n' + DATE + '</div>'),
  foglio('<div class="wrap">' + FISCO + '</div>'),
  foglio('<div class="wrap">' + CREDITO + '\n' + MATTONE + '</div>'),
  foglio('<div class="wrap">' + NAPOLI + '\n' + TECH + '</div>'),
  foglio('<div class="wrap">' + AFFITTI + '\n' + GLOSSARIO + '\n' + foot + '</div>'),
]
corpo = '\n\n'.join(fogli) + '\n\n' + '\n\n'.join([auguri, HUB, recensioni, dev]) + '\n'
s = s[:bi] + corpo + s[be:]

FOGLIO_CSS = """<style>
footer.fonti-n10{padding:12px 0 0;border-top:3px double var(--ink);margin-top:auto}
footer.fonti-n10 ol{columns:3;column-gap:18px;font-size:11.5px;line-height:1.3;padding-left:18px;margin:6px 0 8px}
footer.fonti-n10 li{break-inside:avoid}
footer.fonti-n10 p{font-size:12px;margin:0 0 4px;max-width:none}
@media screen and (min-width:900px){
.foglio{height:1468px;display:flex;flex-direction:column;overflow:hidden;break-after:page;break-inside:avoid}
.foglio > .wrap{flex:1 1 auto;display:flex;flex-direction:column;width:100%;min-height:0}
.foglio section.page{flex:1 1 auto;display:flex;flex-direction:column;padding-block:18px 8px}
.foglio section.page:last-of-type{border-bottom:0}
.foglio section.page > .grid{flex:1 1 auto;align-content:stretch}
.foglio .grid > article,.foglio .grid > aside{display:flex;flex-direction:column;margin-bottom:12px}
.foglio .grid > article > .box:last-child,.foglio .grid > aside > .box:last-child,.foglio .grid > aside > .note:last-child{margin-top:auto}
.foglio section#affitti{flex-grow:0}
.hub-band{height:1450px;box-sizing:border-box;display:flex;flex-direction:column;break-before:page;break-after:page;overflow:hidden}
.hub-band > .wrap{flex:1 1 auto;display:flex;flex-direction:column;width:100%}
.hub-band .grid{flex:1 1 auto;align-content:stretch}
.hub-band .grid > article,.hub-band .grid > aside{display:flex;flex-direction:column}
.hub-band .grid > article > .box:last-child{margin-top:auto}
}
</style>"""
s = s.replace('</head>', FOGLIO_CSS + '\n</head>', 1)
open('/home/claude/n10/2026-12-27.html', 'w', encoding='utf-8').write(s)
print('ok', len(s))
