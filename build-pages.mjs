// Run "npm ci" then "node build-pages.mjs" before committing client changes.
// GitHub Pages serves the main branch root. Room presence and chat use the live game server.
import {build} from 'vite'
import {writeFile} from 'node:fs/promises'
const endpoint = 'https://cleanroom-club.firmwaxwing5.chatgpt.site/api/room'
const result = await build({
  configFile:false, publicDir:false, mode:'production',
  define:{'process.env.NODE_ENV':'"production"'},
  build:{
    target:'es2022', write:false, minify:true,
    rollupOptions:{input:'main.tsx',output:{format:'es',entryFileNames:'snf-game.js'}}
  },
  plugins:[{
    name:'snf-pages',
    enforce:'pre',
    transform(source, id){
      if(id.endsWith('/main.tsx')){
        return source.replace("import './globals.css'", `
          import css from './globals.css?raw'
          const style = document.createElement('style')
          style.textContent = css.replaceAll("url('/", "url('./")
          document.head.append(style)
        `)
      }
      if(id.endsWith('/page.tsx') || id.endsWith('/process.tsx')){
        return source.replaceAll('url(/','url(./')
          .replaceAll("location.origin+'/'","new URL('./', location.href).href")
          .replaceAll("'/api/room'", JSON.stringify(endpoint))
          .replaceAll("'Content-Type':'application/json'","'Content-Type':'text/plain'")
      }
    }
  }]
})
const [chunk] = result.output
if(result.output.length!==1 || chunk.type!=='chunk' || !chunk.code.includes(endpoint) || !chunk.code.includes('text/plain') || !chunk.code.includes('cleanroom.png')) {
  throw Error('Review the game bundle, CSS and room endpoint before publishing.')
}
await writeFile('snf-game.js',chunk.code)
