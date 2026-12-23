// Captura el visor una vez terminada la construccion del modelo.
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { chromium } from 'playwright-core';

const ruta = process.argv[2] ?? '/visor/';
const destino = process.argv[3] ?? 'tmp/ai/visor.png';
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// El puerto va por el entorno: el propietario usa siempre el 5173 para su
// dev y el agente siempre el 5174 para el suyo (AGENTS.md).
const puerto = Number(process.env.CAPTURA_PUERTO ?? 5173);
const url = new URL(ruta, `http://127.0.0.1:${puerto}`);
if (url.origin !== `http://127.0.0.1:${puerto}`) throw new Error('La captura solo admite el visor local');

const navegador = await chromium.launch({
  executablePath: chrome,
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 900 } });
  await pagina.goto(url.href);
  await pagina.waitForFunction(() => {
    const estado = document.querySelector('#estado')?.textContent ?? '';
    return /cuerpos en |Fallo al construir/.test(estado);
  }, null, { timeout: 120000 });
  const estado = await pagina.locator('#estado').innerText();
  if (estado.includes('Fallo al construir')) throw new Error(estado);
  await mkdir(dirname(destino), { recursive: true });
  await pagina.screenshot({ path: destino });
  console.log(`${estado}\nCaptura: ${destino}`);
} finally {
  await navegador.close();
}
