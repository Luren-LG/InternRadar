const storageKey = 'internradar.navigation.v2'
const channels = ['实习专区','校园招聘','招聘主页','海外学生项目']
const empty = () => ({name:'',url:'',industry:'',type:'自定义',channel:channels[0]})

Vue.createApp({
  data:()=>({
    companies:[], custom:[], stars:[], history:[], channels,
    tab:'全部企业', channel:'', type:'', industry:'', query:'',
    draft:empty(), editing:'', error:'', warning:'', loading:true
  }),
  async mounted(){
    try {
      const response=await fetch('companies.json')
      if(!response.ok) throw Error()
      this.companies=await response.json()
    } catch {
      this.warning='企业目录加载失败，请刷新重试'
      this.loading=false
      return
    }
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey))
      if(saved){
        this.custom=saved.custom.filter(d=>/^https?:\/\//i.test(d.url))
        this.stars=saved.stars
        this.history=saved.history
      } else {
        const old=JSON.parse(localStorage.getItem('internradar.careers.v1')||'[]')
        this.stars=this.companies.filter(d=>old.includes(this.host(d))||old.includes(d.previous)).map(d=>d.name)
      }
    } catch {this.warning='本地数据读取失败，请检查浏览器存储设置'}
    this.loading=false
  },
  computed:{
    all(){return [...this.custom,...this.companies]},
    types(){return [...new Set(this.all.map(d=>d.type))]},
    industries(){return [...new Set(this.all.map(d=>d.industry))]},
    tabs(){return {'全部企业':this.all.length,'已收藏':this.stars.length,'最近访问':this.history.length,'自定义':this.custom.length}},
    scope(){
      if(this.tab==='最近访问') return this.history.map(h=>this.all.find(d=>d.name===h.name)).filter(Boolean)
      if(this.tab==='已收藏') return this.all.filter(d=>this.stars.includes(d.name))
      if(this.tab==='自定义') return this.custom
      return this.all
    },
    results(){
      const rows=this.scope.filter(d=>(!this.channel||d.channel===this.channel)
        &&(!this.type||d.type===this.type)&&(!this.industry||d.industry===this.industry)
        &&[d.name,d.aliases,this.host(d),d.industry].join(' ').toLowerCase().includes(this.query.toLowerCase()))
      return this.tab==='最近访问'?rows:rows.sort((a,b)=>channels.indexOf(a.channel)-channels.indexOf(b.channel))
    }
  },
  methods:{
    host(d){return new URL(d.url).hostname},
    persist(){
      try {
        localStorage.setItem(storageKey,JSON.stringify({custom:this.custom,stars:this.stars,history:this.history}))
      } catch {this.warning='本地保存失败，本次更改仅在当前页面有效'}
    },
    switchTab(t){this.tab=t;this.query=this.channel=this.industry=this.type=''},
    visit(d){
      this.history=[{name:d.name,time:Date.now()},...this.history.filter(h=>h.name!==d.name)].slice(0,30)
      this.persist()
    },
    visited(d){return new Date(this.history.find(h=>h.name===d.name).time).toLocaleString('zh-CN')},
    clearHistory(){if(confirm('清空最近访问记录？')){this.history=[];this.persist()}},
    toggle(d){
      this.stars=this.stars.includes(d.name)?this.stars.filter(s=>s!==d.name):[...this.stars,d.name]
      this.persist()
    },
    edit(d){
      this.editing=d?.name||''
      this.draft=d?{...d}:empty()
      this.error=''
      this.$refs.dialog.showModal()
    },
    save(){
      const d={...this.draft}
      try {
        const u=new URL(d.url)
        if(!['https:','http:'].includes(u.protocol)||u.username||u.password) throw Error()
        d.url=u.href
      } catch {this.error='请填写 http 或 https 开头的完整链接';return}
      if(!d.name){this.error='请填写企业名称';return}
      if(this.all.some(x=>x.name!==this.editing&&(x.name.toLowerCase()===d.name.toLowerCase()||new URL(x.url).href===d.url))){
        this.error='该企业或链接已存在';return
      }
      d.industry=d.industry||'其他'
      this.custom=[d,...this.custom.filter(x=>x.name!==this.editing)]
      this.stars=this.stars.map(n=>n===this.editing?d.name:n)
      this.history.forEach(h=>{if(h.name===this.editing)h.name=d.name})
      this.persist()
      this.switchTab('自定义')
      this.$refs.dialog.close()
    },
    remove(){
      if(!confirm('删除此自定义企业及对应星标和访问记录？'))return
      this.custom=this.custom.filter(x=>x.name!==this.editing)
      this.stars=this.stars.filter(n=>n!==this.editing)
      this.history=this.history.filter(h=>h.name!==this.editing)
      this.persist()
      this.switchTab('自定义')
      this.$refs.dialog.close()
    }
  }
}).mount('#directory')
