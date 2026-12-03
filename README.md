# 炳丰农资进销存台账

一个可以放到 GitHub Pages、Cloudflare Pages、Netlify 或任意静态空间上的农资店进销存网站。没有后端、不需要数据库服务器，所有账目和图片都保存在访问者自己的浏览器 IndexedDB 中。

## 数据隐私

- 每个访问者的数据只保存在自己设备的浏览器里。
- 不同用户、不同设备之间的数据天然隔离。
- 账目、客户资料和单据图片不会上传到业务服务器。
- GitHub Pages 只负责返回网页文件，不保存用户经营数据。
- 清除浏览器站点数据会同时清除本机账本，请定期使用“下载数据备份”保存 JSON 文件。

## 功能

- 进货登记、销售出货、现金与赊账结算。
- 客户欠款、还款记录和实时余额自动计算。
- 客户姓名自动归并，同手机号会匹配到同一客户。
- 品牌名称自动规整，例如“鲁西化肥”“鲁西化工”归为“鲁西”。
- 实时库存、低库存提醒、品牌进销存汇总。
- 进货、销售、还款记录支持修改、删除和撤回删除。
- 单条进货、销售记录删除前均弹出确认窗口。
- 客户信息可单独删除，历史销售和还款流水继续保留用于查账。
- 品牌信息删除前弹出二次确认，可自行选择是否同步删除关联进货和销售记录。
- “清空全部测试数据”采用两步确认，必须在第二步输入“清空全部”才能执行，清空后不会自动恢复演示数据。
- 单据图片最多一次选择 9 张，浏览器本机 OCR 逐张识别并合并明细。
- 提供标准/高精度识别模式，并可根据已有货品台账自动纠正 OCR 错字。
- 浏览器内生成标准 Word `.docx` 台账，无需服务端。
- 一键下载完整本地数据 JSON 备份，并支持从备份文件覆盖恢复。
- 桌面端和手机端响应式界面。

## 文件结构

```text
index.html       页面入口
styles.css       全站样式和移动端布局
app.js           页面交互、业务表单和台账展示
data-store.js    IndexedDB、自动归并、OCR、Word、备份导出与恢复
ocr/             本机 OCR 组件、中文模型和第三方许可证
LICENSE          MIT 开源协议
README.md        部署与使用说明
start.bat        Windows 直接打开网页
```

没有 npm 依赖，没有构建步骤，也不存在 Node.js 后端进程。

## 本地使用

直接双击 `index.html`，或双击 `start.bat`。

如果浏览器对本地文件限制较严格，也可以在项目目录运行任意静态文件服务器，例如：

```powershell
python -m http.server 8080
```

然后访问 `http://localhost:8080`。这里的静态服务器只负责发送 HTML、CSS 和 JavaScript，不接触任何经营数据。

## 部署到 GitHub Pages

### 方法一：网页上传

1. 注册并登录 GitHub。
2. 点击右上角 `+ → New repository`，新建一个公开仓库，例如 `bingfeng-agri-ledger`。
3. 不需要添加 README、`.gitignore` 或 License，保持空仓库即可。
4. 进入新仓库，点击 `Add file → Upload files`。
5. 将本项目根目录下的 `index.html`、`styles.css`、`app.js`、`data-store.js`、`README.md`、`LICENSE`、`start.bat` 以及整个 `ocr` 文件夹全部上传。必须确保 `index.html` 位于仓库根目录，不能多套一层文件夹。
6. 在页面底部填写提交说明，例如“Initial static release”，点击 `Commit changes`。
7. 进入仓库 `Settings → Pages`。
8. 在 `Build and deployment` 的 `Source` 中选择 `Deploy from a branch`。
9. 分支选择 `main`，目录选择 `/ (root)`，点击 `Save`。
10. 等待约 1–3 分钟，刷新 Pages 页面，顶部会显示公开访问地址，例如：

```text
https://你的用户名.github.io/你的仓库名/
```

11. 点击该地址即可打开网站，也可以将它发给其他人。每个访问者在自己的浏览器中拥有独立数据。

### 方法二：Git 命令上传

在 GitHub 新建空仓库后，在项目目录执行：

```powershell
git init
git add index.html styles.css app.js data-store.js README.md LICENSE start.bat ocr
git commit -m "Initial static release"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

随后仍然进入 `Settings → Pages`，选择 `Deploy from a branch → main → / (root)` 并保存。

页面使用相对路径和 Hash 路由，可以部署在仓库子目录中。GitHub Pages 部署后只返回静态文件，不会接收或保存访问者的经营数据。

## 部署到其他静态托管

Cloudflare Pages、Netlify、Vercel 静态站点和普通 Nginx 静态目录均可使用：

- 构建命令：留空
- 输出目录：项目根目录
- 环境变量：不需要

## 图片识别

识单使用浏览器内 OCR：

1. 优先调用浏览器自带 `TextDetector`（如果当前浏览器支持）。
2. 不支持时，优先从 jsDelivr 加载 Tesseract.js、WebAssembly 核心和约 1.7MB 的中文快速模型。
3. CDN 不可用时，自动切换到仓库 `ocr/vendor` 与 `ocr/lang` 中的同域静态资源。
4. 识别引擎在同一次打开的页面中复用，连续识别多张照片不会重复加载模型。
5. 一次最多选择 9 张照片，系统按顺序识别并合并客户、日期和货品明细。
6. 单据照片只在当前浏览器中处理，不会上传到识别服务。
7. 如识别结果不理想，可使用“粘贴文字识别”直接校对并整理 OCR 文本。
8. 首次加载中文模型通常需要 10–30 秒；浏览器会缓存模型，后续连续识别会明显加快。
9. “高精度识别模式”会提高图片分辨率和对比度，并加载更完整的中文模型；常规单据可使用标准模式，字迹较小或图片复杂时再开启高精度。
10. 系统会把识别出的货品名称与现有品牌、货品台账进行相似匹配，对明确可判定的 OCR 错字自动纠正，并在结果上方提示纠正数量。

`ocr/` 中第三方组件的来源、许可证和版权说明见 `ocr/NOTICE.md`。

## 数据备份

进入“台账导出”或“系统设置”，点击“下载数据备份”，会得到：

```text
炳丰农资数据备份-日期.json
```

备份文件包含客户、品牌、货品、进货、销售、还款和图片数据。请将备份放到其他磁盘或私有云保存。

### 从备份恢复

1. 打开“台账导出”或“系统设置”。
2. 点击“导入备份恢复”。
3. 选择之前导出的 `炳丰农资数据备份-日期.json`。
4. 弹窗会显示备份时间、客户数、品牌数、进货数、销售数，并提示导入将覆盖当前数据。
5. 点击“确认覆盖并恢复”，浏览器会校验文件并整体写入 IndexedDB。
6. 恢复完成后，客户、品牌、进销流水、欠款、库存和图片会同步恢复。

建议在导入前先下载当前数据备份，避免误覆盖。

## 清空测试数据

进入“系统设置”，点击“清空全部测试数据”：

1. 第一次确认会再次提示将要删除的全部数据类型。
2. 第二次确认必须手动输入“清空全部”，确认按钮才会启用。
3. 清空后客户、品牌、货品、进货、销售、还款和图片均为空，系统不会再次自动写入演示数据。
4. 正式启用前建议先下载一次备份，再执行清空。
5. 清空后如需恢复，可使用之前导出的 JSON 备份导入。

## 浏览器支持

- Microsoft Edge 最新版
- Google Chrome 最新版
- Safari 16.4 及以上
- Firefox 最新版

需要支持 IndexedDB、Blob 下载和现代 JavaScript。

## 开发说明

- 所有业务代码均为原生 JavaScript，中文注释。
- 本地数据存储在 IndexedDB 数据库 `bingfeng_agricultural_ledger`。
- 修改页面样式只需编辑 `styles.css`。
- 修改业务规则或数据结构时，请同步升级 `data-store.js` 中的数据库版本与升级逻辑。

## 开源协议

本项目采用 MIT License，详见 [LICENSE](./LICENSE)。
