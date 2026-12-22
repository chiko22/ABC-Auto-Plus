import {startStaticServer} from './static-http.mjs'
const local=await startStaticServer({port:4173})
console.log('ABC Auto+ SEO preview: '+local.origin+local.manifest.base)
process.on('SIGINT',async()=>{await local.close();process.exit(0)})
