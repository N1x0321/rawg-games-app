// GitHub Pages responde 404.html a las rutas que no son archivos: así recargar una ficha funciona.
import { copyFileSync } from 'node:fs';

copyFileSync('dist/index.html', 'dist/404.html');
