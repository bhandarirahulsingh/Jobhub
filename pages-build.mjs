// Cloudflare Pages: build with node pages-build.mjs and publish only pages-dist.
import fs from 'node:fs'
import path from 'node:path'
const out='pages-dist'
const backend='https://jobhub-rahulsingh.onrender.com'
const health='/api/health'
fs.cpSync('frontend',out,{recursive:true,filter:f=>!path.basename(f).startsWith('.')&&!/node_modules|\.env|\.sql$|\.db$/i.test(f)})
if (!fs.existsSync(out+'/index.html')) throw Error('Missing homepage')
function gateway(origin) {
 return {async fetch(request,env) {
   const url=new URL(request.url)
   if(!/^\/(api|uploads|public)\//.test(url.pathname)&&url.pathname!='/health')return env.ASSETS.fetch(request)
   const headers=new Headers(request.headers)
   if(headers.has('origin')){
     if(headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403})
     headers.set('origin',origin)
   }
   if(headers.get('sec-fetch-site')==='cross-site')return new Response('Forbidden',{status:403})
   headers.delete('host')
   const read=['GET','HEAD'].includes(request.method)
   try {
     const res=await fetch(origin+url.pathname+url.search,{method:request.method,headers,body:read?undefined:request.body,redirect:'manual'})
     if(res.status<502||res.status>504){
       const response=new Response(res.body,res)
       response.headers.set('Cache-Control','private, no-store')
       return response
     }
   }catch{}
   return Response.json({message:'Server unavailable. Check your connection and try again.'},{status:503,headers:{'Cache-Control':'no-store'}})
 }}
}
function startup(health){
 const original=window.fetch.bind(window)
 let pending
 const api=url=>{const u=new URL(url,location.href);return u.origin===location.origin&&u.pathname.startsWith('/api/')}
 function ready(){
   return pending??=(async()=>{
     const bar=document.createElement('div')
     bar.setAttribute('role','status')
     bar.style.cssText='position:fixed;bottom:15px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#162433;color:white;padding:12px 18px;border-radius:12px;font:14px system-ui;max-width:90vw'
     const notice=setTimeout(()=>{bar.textContent='Connecting to the server…';document.body?.append(bar)},800)
     for(let i=0;i<7;i++){
       try{
         const res=await original(health,{cache:'no-store',signal:AbortSignal.timeout(14000)})
         if(res.ok&&res.headers.get('content-type')?.includes('json')&&await res.json()){
           clearTimeout(notice);bar.remove();return true
         }
       }catch{}
       bar.textContent='Server is starting. Retrying automatically…'
       await new Promise(resolve=>setTimeout(resolve,Math.min(8000,1500*(i+1))))
     }
     clearTimeout(notice)
     bar.textContent='Server unavailable. '
     const retry=document.createElement('button')
     retry.textContent='Reload';retry.onclick=()=>location.reload();bar.append(retry)
     return false
   })()
 }
 window.fetch=async(input,options)=>{
   if(api(input.url||input)&&!await ready())return Response.json({message:'Server unavailable'},{status:503})
   return original(input,options)
 }
 const proto=XMLHttpRequest.prototype,open=proto.open,send=proto.send,abort=proto.abort
 const gate=new WeakMap()
 proto.open=function(method,url,...args){gate.set(this,{wait:args[0]!==false&&api(url)});return open.call(this,method,url,...args)}
 proto.abort=function(){gate.delete(this);return abort.call(this)}
 proto.send=function(body){
   const state=gate.get(this)
   if(!state?.wait)return send.call(this,body)
   ready().then(ok=>{
     if(this.readyState!==1||gate.get(this)!==state)return
     if(ok)send.call(this,body)
     else{abort.call(this);this.dispatchEvent(new ProgressEvent('error'));this.dispatchEvent(new ProgressEvent('loadend'))}
   })
 }
 ready()
}
fs.writeFileSync(out+'/_worker.js','export default ('+gateway.toString()+')('+JSON.stringify(backend)+');')
fs.writeFileSync(out+'/_routes.json',JSON.stringify({version:1,include:['/api/*','/uploads/*','/public/*','/health'],exclude:[]}))
fs.writeFileSync(out+'/startup.js','('+startup.toString()+')('+JSON.stringify(health)+');')
for(const file of fs.readdirSync(out,{recursive:true}).filter(f=>f.endsWith('.html'))){
 const name=path.join(out,file)
 fs.writeFileSync(name,fs.readFileSync(name,'utf8').replace(/<head[^>]*>/i,'$&<script src="/startup.js"></script>'))
}

fs.writeFileSync(out+'/preview.html',"<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>JobHub | Rahul Singh Bhandari</title><style>*{box-sizing:border-box}body{background:#101720;color:#f5f8fa;margin:0;font:17px/1.55 system-ui}main{max-width:980px;margin:auto;padding:6vw}header,footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}section{margin:8vh 0}h1{font-size:clamp(44px,7vw,80px);line-height:1.04;letter-spacing:-.05em;margin:18px 0}p{max-width:600px;color:#ccd4df}aside{padding:24px;border:1px solid #435067;background:#192332;border-radius:16px;margin:28px 0}strong{font-size:24px;display:block}a,b,small{color:#9acaff}a{font-weight:600}button{padding:14px 20px;border:none;border-radius:9px;font:bold 16px system-ui;cursor:pointer}footer{border-top:1px solid #435067;padding-top:24px}</style><main><header><b>Rahul Singh Bhandari</b><a href=\"https://github.com/bhandarirahulsingh/Jobhub\">Source code ↗</a></header><section><small>Flask · JavaScript · PostgreSQL</small><h1>JobHub</h1><strong>Find a role that fits</strong><p>Search jobs by role and location. The portal also supports recruiter listings and application tracking.</p><aside><small>Job search</small><strong>Frontend Developer</strong>Remote · Full-time</aside><p>Browse sample listings without signing in.</p><button id=\"go\" disabled>Connecting to demo…</button> <span id=\"msg\" role=\"status\"></span></section><footer>Project preview <a href=\"https://github.com/bhandarirahulsingh\">GitHub profile ↗</a></footer></main><script>const btn=document.getElementById('go');async function check(){btn.disabled=true;btn.textContent='Connecting to demo…';for(let i=0;i<8;i++){try{const r=await fetch('/api/health',{cache:'no-store',signal:AbortSignal.timeout(12000)});if(r.ok&&await r.json()){btn.textContent='Open live demo →';btn.disabled=false;btn.onclick=()=>location.assign('/jobs.html');return}}catch{}await new Promise(done=>setTimeout(done,4000))}btn.textContent='Retry live demo';btn.disabled=false;btn.onclick=check}check()</script></html>")
