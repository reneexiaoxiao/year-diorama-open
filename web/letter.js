// Included only in the standalone invitation. Never calls the room service.
;(()=>{
  const data=window.invitation||location.hash.slice(1)
  // Opening another invite in this tab may only change the fragment.
  window.addEventListener('hashchange',()=>{if(location.hash)location.reload()})
  if(location.hash){try{history.replaceState(null,'',location.pathname)}catch{}}
  const [kind,tag,index,ticket,spki,players,round,scope]=data.split('.')
  const modern=kind==='I2'
  const valid=modern?/^I2\.[0-9A-F]{8}\.(?:[1-9]|10)\.[\w-]{32}\.[\w-]{392}\.(?:[2-9]|10)\.[1-9]\d{0,8}\.[\w-]{32}$/.test(data)&&Number(index)<=Number(players):/^I1\.[0-9A-F]{8}\.(?:[1-9]|10)\.[\w-]{32}\.[\w-]{392}$/.test(data)
  const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  window.letter={
    name:valid?'第 '+index+' 座岛':'个人草稿',
    status:valid?'场次 '+tag+' · 第 '+index+' 座岛':'未带邀请 · 只存本机',
    valid,modern:valid&&modern,
    audience:valid&&modern?players+' 席 · 第 '+round+' 轮':'',
    async seal({title,quote,action,original}){
      let reference
      if(action){
        if(!valid||!modern||!['allow','pause'].includes(action)||!/^R[12]\.[\w-]{342}\.[\w-]{16}\.[\w-]+$/.test(original)||original.length>4096)throw Error('reference')
        const bytes=Uint8Array.from(atob(original.split('.')[3].replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
        reference=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
      }
      if(!valid)throw Error('invitation')
      const rsa={name:'RSA-OAEP',hash:'SHA-256'}
      const bytes=Uint8Array.from(atob(spki.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
      const pk=await crypto.subtle.importKey('spki',bytes,rsa,false,['wrapKey'])
      const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
      const iv=crypto.getRandomValues(new Uint8Array(12))
      const wrapped=await crypto.subtle.wrapKey('raw',aes,pk,rsa)
      const body=new TextEncoder().encode(JSON.stringify({ticket,scope,players:modern?Number(players):undefined,round:modern?Number(round):undefined,title,quote,action,reference}))
      const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,body)
      return [modern?'R2':'R1',encode(wrapped),encode(iv),encode(sealed)].join('.')
    }
  }
})()
