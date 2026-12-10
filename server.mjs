import http from 'node:http';
import path from 'node:path';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = fileURLToPath(new URL('./public/', import.meta.url));
const data = process.env.DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url));
mkdirSync(data, {recursive:true, mode:0o700});
const db = new DatabaseSync(path.join(data, 'updates.sqlite'));
db.exec("CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, joined TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
const signup = db.prepare("INSERT INTO subscribers(email) VALUES (?) ON CONFLICT(email) DO NOTHING");
const assets = new Map([['/','text/html'],['/style.css','text/css'],['/app.js','text/javascript'],['/graph.js','text/javascript']]);
for (const name of ['atlas','hestia','hermes','chronos','lyra','odysseus','dio','agora','athena','deadalus','mnemo']) assets.set('/icons/'+name+'.svg','image/svg+xml');

http.createServer(async (req,res) => {
  function finish(code, body='', type='text/plain') {
    res.writeHead(code, {'Content-Type':type+'; charset=utf-8','X-Content-Type-Options':'nosniff'});
    res.end(body);
  }
  try {
    const url = new URL(req.url,'http://localhost').pathname;
    if (req.method === 'POST' && url === '/api/updates') {
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return finish(415);
      let bytes = 0;
      const chunks = [];
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 2048) return finish(413);
        chunks.push(chunk);
      }
      let input;
      try { input = JSON.parse(Buffer.concat(chunks).toString()); }
      catch { return finish(400); }
      const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return finish(400);
      signup.run(email);
      return finish(204);
    }
    if (req.method !== 'GET' || !assets.has(url)) return finish(404);
    finish(200,readFileSync(path.join(root,url === '/' ? 'index.html' : url.slice(1))),assets.get(url));
  } catch { finish(500); }
}).listen(Number(process.env.PORT ?? 3000),process.env.HOST || '127.0.0.1',function(){
  console.log('Atlas website listening on port '+this.address().port);
});
