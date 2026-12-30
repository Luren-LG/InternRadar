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
    draft:{}, message:'', error:'', busy:false
  }),
  computed:{
    items(){return this.demo ? this.examples : this.jobs},
    cities(){return [...new Set(this.items.map(j=>j.city).filter(Boolean))]},
    base(){
      return this.items.filter(j=>(!this.city || j.city===this.city) &&
        [j.company,j.title,j.notes].join(' ').toLowerCase().includes(this.q.toLowerCase()))
    },
    visible(){
      const rows=this.base.filter(j=>this.stage==='全部'||j.stage===this.stage)
      if(this.sort==='截止日优先') rows.sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999'))
      return rows
    }
  },
  mounted(){this.load()},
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
    edit(job){this.draft={...job};this.message='';this.$refs.modal.showModal()},
    remove(){if(confirm('确定删除这个岗位及备注？')) this.write(endpoint+'/'+this.draft.id,{method:'DELETE'})},
    save(){
      this.write(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...this.draft,deadline:this.draft.deadline||null})})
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
