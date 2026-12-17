import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/worker.js';

function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const env = { TEACHER_KEY: 'local-test-only', DB: {
    prepare(sql) { return { bind(...args) {
      const stmt = db.prepare(sql);
      return { first: async () => stmt.get(...args), all: async () => ({ results: stmt.all(...args) }), run: async () => stmt.run(...args) };
    } }; }
  } };
  const request = (path, body, key) => worker.fetch(new Request('https://local.test'+path, body === undefined ? {} : { method: 'POST', headers: {'Content-Type': 'application/json', ...(key ? {Authorization: 'Bearer '+key} : {})}, body: JSON.stringify(body) }), env);
  return { db, request };
}

test('serves UI and client script, and rejects unknown routes', async () => {
  const {db,request}=setup();
  try {
    const page=await request('/');
    assert.equal(page.status,200); assert.match(await page.text(), /dir="rtl"/);
    const js=await request('/client.js'); assert.equal(js.status,200); assert.match(await js.text(), /sessionStorage/);
    assert.equal((await request('/missing')).status,404);
  } finally { db.close(); }
});

test('teacher authorization, publishing and lesson info', async () => {
  const {db,request}=setup();
  try {
    assert.equal((await request('/api/lessons',{})).status,403);
    const p=await request('/api/publish',{title:'Demo lesson',questions:[{text:'Example?',options:['A','B'],answer:1}]},'local-test-only');
    assert.equal(p.status,200); const lesson=await p.json();
    const list=await (await request('/api/lessons',{},'local-test-only')).json(); assert.equal(list[0].id,lesson.id);
    const info=await (await request('/api/info',{id:lesson.id})).json(); assert.deepEqual(info,{title:'Demo lesson',count:1});
  } finally { db.close(); }
});

test('student scoring, answer privacy, ranking and circle isolation', async () => {
  const {db,request}=setup();
  try {
    async function start(name,circle){const r=await request('/api/start',{id:'adab',name,circle}); assert.equal(r.status,200); const b=await r.json(); assert.ok(b.questions.every(q=>!('answer' in q))); return b.token;}
    async function finish(token,answers){const r=await request('/api/finish',{token,answers}); assert.equal(r.status,200); return r.json();}
    const a=await start('Demo A','Circle 1'); const b=await start('Demo B','Circle 1'); const c=await start('Demo C','Circle 2');
    assert.equal((await request('/api/finish',{token:a,answers:[0]})).status,400);
    assert.equal((await finish(a,[0,1,2])).own.score,3);
    assert.equal((await finish(b,[0,0,0])).own.rank,2);
    assert.equal((await finish(c,[0,1,2])).students,1);
    const result=await (await request('/api/result',{token:a})).json(); assert.equal(result.students,2); assert.equal(result.own.rank,1);
  } finally { db.close(); }
});
