# 深圳酒局地图 MVP

一个面向微信群友的微信小程序 MVP，提供酒吧排行榜、酒吧 MBTI 测试和酒局小游戏。当前版本保留原有“周六想去 / 本周酒局 / 成团加群”能力，作为酒吧详情页的附加功能。

## 技术栈

- uni-app
- Vue 3
- Vite
- SCSS
- uniCloud 阿里云版
- 微信小程序端

## 页面说明

- `pages/ranking/index`：酒吧榜首页，支持热度榜、好评榜、避雷榜、打卡榜。
- `pages/bar-detail/index`：酒吧详情，展示基础信息、榜单计数、避雷点、评论、报名入口。
- `pages/mbti/index`：酒吧 MBTI 5 题测试。
- `pages/mbti-result/index`：展示酒吧人格结果和推荐酒吧。
- `pages/games/index`：酒局游戏入口，MVP 实现真心话卡牌。
- `pages/truth-card/index`：真心话卡牌，支持分类抽卡和 CSS 3D 翻牌。
- `pages/event-detail/event-detail`：本周酒局报名状态、成员列表、成团状态和加群入口。
- `pages/admin/index`：管理后台，用于获取 openid、新增或编辑酒吧。

底部 Tab：

- 酒吧榜
- MBTI
- 游戏

## 数据库集合

- `bars`：酒吧基础信息、标签、避雷点、榜单计数和加群方式。
- `bar_actions`：点赞、倒赞、打卡、想去操作记录。
- `reviews`：群友评论，占位评论不指向真实商家评价。
- `events`：每家酒吧每个周六对应一场酒局，记录报名人数和成团门槛。
- `event_members`：报名成员，同一个 `openid + eventId` 只能报名一次。
- `mbti_results`：保存酒吧 MBTI 测试结果。
- `truth_cards`：真心话卡牌内容。

## 云函数

- `getBars`：获取酒吧榜，支持 `rankType` 和区域筛选。
- `submitBarAction`：提交 `like`、`dislike`、`checkin`、`want` 操作。
- `getBarDetail`：获取酒吧详情、评论和本周六 event；event 不存在时自动创建。
- `joinEvent`：报名本周六酒局，使用 openid 防重复报名，并同步每周一次 `want`。
- `getEventDetail`：获取酒局详情、酒吧信息、成员列表、成团状态和还差人数。
- `getRecommendedBars`：按 MBTI 结果类型推荐酒吧。
- `submitMbtiResult`：保存 MBTI 测试结果。
- `getTruthCards`：按分类获取真心话卡牌。
- `adminSaveBar`：管理员新增或更新酒吧。
- `seedData`：写入占位酒吧、占位评论和真心话卡牌。
- `healthCheck`：诊断数据库集合是否存在且可查询。
- `getOpenId`：返回当前微信小程序用户的 openid，用于配置管理员白名单。

## 排行榜规则

- 热度榜：`wantCount * 3 + checkinCount * 2 + likeCount - dislikeCount`
- 好评榜：`likeCount - dislikeCount`
- 避雷榜：`dislikeCount`
- 打卡榜：`checkinCount`

操作规则：

- 同一个 openid 对同一个酒吧只能点赞一次。
- 同一个 openid 对同一个酒吧只能倒赞一次。
- 点赞和倒赞互斥。
- 打卡每天一次。
- 想去每周一次。

## 配置 uniCloud

1. 用 HBuilderX 打开项目根目录。
2. 在 `uniCloud-aliyun` 目录上右键选择“关联云服务空间”。
3. 上传 `uniCloud-aliyun/database` 下的 schema，创建集合。
4. 上传公共模块 `common/whichbar-auth`。
5. 上传并部署所有云函数。

如果遇到 `mongo_cell_decision_not_found`，通常是集合 schema/权限没有上传或集合尚未创建；重新上传 database schema 后再运行 `seedData`。

微信小程序端使用 uniCloud 时，推荐用 HBuilderX 的“运行到微信开发者工具”。如果直接导入 `dist/build/mp-weixin` 到微信开发者工具，uniCloud 服务空间不会被 HBuilderX 注入，调用云函数可能报“cli项目内使用uniCloud需要使用HBuilderX的运行菜单运行项目”。

## 运行微信小程序端

```bash
npm install
npm run dev:mp-weixin
```

生产构建：

```bash
npm run build:mp-weixin
```

## 导入种子数据

部署 `seedData` 云函数后，在 uniCloud 控制台或本地云函数调试中调用该函数。它会写入：

- 6 家深圳占位酒吧。
- 部分占位评论。
- 4 个分类、每类 10 张真心话卡牌。

种子数据为占位内容，不伪造真实酒吧评价。

## 配置管理员 openid

管理员白名单有两处需要保持一致：

- 前端展示层：`src/utils/constants.js` 的 `ADMIN_OPENIDS`
- 云函数权限层：`uniCloud-aliyun/cloudfunctions/adminSaveBar/index.js` 的 `ADMIN_OPENIDS`

获取 openid：

1. 在微信公众平台「开发管理 -> 开发设置」复制当前小程序的 AppSecret。
2. 在云函数环境变量中配置 `WECHAT_APP_SECRET`，不要把 AppSecret 提交到 GitHub。
3. 如果需要本地临时调试，也只在本机私有环境里设置 `WECHAT_APP_SECRET`。
4. 上传公共模块 `whichbar-auth`，再上传依赖 openid 的云函数。
5. 用 HBuilderX 运行到微信开发者工具，打开管理页，点击“获取当前 openid”。
6. 复制返回结果里的 `openid`，填入上面两个 `ADMIN_OPENIDS` 数组。

uniCloud 控制台直接运行云函数没有微信小程序登录 `code`，通常拿不到 openid。

如果需要绕过 HBuilderX 注入、直接初始化 uniCloud 服务空间，可以在本机私有配置中设置 `UNICLOUD_CLIENT_SECRET` 或临时修改 `src/utils/constants.js`，不要把 clientSecret 提交到仓库。

## 当前 MVP 限制

- 不自动拉微信群。
- 不自动建微信群。
- 不读取微信群成员。
- 不抓取微信群聊天记录。
- 不接入图片上传，封面图、群二维码和企业微信活码使用 URL。
- 昵称默认使用 `匿名群友`，暂不做完整用户资料授权。
- 评论只展示，不支持普通用户在小程序内发布。
- 避雷点由管理员维护，不支持普通用户直接提交。
