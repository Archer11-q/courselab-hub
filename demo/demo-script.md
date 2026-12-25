# 智课协作（CourseLab Hub）项目演示分镜与解说词（约 2 分钟）

- **演示视频文件**：`demo/courselab-hub-demo.webm`（1280×720 HD，114 秒 ≈ 2 分钟）
- **线上体验地址**：`https://courselab-hub-phfwdxht.edgeone.run?eo_token=cd93c7b04fa3fc0ea14d203d961c1a52&eo_time=1798157285`

| 时间段 | 画面模块 | 核心演示操作 | 对应评审点 |
|---|---|---|---|
| **0:00–0:16** | 登录与三层鉴权 | 展示未登录守卫拦截与学生/助教/教师三角色入口，点击「教师身份登录」进入主工作台 | 前后端分离、三层鉴权体系 |
| **0:16–0:36** | 学情仪表盘（Vue 3 + React 19） | 展示 Vue 3 指标卡与嵌入的 React 19 环形图/柱状图；点击 SE3306 课程柱状条反向筛选 Vue 3 实验列表 | **跨框架微组件集成（双向通信）** |
| **0:36–0:52** | 课程管理（Vue 3 + SQLite） | 浏览课程卡片与进度条，展开表单新建课程并持久化写入 SQLite 数据库 | SQLite 关系型数据库 CRUD |
| **0:52–1:14** | 实验协作看板（React 19 + 安全提交） | 在 React 19 四列看板中按高优先级筛选、推进任务状态，打开 Vue 3 提交弹窗输入 XSS 载荷演示 DOMPurify 安全净化预览 | 跨框架看板交互、DOMPurify 防 XSS |
| **1:14–1:34** | 代码片段库（React 19 + WebComponent） | 点击 Shadow DOM 封装的 `<react-status-badge>` 触发 CustomEvent 心跳；演示代码搜索与点赞持久化 | Web Components 样式隔离与事件通信 |
| **1:34–1:50** | 跨框架架构观测台与主题同步 | 查看 Vue ↔ React ↔ WebComponent 实时事件流，点击诊断广播并切换深色模式，验证 `useSyncExternalStore` 同步 | 架构技术亮点、深浅双主题 |
| **1:50–2:00** | 总结全景 | 切回深色模式仪表盘总览，展示完整工程交付能力 | 项目质量与界面完整性 |
