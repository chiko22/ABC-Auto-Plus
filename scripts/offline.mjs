import {readFileSync,readdirSync,unlinkSync,writeFileSync} from 'node:fs'
import {join,posix,resolve,sep} from 'node:path'

const dist=resolve(process.argv[2]??'dist')
const index=join(dist,'index.html')
const emitted=new Set()
const readEntry=relative=>{
 const path=resolve(dist,relative)
 if(!path.startsWith(dist+sep))throw new Error('Entry path leaves the offline build: '+relative)
 emitted.add(path)
 return readFileSync(path,'utf8')
}
const scriptPattern=/<script\b[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g
const stylePattern=/<link\b[^>]*rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g
let html=readFileSync(index,'utf8')
const chunks=readdirSync(join(dist,'assets'),{recursive:true}).map(String).filter(p=>/\.(?:m?js|css)$/.test(p))
const entries=[...html.matchAll(scriptPattern),...html.matchAll(stylePattern)].map(m=>m[1])
if(entries.length!==2||chunks.length!==2||chunks.some(p=>!entries.includes('assets/'+p.replace(/\\/g,'/')))){
 throw new Error('Expected a single-script, single-style offline build, not a split web build.')
}
html=html.replace(scriptPattern,(_,src)=>'<script type="module">'+readEntry(src).replace(/<\/script/gi,'<\\/script')+'</script>')
html=html.replace(stylePattern,(_,src)=>{
 const css=readEntry(src).replace(/url\((['"]?)(\.\.?\/[^)'"]+)\1\)/g,(_m,_quote,url)=>'url(./'+posix.normalize(posix.join(posix.dirname(src),url))+')')
 return '<style>'+css+'</style>'
})
if(emitted.size!==2||!html.includes('<style>')||!html.includes('<script type="module">'))throw new Error('Could not inline the offline build')
writeFileSync(index,html)
for(const entry of emitted)unlinkSync(entry)
console.log('Portable build: JS/CSS inlined; redundant emitted copies removed.')
