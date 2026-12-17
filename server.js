const http = require('http');
const fs = require('fs');
const path = require('path');
const { renderProduct } = require('./seo');

const PORT = 3000;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
    '.html': 'text/html; charset=UTF-8',
    '.css': 'text/css; charset=UTF-8',
    '.js': 'application/javascript; charset=UTF-8',
    '.json': 'application/json; charset=UTF-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.xml': 'application/xml; charset=UTF-8',
    '.txt': 'text/plain; charset=UTF-8'
};

const server = http.createServer((req, res) => {
    let reqUrl = req.url.split('?')[0];
    if (reqUrl === '/') reqUrl = '/index.html';
    
    const filePath = path.join(PUBLIC_DIR, decodeURIComponent(reqUrl));
    
    // Check if within directory
    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        return res.end('403 Forbidden');
    }
    
    fs.readFile(filePath, (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
                return res.end('<h1>404 Não Encontrado</h1><p>Página não encontrada no servidor.</p>');
            }
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            return res.end('500 Erro Interno do Servidor');
        }
        
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        
        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache'
        });
        // Página de produto sai do servidor já preenchida: robôs de IA não executam JavaScript
        if (reqUrl === '/produto.html') {
            const id = new URL(req.url, 'http://localhost').searchParams.get('id');
            return res.end(renderProduct(data.toString('utf8'), id));
        }
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log(`Servidor FastScooter rodando com sucesso em: http://localhost:${PORT}`);
});
