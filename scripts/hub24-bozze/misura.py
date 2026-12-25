import asyncio, sys, pathlib, importlib.util
spec = importlib.util.spec_from_file_location('pdf', '/home/claude/hub-website/scripts/hub24-pdf.py')
src = open('/home/claude/hub-website/scripts/hub24-pdf.py').read()
PRINT_CSS = src.split('PRINT_CSS = """')[1].split('"""')[0]
from playwright.async_api import async_playwright
JS = """() => {
 const out=[];
 document.querySelectorAll('.foglio').forEach((f,i)=>{
   const H=f.clientHeight;
   const clone=f.cloneNode(true); clone.style.height='auto'; clone.style.overflow='visible';
   clone.querySelectorAll('*').forEach(e=>{e.style.flexGrow='0'; e.style.alignContent='start'});
   clone.querySelectorAll('.box,.note').forEach(e=>{e.style.marginTop=''});
   f.parentNode.insertBefore(clone,f); const n=clone.offsetHeight; clone.remove();
   out.push([i+1,H,n,H-n]);
 });
 return out;}"""
async def main(f):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1039,"height":1600}, color_scheme="light")
        await pg.goto(pathlib.Path(f).resolve().as_uri(), wait_until="networkidle")
        await pg.add_style_tag(content=PRINT_CSS)
        await pg.emulate_media(media="screen", color_scheme="light")
        await pg.evaluate("document.fonts.ready")
        for r in await pg.evaluate(JS):
            print('foglio %d: altezza %d, contenuto %d, margine %d' % tuple(r))
        await b.close()
asyncio.run(main(sys.argv[1]))
