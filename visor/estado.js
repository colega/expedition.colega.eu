// El estado viaja comprimido para no repetir las rutas largas del arbol.
export async function codificarEstado(estado) {
  const flujo = new Blob([JSON.stringify(estado)]).stream().pipeThrough(new CompressionStream('deflate'));
  const bytes = new Uint8Array(await new Response(flujo).arrayBuffer());
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export async function leerEstado(texto) {
  try {
    if (!texto || !/^[\w-]+$/.test(texto)) return null;
    const bytes = Uint8Array.from(atob(texto.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
    const flujo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    const estado = JSON.parse(await new Response(flujo).text());
    if (!Array.isArray(estado.c) || estado.c.length !== 9 || !estado.c.every(Number.isFinite)
      || !Array.isArray(estado.o) || !estado.o.every((x) => typeof x === 'string')
      || !Array.isArray(estado.p) || estado.p.length !== 3 || !estado.p.every((x) => typeof x === 'boolean')) return null;
    return estado;
  } catch { return null; }
}
