import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFile,mkdir,copyFile,stat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const project=fileURLToPath(new URL('../',import.meta.url))
const sha=async p=>createHash('sha256').update(await readFile(p)).digest('hex')
export async function restoreWebAssets(root=path.join(project,'dist-web')){
 root=path.resolve(root)
 const marker=path.join(root,'.shared-assets.json')
 let manifest
 try{manifest=JSON.parse(await readFile(marker,'utf8'))}catch(e){if(e.code==='ENOENT')return 0;throw e}
 if(manifest.version!==1||!manifest.assets||typeof manifest.assets!=='object'||Array.isArray(manifest.assets))throw new Error('Invalid shared assets manifest')
 const sourceRoot=path.join(project,'dist')
 let count=0
 for(const [relative,expected] of Object.entries(manifest.assets)){
  const parts=relative.split('/')
  if(parts[0]!=='assets'||parts.some(p=>!p||p==='.'||p==='..'||!/^[A-Za-z0-9._-]+$/.test(p))||! /^[a-f0-9]{64}$/.test(expected))throw new Error('Unsafe shared asset '+relative)
  const dst=path.resolve(root,...parts),src=path.resolve(sourceRoot,...parts)
  if(!dst.startsWith(root+path.sep)||!src.startsWith(sourceRoot+path.sep))throw new Error('Unsafe path '+relative)
  try{await stat(dst);if(await sha(dst)!==expected)throw new Error('Web asset changed: '+relative)}
  catch(e){
   if(e.code!=='ENOENT')throw e
   if(await sha(src)!==expected)throw new Error('Missing or changed portable asset: '+relative)
   await mkdir(path.dirname(dst),{recursive:true})
   await copyFile(src,dst)
   if(await sha(dst)!==expected)throw new Error('Copy failed: '+relative)
   count++
  }
 }
 if(count)console.log('Restored '+count+' shared web assets.')
 return count
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await restoreWebAssets()
