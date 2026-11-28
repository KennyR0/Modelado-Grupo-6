// Uso: node generar_pdf.js kanban.html salida.pdf   (requiere: npm i playwright)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [src, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.resolve(src), { waitUntil: 'load' });
  await p.waitForTimeout(500);
  await p.pdf({ path: out, format: 'A4', printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;color:#57606a;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>Grupo 6 · ImpulsoLocal · IS-505</span><span class="pageNumber"></span></div>',
    margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' } });
  await b.close();
})();
