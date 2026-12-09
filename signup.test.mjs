import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

test('site assets and durable deduplicated signups', async () => {
  const data = await mkdtemp(path.join(tmpdir(),'atlas-site-'));
  const child = spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',DATA_DIR:data}});
  try {
    const [line] = await once(child.stdout,'data');
    const base = 'http://127.0.0.1:'+String(line).trim().split(' ').pop();
    for (const asset of ['/','/app.js','/style.css',...['atlas','hestia','hermes','chronos','lyra','odysseus','dio'].map(n=>'/icons/'+n+'.svg')]) {
      assert.equal((await fetch(base+asset)).status,200);
    }
    async function submit(email) {
      return (await fetch(base+'/api/updates',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})})).status;
    }
    assert.equal(await submit('invalid'),400);
    assert.equal(await submit('a'.repeat(2100)),413);
    assert.equal(await submit('Atlas@example.com'),204);
    assert.equal(await submit('atlas@example.com'),204);
    const db = new DatabaseSync(path.join(data,'updates.sqlite'),{readOnly:true});
    try { assert.deepEqual(db.prepare('SELECT email FROM subscribers').all().map(row=>row.email),['atlas@example.com']); }
    finally { db.close(); }
    assert.equal((await fetch(base+'/data/updates.sqlite')).status,404);
  } finally {
    const exited = once(child,'exit');
    child.kill(); await exited;
    await rm(data,{recursive:true,force:true});
  }
});
