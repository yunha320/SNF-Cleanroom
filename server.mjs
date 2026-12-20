import {createServer} from 'node:http'
import {readFileSync, readdirSync} from 'node:fs'
import {extname, join} from 'node:path'
import {api} from './api.mjs'

const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}
const files = new Map()
for (const path of readdirSync('dist', {recursive:true})) {
  const type = mime[extname(path)]
  if (type) files.set('/'+path.replaceAll('\\','/'), {type, body:readFileSync(join('dist',path))})
}
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '127.0.0.1'
createServer((req,res) => api(req,res,() => {
  const path = req.url.split('?')[0]
  const file = files.get(path === '/' ? '/index.html' : path)
  if (!file) return res.writeHead(404).end()
  res.writeHead(200, {'Content-Type':file.type, 'X-Content-Type-Options':'nosniff'})
  res.end(file.body)
})).listen(port,host,() => console.log('SNF Cleanroom running at http://'+host+':'+port))
