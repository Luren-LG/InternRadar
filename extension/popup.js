const base = 'http://127.0.0.1:8173'
const form = document.querySelector('form')
const fields = form.querySelector('fieldset')
const statusLine = form.querySelector('p')
function notify(message, warn=false) {
  statusLine.textContent=message
  statusLine.classList.toggle('warn',warn)
}

async function save() {
  if (fields.disabled || !form.reportValidity()) return
  const data=Object.fromEntries(new FormData(form))
  if (!data.company.trim() || !data.title.trim() || !/^https?:\/\//i.test(data.link)) {
    notify('请核对企业、岗位和网页链接。',true)
    return
  }
  fields.disabled=true
  notify('正在保存…')
  try {
    const response=await fetch(base+'/api/jobs',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...data,stage:'待投递'}),
      signal:AbortSignal.timeout(7000),redirect:'error'
    })
    if (response.ok) {
      notify('已收藏至「待投递」')
      form.querySelector('button').textContent='已保存 ✓'
      return
    }
    notify(response.status===409?'这个链接已收藏，原记录已保留。':'保存失败，请核对各字段与链接长度。',true)
  } catch {
    notify('连接失败，请双击项目中的 start.cmd，服务启动后重试。',true)
  }
  fields.disabled=false
}
form.addEventListener('submit',event=>{event.preventDefault();save()})

async function start(){
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
  if(!/^https?:\/\//i.test(tab?.url) || new URL(tab.url).origin===base){
    notify('请在企业招聘官网打开具体岗位，再点击插件。',true)
    return
  }
  const [{result}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:extractJob})
  if(!result || result.link!==tab.url) throw Error()
  const review=document.querySelector('#review')
  review.onclick=async()=>{
    review.disabled=true
    try {
      const response=await fetch(base+'/api/captures',{
        method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',
        body:JSON.stringify({link:result.link,jd:result.jd,company:result.company,title:result.title,city:result.city})
      })
      if(!response.ok) throw Error()
      await chrome.tabs.create({url:base+'/#capture='+await response.json()})
    } catch {notify('请检查本机 V0.4 服务是否已启动。',true)}
    finally {review.disabled=false}
  }
  if(!result.company){
    try {
      const rows=await fetch(base+'/companies.json',{signal:AbortSignal.timeout(2500)}).then(r=>r.json())
      const matches=rows.filter(r=>new URL(r.url).hostname===new URL(tab.url).hostname)
      if(matches.length===1) result.company=matches[0].name
    } catch { /* Manual entry remains available offline. */ }
  }
  const names=['company','title','city','notes','link']
  for(const name of names) form.elements[name].value=result[name]||''
  fields.disabled=false
  const complete=names.every(name=>{
    const input=form.elements[name]
    return input.value.trim() && (input.maxLength<0||input.value.length<=input.maxLength)
  })
  if(result.multiple){
    notify('页面包含多个岗位，建议打开具体职位后再收藏。',true)
  } else if(complete && (result.structured || /实习|工程师|开发|产品|运营|设计|分析|助理|intern|engineer/i.test(result.title)) &&
            !/职位列表|岗位列表|招聘首页|全部职位|校园招聘官网/.test(result.title)) {
    await save()
  } else {
    notify('请核对提取结果，补充缺失信息后保存。',true)
  }
  review.disabled=false
}
start().catch(()=>notify('当前页面无法读取，请打开普通招聘详情网页并刷新重试。',true))
