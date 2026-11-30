[English](README.md) · [Русский](README.ru.md)

# dsh-session-in-work

DeepSeek Harness 右下角的浮层**「处理中」启动器**：正在运行的、等待你回复的、以及已结束但未读的会话。

会话列表位于按工作空间分组的滚动区域里，因此另一个项目中正在运行的会话——或者你正在读别的对话时刚结束的会话——都不在视野内。启动器把它们留在视野中，且不改动自带列表：一个 44×44 的按钮浮在角落，位于所有栏之上、任何滚动区域之外，点开后展开列表。

## 什么算作处理中

| 原因 | 条件 | 文案 |
|---|---|---|
| `awaiting` | 在等你：审批、提问、计划确认 | "Awaiting reply" |
| `running` | 正在执行一轮 | "Running" |
| `unread` | 这一轮已结束但未读 | "Unread" |

按自上而下的顺序取第一个命中的条件。排序先按原因——等待回复、运行中、未读——同一原因内再按最近活动时间。空会话、子代理和已归档会话不进列表。没有处理中的会话时，启动器完全不渲染，角落保持空着。

## 界面

- 按钮上是列表图标和会话数量；图标和计数器使用 DeepSeek 蓝，计数器颜色跟随首要原因——有等待回复的为琥珀色，有运行中的为绿色，只剩未读时为蓝色；
- 面板取自 Harness 主题自身的材质：半透明的菜单表面配合宿主的背景模糊、它的柔和阴影与圆角；标题使用品牌字体 Montserrat；
- 点击后在按钮上方展开面板：标题「In work」、数量与若干行；
- 一行是原因圆点、会话标题，下面一行是「原因 · 工作空间」；
- 点击某行会在主面板中打开该会话并收起面板；
- 面板可用 Esc、点击面板外部、以及标题栏按钮关闭；焦点回到按钮上；
- 打开失败时会安静地显示一行「Could not open the session」，三秒后消失；
- 面板宽 360 px，最高为窗口高度的 60%，超出后内部滚动。

## 安装

```sh
dsh plugin --profile desktop add dsh-session-in-work
```

这条命令安装包并把它注册为配置文件（profile）的 bundle（`dsh.profile.bundles`），之后重启应用即可。卸载：

```sh
dsh plugin --profile desktop remove dsh-session-in-work
```

从本地仓库安装时传入目录即可：`dsh plugin --profile desktop add /path/to/dsh-session-in-work`。插件需要带 Web 客户端（桌面版或网页版）的 profile，且 `engines.dsh` 范围要与正在运行的 Harness 相符。

## 数据与边界

插件订阅 Host 已经发布的三个快照——会话列表、工作空间列表、状态表——通过插槽属性 `useSessions`、`useWorkspaces`、`useSessionStatus` 读取。它不复制、不写入，唯一的动作是打开会话（`ctx.uiWorkspace.openSession`）。自带的会话浏览器不受影响：在面板里出现的会话，在自己的分组里依然可见。

状态保存在 Host 内存中，所以 Host 重启后启动器是空的，直到会话再次运行或有未读的结束事件到达。模态框让整个框架进入 `inert` 时，启动器随其余内容一起隐藏。

## 环境要求

- DeepSeek Harness `>=0.2.2 <0.3.0`；
- Node.js `>=22`（用于构建）；
- 带 Web 客户端的 profile。

## 开发

```sh
npm install
npm run verify     # 源码卫生检查、测试、lib/ 与 src/ 一致性
npm run build      # 改完后重新生成 lib/
```

`lib/` 有意提交进仓库：从 git 安装时不应触发构建。

## 链接

- [CHANGELOG.md](CHANGELOG.md) — 各版本的变更；
- [docs/DETAIL.en.md](docs/DETAIL.en.md) — 设计说明：插槽、顶层、数据来源（目前只有英文与俄文）；
- [LICENSE](LICENSE) — MIT。

> 界面文字跟随 DSH 的语言设置，目前提供英文与俄文；中文界面回退到英文。
