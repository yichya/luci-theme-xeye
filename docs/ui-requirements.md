# XEye LuCI 主题细节要求记录

本文汇总在持续调整 XEye LuCI 主题过程中提出的各项细节要求与约定。
当前实现集中在 `htdocs/luci-static/xeye/cascade.css`（顶栏结构在 `ucode/template/themes/xeye/header.ut`；左侧菜单渲染、右上角 Log out 隐藏、表格换行处理及文件浏览器 `#` 链接防滚动在 `htdocs/luci-static/resources/menu-xeye.js`）。

## 1. 总体约束

- 仅处理桌面端；不做移动端 / 响应式适配，不做暗色模式。页面最小宽度固定为 `1280px`，`<meta name="viewport" content="width=1280">`，移动设备上也按约 `1280px` 宽布局并等比缩放显示。
- 保持原 XEye 视觉风格（深青色 header、黑色顶栏、固定宽度左侧栏），只做细节修正，不重做风格。
- 保持当前 LuCI API 与页面结构；通用组件（表格、下拉、动态列表、表单等）的问题优先用主题 CSS 解决，尽量不改 LuCI 源码。
- 尽量使用通用的结构化选择器，避免针对具体页面写一次性选择器；只有确无通用解时才用页面特例。
- CSS 直接原样上传到路由器 `/www/luci-static/xeye/cascade.css`：
  - **不压缩、不 minify、不 csstidy、不重新打包**（除非明确要求）。
- 保持 CSS 原文件格式：
  - LF 换行（无 CRLF）、4 空格缩进、无制表符；
  - 改动后 `git diff --check` 干净。
- 未明确要求不 commit；提交由用户每次单独提出。
- 修改后需用全新登录会话验证（旧 Cookie 可能 403），核对关键尺寸、计算样式与截图。

## 2. Section 边框与布局

### 2.1 一表单一框

- 无标题的 `.cbi-section` 中，直接的 `.cbi-section-node` 是唯一外框，`.cbi-section` 不额外画框。
- 有标题且 node 内含字段（`.cbi-value-title` / `.cbi-value-field`）的表单：保留外层 section 框 + 内层 node 框两层，中间留间距。
- 有标题但 node 内只有原始内容（无字段行），或 node 自带 `h3` 的：只保留外层 section 框，内层 node 不画框。
- 嵌套的 `.cbi-section` / `.cbi-section-node` 只保留最外层 node 框。
- 不在 `.cbi-section` 内的顶层 `.cbi-section-node`（如 `admin/system/admin/sshkeys` 自定义视图根节点）不画外框，避免整页内容被一个大框包住。
- 内部只有一张 `.table` 的 raw `.cbi-section-node`（如 `admin/status/realtime/connections` 的连接表格）不画节点外框。

### 2.2 原始内容内边距

- raw 内容行统一 `padding: var(--cbi-tab-content-gap) 1em`（即 `6px 12px`），最后一个子元素 `margin-bottom: 0`。
- 自定义 raw 表单区域（Repokeys 的 key 输出、Vlmcsd 状态提示等）同样使用 `6px 12px`，与 ipsets 页面保持一致。

### 2.3 表单项宽度

- `.cbi-value-title` 宽度为 **26%**（原 20%），并固定向下偏移 **3px**（`position: relative; top: 3px`），不针对多行标题或其它控件做自动对齐。
- `.cbi-value-field` 宽度为 **70%**，上下 padding 对称（`padding: 0.25em 0`）；配合 input 的 `margin: 1px 0`，单文本框行上下间距均为 `4px`。
- 表单内普通文本 / 密码输入框、`select`：宽度为字段的 **70%**（`td select, td input[type=text], td input[type=password]` 规则）。
- `.cbi-dynlist`：`width: 70%`，`max-width: 100%`。
- 非按钮式 `.cbi-dropdown:not(.btn):not(.cbi-button)`：`width: 70%`、`max-width: 100%`、`box-sizing: border-box`。
- 登录页 `#loginform .cbi-value-field input`：`width: 70%`。
- `textarea`：无下边距（`margin-bottom` 已去掉）。
- 密码显示、CIDR / IP 辅助按钮等位于输入框外侧同一行，不压在输入框内。

### 2.4 页面框架

- `#bodydiv` 设置 `overflow: visible`，避免下拉菜单等浮层被裁剪。
- `#banner` 宽度 `auto`，避免出现水平溢出。

### 2.5 状态页隐藏 section

- 当 section 隐藏后标题按钮状态为 `.label[data-style="active"]`（文字 `Show`）时，`.cbi-section:has(> .cbi-title):has(> .cbi-title > h3 > .label[data-style="active"])` 将 `padding` 收为 `1.75em 1em 0`（区块高度约 `21px`）。
- 此时 `::before` 改为 `bottom: auto; height: 0; border: none; border-top: 1px solid var(--cbi-line);`，只保留 frame 顶部一条横线，左右下三边与额外占位隐藏；点击 Show 后恢复完整边框和内边距。

## 3. 表单控件与按钮

### 3.1 文本输入框与 select

- 文本输入、密码输入、`input.cbi-input-text`、`select` 统一：
  - 高度 `24px`、`min-height: 24px`
  - `padding: 2px 4px`、`border: 1px solid #000000`
  - `background: #eeeeee`、`color: #000000`
  - `font-size: 12px`、`line-height: 18px`、`box-sizing: border-box`

### 3.2 辅助按钮（密码显示 `[*]`、Network modal IP `[…]` 等）

- 统一放在输入框右侧外部，与输入框同一行。
- 样式：
  ```css
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  min-height: 24px;
  margin: 0 0 0 3px;
  padding: 0 9px;
  box-sizing: border-box;
  ```
- 与输入框间距 `3px`，顶部对齐，高度与输入框一致（`24px`）。

### 3.3 添加按钮（动态列表与 section 添加行）

- `.cbi-dynlist > .add-item` 下的**所有** `.cbi-button` 都套用辅助按钮样式，高 `24px`，左间距 `3px`。
- `.cbi-section-create .cbi-button` 同样统一为 `24px` 高、`padding: 0 9px`、flex 居中、`margin: 3px 3px 3px 0`、`box-sizing: border-box`；与输入框间距 `3px`。
- 标准 section 添加行的输入框包在内部 `div` 中，靠内部 `div` 的 `margin-right: 3px` 形成间距；像 `xray_geodata` 的 `Search GeoIP` / `Search GeoSite` 这类直接把 `<input>` + `<button>` 作为 `.cbi-section-create` 子元素的搜索行，输入框 `margin-right: 0` 且按钮 `margin-left: 0` 会贴在一起，因此对 `div.cbi-section-create:has(> input)` 补 `gap: 3px`。
- 去掉 `.cbi-tblsection-create` 的 dotted 下边框（`border-bottom: 1px dotted #bbbbbb` 规则已删除）。
- SSH keys 页面的 `Add key` 按钮即采用此规则，保证与 `[+]` 按钮样式一致。

### 3.4 通用按钮样式

- 基础按钮样式集中在同一条规则中，覆盖：
  `button, input[type=submit], input[type=reset], input[type=button], input.cbi-button, input.btn, .btn, .cbi-button`。
- **所有按钮不使用渐变和圆角**，统一为纯色 + 直角；hover / active 状态同步合并。
- 所有按钮均为正常字重，无粗体。
- 按钮配色（纯色）：
  - 默认（含 Reset / Edit / Link / Save / Add / Fieldadd / Neutral 等）：背景 `#eeeeee`，边框 `#999999`，黑字；hover 背景 `#ffffff`、边框 `#666666`；active `#dddddd`。
  - 主操作 / important（`.cbi-button-apply`、`.cbi-button.important`，覆盖 `apply important`、`action important`、`positive important` 等）：背景 `#3a4a4e`，边框 `#1f2d30`，白字；hover `#4a6065`。
  - 删除 / 普通 positive（`.cbi-button-remove`、`.cbi-button-delete`、不带 `important` 的 `.cbi-button-positive`）：背景 `#5a757c`，边框 `#263235`，白字；hover `#6c8b92`。
  - Negative / Apply unchecked（`.cbi-button-negative` 及 `.cbi-button.important.cbi-button-negative`）：背景 `#b54848`，边框 `#7a2c2c`，白字；hover `#c65a5a`。
  - `important` 统一使用当前 LuCI 的 `.important` 修饰类（`cbi-button.important`），不再保留遗留的 `.cbi-button-important`。
- `.cbi-page-actions` 中的 `.cbi-button-apply`、`.cbi-button-negative`、`.cbi-button-save`、`.cbi-button-reset` 与 `.cbi-dropdown` 均 `float: right; margin-left: 0.5em;`，保证切换 Save & Apply / Apply unchecked 时按钮仍靠右、不跑到左侧。

## 4. 动态列表（`.cbi-dynlist`）

- 宽度 `70%`，`max-width: 100%`。
- 已有条目（`span`）呈文本输入框样式：
  ```css
  display: block;
  padding: 2px 5px;
  border: 1px solid #000000;
  background: #eeeeee;
  color: #000000;
  font-size: 12px;
  line-height: 18px;
  min-height: 24px;
  box-sizing: border-box;
  word-break: break-all;
  ```
  同时 `flex: 1 1 auto; min-width: 0; pointer-events: none`。
- 删除按钮（`.item::after` 的 `×`）放在条目右侧外部：
  - 高 `24px`，`margin-left: 3px`，`padding: 0 9px`；
  - 背景 `#5a757c`，`border: 1px solid #263235`，文字颜色 `#ffffff`，无圆角、无渐变。
- SSH keys 条目（没有 `span`）：
  - 内容本体是普通文本框样式，`strong`、`br`、`small` 正常分行（邮箱 / RSA 位数 / 指纹三行）；
  - 删除按钮绝对定位在文本框右侧外部：`left: calc(100% + 4px)`、`top/bottom: -1px`；
  - 条目 `margin-right: 30px` 为按钮预留空间；
  - **整个页面不再有外层边框**，只保留每个 key 自身的文本框和底部输入框 + Add key 按钮（参考 Bootstrap 布局）。

## 5. 表格

- 每一行最小高度 `27px`：`.table .tr { height: 27px; }`，与徽章行（约 26.38px）对齐。
- Associated Stations 及租约表：
  - 短列不换行（`white-space: nowrap`）；
  - IPv6 地址列允许正常换行（`word-break: normal; overflow-wrap: normal`）。
- 主题 JS `menu-xeye.js` 在表格文本单元格中只自动插入 `<wbr>`：
  - 仅在 `(` 前和 `,` 后插入；
  - 已删除此前在引号前插入空格的做法。

## 6. 下拉控件（`.cbi-dropdown`）

- 非按钮式下拉框（`:not(.btn):not(.cbi-button)`）：
  - `width: 70%`、`max-width: 100%`、`box-sizing: border-box`；
  - 背景 `#eeeeee`、`1px solid #000000` 边框；
  - 空值展开箭头保持在右侧（`margin-left: auto`）。
- 表格单元格内的下拉框仍使用 `.table.cbi-section-table .td .cbi-dropdown` 的 `width: 100%; min-width: 8em; max-width: 14em`；`.td > .cbi-dropdown` 与 `.cbi-dynlist > .add-item > .cbi-dropdown` 仍为 `width: 100%`。
- 下拉列表中条目图标：`16px × 16px`，右间距 `.25em`，`vertical-align: middle`。
- 下拉展开菜单的背景、边框、阴影与层级按既有样式保留，且不被外层容器裁剪。
- 空值占位与 Bootstrap 对齐（文案由 LuCI 组件提供：`ui.Dropdown` 默认 `-- Please choose --`，`widgets.DeviceSelect` 传入 `<em>unspecified</em>`）：
  - `.cbi-dropdown > .more` 与 `.cbi-dropdown:not(.btn):not(.cbi-button) > ul > li[placeholder]` 共用 `color: #666666`，`.more` 默认 `display: none`；
  - `.cbi-dropdown[multiple][more] > .more`、`.cbi-dropdown[multiple][empty] > .more` 显示（`flex-grow: 1; display: flex;`），空多选下拉显示占位文本、超出显示 `···`；
  - `.cbi-dropdown[empty]:not([multiple]) > ul > li` 与 `.cbi-dropdown[optional][open] > ul.dropdown > li[placeholder]` 使用 `display: block`；
  - 空多选不再因 `[empty] > ul > li` 被撑高 2px，保持原有 `26px` 高度。

## 7. 无线 / 状态页面

- 图标 + 文本结构的 badge（`.ifacebadge:has(> img + span)`，包括 Network 的 IPv4/IPv6 Upstream、Wireless 的 radio0 卡片、tooltip、Associated Stations）：
  - `display: inline-flex; align-items: flex-start`，图标左上、文本块在右侧；
  - `> img { flex: 0 0 auto }`；
  - `> span { display: block; padding-top: 2px }`，第一行文字与 `16px` 图标垂直居中；
  - 解决换行后第二行（如 MAC address、Mode: Master）落到图标正下方的问题，保证每行左对齐。
- Associated Stations AP 徽章：
  - 图标固定 `16px × 16px`，左上角放置，文本块在右侧；
  - 状态页中带内联 `style="width:32px;height:32px"` 的无线图标也要被覆盖为 `16px × 16px`（使用 `!important`，只作用于 `.assoclist .ifacebadge[data-ifname] > img`）。
- `.ifacebadge > em` 作为图标占位时保持 `inline-block; height: 16px; margin-right: 5px`；仅包含单个 `<em>` 文本的徽章例外（`:only-child` 恢复 `display: inline; height: auto; margin-right: 0`），避免 nftables `Any packet` 等徽章比普通 badge 更高更宽。
- `.ifacebadge .nft-set, .nft-list, .nft-set-items, .nft-list-items { vertical-align: top; }`，防止 nftables set/list 的嵌套 `inline-block` + `vertical-align: middle` 把 badge 行盒向下撑高（如 `UDP destination port in set { 655, 18888 }` 比同排 badge 高出约 `1.47px`、把表格行从 `27px` 撑到 `28px`）。
- `.ifacebadge:has(.nft-set, .nft-list), .ifacebadge .nft-set { display: inline-flex; align-items: center; gap: .25em; }`，且 `.ifacebadge:has(.nft-set, .nft-list) > * { align-self: center; }`：多行 set 的大 badge（如 `input_wan` 下 `ICMPv6 type+ICMPv6 code in set { ... }`）文字与 set 块上下居中，同排普通 badge 也在行内垂直居中；`.ifacebadge .nft-set` 同时让大括号 `{` / `}` 与 `.nft-set-items` 在集合块内上下居中；`gap: .25em` 补回 flex 匿名文本项/括号与内容之间被折叠的空格。
- 工具提示（`.cbi-tooltip.ifacebadge.large`）同样图标左上、文本在右侧。
- 接口框与徽章图标统一 `32px × 32px`：
  - `.ifacebox-body .cbi-tooltip-container > img`
  - `.ifacebadge > .cbi-tooltip-container > img`
  - `.cbi-tooltip.ifacebadge.large > img`
- 网络状态机箱（`.network-status-table .ifacebox`）与 `.ifacebox-body .ifacebadge` 的既有布局保留。
- 状态页带 `.cbi-title` 的 section：
  - 标题与内容间距来自 `.cbi-section:has(> .cbi-title)` 的 `padding-top: 2.5em`、`.table` 的 `margin-top: 0.5em` 及行内居中；
  - 内容以 `.table` 开头的 section（System / Memory / Storage）：`padding-top: 2.25em` 且首个 `.table` 的 `margin-top: 0`，使首行间距接近普通行间距，不影响其它页面；
  - `.network-status-table { margin-top: 0; }`，收紧标题/内容与网络状态卡片区之间的空白。
- Channel Analysis 页面：
  - 修复自定义 tab 与上方 `Refresh Channels` 按钮重叠、与下方框图间距过大的问题：`.cbi-title-section + div > ul.cbi-tabmenu { position: relative; top: 12px; }`；
  - 框图边框颜色与 tab 边框一致：`#channel_graph { border: 1px solid #a8a8a8 !important; }`（覆盖内联 `border:1px solid #000`）；
  - 选中 tab 的 `a::after` 覆盖框图顶边，使选中 tab 下方无框线，未选中 tab 落在框线上。
- 选中 tab 的右侧边框比普通 tab 向下多出 1px，会盖住节点顶部 `#aaaaaa` 横线；通过 `ul.cbi-tabmenu li.cbi-tab > a::before` 在右下角绘制 `1px × 1px` 的 `var(--cbi-line)`（`right: -1px; bottom: 0`）只遮住选中 tab 右框线最下端 1px，露出 `#aaaaaa` 横线。选中 tab 不再覆盖 `padding-bottom`，沿基础 tab 规则的 `3px`：缩小 padding 会连左边框一起缩短，在 `admin/network/dhcp` 等嵌套 tab 上会让左下角露出 1px 白点。

## 8. 已处理的具体页面问题

- **Repokeys**：Add new 表单只保留单层外框，内容 padding 为 `6px 12px`，内层输出 node 去边框。
- **Vlmcsd**：状态提示框恢复边框，间距与 ipsets 一致（`6px 12px`）。
- **WOL**：去掉 Default Settings 的内层内容框；Save & Apply 深石板色、Save / Reset 普通灰色；选择 Apply unchecked 后按钮保持靠右、白字深红背景、正常字重。
- **Router Password / Network modal**：显示密码 `[*]`、IP 切换 `[…]` 按钮统一为输入框外的 `24px` 辅助按钮。
- **SSH Keys**：去掉整页外层框；每个 key 为独立文本框 + 右侧删除按钮；底部 Add key 输入框 + 按钮与 `[+]` 样式统一。
- **Mounts**：`Unmount` 按钮使用删除样式（与其他 Delete 按钮一致，青灰底白字）。
- **ACME (`admin/services/acme`) Certificate config**：底部 Add 按钮改为与 `[+]` 一致的 `24px` 高度、`padding: 0 9px`、与输入框间距 `3px`；去掉其下方的 dotted 分隔线。
- **Realtime Connections (`admin/status/realtime/connections`)**：去掉连接表格外层 `.cbi-section-node` 边框。
- **Channel Analysis**：tab 行下移 12px 对齐框图，选中 tab 下无框线；框图边框统一 `#a8a8a8`。
- **Status**：System 标题与 Hostname 之间空白收窄；Network/Wireless 的 ifacebadge 文字行改为与图标左侧对齐的文本列。
- **所有动态列表**（NTP、SSH Keys 等）：`[+]` / 添加按钮统一尺寸 `24px` 高、左间距 `3px`。
- **uhttpd (`admin/services/uhttpd`) HTTPS Certificate / Private Key**：`form.FileUpload` 文件浏览器按 Bootstrap 基础样式补齐列表、面包屑、上传表单与底部按钮布局，详见第 10 节。
- **nftables (`admin/status/nftables`)**：`Any packet` 等仅含单个 `<em>` 的徽章恢复普通文本尺寸；set/list 徽章保持 `18px` 高度与 `27px` 行高，`input_wan` 下多行集合 badge 的文字、集合块、大括号及同排 badge 垂直居中。
- **xray_core (`admin/services/xray_core`) → LAN Hosts Access Control**：`widgets.DeviceSelect` 空多选下拉显示 LuCI 提供的灰色斜体 `unspecified` 占位（高度保持 `26px`）；普通可选下拉占位显示 `-- Please choose --`。
- **xray_geodata (`admin/services/xray_geodata`)**：`Search GeoIP` / `Search GeoSite` 输入框与按钮之间补 `3px` 间距，不再贴在一起。

## 9. 顶栏、通知、Modal 与加载状态

### 9.1 右上角指示器与 Log out

- `header.ut` 在非 `blank_page` 时于 `#savemenu` 中输出 `#indicators`、`|`（`.menubar-sep`）和 `Log out` 链接（`.menubar-logout`，指向 `admin/logout`）。
- 左侧菜单渲染（`menu-xeye.js`）跳过 `child.name === 'logout'` 的菜单节点，不再渲染旧的左侧 Log out。
- `#savemenu` 使用 `float: right; display: flex; align-items: center; height: 25px; padding-right: 5px; line-height: 25px;`，去掉右侧 `2em` 外边距，使 Log out 文字右边缘距 `#menubar` 右边 `5px`，与左侧 SNAPSHOT 距左边 `5px` 对称。
- `#indicators` 为空时隐藏自身和后面的 `.menubar-sep`，并将 `.menubar-logout` 左 padding 清零，只显示 Log out。
- indicator `span`：`padding: 0 3px 0 8px`、白字 `12px`、`cursor: pointer`；`data-style="active"` 为黄色粗体，`data-clickable` 加下划线。
- 同时存在多个 indicator（如 Refreshing 与 Unsaved Changes）时：第二个起 `padding-left: 0`，`::before` 生成白色普通 `|`，`margin-right: 3px`，与两侧间距一致，不继承黄色粗体或下划线。
- Log out 默认白色粗体并带下划线；hover/focus 为黄色下划线、透明背景。
- `menu-xeye.js` 在捕获阶段监听点击，对 `.cbi-filebrowser a[href="#"]` 调用 `preventDefault()`，避免文件浏览器内面包屑、文件名、`Upload file…` 等 `#` 链接导致页面整体滚回顶部，同时不阻止原有 JS 点击处理。

### 9.2 提示条与 warning

- 顶层通知 `#maincontent > .alert-message`（包含 `.warning` 及无 `.warning` 的普通通知，如 `Upload has been cancelled`）统一显示为顶部浮动提示条：
  - `position: fixed; top: 12px; left: 0; right: 0; z-index: 1200;`
  - `width: 760px; max-width: calc(100vw - 40px); margin: 0 auto;`
  - `display: flex; align-items: center; gap: .75em;`
- 外观：`border: 1px solid #ed5; background: #fe9; color: #650; font-weight: normal; padding: .5em .75em; box-sizing: border-box; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);`，内部 `p { margin: 0 }`。
- 淡入淡出 `transition: opacity .125s ease-in`，`@starting-style` 从 `opacity: 0` 淡入，`.fade-out { opacity: 0 }` 后由 LuCI 移除。
- modal 内 warning（`.modal .alert-message.warning`）共用相同的边框、背景、文字颜色、正常字重、padding 和 `box-sizing`，但在文档流内显示（如登录过期弹窗中间提示框），不套用 fixed 浮动定位。

### 9.3 Modal 与 Configuration / Changes

- `.modal` padding 为 `0 0.5em 0 0.5em`。
- `.modal .right > .btn { display: inline-block; }`，修复登录过期弹窗底部 `Log in…` 按钮（原为 `div.btn` 块级元素被拉满宽度）为正常右下角按钮。
- `.modal.uci-dialog > .cbi-section` 设置 `border: none; padding: 0;`，去掉 Configuration / Changes 弹窗的内框。
- 该弹窗 `.button-row` 改为 flex 右对齐、可换行、`gap: .5em`；视觉顺序通过 flex `order` 调整为 `Close`（默认 0）→ `Revert`（2）→ `Save & Apply` 下拉（3）。
- 弹窗内按钮复用 `.cbi-page-actions` 的尺寸规则：普通按钮/输入按钮高 `24px`、padding 上下 0、`line-height: 22px`、`box-sizing: border-box`；`.cbi-dropdown` 高/最小高 `24px`、`align-items: center`、`box-sizing: border-box`。

### 9.4 Spinning 与 notice

- 删除原来只有 `padding: 1em` 的无效 `.spinning`，改用 `/luci-static/resources/icons/loading.svg` 动画图标：
  - `.spinning { position: relative; padding-left: 30px; }`
  - `.spinning::before`：`content: ""`、绝对定位、`top: 50%; left: 0; width: 16px; height: 16px; transform: translateY(-50%); background: url("../resources/icons/loading.svg") center / contain no-repeat; pointer-events: none;`。
- `.notice { padding: 1.25em 0 0 1em; }`；`.notice.spinning::before { left: 1em; }`；`.notice.spinning > p { margin-left: 30px; }`，使 apply 进度等 notice modal 文字与图标上下居中，图标在文字前，图标 `16px` + 间距 `14px` = `30px` 偏移。
- 适用于 `Loading view…`、文件浏览器 `Loading directory contents…`、按钮 loading 状态、apply/notice modal 等 `.spinning`。

## 10. 文件上传浏览器（FileUpload）

- 通用 `.cbi-filebrowser` 按 Bootstrap 主题补齐基础布局：
  - 收起状态：`display: flex; flex-direction: column; min-width: 210px; max-width: 100%; box-sizing: border-box; border: 0 solid #cccccc; background: #ffffff; opacity: 0; height: 0; overflow: hidden;`，收起时不占位也不显示边框。
  - `.open`：`opacity: 1; height: auto; overflow: visible; border-width: 1px; transition: opacity .25s ease-in;`。
  - 直接子元素 `p / ul / div` 统一 `max-width: 100%; overflow: hidden; text-overflow: ellipsis; margin: .25em .25em 0 .25em; padding: 0 0 .25em 0; white-space: nowrap; border-bottom: 1px solid #cccccc;`；`.right` 额外 `overflow: visible; white-space: normal; border-bottom: none;`。
  - 列表 `list-style-type: none`（与 `.cbi-section ul` 合并）；每行 `display: flex; flex-direction: row; align-items: center; min-height: 22px;`（与选中项 `Deselect` 撑开高度取整后一致）；hover 背景 `#f5f5f5`；文件名列 `flex: 10; overflow: hidden; text-overflow: ellipsis;`，操作列 `flex: 3; text-align: right;`，操作按钮 `padding: .125em .25em; margin: 1px 0 1px .25em;`。
  - 上传表单 `.upload`：`display: flex; flex-wrap: wrap; margin: 0 -.125em .25em -.125em; padding: 0 0 .125em 0; border-bottom: 1px solid #cccccc;`；子项 `margin: .125em; flex: 1;`；`.btn { flex-basis: 60px; }`；文件名容器 `flex: 10; min-width: 150px;`，input `display: block; width: 100%;`。
  - `.cbi-filebrowser > .right > .btn { display: inline-block; vertical-align: middle; }`，修正底部 `Upload file…` / `Cancel` 链接按钮；底部 padding 继承自 `> *` 的 `0 0 .25em 0`，上下间距与 Cancel 到右边框的距离接近；`.cbi-filebrowser .cbi-button-positive { margin-right: .25em; }`。
- `admin/services/uhttpd` 的 `HTTPS Certificate (DER or PEM format)` / `HTTPS Private Key` 使用该组件；点击证书字段可展开目录列表、面包屑、Deselect、Upload file…、Browse… / Filename / Upload file / Cancel。

## 11. 代码整理要求

- 合并重复声明块、重复选择器与可共用属性的规则；删除冗余属性与无用声明。
- 整理不改变既有视觉效果（例外：修正 Mounts `Unmount` 按钮颜色、按钮配色统一、补全文件浏览器/Modal 样式这类明确要求）。
- 当前已完成的整理包括：
  - 警告条与 modal warning 共用颜色、边框、padding、`box-sizing`；顶层通知只保留定位相关声明；
  - 添加/辅助按钮共用 `24px` 尺寸规则，仅保留各自的 `margin`；
  - `.cbi-filebrowser` 直接子元素、列表样式与 `.cbi-section ul` 合并，合并后的 `.right` 规则去掉重复 padding 和重复 `div` 规则；
  - `.modal.uci-dialog .button-row` 复用 `.cbi-page-actions` 的按钮高度规则，并删去多余的 `order: 1`；
  - 全局 `ul` 缩进规则使用 `:where(#maincontent, #modal_overlay) ul`，避免 ID 特异性污染后续规则；移除 tab/filebrowser 等规则前多余的 `:is(#maincontent, #modal_overlay)` 前缀；
  - 仅保留 `:is(#maincontent, #modal_overlay) [data-tab-title]:not([data-tab-active="true"])`，因为去掉后隐藏 tab 面板会重新获得 `padding-bottom`；
  - `.ifacebadge:has(.nft-set, .nft-list)` 与 `.ifacebadge .nft-set` 共用的 `display: inline-flex; align-items: center; gap: .25em;` 合并为同一规则；
  - `.cbi-dropdown > .more` 与 placeholder `li[placeholder]` 共用的 `color: #666666` 合并为同一规则，`.more` 单独保留 `display: none`；
  - 选中 tab 的右下角遮罩 `ul.cbi-tabmenu li.cbi-tab > a::before` 与下沿遮盖 `a::after` 并列，统一使用直接子代选择器；选中 tab 的 `padding-bottom` 继承基础 tab 规则的 `3px`，不再单独覆盖。
- `!important` 保持最少，当前共 11 处：
  - 6 处对齐工具类（`.left` / `.right` / `.center` / `.top` / `.middle` / `.bottom`）；
  - 2 处 Associated Stations AP 图标尺寸覆盖（`width` / `height`）；
  - 2 处 `.cbi-title` 相关覆盖（`display` / `min-width`）；
  - 1 处 `#channel_graph` 边框颜色覆盖（覆盖内联样式）。
- 每轮整理后与整理前做整页截图对比和计算样式比对，确认除预期变化和实时数据外无差异。
