# 会员认证审核工作台

React、TypeScript 与 TDesign 实现的 `/member-auth/applications` 演示页，包含四状态申请列表、日期与企业筛选、权限控制、审核抽屉、材料预览及旋转、候选企业选择、名册联系人选项和通过/驳回流程。全部样例数据为虚构数据。

公开 GitHub 仓库：[member-auth-review-workbench](https://github.com/lionourjson/member-auth-review-workbench)。

## 本地运行

```sh
npm ci
npm run dev
```

## 自动化验证与截图

```sh
npm test
npm run build
npx playwright install chromium
npm run shots
```

组件测试覆盖驳回长度（4、5、200、201 字）、材料图片在抽屉和放大预览中的显示与旋转、缺少 `member_auth.review` 权限时隐藏操作列，以及审核成功后待审核数量由 5 降至 4。Playwright 生成 `screenshots/` 下四个状态页、含材料图片的审核抽屉和驳回校验失败共六张截图。

## 接口与权限对接点

`src/mocks/applications.ts` 提供演示列表及契约类型：申请含 `id`、`name`、`company`、`title`、`submitted`、`status` 和 `materials`。当前列表与审核操作由本地状态 mock，后端失败展示抽屉中的返回错误区域。连接员工认证审核服务时，在页面请求层替换 mock，保留上述字段映射，并将列表、审核通过/驳回、待审核数量接到服务端。当前 `canReview` 属性模拟 IAM 权限上下文；正式集成时接入 `member_auth.review` 权限读取，服务端仍需执行授权。

材料图片从仓库内的 `/mock/license.svg` 本地演示资源读取，抽屉缩略图与放大预览使用申请 `materials` 中的 URL，旋转操作作用于预览图片；该虚构示意图不代表真实企业或有效证照。页面不请求外部字体、SDK 或数据服务。接口错误可通过请求层抛出的错误呈现在抽屉提示区。
