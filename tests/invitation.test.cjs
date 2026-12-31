const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const invite = fs.readFileSync(path.join(root, "invite/invitation.js"), "utf8");
const reg = fs.readFileSync(path.join(root, "apps-script/Registration.gs"), "utf8");

function element(hidden=false) {
  const attrs = new Map(), handlers = {};
  return {
    hidden, textContent: "", attrs, handlers, classList: {add(){}, remove(){}},
    setAttribute(k,v){attrs.set(k,v)}, removeAttribute(k){attrs.delete(k)},
    hasAttribute(k){return attrs.has(k)}, addEventListener(k,fn){handlers[k]=fn}, focus(){},
    set href(v){attrs.set("href",v)}, get href(){return attrs.get("href")}
  };
}
async function view(url, reject=false) {
  const nodes = Object.fromEntries(["sealed","letter","open-envelope","accept","registration-status","decline","decline-response","letter-title","replay"].map(id=>["#"+id,element(id==="letter"||id==="decline-response")]));
  nodes["#accept"].setAttribute("aria-disabled","true");
  const ctx = vm.createContext({
    URL, Promise, document:{querySelector:s=>nodes[s]}, matchMedia:()=>({matches:true}),
    window:{setTimeout:fn=>fn(),scrollTo(){}},
    ArenaData:{load:()=>reject?Promise.reject(Error("unavailable")):Promise.resolve({competition:{registrationUrl:url}})}
  });
  vm.runInContext(invite,ctx);
  await new Promise(r=>setImmediate(r));
  return nodes;
}
test("invitation opens, declines reversibly, reseals, and accepts only an actual Forms-shaped link",async()=>{
  const url="https://docs.google.com/forms/d/e/TEST_ID/viewform";
  const n=await view(url);
  assert.equal(n["#letter"].hidden,true);
  n["#open-envelope"].handlers.click();
  assert.equal(n["#sealed"].hidden,true);
  assert.equal(n["#letter"].hidden,false);
  assert.equal(n["#accept"].href,url);
  assert.equal(n["#accept"].attrs.has("aria-disabled"),false);
  n["#decline"].handlers.click();
  assert.equal(n["#decline-response"].hidden,false);
  n["#replay"].handlers.click();
  assert.equal(n["#letter"].hidden,true);
  assert.equal(n["#sealed"].hidden,false);
  assert.equal(n["#decline-response"].hidden,true);
});
test("empty, edit, spoofed, non-HTTPS forms and API failure never enable registration",async()=>{
  for(const url of ["","http://forms.gle/test","https://docs.google.com/forms/d/example/edit","https://evil.example/forms/d/e/test/viewform","https://docs.google.com.evil.example/forms/d/e/test/viewform"]){
    const n=await view(url);
    assert.equal(n["#accept"].href,undefined);
    assert.equal(n["#accept"].attrs.get("aria-disabled"),"true");
  }
  const failed=await view("",true);
  assert.match(failed["#registration-status"].textContent,/could not be checked/);
});
const ctx=vm.createContext({});
vm.runInContext(reg,ctx);
const run = value => vm.runInContext(value,ctx);
test("strict signup validation and canonical identity",()=>{
  assert.equal(run('arenaInput_("  00042  ",40)'),"00042");
  assert.equal(run('arenaIdentity_(" Austin  Hoo "," DTO ")'),"austin hoo\u0000dto");
  assert.throws(()=>run('arenaInput_("=IMPORTXML()",80)'));
  assert.throws(()=>run('arenaInput_("",40)'));
});
test("consent, one image, and valid style are required; source photo ID stays a private job field",()=>{
  const makeResponse = (consent,photos,style) => ({getItemResponses:()=>[
    ["Challenger Name","Player Example"],["Department Code","0042"],["Avatar Style",style],["Profile Photo",photos],["Photo and public roster consent",consent]
  ].map(([title,value])=>({getItem:()=>({getTitle:()=>title}),getResponse:()=>value}))});
  const valid=["I agree — I am uploading my own photo and consent to the uses described above."];
  ctx.response=makeResponse(valid,["ExampleFileId123"],"Dark Knight");
  const parsed=run("arenaParseResponse_(response)");
  assert.equal(parsed.dept,"0042");assert.equal(parsed.fileId,"ExampleFileId123");
  ctx.response=makeResponse([],["ExampleFileId123"],"Dark Knight");
  assert.throws(()=>run("arenaParseResponse_(response)"));
  ctx.response=makeResponse(valid,["ExampleFileId123","ExampleFileId456"],"Dark Knight");
  assert.throws(()=>run("arenaParseResponse_(response)"));
  ctx.response=makeResponse(valid,["ExampleFileId123"],"custom");
  assert.throws(()=>run("arenaParseResponse_(response)"));
});
test("paid Forge is opted out by default and secrets are mandatory",()=>{
  ctx.props={getProperty:()=>null};
  assert.equal(run("arenaForgeConfig_(props)"),null);
  ctx.props={getProperty:k=>k==="ARENA_AI_ENABLED"?"true":null};
  assert.throws(()=>run("arenaForgeConfig_(props)"));
});
