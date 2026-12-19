// Included only in the standalone invitation. Never calls the room service.
;(()=>{
  const data=window.invitation||location.hash.slice(1)
  if(location.hash){try{history.replaceState(null,'',location.pathname)}catch{}}
  const [kind,tag,index,ticket,spki]=data.split('.')
  const valid=/^I1\.[0-9A-F]{8}\.(?:[1-9]|10)\.[\w-]{32}\.[\w-]{392}$/.test(data)
  const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  window.letter={
    name:valid?'第 '+index+' 座岛':'个人草稿',
    status:valid?'场次 '+tag+' · 第 '+index+' 座岛':'未带邀请 · 只存本机',
    valid,
    async seal({title,quote}){
      if(!valid)throw Error('invitation')
      const rsa={name:'RSA-OAEP',hash:'SHA-256'}
      const bytes=Uint8Array.from(atob(spki.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
      const pk=await crypto.subtle.importKey('spki',bytes,rsa,false,['wrapKey'])
      const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
      const iv=crypto.getRandomValues(new Uint8Array(12))
      const wrapped=await crypto.subtle.wrapKey('raw',aes,pk,rsa)
      const body=new TextEncoder().encode(JSON.stringify({ticket,title,quote}))
      const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,body)
      return ['R1',encode(wrapped),encode(iv),encode(sealed)].join('.')
    }
  }
})()
