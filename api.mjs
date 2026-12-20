import {GET, POST} from './room.ts'

export async function api(req, res, next) {
  if (req.url.split('?')[0] !== '/api/room') return next()
  try {
    let response
    if (req.method === 'GET') response = await GET()
    else if (req.method === 'POST') {
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 1024) return res.writeHead(413).end()
        chunks.push(chunk)
      }
      response = await POST(new Request('http://localhost/api/room', {
        method:'POST', headers:{'Content-Type':req.headers['content-type'] || ''},
        body:Buffer.concat(chunks)
      }))
    } else return res.writeHead(405).end()
    res.writeHead(response.status, Object.fromEntries(response.headers))
    res.end(await response.text())
  } catch (err) {
    console.error(err.message)
    res.writeHead(500).end()
  }
}
