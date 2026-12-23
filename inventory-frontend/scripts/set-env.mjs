import fs from 'node:fs';
import path from 'node:path';

const rawApiUrl = process.env.API_URL?.trim();

if (rawApiUrl) {
  const cleanUrl = rawApiUrl.replace(/\/+$/, '');
  const targetPath = path.join(process.cwd(), 'src', 'environments', 'environment.prod.ts');
  const content = `export const environment = {\n  production: true,\n  apiUrl: '${cleanUrl}'\n};\n`;
  fs.writeFileSync(targetPath, content, 'utf8');
  console.log(`[set-env] Updated environment.prod.ts apiUrl -> ${cleanUrl}`);
} else {
  console.log('[set-env] API_URL not set, keeping existing environment.prod.ts');
}
