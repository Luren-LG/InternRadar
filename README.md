# InternRadar 实习雷达

V0.4.0 支持 DeepSeek 和阿里云百炼解析实习岗位。导航收录 231 个企业及下属单位入口，包括 38 个实习专区、41 个校园招聘页、111 个招聘主页和 41 个海外学生项目。

## AI 岗位解析

1. 安装 JDK 17、Maven。先停止占用 8173 端口的旧服务。Windows 双击 **start-ai.cmd**，依次输入 DeepSeek 和百炼密钥，回车跳过不用的服务。输入隐藏，密钥仅供本次进程使用。也可以提前设置 DEEPSEEK_API_KEY 或 DASHSCOPE_API_KEY 环境变量并运行 start.cmd。普通收藏无需密钥。
2. 在岗位库打开「添加岗位」或「查看 / 编辑」，核对 AI 面板内的正文。也可以更新并重新加载扩展后，在招聘页面选择岗位文本，点击插件中的「打开 AI 解析预览」。未选中文本时会读取可见正文前 16000 字符。预览草稿在本机内存中一次性读取，有效期两分钟。同一链接已收藏时打开已有记录。
3. 按需输入个人技能，选择服务并点击「解析岗位」。仅此操作将预览正文、技能发给所选服务，按服务商计费。请先去掉无关个人信息。核对薪资、实习类型、时长、出勤、2027 届本科资格及原文、技术要求、摘要与技能差距，确认后保存。模型只自动补齐空白的公司、岗位、城市和备注。重新分析后以最新结果为准。请结合原公告复核。

后端默认使用 deepseek-flash 和 qwen-plus，分别可通过 DEEPSEEK_MODEL、DASHSCOPE_MODEL 调整。请选择支持 JSON Object 的模型。百炼默认北京，DASHSCOPE_REGION 可设 singapore 或 virginia。使用华北 2 专属工作空间地址时设置 DASHSCOPE_WORKSPACE_ID（优先于地域）。更改配置后重启。配置状态仅表示发现密钥。

接口说明见 [DeepSeek JSON Output](https://api-docs.deepseek.com/guides/json_mode/) 与 [阿里云百炼结构化输出](https://help.aliyun.com/zh/model-studio/qwen-structured-output)。

## 安装实习收藏插件

1. 启动一个本地服务后，确认 [我的岗位](http://127.0.0.1:8173/) 可以打开。
2. 在地址栏输入 `chrome://extensions` 或 `edge://extensions`，打开开发者模式，选择「加载已解压的扩展程序」，选中包含 manifest.json 的 [extension](extension) 文件夹。将插件固定到工具栏。
3. 在企业官网打开单个岗位详情，等正文加载完成后点击插件，保持弹窗打开至保存完成。插件优先解析 JobPosting 结构化数据，其次读取可见字段、常用标签和本地企业目录。信息齐全且符合识别规则时自动加入「待投递」。
4. 内容缺失时可手动补充。提取不到任职要求时，可先选中页面上的要求段落再点击插件。多个岗位共用同一个网址时，请打开岗位独立链接。重复链接不会覆盖已有状态。弹窗中点击「我的岗位」查看和修正记录。

插件仅在点击时读取当前页面，使用 activeTab、scripting 及本机回环地址权限。企业目录和岗位保存请求仅发往 http://127.0.0.1:8173 。保存的原链接包含查询参数和片段，请在普通公开岗位页使用。嵌套框架、图片或特殊布局可能需要手动填写。

### 本机自测

在仓库根目录运行 `python -m http.server 8188 --bind 127.0.0.1 --directory tests`，打开 [模拟岗位](http://127.0.0.1:8188/job.html)，点击插件验证五个字段和重复收藏。测试结束后在岗位库删除「示例科技」。

导航支持按行业、类型、关键词组合筛选。可以在「自定义」中管理个人入口。「最近访问」保留最近打开的 30 家企业，再次访问会移到最前。自定义数据、星标和历史记录仅存储在当前浏览器与站点下。

[本次链接检查](LINKS.md) · [最新自动巡检](https://github.com/Luren-LG/InternRadar/actions/workflows/links.yml)

每周一北京时间 09:17 定时巡检，也可手动运行。向 main 推送内置目录、工作流或巡检脚本变更也会触发。查看运行摘要或下载 link-report。单站异常列入报告，任务成功仅表示巡检完成。自动检查只读取内置目录。可在项目根目录使用 Python 3 和 curl 运行 python scripts/check_links.py 刷新 LINKS.md。

1. 启动后打开 [招聘官网导航](http://127.0.0.1:8173/careers.html)，收藏目标公司。星标保存在当前浏览器的 localStorage 中。
2. 在企业官网找到职位后，使用插件收藏或手动添加岗位。
3. 按城市、截止日期和投递进度管理机会。示例岗位为虚构数据。

个人本地岗位库，使用 Java 17、Spring Boot、Vue 3 和 H2。安装 JDK 17 和 Maven 后，在项目根目录运行 mvn spring-boot:run 或双击 start.cmd。看到 Started Radar 后打开 http://127.0.0.1:8173/ 。按 Ctrl+C 停止服务。

点击添加岗位，填写公司和职位，按需粘贴原链接和 JD。通过查看 / 编辑修改投递进度。查看示例展示独立的虚构数据。

个人记录保存在 data/，备份时先停服务再复制该目录。单用户本地运行，仅监听回环地址。Vue 运行时随项目分发，许可见 Vue-LICENSE。

## 第一次读代码

从 src/main/resources/static/app.js 的 save 开始，跟踪 POST /api/jobs 到 src/main/java/radar/Radar.java 的 save，再看 src/main/resources/schema.sql 中 link 的唯一约束。试着解释为什么重复链接返回 409，而两个没有链接的岗位可以同时保存。

## 贡献招聘入口

在 src/main/resources/static/companies.json 中维护企业名称、类型、行业、招聘域名和别名。欢迎通过 Issue 或 PR 补充官方渠道和反馈失效链接。

项目采用 [MIT 许可证](LICENSE)。Vue 运行时的版权声明见 [Vue-LICENSE](Vue-LICENSE)。
