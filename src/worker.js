var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.mjs
var demo = { id: "adab", title: "\u0622\u062F\u0627\u0628 \u0627\u0644\u0645\u062C\u0644\u0633", questions: [
  { text: "\u062F\u062E\u0644\u062A\u064E \u0645\u062C\u0644\u0633\u064B\u0627 \u0641\u064A\u0647 \u0632\u0645\u0644\u0627\u0624\u0643. \u0628\u0645\u0627\u0630\u0627 \u062A\u0628\u062F\u0623\u061F", options: ["\u0623\u0644\u0642\u064A \u0627\u0644\u0633\u0644\u0627\u0645", "\u0623\u062C\u0644\u0633 \u0635\u0627\u0645\u062A\u064B\u0627", "\u0623\u0637\u0644\u0628 \u0645\u0646 \u0632\u0645\u064A\u0644 \u0623\u0646 \u064A\u0642\u0648\u0645"], answer: 0 },
  { text: "\u0643\u0627\u0646 \u0632\u0645\u064A\u0644\u0643 \u064A\u062A\u062D\u062F\u062B \u0648\u0623\u0631\u062F\u062A \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629. \u0645\u0627\u0630\u0627 \u062A\u0641\u0639\u0644\u061F", options: ["\u0623\u0631\u0641\u0639 \u0635\u0648\u062A\u064A", "\u0623\u0646\u0635\u062A \u062D\u062A\u0649 \u064A\u0646\u062A\u0647\u064A", "\u0623\u063A\u064A\u0651\u0631 \u0627\u0644\u0645\u0648\u0636\u0648\u0639"], answer: 1 },
  { text: "\u0623\u064A\u0651 \u062A\u0635\u0631\u0651\u0641 \u064A\u062D\u0641\u0638 \u062E\u0635\u0648\u0635\u064A\u0629 \u0623\u0647\u0644 \u0627\u0644\u0645\u062C\u0644\u0633\u061F", options: ["\u062A\u0635\u0648\u064A\u0631 \u0627\u0644\u062D\u0627\u0636\u0631\u064A\u0646 \u062F\u0648\u0646 \u0625\u0630\u0646", "\u0646\u0642\u0644 \u0643\u0644 \u0645\u0627 \u0623\u0633\u0645\u0639", "\u062D\u0641\u0638 \u0645\u0627 \u0627\u0624\u062A\u0645\u0646\u062A \u0639\u0644\u064A\u0647"], answer: 2 }
] };
var clean = /* @__PURE__ */ __name((v, max = 100) => typeof v === "string" && v.trim().length <= max ? v.trim().replace(/\s+/g, " ") : "", "clean");
function fail(message) {
  throw new Error(message);
}
__name(fail, "fail");
function reply(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
__name(reply, "reply");
async function api(request, env) {
  try {
    if (request.method !== "POST") return reply({}, 405);
    const data = await request.json(), db = env.DB;
    const query = /* @__PURE__ */ __name((sql, ...args) => db.prepare(sql).bind(...args), "query");
    const action = new URL(request.url).pathname.split("/").pop();
    if (action === "publish" || action === "lessons") {
      if (!env.TEACHER_KEY || request.headers.get("authorization") !== "Bearer " + env.TEACHER_KEY) return reply({ error: "\u062A\u062D\u0642\u0651\u0642 \u0645\u0646 \u0631\u0645\u0632 \u0627\u0644\u0645\u0634\u0631\u0641." }, 403);
      if (action === "lessons") return reply((await query("SELECT id,title FROM lessons ORDER BY rowid DESC").all()).results);
      const title = clean(data.title), qs2 = data.questions;
      if (!title || !Array.isArray(qs2) || !qs2.length || qs2.length > 50) fail("\u0623\u062F\u062E\u0644 \u0639\u0646\u0648\u0627\u0646\u064B\u0627 \u0648\u0645\u0646 \u0633\u0624\u0627\u0644 \u0648\u0627\u062D\u062F \u0625\u0644\u0649 \u0665\u0660 \u0633\u0624\u0627\u0644\u064B\u0627.");
      const questions = qs2.map((q) => {
        if (!clean(q.text, 500) || !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6 || !q.options.every((o) => clean(o, 250)) || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail("\u062A\u062D\u0642\u0651\u0642 \u0645\u0646 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0648\u0627\u0644\u062E\u064A\u0627\u0631\u0627\u062A \u0648\u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A \u0627\u0644\u0635\u062D\u064A\u062D\u0629.");
        return { text: clean(q.text, 500), options: q.options.map((o) => clean(o, 250)), answer: q.answer };
      });
      const id2 = crypto.randomUUID();
      await query("INSERT INTO lessons(id,title,questions) VALUES(?,?,?)", id2, title, JSON.stringify(questions)).run();
      return reply({ id: id2, title });
    }
    let attempt;
    if (action === "finish" || action === "result") {
      attempt = await query("SELECT * FROM attempts WHERE id=?", clean(data.token)).first();
      if (!attempt) fail("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629.");
    }
    const id = attempt?.lesson || clean(data.id);
    const lesson = id === demo.id ? demo : await query("SELECT * FROM lessons WHERE id=?", id).first();
    if (!lesson) fail("\u0631\u0627\u0628\u0637 \u0627\u0644\u062F\u0631\u0633 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D. \u0627\u0637\u0644\u0628 \u0627\u0644\u0631\u0627\u0628\u0637 \u0645\u0646 \u0627\u0644\u0645\u0634\u0631\u0641.");
    const qs = typeof lesson.questions === "string" ? JSON.parse(lesson.questions) : lesson.questions;
    if (action === "info") return reply({ title: lesson.title, count: qs.length });
    if (action === "start") {
      const name = clean(data.name, 60), circle = clean(data.circle, 60);
      if (!name || !circle) fail("\u0623\u062F\u062E\u0644 \u0627\u0633\u0645 \u0627\u0644\u0637\u0627\u0644\u0628 \u0648\u0627\u0633\u0645 \u0627\u0644\u062D\u0644\u0642\u0629.");
      const token = crypto.randomUUID();
      await query("INSERT INTO attempts(id,lesson,name,circle,started) VALUES(?,?,?,?,?)", token, id, name, circle, Date.now()).run();
      return reply({ token, questions: qs.map(({ text, options }) => ({ text, options })) });
    }
    if (!attempt) return reply({}, 404);
    if (action === "finish" && attempt.score == null) {
      if (!Array.isArray(data.answers) || data.answers.length !== qs.length || !qs.every((q, i) => Number.isInteger(data.answers[i]) && data.answers[i] >= 0 && data.answers[i] < q.options.length)) fail("\u0623\u062C\u0628 \u0639\u0646 \u062C\u0645\u064A\u0639 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0642\u0628\u0644 \u0627\u0644\u062A\u0633\u0644\u064A\u0645.");
      const score = qs.filter((q, i) => q.answer === data.answers[i]).length;
      await query("UPDATE attempts SET score=?,elapsed=? WHERE id=? AND score IS NULL", score, Math.max(1, Math.ceil((Date.now() - attempt.started) / 1e3)), attempt.id).run();
    }
    const rows = (await query("SELECT id,name,score,elapsed,RANK() OVER(ORDER BY score DESC,elapsed ASC) AS position FROM attempts WHERE lesson=? AND circle=? AND score IS NOT NULL ORDER BY position,name", id, attempt.circle).all()).results;
    const own = rows.find((r) => r.id === attempt.id);
    if (!own) fail("\u0644\u0645 \u064A\u062A\u0645 \u062A\u0633\u0644\u064A\u0645 \u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A \u0628\u0639\u062F.");
    return reply({ own: { name: own.name, score: own.score, elapsed: own.elapsed, rank: own.position }, circle: attempt.circle, total: qs.length, students: rows.length });
  } catch (error) {
    return reply({ error: error.message.startsWith("D1") ? "\u062A\u0639\u0630\u0651\u0631 \u062D\u0641\u0638 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A. \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u064B\u0627." : error.message }, 400);
  }
}
__name(api, "api");
var html = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>\u062D\u0644\u0642\u062A\u064A \u2022 \u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A \u0627\u0644\u062F\u0631\u0648\u0633 \u0627\u0644\u062A\u0631\u0628\u0648\u064A\u0629</title><style>\n*{box-sizing:border-box}body{margin:0;background:#f7f8f4;color:#173d37;font:17px/1.75 Tahoma,Arial,sans-serif}header{background:white;border-bottom:1px solid #dce4da}nav,main{width:min(1040px,92%);margin:auto}nav,.row{display:flex;align-items:center;justify-content:space-between;gap:14px}nav{height:76px}.brand{font-size:28px;font-weight:bold;color:#104a42;text-decoration:none}.brand i{display:inline-grid;place-items:center;background:#14594d;border-radius:14px;color:#fff1be;font:26px Georgia;width:43px;height:43px}.ghost{background:white;color:#245249;border:1px solid #c8d6cc}main{padding:36px 0 60px}.hero{position:relative;overflow:hidden;background:#104b41;color:white;border-radius:24px;padding:42px clamp(22px,5vw,58px);isolation:isolate;margin-bottom:22px}.hero:before{content:"";position:absolute;inset:0 49% 0 0;background:repeating-linear-gradient(45deg,transparent 0 29px,#cee4b01a 30px 31px,transparent 32px 60px),repeating-linear-gradient(-45deg,transparent 0 29px,#cee4b01a 30px 31px,transparent 32px 60px);z-index:-1;mask-image:linear-gradient(90deg,black,transparent)}.arch{position:absolute;left:8%;bottom:-48px;width:145px;height:185px;border:2px solid #dcbf7f99;border-radius:90px 90px 0 0;box-shadow:0 0 0 10px #abc8a31c,0 0 0 21px #dcbf7f36;z-index:-1}.arch:after{content:"\u2727";position:absolute;inset:8px 0;text-align:center;color:#e5c68a;font:90px Georgia}.hero small{color:#e6d39d}.hero h1{font: bold clamp(32px,5vw,52px)/1.45 Georgia,Tahoma,serif;margin:4px 0}.hero p{margin:0}.grid{display:grid;grid-template-columns:1.55fr 1fr;gap:20px;align-items:start}.card,aside{background:white;padding:clamp(22px,4vw,34px);border:1px solid #dce4da;border-radius:20px}aside{background:#eef2e9}h2{margin:0 0 15px;font-size:24px}p{margin:8px 0 16px}label{display:block;margin:12px 0 4px;font-weight:bold}input:not([type=radio]),select{display:block;width:100%;font:inherit;color:inherit;background:#fcfdfa;border:1px solid #bfcfc4;border-radius:9px;padding:9px 12px}button{cursor:pointer;font:inherit;font-weight:bold;border:0;color:white;background:#175c4e;border-radius:10px;padding:9px 20px}button:disabled{opacity:.6}form>button{margin-top:20px}.wide{width:100%}.line{border-top:1px solid #cbd8c9;padding:13px 0}.line b{display:block}.muted,small{color:#526c62}fieldset{margin:15px 0;border:1px solid #d4dfd5;border-radius:12px;padding:16px}legend{font-weight:bold}.option{background:#f4f7f0;border-radius:8px;padding:9px;cursor:pointer;font-weight:normal}.option:has(:checked){background:#dfecdd}.rank{font-size:46px;color:#17624d}.error{color:#962e25}a{color:#17624d}#status:empty{display:none}.row{flex-wrap:wrap}.home-link{font-weight:bold}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #aa832d;outline-offset:3px}@media(max-width:700px){.grid{grid-template-columns:1fr}.hero{padding:24px}.arch{opacity:.28;left:3%}.hero p{max-width:80%}main{padding-top:20px}nav{height:65px}.ghost{padding:7px 12px}}\n</style><header><nav><a class="brand" href="/"><i aria-hidden="true">\u2727</i> \u062D\u0644\u0642\u062A\u064A</a><button class="ghost" id="admin">\u0644\u0648\u062D\u0629 \u0627\u0644\u0645\u0634\u0631\u0641</button></nav></header><main><section class="hero"><div class="arch"></div><small>\u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A \u0627\u0644\u062F\u0631\u0648\u0633 \u0627\u0644\u062A\u0631\u0628\u0648\u064A\u0629</small><h1 id="heading">\u062D\u0644\u0642\u062A\u064A</h1><p id="sub">\u0627\u062F\u062E\u0644 \u0625\u0644\u0649 \u0627\u062E\u062A\u0628\u0627\u0631 \u0627\u0644\u062F\u0631\u0633 \u0648\u062A\u0639\u0631\u0651\u0641 \u0639\u0644\u0649 \u062A\u0631\u062A\u064A\u0628\u0643 \u0641\u064A \u0627\u0644\u062D\u0644\u0642\u0629.</p></section><div class="grid"><section class="card" id="app"></section><aside><h2>\u0643\u064A\u0641 \u064A\u064F\u062D\u0633\u0628 \u062A\u0631\u062A\u064A\u0628\u0643\u061F</h2><div class="line"><b>\u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A \u0627\u0644\u0635\u062D\u064A\u062D\u0629</b>\u062A\u062D\u0635\u0644 \u0639\u0644\u0649 \u0646\u0642\u0637\u0629 \u0644\u0643\u0644 \u0625\u062C\u0627\u0628\u0629 \u0635\u062D\u064A\u062D\u0629.</div><div class="line"><b>\u0632\u0645\u0646 \u0627\u0644\u0625\u062C\u0627\u0628\u0629</b>\u0639\u0646\u062F \u062A\u0633\u0627\u0648\u064A \u0627\u0644\u0646\u0642\u0627\u0637 \u064A\u062A\u0642\u062F\u0651\u0645 \u0635\u0627\u062D\u0628 \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u0623\u0642\u0635\u0631\u060C \u0648\u0639\u0646\u062F \u062A\u0633\u0627\u0648\u064A \u0627\u0644\u0648\u0642\u062A \u064A\u0634\u062A\u0631\u0643 \u0627\u0644\u0637\u0627\u0644\u0628\u0627\u0646 \u0641\u064A \u0627\u0644\u0645\u0631\u0643\u0632.</div><small>\u062A\u064F\u0642\u0627\u0631\u0646 \u0646\u062A\u064A\u062C\u062A\u0643 \u0628\u0637\u0644\u0627\u0628 \u062D\u0644\u0642\u062A\u0643 \u0627\u0644\u0630\u064A\u0646 \u0633\u0644\u0651\u0645\u0648\u0627 \u0627\u062E\u062A\u0628\u0627\u0631 \u0627\u0644\u062F\u0631\u0633 \u0646\u0641\u0633\u0647.</small></aside></div><p id="status" class="error" role="alert"></p></main><script type="module" src="/client.js"><\/script></html>\n';
var client = `const $=s=>document.querySelector(s), app=$("#app"), heading=$("#heading"), status=$("#status");
const id=new URL(location.href).searchParams.get("lesson")||"adab", slot="attempt:"+id;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ar=n=>Number(n).toLocaleString("ar");
let key="",attempt,info;
async function api(action,data={}){
 const r=await fetch("/api/"+action,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify({id,...data})});
 const body=await r.json();if(!r.ok)throw Error(body.error||"\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644.");return body;
}
async function safe(fn){status.textContent="";try{await fn()}catch(e){status.textContent=e.message}}
function form(fn){app.querySelector("form").onsubmit=e=>{e.preventDefault();const btn=e.submitter;btn.disabled=true;safe(()=>fn(new FormData(e.target))).finally(()=>btn.disabled=false)}}
function save(){sessionStorage.setItem(slot,JSON.stringify(attempt))}
async function student(){
 info=await api("info");heading.textContent=info.title;
 attempt=JSON.parse(sessionStorage.getItem(slot)||"null");
 if(attempt?.done)return result();
 if(attempt)return quiz();
 app.innerHTML='<h2>\u062F\u062E\u0648\u0644 \u0627\u0644\u0637\u0627\u0644\u0628</h2><small>'+ar(info.count)+' \u0623\u0633\u0626\u0644\u0629 \xB7 \u064A\u0628\u062F\u0623 \u062D\u0633\u0627\u0628 \u0627\u0644\u0648\u0642\u062A \u0639\u0646\u062F \u0627\u0644\u0636\u063A\u0637 \u0639\u0644\u0649 \u0628\u062F\u0621 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631</small><form><label for="name">\u0627\u0633\u0645 \u0627\u0644\u0637\u0627\u0644\u0628</label><input id="name" name="name" maxlength="60" required placeholder="\u0627\u0643\u062A\u0628 \u0627\u0633\u0645\u0643"><label for="circle">\u0627\u0633\u0645 \u0627\u0644\u062D\u0644\u0642\u0629</label><input id="circle" name="circle" maxlength="60" required placeholder="\u0643\u0645\u0627 \u0633\u0645\u0651\u0627\u0647\u0627 \u0627\u0644\u0645\u0634\u0631\u0641"><button class="wide">\u0628\u062F\u0621 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631</button></form>';
 form(async f=>{attempt={...await api("start",Object.fromEntries(f)),answers:[],started:Date.now()};save();quiz()});
}
function quiz(){
 $("#admin").hidden=true;$("#sub").textContent="\u0627\u062E\u062A\u0631 \u0625\u062C\u0627\u0628\u0629 \u0648\u0627\u062D\u062F\u0629 \u0644\u0643\u0644 \u0633\u0624\u0627\u0644\u060C \u062B\u0645 \u0633\u0644\u0651\u0645 \u0625\u062C\u0627\u0628\u0627\u062A\u0643.";
 app.innerHTML='<div class="row"><h2>\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u062F\u0631\u0633</h2><span id="clock"></span></div><form>'+attempt.questions.map((q,i)=>'<fieldset><legend>'+ar(i+1)+' \xB7 '+esc(q.text)+'</legend>'+q.options.map((o,j)=>'<label class="option"><input required type="radio" name="q'+i+'" value="'+j+'" '+(attempt.answers[i]===j?'checked':'')+'> '+esc(o)+'</label>').join("")+'</fieldset>').join("")+'<button class="wide">\u062A\u0633\u0644\u064A\u0645 \u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A</button></form>';
 const tick=()=>{if($("#clock"))$("#clock").textContent=ar(Math.floor((Date.now()-attempt.started)/1000))+" \u062B\u0627\u0646\u064A\u0629"};tick();const timer=setInterval(()=>$("#clock")?tick():clearInterval(timer),1000);
 app.querySelector("form").onchange=e=>{attempt.answers[Number(e.target.name.slice(1))]=Number(e.target.value);save()};
 form(async()=>{const r=await api("finish",{token:attempt.token,answers:attempt.answers});attempt.done=true;save();await result(r)});
}
async function result(r){
 r=r||await api("result",{token:attempt.token});heading.textContent="\u0646\u062A\u064A\u062C\u062A\u0643 \u0641\u064A \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631";$("#sub").textContent=info.title;$("#admin").hidden=false;
 app.innerHTML='<h2>\u0623\u062D\u0633\u0646\u062A \u064A\u0627 '+esc(r.own.name)+'</h2><div class="rank">\u0627\u0644\u0645\u0631\u0643\u0632 '+ar(r.own.rank)+'</div><p>\u0645\u0646 \u0628\u064A\u0646 '+ar(r.students)+' \u0641\u064A \u062D\u0644\u0642\u0629 \xAB'+esc(r.circle)+'\xBB</p><div class="line"><b>\u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A \u0627\u0644\u0635\u062D\u064A\u062D\u0629</b>'+ar(r.own.score)+' \u0645\u0646 '+ar(r.total)+'</div><div class="line"><b>\u0648\u0642\u062A \u0627\u0644\u0625\u062C\u0627\u0628\u0629</b>'+ar(r.own.elapsed)+' \u062B\u0627\u0646\u064A\u0629</div><button class="ghost" id="refresh">\u062A\u062D\u062F\u064A\u062B \u062A\u0631\u062A\u064A\u0628\u064A</button>';$("#refresh").onclick=()=>safe(()=>result());
}
function login(){
 heading.textContent="\u0644\u0648\u062D\u0629 \u0627\u0644\u0645\u0634\u0631\u0641";$("#sub").textContent="\u062C\u0647\u0651\u0632 \u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u062F\u0631\u0633 \u0648\u0634\u0627\u0631\u0643 \u0631\u0627\u0628\u0637 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631 \u0645\u0639 \u062D\u0644\u0642\u062A\u0643.";status.textContent="";
 app.innerHTML='<h2>\u062F\u062E\u0648\u0644 \u0627\u0644\u0645\u0634\u0631\u0641</h2><form><label for="key">\u0631\u0645\u0632 \u0627\u0644\u0645\u0634\u0631\u0641</label><input id="key" type="password" name="key" required><button>\u062F\u062E\u0648\u0644</button></form>';form(async f=>{key=f.get("key");await editor()});
}
function addQuestion(){
 const field=document.createElement("fieldset");field.className="question";field.innerHTML='<legend>\u0633\u0624\u0627\u0644 '+ar(app.querySelectorAll(".question").length+1)+'</legend><label>\u0646\u0635 \u0627\u0644\u0633\u0624\u0627\u0644<input class="questionText" maxlength="500" required></label>'+[1,2,3].map(n=>'<label>\u0627\u0644\u062E\u064A\u0627\u0631 '+ar(n)+'<input class="choice" maxlength="250" required></label>').join("")+'<label>\u0627\u0644\u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0635\u062D\u064A\u062D\u0629<select>'+[1,2,3].map((n,i)=>'<option value="'+i+'">\u0627\u0644\u062E\u064A\u0627\u0631 '+ar(n)+'</option>').join("")+'</select></label><button type="button" class="ghost">\u062D\u0630\u0641 \u0627\u0644\u0633\u0624\u0627\u0644</button>';field.querySelector("button").onclick=()=>{field.remove();app.querySelectorAll("legend").forEach((l,i)=>l.textContent="\u0633\u0624\u0627\u0644 "+ar(i+1))};$("#questions").append(field);
}
function link(l){const url=new URL(location.origin);url.searchParams.set("lesson",l.id);return '<div class="line"><b>'+esc(l.title)+'</b><a href="'+url+'" target="_blank" rel="noopener">\u0641\u062A\u062D \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631</a> \xB7 <button type="button" class="ghost copy" data-url="'+url+'">\u0646\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u0637\u0644\u0627\u0628</button></div>'}
async function editor(){
 const lessons=await api("lessons");app.innerHTML='<h2>\u0627\u062E\u062A\u0628\u0627\u0631 \u062C\u062F\u064A\u062F</h2><form><label>\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u062F\u0631\u0633<input required maxlength="100" name="title"></label><div id="questions"></div><div class="row"><button type="button" class="ghost" id="add">\u0625\u0636\u0627\u0641\u0629 \u0633\u0624\u0627\u0644</button><button>\u0646\u0634\u0631 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631</button></div></form><hr><h2>\u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A\u064A</h2><div id="lessons">'+lessons.map(link).join("")+'</div>';addQuestion();$("#add").onclick=addQuestion;
 $("#lessons").onclick=e=>{if(e.target.matches(".copy"))safe(async()=>{try{await navigator.clipboard.writeText(e.target.dataset.url);e.target.textContent="\u062A\u0645 \u0627\u0644\u0646\u0633\u062E"}catch{prompt("\u0627\u0646\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631",e.target.dataset.url)}})};
 form(async f=>{const questions=[...app.querySelectorAll(".question")].map(q=>({text:q.querySelector(".questionText").value,options:[...q.querySelectorAll(".choice")].map(x=>x.value),answer:Number(q.querySelector("select").value)}));const lesson=await api("publish",{title:f.get("title"),questions});$("#lessons").insertAdjacentHTML("afterbegin",link(lesson));app.querySelector("form").reset();$("#questions").replaceChildren();addQuestion();$("#lessons").scrollIntoView();status.textContent="\u062A\u0645 \u0646\u0634\u0631 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631. \u0631\u0627\u0628\u0637 \u0627\u0644\u0637\u0644\u0627\u0628 \u062C\u0627\u0647\u0632 \u0644\u0644\u0646\u0633\u062E."});
}
$("#admin").onclick=login;safe(student);
`;
var worker_default = { async fetch(request, env) {
  const path = new URL(request.url).pathname;
  if (path.startsWith("/api/")) return api(request, env);
  if (path === "/client.js") return new Response(client, { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
  if (path !== "/") return new Response("Not found", { status: 404 });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
} };
export {
  api,
  worker_default as default
};
