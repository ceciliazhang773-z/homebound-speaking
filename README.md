# Homebound · 寄宿家庭英语口语

手机优先的寄宿家庭英语口语练习网页。DeepSeek API 由 Node.js 本地服务安全调用，不需要安装 Python，也不需要安装 npm 依赖。

## 第一次启动

### 1. 确认 Node.js 能用

在 VS Code 打开项目文件夹，然后点菜单“终端 → 新建终端”，输入：

```powershell
node -v
```

如果看到类似 `v20.x.x` 或 `v22.x.x` 的版本号，说明可以继续；建议使用 Node.js 20 或更新的 LTS 版本。如果提示找不到 `node`，请完全关闭并重新打开 VS Code，再开一个新终端试一次。仍找不到时，请从 [nodejs.org](https://nodejs.org/) 安装 Node.js LTS，然后重新打开 VS Code。

### 2. 准备 DeepSeek API 密钥

在 DeepSeek 官方开放平台创建 API 密钥并查看账号的计费/余额。DeepSeek API 调用可能产生费用；免费的网页和本地 Node.js 服务不代表 API 免费。**不要把密钥贴进网页代码、聊天、截图或公开网盘。**

### 3. 在 VS Code 启动

在 VS Code 打开此项目文件夹，选择菜单“终端 → 新建终端”，复制下面一整段到 PowerShell 终端。密钥会由终端提示输入，不会写入项目文件：

```powershell
$secret = Read-Host "请输入 DeepSeek API 密钥（输入时不显示）" -AsSecureString
$env:DEEPSEEK_API_KEY = [System.Net.NetworkCredential]::new("", $secret).Password
node server.js
```

看到 `Homebound 已启动：http://localhost:8000` 后，打开浏览器访问 [http://localhost:8000](http://localhost:8000)。以后要重新启动服务时，重新打开终端并再次输入密钥即可。关闭终端会停止本地服务。

如果暂时没有 API 密钥，可以直接在 VS Code 终端运行 `node server.js`，先用“本地示例”体验固定样例；随机剧本和自由 AI 对话需要有效的 DeepSeek API 密钥及可用额度。此项目没有 npm 依赖，不需要运行 `npm install`。

## 可选设置

- 默认 DeepSeek API 地址：`https://api.deepseek.com`。
- 默认模型：`deepseek-chat`。如果 DeepSeek 账号所用模型不同，可在启动服务器前于当前 PowerShell 窗口设置 `$env:DEEPSEEK_MODEL = "账号支持的模型名称"`。
- 也可以用 `$env:DEEPSEEK_API_BASE = "https://api.deepseek.com"` 指定 API 服务地址。只支持 HTTPS。
- 服务默认只监听本机 `127.0.0.1`。不要将本机开发服务直接暴露到公网；手机正式使用需要将 Node.js 服务部署到有 HTTPS 的托管平台，并单独设置服务器环境变量。
- 此原型面向个人本地预览；如需公开部署，还应增加登录/访问限制和调用额度保护，避免他人使用你的模型额度。

## 使用方式

1. 点击“开始今天的练习”：DeepSeek 按当天日期生成四个场景的新剧本，每段先由角色聊两句，再向你提出简单问题。
2. 选择“早餐时间、街角便利店、高中走廊、放学后客厅”，随时切换练习地点。
3. 角色用浏览器英文语音朗读；按住麦克风说话。若浏览器不支持语音识别，可用文字输入。
4. 默认不显示对话文字；点击“偷看字幕”才会显示当前句子的英文和中文翻译。
5. 你可以请角色说慢一点、重复一遍，或用中英夹杂表达；AI 会尝试简化、解释和自然纠错。

## 隐私与限制

- API 密钥只由本地 Node.js 服务读取；网页不会收到或保存密钥。
- 本网页不上传或保存录音。浏览器内置语音识别本身可能由浏览器/设备厂商联网处理音频；语音识别出的**文字**会发给 DeepSeek 生成回复。
- AI 剧本不接实时新闻源，因此不会把虚构新闻伪装成真实新闻。
- 不同角色目前用浏览器内置朗读及音高/语速设置区分；实际音色取决于设备系统安装的声音，不保证像真人。
- 麦克风识别通常只在 HTTPS 或 `localhost` 可用；不同手机浏览器的支持情况不同。
- 项目中的场景与角色画面是原创 SVG 示意插画，并非已筛选的现成 CC0 素材；后续可以单独替换。
