# 鸣潮喜好分层

一个静态小站：给《鸣潮》里的女性共鸣者做自己的喜好分层。五个层级从上到下是 **老婆**、**非常喜欢**、**喜欢**、**有感觉**、**无感**。把角色拖进分层，或在触屏上先点角色再点分层。结果保存在浏览器本地，也可以导出成图片。

角色名单截至已实装的 **3.8** 版本（2026-12），含 46 位女性共鸣者，以及一张女漂泊者。4.0 尚未实装的角色没有收录。

## 本地打开

需要通过本地服务器打开（页面会请求 `data/characters.json`）：

```bash
python3 -m http.server 8080
```

然后访问 <http://localhost:8080>。

## 部署到 GitHub Pages

仓库里的 [`.github/workflows/pages.yml`](.github/workflows/pages.yml) 会在 `main` 分支有推送时，用 GitHub Actions 发布站点。

仓库所有者需要先在 GitHub 打开 **Settings → Pages → Source**，选择 **GitHub Actions**。

发布地址：<https://celliniatexas0601.github.io/wuwa-tier-list/>

## 增加新角色

角色数据集中在 [`data/characters.json`](data/characters.json)。追加一条，并把头像放到 `assets/avatars/`：

```json
{
  "id": "example",
  "name": "示例",
  "en": "Example",
  "element": "衍射",
  "rarity": 5,
  "avatar": "assets/avatars/example.png"
}
```

`id` 使用小写英文和连字符，并与头像文件名一致。`element` 使用游戏里的中文属性：衍射、湮灭、气动、冷凝、热熔、导电。保存后刷新即可，尚未被分层的新角色会出现在角色池。

## 头像来源与版权

头像下载自公开图库 [skowt.cc 的鸣潮角色图标](https://skowt.cc/games/wuthering-waves/character-icons)（原 wanderer.moe），是游戏内角色头像的社区归档，放在本仓库里是为了避免外链失效。

《鸣潮》的角色名称、形象与相关美术资源版权归 **库洛游戏（Kuro Games）** 所有。露西与丽贝卡是《赛博朋克：边缘行者》联动角色，其原创设计版权归 CD Projekt 与 Studio Trigger 所有。本站是粉丝向非官方工具，与上述权利人无关。

## 许可证

[MIT License](LICENSE) **只覆盖本仓库的代码**（页面、脚本、样式和工作流）。它不覆盖 `assets/avatars/` 里的任何角色美术。

拖拽使用 [SortableJS](https://github.com/SortableJS/Sortable)（MIT），导出图片使用 [html-to-image](https://github.com/bubkoo/html-to-image)（MIT）。这两份库放在 `vendor/`。
