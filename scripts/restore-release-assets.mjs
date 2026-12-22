import {copyFileSync,existsSync,mkdirSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'

const project=fileURLToPath(new URL('../',import.meta.url))
const manifest=JSON.parse(readFileSync(new URL('./release-assets.json',import.meta.url),'utf8'))
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
let count=0
for(const [relative,digest] of Object.entries(manifest)){
 const parts=relative.split('/')
 if(parts[0]!=='assets'||parts.some(p=>!p||p==='.'||p==='..'||!/^[A-Za-z0-9._-]+$/.test(p)))throw new Error('Invalid asset path: '+relative)
 const target=join(project,'public',...parts)
 if(existsSync(target))continue
 const source=join(project,'dist',...parts)
 if(!existsSync(source)||sha(source)!==digest)throw new Error('Распакуйте архив целиком: отсутствует или повреждён '+relative)
 mkdirSync(dirname(target),{recursive:true})
 copyFileSync(source,target);count++
}
if(count)console.log('Восстановлено локальных ресурсов: '+count)
