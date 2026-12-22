// GitHub Pages serves these directories without exposing .html in the URL.
// Keep the root HTML sources editable, then run this after updating them:
// node scripts/build-clean-pages.cjs
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '..');
const routes = { 'index.html':'home', 'projecten.html':'projects', 'programeertalen.html':'programming-languages' };
for (const [source, slug] of Object.entries(routes)) {
    let html = fs.readFileSync(path.join(root, source), 'utf8');
    html = html.replace(/<script\b[^>]*\bdata-clean-redirect(?:="[^"]*")?[^>]*>[\s\S]*?<\/script>\s*/g, '');
    html = html.replace(/<head>/, '<head><base href="../">');
    // A relative base also affects fragments, so point each fragment to its own page.
    html = html.replace(/href="#([^\"]*)"/g, `href="${slug}/#$1"`);
    // All source styles live in css/, so relative font/image URLs keep their meaning.
    // Preserve cascade order while removing the serial stylesheet request waterfall.
    const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)]
        .filter(match => /href="css\//.test(match[0]));
    const css = styles.map(match => {
        const file = match[0].match(/href="([^"?]+)/)[1];
        return `/* ${file} */\n${fs.readFileSync(path.join(root,file),'utf8')}`;
    }).join('\n');
    const digest = createHash('sha256').update(css).digest('hex').slice(0,12);
    fs.writeFileSync(path.join(root,'css',`${slug}.bundle.css`),css);
    styles.forEach((match,index) => {html=html.replace(match[0],index===0?`<link rel="stylesheet" href="css/${slug}.bundle.css?v=${digest}">`:'');});
    const imports = [...fs.readFileSync(path.join(root,'js/site.js'),'utf8').matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)]
        .map(match=>path.posix.normalize(path.posix.join('js',match[1])));
    html=html.replace('</head>',imports.map(href=>`<link rel="modulepreload" href="${href}">`).join('')+'</head>');
    html=html.replace(/[\t ]+$/gm,'');
    fs.mkdirSync(path.join(root, slug), { recursive:true });
    fs.writeFileSync(path.join(root, slug, 'index.html'), html);
    console.log(`/${slug}/`);
}
