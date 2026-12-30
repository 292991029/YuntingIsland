# 云汀岛 · Yunting Island

一座漂在云海里的像素小岛。白天有人过桥送信，晚上有人围着篝火讲故事。今天收到的礼物，过几天可能变成另一个人登门的理由。

![小圆邻居的黄昏。职业小 dot 围在火堆旁，崖下的老铺已经亮灯](docs/dots-dusk.png)

## 选一组邻居

[Steam 创意工坊 · 小圆邻居](https://steamcommunity.com/sharedfiles/filedetails/?id=3859694131)。完整版在下表单独提供。

两个版本都能离线运行：可点击下方「在线试看」直接体验（[试看首页](https://292991029.github.io/YuntingIsland/)），或下载 HTML 到本地用浏览器打开。安装壁纸请从 [Releases](https://github.com/292991029/YuntingIsland/releases/latest) 下载对应的 ZIP，保留里面的完整文件夹。

| 版本 | 住户 | 浏览器试看 | Wallpaper Engine |
| --- | --- | --- | --- |
| **小圆邻居** | 13 只职业小 dot、13 只小伙伴和 7 位信使 | [在线试看](https://292991029.github.io/YuntingIsland/demo/dots.html) · [下载 dots.html](https://github.com/292991029/YuntingIsland/raw/refs/heads/main/demo/dots.html) | [下载 YuntingDots.zip](https://github.com/292991029/YuntingIsland/releases/latest/download/YuntingDots.zip) · [说明](WallpaperEngine/YuntingDots/使用说明.md) |
| **一起去串门 · 完整版** | 13 位像素 AI 娘、各自的小 dot 和 7 位信使 | [在线试看](https://292991029.github.io/YuntingIsland/demo/full.html) · [下载 full.html](https://github.com/292991029/YuntingIsland/raw/refs/heads/main/demo/full.html) | [下载 YuntingFriends.zip](https://github.com/292991029/YuntingIsland/releases/latest/download/YuntingFriends.zip) · [说明](WallpaperEngine/YuntingFriends/使用说明.md) |

**安装**　解压后将 YuntingDots 或 YuntingFriends 文件夹放进 Wallpaper Engine 安装目录下的 `projects/myprojects/`。进入壁纸编辑器，选择「查看所有项目」打开。已有同名项目时请单独保留原目录。[项目文件](WallpaperEngine) · [安装包校验值](packages/SHA256SUMS)

**试映**　《小圆邻居》的独立页直接轮播小聚、串门和散步。完整版的独立页还带朋友册、岛志、试养和导出工具。两个正式壁纸默认跟随本地时间，夜里有些住户会睡觉。想立刻看到聚会，在壁纸属性里选择「见面试映 → 先看围坐小聚」。

## 可以试试

- 用左键点一下屋主，再点身边的小伙伴。在篝火旁，试试依次点三位不同的屋主。
- 把「聊天气泡」改成「中文短句」。选「小图案」时，仍然能看见信、礼物和动作。
- 开场的岛已经长了 365 个模拟日。从书港、画室、码头到白天写代码、夜晚玩游戏，旧手艺会留在崖下的铺子里。改变「模拟习惯」后，多过几个岛日再看河道和街区。
- 如果想把岛放在桌面一角，可以调位置、缩放、亮度、动效和帧率。两个版本均无声，默认上限为每秒 18 帧。

壁纸使用模拟周表。**不读取实际应用、进程、文件内容、键盘或音频**，没有后台服务。存档在本地浏览器环境中。不同路径和宿主分别保存，移动文件或清理浏览器存储可能使进度重新开始。

## 两版实景

![一起去串门完整版。第 365 天的黄昏，四位屋主围坐在篝火旁](docs/after-dusk.png)

[查看本轮前后对比和五处细节](docs/comparison.png) · [打磨前原图](docs/before-dusk.png) · [测试与构建记录](docs/verification.md)

[下载源码](https://github.com/292991029/YuntingIsland/archive/refs/heads/main.zip) 并解压，打开 [在线对比页](https://292991029.github.io/YuntingIsland/docs/compare.html) 或本地 `docs/compare.html`，就能拖动分隔线，对照白天、黄昏与深夜的全景和局部。

## 从源码运行

需要带 npm 的 Node.js 22.12 或更新版本。下载安装包或独立 HTML 不需要这些工具。

```sh
npm ci --include=optional --ignore-scripts
npm run build
npm test
```

- `npm run build` 生成两份单文件试映页和壁纸工程。Windows x64 构建需要 npm 为 sharp 安装对应平台的可选组件。
- `npm run test:full` 扩展到多种用途和种子，检查长期演变与出行。
- `npm run test:browser` 和 `npm run release:local` 需要 Chromium 浏览器。Windows 默认使用本机 Edge，其他平台可先执行 `npx playwright install chromium`。打包命令只在本地生成 ZIP、缩略图和校验值。
- `npm run preview:film` 用支持 WebCodecs H.264 的浏览器录制完整版 36 秒短片。

| 源码 | 内容 |
| --- | --- |
| [src](src)、[yunting](yunting) | 日历、世界状态、分层像素绘制及宿主接口 |
| [terrain](yunting/terrain)、[quarters](yunting/quarters)、[year](yunting/year) | 岸线与水系、街区、手艺交换、旧铺和缆车 |
| [friends](yunting/friends) | 好友作息、预约、聚会、回礼、鼠标命中与完整试映页 |
| [dots](yunting/dots) | 职业小 dot、独立住宅生成器以及原创版打包检查 |
| [outing](yunting/outing)、[十三户](小dot-十三户)、[像素人物](小dot-粗颗粒AI娘) | 完整版的图层、动作和参考素材 |

## 署名

小dot / 292991029，使用 AI 辅助编程与美术设计。《小圆邻居》使用自绘的职业角色和住宅。《一起去串门》及相关对照图使用参考 [ZipZipPipe](https://www.pixiv.net/users/18604994) 的像素改编。DeepSeek 鲸鱼娘原设 [上善无形](https://b23.tv/Kn7yvnF)，女仆造型 [ZipZipPipe](https://www.bilibili.com/video/BV1tE9XBbErS/)，相关像素和动画改编沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)。其他角色按各自的来源说明分享。请查看[各项署名、改动与许可](NOTICE.md)。
