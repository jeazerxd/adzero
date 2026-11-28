# AdZero — 商店页面（简体中文）

将每个代码块复制到 Chrome 网上应用店开发者信息中心 / Microsoft Partner Center 中对应的字段。

---

## 标题（商店中的名称）

```
AdZero – YouTube 和网页广告拦截
```

> 商店标题来自 manifest 的 `name` 字段（`__MSG_ext_name__` → `_locales/zh/messages.json`），使用的是用户实际搜索的词。工具栏显示短名称 `AdZero`（`short_name`）。如需修改：编辑 `tools/locales/zh.json` → `ext_name`，然后运行 `node tools/build-locales.mjs`。

## 简短说明（最多 132 个字符）

```
免费的 YouTube 和全网广告拦截工具。拦截广告、跟踪器和 Cookie 弹窗，跳过赞助片段，显示“不喜欢”数，不收集任何数据。
```

（66 个字符。与 manifest 中的 `ext_desc` 相同，商店直接使用它。）

## 类别

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## 图片（按此顺序上传）

| # | 文件 | 为什么是这个顺序 |
|---|---|---|
| 1 | `images/screenshot-1-youtube-zh.png` | 搜索最多的需求：无广告的 YouTube。第一张图最受关注。 |
| 2 | `images/screenshot-2-popup-zh.png` | 在所有网站拦截广告和跟踪器，实时计数 |
| 3 | `images/screenshot-3-cookies-zh.png` | 自动拒绝 Cookie 弹窗（大多数同类产品没有） |
| 4 | `images/screenshot-4-report-zh.png` | 月度报告 |
| 5 | `images/screenshot-5-options-zh.png` | 主题、14 种语言、专注模式 |
| 小型宣传图块 | `images/promo-small-440x280-zh.png` | 商店列表中显示的卡片 |
| 大型宣传图 | `images/promo-marquee-1400x560-zh.png` | 扩展被精选推荐时使用 |

重新生成图片：`node tools/store-assets.mjs --lang zh`

---

## 详细说明

```
AdZero 是一款免费、轻量的 YouTube 广告拦截扩展，同样适用于所有网站。它会拦截广告、在不同网站间追踪你的跟踪器以及 Cookie 同意弹窗；在 YouTube 上，它会隐藏视频广告、跳过赞助片段，并恢复被隐藏的“不喜欢”数。无需账号，不收集数据，也没有“升级到高级版”的弹窗。

▶️ YOUTUBE 广告拦截
• 自动将视频广告静音、隐藏并跳过
• 移除首页、搜索结果和推荐中的广告卡片，不留空白
• 隐藏“YouTube 不允许使用广告拦截器”的警告
• 跳过赞助：跳过视频中的赞助片段、自我推广和“别忘了订阅”提醒，并提供“撤销”按钮。使用 SponsorBlock 社区数据。默认关闭
• “不喜欢”数：显示 YouTube 隐藏的“不喜欢”数（Return YouTube Dislike 的估算值）
• 专注模式：隐藏 Shorts、评论、片尾推荐或整个首页信息流——只隐藏你选择的内容

🛡️ 在所有网站拦截广告和跟踪器
• 使用数百万人信赖的 EasyList 和 EasyPrivacy 过滤列表，以及 AdZero 自己的规则
• 过滤列表每周自动更新，无需等待扩展更新
• 隐藏广告框，并收起它们留下的空白
• 阻止 Google Analytics、Facebook Pixel、Yandex Metrica 等跟踪脚本
• 基于浏览器内置的快速拦截引擎（Manifest V3）：网页加载更快，流量消耗更少

🍪 Cookie 弹窗拦截
• 在 OneTrust、Cookiebot、Didomi、Usercentrics 等 40 多种同意工具中自动点击“拒绝”
• 只提供“接受”的横幅会被直接隐藏，不接受任何内容。AdZero 绝不会替你同意

🎯 一切由你掌控
• “隐藏元素”：点击网页上任何烦人的内容，让它永久消失
• 在某个网站上暂停 AdZero 1 小时或永久暂停；如果网站显示异常，点一下“网站显示异常？”即可解决
• 实时计数：今天、本页和累计拦截的数量，以及你省下的看广告时间
• 可分享的月度报告
• 深色、浅色或跟随系统主题，四种强调色
• 导出/导入设置，或通过 Chrome 账号同步
• 14 种语言：简体中文、English、Türkçe、Español、Português、Français、Deutsch、Italiano、Русский、العربية、हिन्दी、Bahasa Indonesia、日本語、한국어

🔒 隐私优先
• AdZero 不收集任何个人数据：没有账号，没有分析，没有遥测
• 设置和计数只保存在你的浏览器和设备上
• 我们从不收取广告公司的钱来展示“可接受的广告”
• 获取赞助片段时，只向 SponsorBlock 发送 4 个字符的哈希前缀，绝不发送视频 ID

❓ 常见问题
如何屏蔽 YouTube 广告？
安装 AdZero 就行。YouTube 上的视频广告会被自动隐藏并跳过。

为什么有些视频还是要等几秒？
YouTube 现在会在自己的服务器上强制执行广告时长，跳过广告时可能会让视频暂停一会儿。在此期间，AdZero 会显示“已隐藏广告”画面，而不是播放广告及其声音。没有广告的视频会以正常速度打开。

能在 Edge、Brave 或 Opera 中使用吗？
可以——它适用于 Chrome 以及其他基于 Chromium 的浏览器。

免费吗？
完全免费。如果你喜欢，可以通过菜单请开发者喝杯咖啡 ☕

网站出问题了怎么办？
点击菜单中的“网站显示异常？”：AdZero 会在该网站暂停一小时并重新加载页面。

ℹ️ 须知
• YouTube 经常更改其广告系统；如果有广告漏网，通常很快就会有更新修复
• “不喜欢”数是 Return YouTube Dislike 项目的估算值
• “节省的时间”是估算值（每条 YouTube 广告约 15 秒，加上跳过的赞助片段时长）
• 赞助数据 © SponsorBlock 贡献者，CC BY-NC-SA 4.0。过滤列表由 EasyList 作者提供（easylist.to，GPLv3 / CC BY-SA 3.0）
• YouTube 是 Google LLC 的商标。AdZero 与 YouTube 或 Google 无关联，也未获得其认可。
```

---

## 隐私标签页和权限说明

审核团队以英文阅读这些字段。请直接使用 `listing-en.md` 中的 **Privacy tab** 部分。

---

## Edge Add-ons 附加字段

- **搜索词**（最多 7 个，每个 ≤ 30 个字符，总计 21 个词）：
  `广告拦截`, `YouTube 去广告`, `YouTube 广告拦截`, `广告屏蔽`, `adblock`, `Cookie 弹窗拦截`, `跳过 YouTube 广告`
