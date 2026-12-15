// Vite y la construcción de mallas leen el mismo commit en Node.
import { execFileSync } from 'node:child_process';

function revision() {
  try {
    const linea = execFileSync('git', ['log', '-1', '--format=%H %cI'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    const [hash, fecha] = linea.trim().split(' ');
    return { hash, fecha, archivo: `modelo-${hash}.malla` };
  } catch (error) {
    // Una copia local sin .git sigue siendo utilizable.
    if (process.env.GITHUB_ACTIONS) throw error;
    return { archivo: 'modelo.malla' };
  }
}

export const version = revision();
