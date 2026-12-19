'use strict'
{
  window.addEventListener('hashchange',()=>{if(location.hash)location.reload()})
  const slot = 'archipelago.entry'
  const fragment = location.hash.slice(1)
  if(fragment){
    history.replaceState(null,'',location.pathname)
    sessionStorage.setItem(slot,fragment)
    sessionStorage.removeItem('island.table.v1')
  }
  const key = sessionStorage.getItem(slot)
  window.request = async (url,body) => {
    if(!key)throw Error('access')
    const res = await fetch(url,{
      method:body?'POST':'GET',credentials:'omit',redirect:'error',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:body?JSON.stringify(body):undefined, signal:AbortSignal.timeout(url==='/api/pulse'?2600:12000)
    })
    if(!res.ok)throw Error(({401:'access',403:'access',409:'edition',400:'invalid',412:'audience',422:'unmatched'})[res.status]||'offline')
    return res.json()
  }
}
