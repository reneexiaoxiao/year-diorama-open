# 来源与许可

- 本项目的网页、程序化场景、纸牌版式和建模源码沿用项目的 MIT 许可和原版权声明，见 [LICENSE](LICENSE)。公开版新增的程序、虚构文字、下列渲染图及无声演示同样按 MIT 发布。
- [建模程序](scripts/render-islets.py) 从基础几何、材质、相机和灯光创建八个模型。仓库中的八张 720 × 620 WebP 是重新渲染的结果。没有外部贴图、照片、扫描牌面或模型文件。画室、木屋、围炉、温室、海港、灯塔、观星台与车站的文件名依次为 atelier、cottage、fire、greenhouse、harbor、lighthouse、observatory 和 rail。
- 实时场景由 [地形与光照](web/diorama-3d-engine.js)、[岛上建筑](web/harbors.js)、[纪念物](web/keepsakes.js) 和 [天气与航线](web/tide.js) 构建。牌面采用微缩岛图，纪念物根据已揭晓的标题选取。文字使用操作系统字体，未打包字体文件。
- [演示故事](scripts/stories.mjs) 和 [手记样例](examples/memory.txt) 均为虚构。视频只录制本项目的浏览器内容区。片名仅用于口头比喻，未使用影视素材、外部音乐、人物肖像或合成配音。封面取自七人实录。`docs/table-2.jpg` 和 `docs/table-10.jpg` 取自人数测试中的本地虚构牌桌。
- `docs/cards-preview.jpg` 使用 OpenAI 图像生成工具为本项目新作，仅用文字描述虚构的车站、灯塔与海浪牌背，没有输入真实牌面、个人资料或照片。该示意图随项目按 MIT 许可提供，不是印刷文件或随附牌包。
- 运行依赖 Three.js 0.183.2，MIT，安装后见 `node_modules/three/LICENSE`，浏览器从同一个服务加载该包的两个原始模块。录制工具 Playwright 1.60.0 及 playwright-core 为 Apache-2.0，macOS 可选依赖 fsevents 为 MIT。各包的许可证随 npm 安装提供。Blender、WebP 工具、浏览器、Node.js、FFmpeg 由使用者另行安装，仓库与视频均不分发这些工具的二进制文件。

## 重新渲染图像

已有成图，启动和录屏都不需要 Blender。重建时可用 Blender 5.3 与 libwebp 的 webpmux。在干净副本根目录运行以下命令会替换八张图，保留透明度并移除颜色描述块。不同版本的渲染结果可能有细微差异。

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/render-islets.py
for f in web/assets/islets/*.webp; do webpmux -strip icc "$f" -o "$f"; done
npm test
```

同网二维码由本机的 qrcode-generator 2.0.4 生成，MIT 许可。空白页复用本项目的车站插画、字体栈和手记程序，无远程字体或第三方脚本。制牌任务不分发真实扑克牌、相册或个人故事。自制图像的授权由其创作者另行核对。
