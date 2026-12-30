# InternRadar 实习雷达

V0.2.2 以实习为优先，收录 231 个企业及下属单位入口，包括 38 个实习专区、41 个校园招聘页、111 个招聘主页和 41 个海外学生项目。校园招聘与综合招聘站点需要继续筛选实习岗位。具体开放时间、工作地点及资格以发布方为准。

导航支持按行业、类型、关键词组合筛选。可以在「自定义」中管理个人入口。「最近访问」保留最近打开的 30 家企业，再次访问会移到最前。自定义数据、星标和历史记录仅存储在当前浏览器与站点下。

[本次链接检查](LINKS.md) · [最新自动巡检](https://github.com/Luren-LG/InternRadar/actions/workflows/links.yml)

每周一北京时间 09:17 定时巡检，也可手动运行。向 main 推送内置目录、工作流或巡检脚本变更也会触发。查看运行摘要或下载 link-report。单站异常列入报告，任务成功仅表示巡检完成。自动检查只读取内置目录。可在项目根目录使用 Python 3 和 curl 运行 python scripts/check_links.py 刷新 LINKS.md。

1. 启动后打开 [招聘官网导航](http://127.0.0.1:8173/careers.html)，收藏目标公司。星标保存在当前浏览器的 localStorage 中。
2. 在企业官网找到职位后，将链接和岗位描述手动保存到「我的岗位」。
3. 按城市、截止日期和投递进度管理机会。示例岗位为虚构数据。

个人本地岗位库，使用 Java 17、Spring Boot、Vue 3 和 H2。安装 JDK 17 和 Maven 后，在项目根目录运行 mvn spring-boot:run 或双击 start.cmd。看到 Started Radar 后打开 http://127.0.0.1:8173/ 。按 Ctrl+C 停止服务。

点击添加岗位，填写公司和职位，按需粘贴原链接和 JD。通过查看 / 编辑修改投递进度。查看示例展示独立的虚构数据。

个人记录保存在 data/，备份时先停服务再复制该目录。单用户本地运行，仅监听回环地址。Vue 运行时随项目分发，许可见 Vue-LICENSE。

## 第一次读代码

从 src/main/resources/static/app.js 的 save 开始，跟踪 POST /api/jobs 到 src/main/java/radar/Radar.java 的 save，再看 src/main/resources/schema.sql 中 link 的唯一约束。试着解释为什么重复链接返回 409，而两个没有链接的岗位可以同时保存。

## 贡献招聘入口

在 src/main/resources/static/companies.json 中维护企业名称、类型、行业、招聘域名和别名。欢迎通过 Issue 或 PR 补充官方渠道和反馈失效链接。

项目采用 [MIT 许可证](LICENSE)。Vue 运行时的版权声明见 [Vue-LICENSE](Vue-LICENSE)。
