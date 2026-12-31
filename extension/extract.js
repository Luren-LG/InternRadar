// Runs in the active tab's isolated world. Keep all dependencies inside.
function extractJob() {
  const clean = s => typeof s === 'string' ? s.replace(/\u00a0/g,' ').trim() : ''
  function plain(value) {
    if (Array.isArray(value)) return value.map(plain).join('\n')
    const text = clean(value).replace(/<br\s*\/?>|<\/(?:p|li|div)>/gi, '\n')
    const template = document.createElement('template')
    template.innerHTML = text
    return template.content.textContent.trim().replace(/\n{2,}/g,'\n')
  }
  const postings = []
  function collect(obj) {
    if (!obj || typeof obj !== 'object') return
    if (Array.isArray(obj)) return obj.forEach(collect)
    if ([obj['@type']].flat().includes('JobPosting')) postings.push(obj)
    else Object.values(obj).forEach(collect)
  }
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try { collect(JSON.parse(script.textContent)) } catch { /* malformed optional metadata */ }
  }
  const job = postings.length === 1 ? postings[0] : {}
  const text = selector => {
    for (const node of document.querySelectorAll(selector)) {
      if (node.getClientRects().length && clean(node.innerText)) return clean(node.innerText)
    }
    return ''
  }
  const body = document.querySelector('main, [role=main], .job-detail, .position-detail') || document.body
  const lines = body.innerText.split(/\n+/).map(clean).filter(Boolean)
  function field(pattern) {
    const index = lines.findIndex(s => pattern.test(s))
    if (index < 0) return ''
    const value = lines[index].replace(pattern,'') || lines[index+1] || ''
    return value.split(/\s+[|｜·]\s+|\s+(?:工作地点|岗位职责|职位类别|招聘人数|发布时间|任职要求)[：:]/)[0].trim()
  }
  const heading = /^(?:任职要求|岗位要求|职位要求|任职资格|岗位资格|招聘要求|申请条件|岗位条件|资质要求|基本要求|Qualifications|Requirements|What you bring)\s*[：:]?\s*/i
  const stop = /^(?:岗位职责|职位描述|工作职责|工作内容|职位信息|公司介绍|工作地点|职位推荐|相关职位|相似职位|推荐职位|立即申请|立即投递|投递简历|申请职位|联系方式|福利待遇|Benefits|Apply now)\s*[：:]?/i
  function requirements(rows) {
    const index = rows.findIndex(s=>heading.test(s))
    if (index < 0) return ''
    const section = [rows[index].replace(heading,'')]
    for (const line of rows.slice(index+1)) {
      if (stop.test(line)) break
      section.push(line)
    }
    return section.filter(Boolean).join('\n').slice(0,8000)
  }
  const locations = [job.jobLocation].flat().filter(Boolean).map(loc=>{
    const address = loc.address || loc
    return typeof address === 'string' ? address : address.addressLocality || address.addressRegion || loc.name
  }).filter(Boolean)
  const title = clean(job.title) || field(/^(?:岗位名称|职位名称|招聘岗位)\s*[：:]\s*/) ||
    text('[itemprop="title"],.job-title,.position-title,.job-name,.position-name,[class*="jobTitle"],[class*="positionTitle"]') ||
    text('h1') || document.title.split(/\s*[-_|｜]\s*/)[0]
  const company = clean(job.hiringOrganization?.name) || clean(job.hiringOrganization) ||
    field(/^(?:公司名称|招聘单位|所属公司|用人单位|企业名称|公司)\s*[：:]\s*/) ||
    text('[itemprop="hiringOrganization"] [itemprop="name"],.company-name,[class*="companyName"]')
  const city = [...new Set(locations)].join('、') ||
    field(/^(?:工作地点|工作城市|工作地区|工作地址|办公地点|地点|Location)\s*[：:]?\s*/i) ||
    text('[itemprop="addressLocality"],.job-location,.position-location,.job-city,[class*="jobLocation"]') ||
    (job.jobLocationType==='TELECOMMUTE'?'远程':'')
  const notes = plain(job.qualifications) || requirements(lines) ||
    text('.job-requirements,.job-requirement,.position-requirement,[itemprop="qualifications"]') ||
    requirements(plain(job.description).split('\n').map(clean)) || clean(window.getSelection()?.toString())
  const multiple = postings.length>1 || document.querySelectorAll('.job-card,.position-card,[itemtype$="/JobPosting"]').length>1
  const jd = (clean(window.getSelection()?.toString()) || clean(body.innerText) || plain(job.description)).slice(0,16000)
  return {company,title,city,notes,jd,link:location.href,multiple,structured:postings.length===1}
}
