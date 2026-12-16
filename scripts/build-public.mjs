import { copyFileSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'public');
const origin = 'https://david-zhou.com';
const resume = 'David_Zhou_Data_Analyst.pdf';
const files = ['index.html', resume];

// Only collect browser assets. Wrangler bundles functions/ separately.
function collect(directory, allowed) {
  const source = join(root, directory);
  if (!lstatSync(source).isDirectory()) throw new Error(`Expected a directory: ${directory}`);

  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const name = entry.name;
    if (name.startsWith('.') || name === 'node_modules' || entry.isSymbolicLink()) continue;
    const path = join(directory, name);
    if (entry.isDirectory()) collect(path, allowed);
    else if (entry.isFile() && allowed.test(name) && !name.includes('.config.')) files.push(path);
  }
}

collect('assets', /(?:\.(?:css|m?js|svg|png|jpe?g|webp|avif|woff2)|-LICENSE\.txt)$/i);
collect('writing', /(?:\.(?:html|css)|-runs\.(?:json|md))$/i);
collect('engineering', /\.html$/i);

for (const path of files) {
  if (!lstatSync(join(root, path)).isFile()) throw new Error(`Expected a file: ${path}`);
}

// Match the clean URLs served by Pages, including the slash on directory indexes.
const pages = files.filter(path => path.endsWith('.html')).map(path => {
  const url = origin + '/' + path.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  const html = readFileSync(join(root, path), 'utf8');
  if (!html.includes(`rel="canonical" href="${url}"`) ||
      !html.includes(`property="og:url" content="${url}"`)) {
    throw new Error(`Expected canonical and Open Graph links to ${url} in ${path}`);
  }
  return url;
});

// Recreate the output so deleted assets and old résumés never linger.
rmSync(output, { recursive: true, force: true });
for (const path of files) {
  const destination = join(output, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join(root, path), destination);
}
writeFileSync(join(output, '_redirects'),
  `/Haichuan_Zhou_Resume.pdf /${resume} 302\n` +
  `/David_Zhou_Resume.pdf /${resume} 302\n`);
writeFileSync(join(output, 'robots.txt'), `Sitemap: ${origin}/sitemap.xml\n`);
writeFileSync(join(output, 'sitemap.xml'), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(url => `  <url><loc>${url.replaceAll('&', '&amp;')}</loc></url>`),
  '</urlset>',
  '',
].join('\n'));

console.log(`Built ${files.length} static files, sitemap, robots.txt and 2 redirects in public/.`);
