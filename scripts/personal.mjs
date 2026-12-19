import {randomBytes} from 'node:crypto'
import {readFileSync,statSync} from 'node:fs'
import http from 'node:http'
import {invitePage} from './invitations.mjs'

export function draft(file){
  if(!file)return {title:'',quote:''}
  if(!statSync(file).isFile()||statSync(file).size>8192)throw Error('size')
  const raw=readFileSync(file,'utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
  const [first,...lines]=raw.split('\n')
  let {title,quote}=file.toLowerCase().endsWith('.json')?JSON.parse(raw):{title:first,quote:lines.join('\n')}
  if(typeof title!=='string'||typeof quote!=='string')throw Error('type')
  title=title.trim();quote=quote.trim()
  if(!title||title.length>12||title.includes('\n')||!quote||quote.length>360||
    /[\ufffd\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]/u.test(title+quote))throw Error('format')
  return {title,quote}
}
export async function personal({title,quote}){
  const escape=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const html=invitePage('',true)
    .replace('id="title"',()=>`id="title" value="${escape(title)}"`)
    .replace('</textarea>',()=>escape(quote)+'</textarea>')
  const path='/'+randomBytes(24).toString('base64url')
  const server=http.createServer((req,res)=>{
    if(req.method!=='GET'||req.url!==path||req.headers.host!==new URL(base).host){
      res.writeHead(404);return res.end()
    }
    res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})
    res.end(html)
    server.close()
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  const base='http://127.0.0.1:'+server.address().port
  setTimeout(()=>server.close(),600000).unref()
  return base+path
}
