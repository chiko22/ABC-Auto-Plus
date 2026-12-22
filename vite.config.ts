import {homeSeo,seoTags} from './src/seo-metadata.ts'
import {fileURLToPath,URL} from 'node:url'
import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({mode})=>{
 const web=mode==='web'
 const webBase=process.env.ABC_WEB_BASE||'/'
 if(web&&!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(webBase))throw new Error('ABC_WEB_BASE must be / or a path such as /showcase/')
 return {
  base:web?webBase:'./',
  plugins:[react(),...(web?[{name:'abc-web-base',transformIndexHtml:(html:string)=>{
   const esc=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
   const changed=html.replace(/<title>.*?<\/title>/, '<title>'+esc(homeSeo.title)+'</title>').replace(/<meta name="description" content="[^"]*">/,'')
   return {html:changed,tags:[
    {tag:'base',attrs:{href:webBase},injectTo:'head-prepend' as const},
    ...seoTags(homeSeo).map(({attr,key,content})=>({tag:'meta',attrs:{[attr]:key,content},injectTo:'head' as const}))
   ]}
  }}]:[])],
  resolve:{alias:web?[{find:/^\.\/page-views$/,replacement:fileURLToPath(new URL('./src/page-views.web.ts',import.meta.url))}]:[]},
  build:{
   outDir:web?'dist-web':'dist',
   modulePreload:web,
   ...(web?{}:{cssCodeSplit:false,rolldownOptions:{output:{codeSplitting:false}}}),
  },
 }
})
