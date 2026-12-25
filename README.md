# 智课协作 · CourseLab Hub（智能课程与实验项目协作平台）

《Web前端框架技术与设计》（SE3306）课程设计作品。系统基于前后端分离架构，实现 Vue 3.5 主应用深度集成 React 19 跨框架微组件、全栈 TypeScript、SQLite 关系型数据库持久化与高覆盖率 Vitest 组件测试。

## 一、核心技术与架构亮点

1. **前后端分离架构**
   - **前端（`frontend/`）**：Vue 3.5 + TypeScript 5.7 + Vite 6 + Pinia 3 + Vue Router 4 + Tailwind CSS 4 + Axios + DOMPurify。
   - **后端（`backend/`）**：Node.js 22 + Express + TypeScript + SQLite（`node:sqlite`，5 张关系表 + 外键级联 + 索引 + WAL 模式）。
2. **三模式跨框架微组件集成（Vue 3 嵌入 React 19）**
   - **泛型桥接宿主（`ReactMicroHost.vue`）**：通过 `createRoot` 挂载 React 19 微组件，Vue `watch` 深度同步响应式 Props，内建 `MicroErrorBoundary` 异常隔离与 `onBeforeUnmount` 自动卸载清理。
   - **跨框架状态总线（`crossFrameworkBus.ts`）**：不可变快照 + 发布订阅机制，Vue Pinia 写入状态，React 19 通过 `useSyncExternalStore` 零撕裂订阅，实现主题同步、图表反选与任务流转双向通信。
   - **Web Component 标准封装（`registerReactWebComponent.ts`）**：将 `ReactStatusBadge` 封装为 `<react-status-badge>` 自定义元素，采用 Shadow DOM 样式隔离与 `CustomEvent({ composed: true })` 跨框架事件派发。
   - **跨框架架构观测台（`/architecture`）**：实时可视化展示 `Vue -> React`、`React -> Vue`、`WebComponent` 事件流。
3. **测试与安全工程化**
   - 前端 11 个核心组件全部编写 Vitest 单元测试（组件测试率 **100%**，v8 总体行覆盖率 **81.18%**）；后端 5 项 API/SQLite 集成测试全部通过。
   - 路由守卫 + Bearer Token 中间件 + 角色按钮级三层鉴权；实验提交预览采用 DOMPurify 白名单净化防御 XSS。

## 二、快速启动

```bash
# 1. 安装依赖
npm --prefix backend install
npm --prefix frontend install

# 2. 启动后端（端口 8787，自动初始化 SQLite）
npm --prefix backend run dev

# 3. 启动前端（端口 5173，Vite 已代理 /api -> 8787）
npm --prefix frontend run dev

# 4. 运行测试与覆盖率统计
npm --prefix backend test
npm --prefix frontend run test:coverage
```

测试账号（密码均为 `123456`）：学生 `student`、助教 `ta`、教师 `teacher`。

## 三、在线部署与交付文件

- **在线部署地址（GitHub Pages · 永久有效）**：https://archer11-q.github.io/courselab-hub/
  > 说明：仓库已内置 `.github/workflows/deploy-pages.yml` 自动部署工作流，开启 GitHub Pages（Source 选择 GitHub Actions）后即可长期公开访问；本地与 Docker 运行时直连 Express + SQLite 后端，GitHub Pages 静态部署模式自动启用本地持久化数据层。
- **腾讯云 EdgeOne Pages 体验节点**：https://courselab-hub-phfwdxht.edgeone.run?eo_token=cd93c7b04fa3fc0ea14d203d961c1a52&eo_time=1798157285（含 Node Cloud Functions，默认预览令牌有效 3 小时，可在控制台点击 Preview 刷新）
- **课程设计文档**：`docs/课程设计文档.docx`（及 `docs/课程设计文档.md`）
- **项目演示视频**：`demo/courselab-hub-demo.webm`（1280×720 HD，114 秒，附 `demo/demo-script.md`）
- **容器化部署**：根目录提供 `Dockerfile`，支持一键构建全栈镜像。

## 四、作者信息

- 姓名：`[姓名]`
- 学号：`[学号]`
- 专业班级：`[专业班级]`
- 组队形式：1 人独立完成
