# 曼哈顿漫游 · manhattan-free-roam

一座能在浏览器里走路、开车、飞行的曼哈顿中城，外加一套把它渲染成 2K 短片的流程。城市用真实地图数据生成，代码全部由 AI 编程助手写成。这是一个向 GTA 致敬的爱好者作品。

![成片精彩片段：俯冲入城、帝国大厦、大道穿行、时代广场、灯光秀](docs/film-preview.gif)

## 在线体验

- **MiniMax Code 线上站**：<https://pjgepgx10clb7.space.mcode.cn>
- **GitHub Pages**：<https://where20.github.io/manhattan-free-roam/>

手机上也能玩：左半屏虚拟摇杆、右半屏拖动转向、右下角按钮（升降 / 飞走 / 上下车 / 昼夜 / 灯光秀 / 搜索 / 隐藏界面）。

- **成片（60 秒，2K，带配乐和旁白）**：[下载原片（约 630 MiB）](https://github.com/huangserva/manhattan-free-roam/releases/download/film-2k/film-2k.mp4)
- **制作过程，写给新手**：[docs/making-of.md](docs/making-of.md)

*An open Midtown Manhattan that runs in the browser (Three.js + OpenStreetMap data), plus the Blender/Cycles pipeline that rendered it as a 60-second 2K film. All code was written by AI coding assistants. The README is in Chinese; the code comments are in English.*

## 里面有什么

- **真实的城市**：20,077 栋楼、14,730 段道路、32,407 棵树，位置都来自 OpenStreetMap。
- **能逛**：飞行、步行、开车三种方式，街上有车流和行人，可以切换白天和夜晚。
- **45 座地标**：帝国大厦、克莱斯勒大厦、中央车站等，用 AI 生成的 3D 模型。
- **灯光秀**：按 `G`，全城楼体变色，楼顶打出激光，无人机在天上拼出 MANHATTAN。
- **镜头设计和录制**：在城市里摆机位，连成飞行路线，直接录成视频。
- **电影画面**：把城市和镜头导进 Blender，用光线追踪渲染。

它不是一个游戏：没有任务和玩法，近看细节也有限。离 GTA 有多远，文章里讲得很直白。

## 这个仓库现在的状态：广州版

原作是曼哈顿。这里把它移植到了**广州**——同一套代码、同样的流程，换掉的是地图数据
和几处跟城市绑死的地方：

- **真实数据**：珠江新城一带约 4.2 × 3.3 公里，从广州塔一直到天河公园。2,356 栋楼、
  3,256 段路、25,178 棵树、406 个可搜索的地点，全部来自 OpenStreetMap。
- **地标**：广州塔（600 m）、周大福金融中心·东塔（530 m）、广州国际金融中心·西塔
  （440 m）、环球都会广场、利通广场、富力盈凯广场、广州图书馆、广州大剧院等 13 座，
  高度按真值填，**每座都有 3D 模型**。
- **大屏**：沿珠江东路、面向花城广场的那一排楼挂着 LED 大屏（对应原作里时代广场的彩屏）。
- **远景**：地图边缘以外程序生成的街区、街网、绿地和远塔换成了广州的版本（角度、街区
  尺度、白云山、琶洲、黄埔等都按广州调），纽约的河和中央公园不再出现。
- **镜头**：`shots/trailer-guangzhou.json` 是一套广州的机位。

想换回曼哈顿，把 `tools/area.mjs` 里的 `profile` 改回 `manhattan`、方框换回原来的
经纬度，再跑一次 `npm run data` 就行——两个城市的数据和地标表都在仓库里。

### 广州的 3D 模型是代码画出来的

原作的 45 座曼哈顿地标用的是 Tripo 的 AI 生成模型。广州这 13 座没有走那条路，而是用
代码画的：[tools/make-guangzhou-models.mjs](tools/make-guangzhou-models.mjs) 里有一个小的
建模器（盒体、棱柱、圆柱、桁架杆件）和一套程序贴图，每座地标用几个形状拼出来——广州塔
是三根扭转的桁架柱加环梁和斜撑，东塔是四段错位旋转的"竹节"，西塔是圆角三角形轮廓，
大剧院是扎哈两片折板。贴图按游戏夜里点灯的格子（3.4 × 3.7 m）对齐，所以夜景的亮窗
会落在窗格上。

改完模型重新出包：

```bash
node tools/make-guangzhou-models.mjs   # 画出 raw/*.glb
npm run models landmarks               # 减面、压贴图、生成 manifest
```

原始模型在 `public/models/landmarks/raw/`（已被 .gitignore 忽略，仓库里只留处理后的
小文件）。

### 取数：Overpass 不在了怎么办

公共的 Overpass 镜像经常挂，而且会按 IP 封禁（实测 `overpass-api.de` 直接返回
「permanently banned」）。`tools/fetch-osm.mjs` 现在有两条路：

1. 先试 Overpass 的四个镜像，每个最多等 60 秒；
2. 全都不行，就自动改用 **OSM 官方 API**（`api.openstreetmap.org/api/0.6/map`）分块抓取，
   抓回来自己转成 Overpass 的格式。

也可以直接指定走第二条路：

```bash
node tools/fetch-osm.mjs --api
```

官方 API 单次请求的节点数有上限，脚本会自动把过大的方框再切成四块，直到能过。

## 快速开始

需要 [Node.js](https://nodejs.org/) 20.9 或更新的版本（我们用的是 22）。

```bash
npm install
```

```bash
npm run dev
```

然后用 Chrome 打开 <http://localhost:5183>，点一下画面就可以开始。

左上角有一个**城市切换**：广州 / 曼哈顿。点一下就换城（地址栏会带上 `?city=manhattan`，
直接改地址栏也可以）。两个城市的数据都在 `public/cities/` 里，`public/cities/index.json`
是这个列表：`npm run data` 每建好一座城市就往里加一条，界面上的按钮就是照它生成的。

| 按键 | 作用 |
| --- | --- |
| `W` `A` `S` `D`、鼠标 | 移动、转向 |
| `Shift` | 加速 |
| `Space` / `E`，`Q` / `C` | 飞行时上升、下降 |
| `V` | 在飞行和落地步行之间切换 |
| `E` | 步行时走到车旁上车、下车 |
| `F` | 搜索地点并导航 |
| `T` | 白天 / 夜景 |
| `G` | 灯光秀 |
| `B` | 镜头设计面板 |
| `H`、`M` | 隐藏界面、静音 |

## 模型

仓库里带着成片用的全部模型，在 `public/models/` 下，共约 110 MB：45 座地标、11 种车、玩家和 6 种行人、5 种树。它们由 AI 3D 生成工具 [Tripo](https://www.tripo3d.ai/) 生成，再由 `tools/build-models.mjs` 减面、缩小贴图，处理成浏览器跑得动的小文件。授权见 [ASSETS.md](ASSETS.md)。

模型是可选的。删掉某个模型，城市照样能跑：地标退回成按轮廓拉高的普通楼，车和人用程序画的简单形状代替。

**换成你自己的模型**：用任何能导出 GLB 的 3D 生成工具，把文件放到 `public/models/<类别>/raw/<名字>.glb`，然后运行：

```bash
npm run models
```

可用的名字：

- `landmarks`：`public/city.json` 里 `landmarks` 的 `id`，比如 `empirestate`、`chrysler`、`grandcentral`、`flatiron`，一共 45 个。
- `cars`：`sedan`、`suv`、`taxi`、`van`、`truck`、`bus`、`pickup`、`police`、`ambulance`、`firetruck`、`schoolbus`。
- `people`：`player`（玩家）和 `suit`、`coat`、`hoodie`、`worker`、`elder`、`jogger`。
- `trees`：`oak`、`ginkgo`、`plane`、`locust`、`elm`（只在 Blender 渲染时用，浏览器里的树用的是程序画的贴图）。

仓库里没有带生成工具给出的原始模型（约 4 GB），只带了处理后的版本。

## 换一座城市

范围写在 [tools/area.mjs](tools/area.mjs) 里，是一个经纬度方框。改掉它，然后：

```bash
npm run data
```

这条命令从 OpenStreetMap 下载方框里的楼、路、公园和水面，再生成
`public/cities/<profile>.json`，并把它登记进 `public/cities/index.json`。

跟城市绑死的东西放在两个地方，换城市时一起改：

| 位置 | 内容 |
| --- | --- |
| `tools/landmarks.mjs` | 每座城的地标清单（按名字或 OSM id 认）和大屏的位置 |
| `src/surroundings-data.js` | 每座城的远景：街区尺度、街网角度、绿地、远塔、桥 |

`tools/area.mjs` 里的 `profile` 决定用哪一套。建议先从几个街区开始。

## 设计镜头和录制

在城市里按 `B` 打开镜头面板：飞到一个位置按 `K` 记下机位，再飞到下一个，按 `P` 试播，按 `Z` 录成视频。面板里可以把镜头存成文件。

成片的镜头在 [shots/trailer3.json](shots/trailer3.json)（白天和夜晚）和 [shots/lightshow3.json](shots/lightshow3.json)（灯光秀）里。也可以不开界面，用命令行录：

```bash
node tools/record.mjs shots/trailer3.json
```

需要开发服务器正在运行，电脑上装有 Chrome 和 [ffmpeg](https://ffmpeg.org/)。视频写到 `renders/capture/`。到这一步不需要显卡，可以先用录屏出一版样片。

## 渲染成电影画面（进阶）

这一步用 [Blender](https://www.blender.org/) 的 Cycles 渲染器，需要一块 NVIDIA 显卡。我们用的是 Blender 4.5 和一块 24 GB 显存的租用云显卡：2560×1440 下每帧 16 到 21 秒，全片约 3,450 帧，渲一遍约 17 小时。不要在没有独立显卡的电脑上试，会卡死。

**一、在自己的电脑上导出**

```bash
npm run export
```

```bash
npm run bake
```

`export/` 里会得到整座城市（`city.glb`、`scene.json`）和每个镜头逐帧的机位、车和人的位置（`shots-t3/`、`shots-ls4/`）。

**二、把文件传到有显卡的机器上**，在那边摆成这样：

```text
render/
  tools/          本仓库的 tools/ 文件夹
  job/
    city.glb  scene.json  shots-t3/  shots-ls4/     来自 export/
    ads.png                                         来自 assets/ads.png
    models/                                         本仓库的 public/models/
```

**三、先渲一帧看效果**，在 `render/` 里运行：

```bash
blender -b --python tools/blender_scene.py -- --root job --shot job/shots-t3/03-avenue-run.json --out-dir out/test --frames 100:101:1 --width 2560 --height 1440 --samples 96
```

**四、满意了再渲全片**：

```bash
BLENDER=blender tools/render/film.sh out
```

它一个镜头接一个镜头地渲，每个镜头渲完自动合成 `out/<镜头名>.cut.mp4`。中途可以停：在 `render/` 里建一个名叫 `PAUSE` 的空文件就会暂停，删掉继续；已经渲好的帧不会重渲。

**五、取回片段，合成全片**。把 11 个 `.cut.mp4` 放进自己电脑上的 `renders/film/`，然后：

```bash
node tools/assemble.mjs shots/film-cut.json --out renders/film/picture.mp4 --crf 12
```

得到的是没有声音的画面。配乐和旁白要你自己准备：`tools/mix_soundtrack.py` 按一张时间表把音乐和旁白混成一条音轨，再用 ffmpeg 和画面合在一起。成片的旁白稿和做法见[文章](docs/making-of.md)第六步。

> 说明：`tools/render/` 里的两个脚本是从我们实际使用的脚本改写成通用写法的（去掉了写死的路径），改写后的版本只做过语法检查，没有在新机器上完整跑过。导出和烘焙两步验证过：生成的文件和成片当时用的完全一致。

## 文件夹说明

| 位置 | 内容 |
| --- | --- |
| `src/` | 浏览器里的城市：建楼、道路、车流、行人、树、日夜、灯光秀、镜头面板 |
| `public/cities/` | 各座城市的生成数据和 `index.json` 列表（界面上的切换按钮读它） |
| `public/city.json` | 最后生成的那座城市（给导出和烘焙工具用） |
| `tools/*.mjs` | 下载和生成城市数据、处理模型、录制、导出、合成 |
| `tools/blender_*.py` | 在 Blender 里重建城市的材质和灯光，并渲染 |
| `tools/render/` | 在显卡机器上排队渲染的脚本 |
| `shots/` | 成片的镜头和剪辑表 |
| `docs/` | 制作过程文章和配图 |

## 协议

- **代码**：MIT，见 [LICENSE](LICENSE)。
- **城市数据**：© OpenStreetMap contributors，ODbL 协议。
- **3D 模型**：AI 生成，CC BY 4.0。
- **其他素材**，以及没有放进仓库的东西（配乐、旁白）：见 [ASSETS.md](ASSETS.md)。

本项目是爱好者作品，与 Rockstar Games、Take-Two Interactive 没有任何关系。

## 致谢

OpenStreetMap 的贡献者们、Three.js、Blender、Tripo、CosyVoice、ffmpeg，以及写下全部代码的 Claude Code 和 Codex。
