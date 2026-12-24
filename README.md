# 智课协作 · CourseLab Hub（智能课程与实验项目协作平台）

> 《Web前端框架技术与设计》课程设计期末大作业（前后端分离 · Vue 3 宿主集成 React 19 跨框架微组件 · 全栈 TypeScript · SQLite · Vitest 组件测试 · 在线部署）

## 一、项目亮点与技术架构

1. **严格前后端分离**
   - **前端（`frontend/`）**：Vue 3.5 + TypeScript 5.7 + Vite 6 + Pinia 3 + Vue Router 4 + Tailwind CSS 4 + Axios + DOMPurify。
   - **后端（`backend/`）**：Node.js 22 + Express + TypeScript + SQLite（`node:sqlite` 关系型数据库，5 张核心表 + 外键约束 + 索引 + 自动种子数据）。
2. **三模式跨框架微组件集成（Vue 3 嵌入 React 19）**
   - **桥接宿主模式（`ReactMicroHost.vue`）**：通过 React 19 `createRoot` 挂载子树，Vue `watch` 深度同步响应式 Props，内建 `MicroErrorBoundary` 异常隔离与 `onBeforeUnmount` 自动卸载防泄漏。
   - **跨框架状态总线（`crossFrameworkBus.ts`）**：不可变快照 + 发布订阅模式，Vue Pinia 写入状态，React 19 通过 `useSyncExternalStore` 零撕裂订阅，实现主题切换、图表反选与任务流转双向通信。
   - **Web Components 标准封装（`registerReactWebComponent.ts`）**：将 `ReactStatusBadge` 封装为 `<react-status-badge>` Custom Element，采用 Shadow DOM 样式隔离与 `CustomEvent({ composed: true })` 跨框架事件派发。
   - **跨框架架构观测台（`/architecture`）**：实时展示 Vue 3 ↔ React 19 ↔ WebComponent 通信事件流。
3. **全栈 TypeScript 与高比例组件单元测试**
   - 前端 11 个核心 UI/微组件全部编写 Vitest 单元测试（`@vue/test-utils` + `@testing-library/react`），**组件测试率达 100%**（远超 `>= 50%` 要求）。
   - 后端使用 Vitest + Supertest 完成鉴权、权限拦截、CRUD 与聚合统计集成测试。
4. **工程化与安全实践**
   - 三层鉴权体系（路由守卫 + Bearer Token 中间件 + 角色按钮级权限：学生/助教/教师）。
   - 实验提交说明预览采用 DOMPurify 白名单净化防御 XSS 注入。
   - 全局 `errorHandler` 错误捕获与明暗双主题切换。

## 二、目录结构

```text
courselab-hub/
├── backend/                 # 独立后端（Express + TypeScript + SQLite）
├── frontend/                # 独立前端（Vue 3 + TS 主应用 + React 19 微组件）
├── cloud-functions/         # 腾讯云 EdgeOne Pages Node Cloud Functions 接口适配层
├── docs/                    # 课程设计文档（软件工程规范，>=15页，含 .md 与 .docx）
├── demo/                    # 约 2 分钟项目演示视频与分镜脚本
├── edgeone.json             # 腾讯云 EdgeOne Pages 部署配置
└── Dockerfile               # 全栈 Docker 容器化部署配置
```

## 三、本地运行指南

```bash
# 1. 安装依赖
npm --prefix backend install
npm --prefix frontend install

# 2. 启动后端（端口 8787，自动初始化 SQLite 数据库）
npm --prefix backend run dev

# 3. 启动前端（端口 5173，Vite 已代理 /api -> 8787）
npm --prefix frontend run dev

# 4. 运行测试与覆盖率报告
npm --prefix backend test
npm --prefix frontend run test:coverage
```

**演示账号**（密码均为 `123456`）：
- 学生：`student`
- 助教：`ta`（可对实验验收评分）
- 教师：`teacher`（完整管理与评分权限）

## 四、在线部署与交付清单

- **在线部署地址**：https://courselab-hub-phfwdxht.edgeone.run?eo_token=ba8a8b5a88301c0fd022a2b8dd7e6ff6&eo_time=1798102026
  > 说明：EdgeOne Makers 默认域名附带访问令牌参数，请整串打开；首次访问后自动换取 3 小时会话。
- **GitHub 公有仓库**：`https://github.com/Archer11-q/courselab-hub`（本地 Git 仓库已初始化并提交，待在 GitHub 创建空公有仓库后执行 `git push -u origin main`）
- **课程设计文档**：`docs/课程设计文档.docx`（及 `docs/课程设计文档.md`，含 5 张实机运行截图）
- **项目演示视频**：`demo/courselab-hub-demo.webm`（1280×720 HD，约 2 分钟 / 114 秒，含 `demo/demo-script.md`）

## 五、小组成员信息

- 姓名：`【待补充：姓名】`
- 学号：`【待补充：学号】`
- 班级：`【待补充：专业班级】`
- 组队模式：1 人独立完成（享 1.1 倍系数）
