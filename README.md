# Pot Qwen-MT 百炼插件

[![Release](https://img.shields.io/github/v/release/qingye060324/pot-qwen-mt-bailian)](https://github.com/qingye060324/pot-qwen-mt-bailian/releases)
[![License](https://img.shields.io/github/license/qingye060324/pot-qwen-mt-bailian)](LICENSE)

为 Windows 翻译软件 [Pot](https://github.com/pot-app/pot-desktop) 提供阿里云百炼 Qwen-MT 翻译能力。默认使用 `qwen-mt-flash`。

## 功能

- 可视化配置百炼 API Key 和 API URL
- 支持 `qwen-mt-flash`、`qwen-mt-plus`、`qwen-mt-lite` 和旧版 `qwen-mt-turbo`
- 内置通用、简洁、IT、学术、商务、字幕、文学和软件本地化场景
- 支持自定义场景提示词
- 支持 Qwen-MT 术语表
- 自动补全 OpenAI 兼容接口路径

## 安装

1. 从 [Releases](https://github.com/qingye060324/pot-qwen-mt-bailian/releases) 下载最新的 `.potext` 文件。
2. 打开 Pot 的“偏好设置 → 服务设置”。
3. 选择“添加外部插件 / 安装外部插件”，选中下载的文件。
4. 添加“Qwen-MT 百炼”翻译服务并填写 API Key。
5. 选择模型和翻译场景后保存。

## API 配置

API URL 留空时使用北京地域公共兼容地址：

`https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions`

也可以填写完整地址，或填写业务空间 Base URL：

`https://{WorkspaceId}.cn-beijing.maas.aliyuncs.com/compatible-mode/v1`

插件会自动补全 `/chat/completions`。API Key 与 URL 必须属于同一地域。

## 翻译场景

场景通过 Pot 服务设置中的下拉框切换。Pot 当前插件 API 不支持向翻译主窗口注入自定义快捷菜单。

选择“自定义提示词”后，在对应输入框填写场景描述。场景提示通过 Qwen-MT 的 `translation_options.domains` 参数发送，不会拼接到待翻译文本中。

## 术语表

术语表采用 JSON 数组格式：

`[{"source":"生物传感器","target":"biological sensor"}]`

## 从源码构建

需要 Node.js 20 或更高版本。在 Windows PowerShell 中运行：

`npm run release`

安装包生成到 `dist/plugin.com.pot-app.qwen-mt-bailian.potext`。

## 隐私与安全

- 仓库和发布包不包含 API Key 或用户配置。
- API Key 仅在运行时从 Pot 的服务配置读取。
- Pot 当前会把插件配置项显示为普通输入框，截图或录屏前请遮挡 API Key。
- 不要在 GitHub Issue 中公开 API Key；安全问题请使用 GitHub Private Vulnerability Reporting。

## 许可证

[MIT](LICENSE)
