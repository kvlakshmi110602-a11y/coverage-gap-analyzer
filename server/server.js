// Zero-dependency Node.js REST API for the Coverage Gap Analyzer sample.
const http=require("http"),fs=require("fs"),path=require("path");
const cov=require("../lib/coverage"); const store=cov.createStore();
const PORT=process.env.PORT||3019;
function send(res,s,b){res.writeHead(s,{"Content-Type":"application/json"});res.end(JSON.stringify(b));}
function readBody(req){return new Promise((res,rej)=>{let d="";req.on("data",c=>d+=c);req.on("end",()=>{if(!d)return res({});try{res(JSON.parse(d));}catch{rej(new Error("bad-json"));}});});}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,"http://localhost");
 try{
  if(req.method==="GET"&&url.pathname==="/"){res.writeHead(200,{"Content-Type":"text/html"});return res.end(fs.readFileSync(path.join(__dirname,"../public/index.html")));}
  if(req.method==="GET"&&url.pathname==="/api/health")return send(res,200,{ok:true});
  if(req.method==="GET"&&url.pathname==="/api/profiles")return send(res,200,{profiles:cov.SAMPLE_PROFILES});
  if(req.method==="GET"&&url.pathname==="/api/analyses")return send(res,200,{analyses:store.analyses});
  if(req.method==="POST"&&url.pathname==="/api/analyze"){const r=cov.analyze(await readBody(req));return send(res,r.ok?200:r.status,r);}
  if(req.method==="POST"&&url.pathname==="/api/analyses"){const b=await readBody(req);const r=cov.saveAnalysis(store,b.input||{},b.label);return send(res,r.ok?201:r.status,r);}
  return send(res,404,{error:"Not found."});
 }catch(e){if(e.message==="bad-json")return send(res,400,{error:"Request body must be valid JSON."});return send(res,500,{error:"Unexpected server error."});}
});
if(require.main===module)server.listen(PORT,()=>console.log(`Coverage Gap Analyzer demo at http://localhost:${PORT}`));
module.exports=server;
