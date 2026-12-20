import {defineConfig} from 'vite'
import {readFileSync,readdirSync} from 'node:fs'
import {api} from './api.mjs'

export default defineConfig({
  publicDir:false,
  css:{postcss:{plugins:[]}},
  plugins:[{
    name:'snf-cleanroom',
    configureServer(server){ server.middlewares.use(api) },
    configurePreviewServer(server){ server.middlewares.use(api) },
    generateBundle(){
      for(const fileName of readdirSync('.').filter(f=>/\.(png|svg)$/.test(f))){
        this.emitFile({type:'asset',fileName,source:readFileSync(fileName)})
      }
    }
  }]
})
