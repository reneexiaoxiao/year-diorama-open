import {invitePage} from './invitations.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const target=new URL('../.local/blank/',import.meta.url)
mkdirSync(target,{recursive:true})
writeFileSync(new URL('index.html',target),invitePage())
writeFileSync(new URL('.nojekyll',target),'')
