const directory = [
  ['中国移动','央企','通信','job.10086.cn','移动 CMCC'],
  ['中国电信','央企','通信','job.chinatelecom.com.cn','电信 Telecom'],
  ['国家电网','央企','能源','zhaopin.sgcc.com.cn','国网 SGCC'],
  ['南方电网','央企','能源','zhaopin.csg.cn','南网 CSG'],
  ['中国石化','央企','能源','job.sinopec.com','中石化 Sinopec'],
  ['国家能源集团','央企','能源','zhaopin.chnenergy.com.cn','国能'],
  ['中国国家铁路集团','央企','交通','rczp.china-railway.com.cn','国铁 铁路局'],
  ['广州地铁','地方国企','交通','gzmetro.zhiye.com','广铁 地铁'],
  ['浦发银行','地方国企','金融','job.spdb.com.cn','浦发 SPDB'],
  ['中国工商银行','国有大行','金融','job.icbc.com.cn','工行 ICBC'],
  ['中国建设银行','国有大行','金融','job.ccb.com','建行 CCB'],
  ['交通银行','国有大行','金融','job.bankcomm.com','交行'],
  ['腾讯','互联网','综合互联网','careers.tencent.com','腾讯 Tencent 微信 QQ 游戏'],
  ['字节跳动','互联网','内容社区','jobs.bytedance.com/campus','字节 抖音 Bytedance'],
  ['阿里巴巴','互联网','电商','talent.alibaba.com','阿里 淘宝 天猫 Alibaba'],
  ['百度','互联网','综合互联网','talent.baidu.com','Baidu 搜索'],
  ['京东','互联网','电商','campus.jd.com','JD'],
  ['美团','互联网','本地生活','zhaopin.meituan.com','Meituan 点评'],
  ['哔哩哔哩','互联网','内容社区','jobs.bilibili.com','B站 bilibili'],
  ['快手','互联网','内容社区','zhaopin.kuaishou.cn','kuaishou'],
  ['小红书','互联网','内容社区','job.xiaohongshu.com','小红书 rednote']
].map(([name,type,industry,path,aliases])=>({name,type,industry,path,aliases,host:path.split('/')[0]}))

const key='internradar.careers.v1'
Vue.createApp({
  data:()=>({directory, favorites:[], group:'全部', industry:'', query:'', only:false, error:''}),
  mounted(){
    try {
      const saved=JSON.parse(localStorage.getItem(key)||'[]')
      this.favorites=directory.filter(d=>saved.includes(d.host)).map(d=>d.host)
    } catch {this.error='无法读取浏览器收藏'}
  },
  computed:{
    groups(){return ['全部',...new Set(directory.map(d=>d.type))]},
    industries(){return [...new Set(directory.map(d=>d.industry))]},
    results(){
      return directory.filter(d=>(this.group==='全部'||d.type===this.group)
        && (!this.industry||d.industry===this.industry)
        && (!this.only||this.favorites.includes(d.host))
        && [d.name,d.host,d.aliases].join(' ').toLowerCase().includes(this.query.toLowerCase()))
    }
  },
  methods:{
    toggle(host){
      const next=this.favorites.includes(host)?this.favorites.filter(x=>x!==host):[...this.favorites,host]
      try {
        localStorage.setItem(key,JSON.stringify(next))
        this.favorites=next
        this.error=''
      } catch {this.error='收藏保存失败，请允许本地存储'}
    },
    reset(){this.only=false;this.group='全部';this.industry=this.query=''}
  }
}).mount('#directory')
