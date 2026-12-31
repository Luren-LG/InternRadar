const endpoint = '/api/jobs'
Vue.createApp({
  data: () => ({
    stages:['待投递','已投递','笔试','面试','Offer','已结束'],
    examples:[
      {id:1,company:'星桥科技',title:'Java 后端开发实习生',city:'北京',stage:'待投递'},
      {id:2,company:'青禾数据',title:'AI 应用开发实习生',city:'西安',stage:'面试'},
      {id:3,company:'远山信息',title:'测试开发实习生',city:'太原',stage:'已投递'}
    ],
    jobs:[], demo:false, stage:'全部', city:'', q:'', sort:'最近添加',
    draft:{}, message:'', error:'', busy:false,
    providers:{},provider:'DeepSeek',skills:'',jd:'',result:null,parsing:false,aiError:'',
    labels:{summary:'岗位摘要',category:'实习类型',salary:'薪资',duration:'实习时长',days:'每周出勤',
      eligibility:'2027 届本科',evidence:'资格原文',stack:'技术栈',requirements:'任职要求',gaps:'技能差距'},
  }),
  computed:{
    items(){return this.demo ? this.examples : this.jobs},
    cities(){return [...new Set(this.items.map(j=>j.city).filter(Boolean))]},
    base(){
      return this.items.filter(j=>(!this.city || j.city===this.city) &&
        [j.company,j.title,j.notes,j.analysis].join(' ').toLowerCase().includes(this.q.toLowerCase()))
    },
    visible(){
      const rows=this.base.filter(j=>this.stage==='全部'||j.stage===this.stage)
      if(this.sort==='截止日优先') rows.sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999'))
      return rows
    }
  },
  async mounted(){
    await this.load()
    try {
      this.providers=await (await fetch('/api/ai')).json()
      if(!this.providers.DeepSeek && this.providers['阿里云百炼'])this.provider='阿里云百炼'
    } catch {this.error='请重新启动 V0.4 后端'}
    const capture=location.hash.match(/^#capture=([a-f0-9-]+)$/)
    if(capture){
      history.replaceState(null,'',location.pathname)
      try {
        const r=await fetch('/api/captures/'+capture[1],{cache:'no-store'})
        if(!r.ok)throw Error()
        const {jd,...info}=await r.json()
        const old=this.jobs.find(j=>j.link===info.link)
        this.edit(old||{...info,notes:jd,stage:'待投递'},jd)
      }catch{this.error='预览已过期，请重新点击插件'}
    }
  },
  methods:{
    async load(){
      try {
        const r=await fetch(endpoint)
        if(!r.ok) throw Error()
        this.jobs=await r.json()
        this.error=''
      } catch {this.error='读取失败，请确认服务运行后刷新页面'}
    },
    reset(){this.q=this.city='';this.stage='全部';this.sort='最近添加'},
    edit(job,source){
      this.draft={...job}
      this.jd=source??[job.company,job.title,job.city,job.notes].filter(Boolean).join('\n')
      this.message=this.aiError=''
      this.result=this.report(job)
      this.$refs.modal.showModal()
      this.$refs.modal.scrollTop=0
    },
    report(job){
      try{return JSON.parse(job.analysis||'null')}catch{return null}
    },
    async analyze(){
      const draft=this.draft
      this.parsing=true
      this.aiError=''
      try{
        const r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({provider:this.provider,jd:this.jd,skills:this.skills})})
        const result=await r.json()
        if(draft!==this.draft)return
        if(!r.ok){this.aiError=result.message||'解析失败';return}
        this.result=result
        for(const key of ['company','title','city']){
          if(!draft[key] && result[key]!=='未说明')draft[key]=result[key]
        }
        if(!draft.notes)draft.notes=this.jd
      }catch{this.aiError='无法解析，请检查本机服务'}
      finally{this.parsing=false}
    },
    remove(){if(confirm('确定删除这个岗位及备注？')) this.write(endpoint+'/'+this.draft.id,{method:'DELETE'})},
    save(){
      this.write(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...this.draft,analysis:this.result?JSON.stringify(this.result):null,deadline:this.draft.deadline||null})})
    },
    async write(url,options){
      if(this.busy)return
      this.busy=true
      try {
        const r=await fetch(url,options)
        if(!r.ok){this.message=r.status===409?'已收藏过该链接':'操作失败，请检查岗位名称、公司和链接';return}
        this.$refs.modal.close()
        this.demo=false
        this.reset()
        await this.load()
      } catch {this.message='无法连接本地服务'}
      finally {this.busy=false}
    }
  }
}).mount('#app')
