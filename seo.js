// Preenche produto.html no servidor a partir do PRODUCTS_DATA da própria página
const vm = require('vm');

const SITE = 'https://fastscooter.com.br';

const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function readProducts(html) {
    const match = html.match(/const PRODUCTS_DATA = (\{[\s\S]*?\});\s*const PHONE_NUMBER/);
    return match ? vm.runInNewContext('(' + match[1] + ')') : null;
}

function productSchema(id, p) {
    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: p.title,
        description: p.desc,
        image: (p.gallery || [p.img]).map(src => SITE + '/' + src),
        url: SITE + '/produto.html?id=' + id,
        additionalProperty: p.specs.map(s => ({ '@type': 'PropertyValue', name: s.label, value: s.val }))
    };
}

function renderProduct(html, requested) {
    const products = readProducts(html);
    if (!products) return html;
    const id = Object.prototype.hasOwnProperty.call(products, requested) ? requested : 's15';
    const p = products[id];
    const url = SITE + '/produto.html?id=' + id;
    const title = 'FastScooter | ' + p.title;
    const summary = p.desc.length > 160 ? p.desc.slice(0, 157).replace(/\s+\S*$/, '') + '...' : p.desc;
    const head = [
        '<meta name="description" content="' + esc(summary) + '">',
        '<link rel="canonical" href="' + url + '">',
        '<meta property="og:type" content="product">',
        '<meta property="og:title" content="' + esc(title) + '">',
        '<meta property="og:description" content="' + esc(summary) + '">',
        '<meta property="og:url" content="' + url + '">',
        '<meta property="og:image" content="' + SITE + '/' + p.img + '">',
        '<script type="application/ld+json">' + JSON.stringify(productSchema(id, p)).replace(/</g, '\\u003c') + '</script>'
    ].join('\n    ');
    const specs = p.specs
        .map(s => '<div class="p-spec-tile"><span>' + esc(s.label) + '</span><strong>' + esc(s.val) + '</strong></div>')
        .join('');

    // funções de substituição evitam que "$" no texto seja interpretado
    let out = html
        .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + esc(title) + '</title>')
        .replace('</head>', () => '    ' + head + '\n</head>')
        .replace('>CARREGANDO...</h1>', () => '>' + esc(p.title) + '</h1>')
        .replace('class="p-headline-desc"></p>', () => 'class="p-headline-desc">' + esc(p.desc) + '</p>')
        .replace('id="p-specs"></div>', () => 'id="p-specs">' + specs + '</div>')
        .replace('src="" alt="Produto FastScooter"', () => 'src="' + p.img + '" alt="' + esc(p.title) + '"');
    if (p.badge) {
        out = out.replace(/<span id="p-badge">[\s\S]*?<\/span>/, () => '<span id="p-badge">' + esc(p.badge) + '</span>');
    }
    return out;
}

module.exports = { renderProduct, readProducts };
