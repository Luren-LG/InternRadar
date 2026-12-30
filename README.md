# InternRadar 实习雷达

面向大学生的自托管实习求职工具。V0.2.1 收录 134 个企业及下属单位招聘入口，支持按企业性质和行业筛选、搜索简称、星标收藏。招聘信息以各企业官网为准。详见[链接检查记录](LINKS.md)。132 个入口返回 HTTP 200，另有 2 个访问受限。动态页面、登录页和待复核入口已在页面标注。

1. 启动后打开 [招聘官网导航](http://127.0.0.1:8173/careers.html)，收藏目标公司。星标保存在当前浏览器的 localStorage 中。
2. 在企业官网找到职位后，将链接和岗位描述手动保存到「我的岗位」。
3. 按城市、截止日期和投递进度管理机会。示例岗位为虚构数据。

个人本地岗位库，使用 Java 17、Spring Boot、Vue 3 和 H2。安装 JDK 17 和 Maven 后，在项目根目录运行 mvn spring-boot:run 或双击 start.cmd。看到 Started Radar 后打开 http://127.0.0.1:8173/ 。按 Ctrl+C 停止服务。

点击添加岗位，填写公司和职位，按需粘贴原链接和 JD。通过查看 / 编辑修改投递进度。查看示例展示独立的虚构数据。

个人记录保存在 data/，备份时先停服务再复制该目录。单用户本地运行，仅监听回环地址。Vue 运行时随项目分发，许可见 Vue-LICENSE。

## 第一次读代码

从 src/main/resources/static/app.js 的 save 开始，跟踪 POST /api/jobs 到 src/main/java/radar/Radar.java 的 save，再看 src/main/resources/schema.sql 中 link 的唯一约束。试着解释为什么重复链接返回 409，而两个没有链接的岗位可以同时保存。

## 贡献招聘入口

在 src/main/resources/static/careers.js 中维护企业名称、类型、行业、招聘域名和别名。欢迎通过 Issue 或 PR 补充官方渠道和反馈失效链接。

项目采用 [MIT 许可证](LICENSE)。Vue 运行时的版权声明见 [Vue-LICENSE](Vue-LICENSE)。
