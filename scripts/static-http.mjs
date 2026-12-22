import http from 'node:http'
import {restoreWebAssets} from './restore-web-assets.mjs'
import {brotliCompress,gzip,constants} from 'node:zlib'
import {promisify} from 'node:util'
const br=promisify(brotliCompress),gz=promisify(gzip)
import path from 'node:path'
import {readFile,stat} from 'node:fs/promises'
export async function startStaticServer({root=path.resolve('dist-web'),port=0,compress=true}={}){
 await restoreWebAssets(root)
 const manifest=JSON.parse(await readFile(path.join(root,'seo-pages.json'),'utf8'))
 const {base}=manifest
 const allowed={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.json':'application/json','.xml':'application/xml; charset=utf-8'}
 const encodedCache=new Map()
 const server=http.createServer(async(req,res)=>{
  try{
   if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return}
   const url=new URL(req.url,'http://127.0.0.1')
   if(url.pathname===base.slice(0,-1)){res.writeHead(308,{Location:base+url.search}).end();return}
   if(!url.pathname.startsWith(base)){res.writeHead(404).end();return}
   const relative=decodeURIComponent(url.pathname.slice(base.length))
   let file=path.resolve(root,relative||'.')
   if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(400).end();return}
   let status=200
   try{
    const info=await stat(file)
    if(info.isDirectory()){
     if(!url.pathname.endsWith('/')){res.writeHead(308,{Location:url.pathname+'/'+url.search}).end();return}
     file=path.join(file,'index.html')
    }
    await stat(file)
    if(relative==='404/'||relative==='404.html')status=404
   }catch{file=path.join(root,'404.html');status=404}
   const body=await readFile(file),type=allowed[path.extname(file)]||'application/octet-stream'
   const canCompress=compress&&body.length>=1024&&/^(?:text\/|application\/(?:javascript|json|xml)|image\/svg\+xml)/.test(type)
   const accepts=String(req.headers['accept-encoding']||'').split(',').map(v=>v.trim().split(';'))
   const acceptsEncoding=name=>accepts.some(([value,...params])=>(value===name||value==='*')&&!params.some(p=>/^\s*q=0(?:\.0*)?\s*$/.test(p)))
   const encoding=canCompress?(acceptsEncoding('br')?'br':acceptsEncoding('gzip')?'gzip':''):''
   let payload=body
   if(encoding){
    const info=await stat(file),key=file+'|'+info.mtimeMs+'|'+body.length+'|'+encoding
    if(!encodedCache.has(key)){
     if(encodedCache.size>=512)encodedCache.clear()
     const result=encoding==='br'?br(body,{params:{[constants.BROTLI_PARAM_QUALITY]:4}}):gz(body,{level:6})
     encodedCache.set(key,result)
    }
    payload=await encodedCache.get(key)
   }
   const hashed=/^[\w-]+-[A-Za-z0-9_-]{8}\.(?:js|css|woff2)$/.test(path.basename(file))
   res.writeHead(status,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':status===200&&hashed?'public, max-age=31536000, immutable':'no-cache','Content-Length':payload.length,...(canCompress?{'Vary':'Accept-Encoding'}:{}),...(encoding?{'Content-Encoding':encoding}:{})})
   res.end(req.method==='HEAD'?undefined:payload)
  }catch{res.writeHead(500).end()}
 })
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)})
 return {server,manifest,origin:'http://127.0.0.1:'+server.address().port,close:()=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
}
