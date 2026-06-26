# 贵阳月卡车位共享平台 - 设计指南

## 1. 品牌定位
贵阳市月卡车位共享平台——轻量级月卡共享撮合平台。设计风格：**简约、可信、效率优先**。

## 2. 配色方案
| 角色 | Tailwind 类名 | 色值 |
|------|---------------|------|
| 主色 | `bg-blue-600` / `text-blue-600` | #2563EB |
| 主色浅 | `bg-blue-50` / `text-blue-700` | #EFF6FF / #1D4ED8 |
| 辅色(成功) | `bg-emerald-600` / `text-emerald-600` | #059669 |
| 辅色浅 | `bg-emerald-50` / `text-emerald-700` | #ECFDF5 / #047857 |
| 警示 | `bg-red-600` / `text-red-600` | #DC2626 |
| 背景 | `bg-white` / `bg-gray-50` | #FFF / #F9FAFB |
| 文字主 | `text-gray-900` | #111827 |
| 文字辅 | `text-gray-500` | #6B7280 |
| 边框 | `border-gray-200` | #E5E7EB |
| 分割 | `border-gray-100` | #F3F4F6 |

## 3. 字体规范
- 页面标题：`text-xl font-bold text-gray-900`
- 区块标题：`text-lg font-semibold text-gray-900`
- 正文：`text-sm text-gray-700`
- 辅助文字：`text-xs text-gray-500`
- 价格：`text-2xl font-bold text-blue-600`

## 4. 间距系统
- 页面水平内边距：`px-4`
- 卡片内边距：`p-4`
- 组件间距：`gap-3` 或 `gap-4`
- 列表项间距：`gap-3`
- 区块间间距：`mb-6`

## 5. 组件使用原则
- 通用 UI 组件（按钮/输入框/卡片/弹窗/Tabs/Toast/Badge/Dialog 等）优先使用 `@/components/ui/*`
- 禁止用 View/Text 手搓按钮、输入框、弹窗等通用 UI
- 图标使用 `lucide-react-taro`，需要自定义图标时在 `src/assets/icons/` 下预留文件名占位

## 6. 容器样式
- 卡片：`bg-white rounded-xl shadow-sm border border-gray-100`
- 列表项：`bg-white rounded-lg px-4 py-3`
- 标签：`rounded-full px-3 py-1 text-xs`

## 7. 导航结构
### TabBar（4 个标签页）
| Tab | 页面路径 | 文字 | 图标 |
|-----|---------|------|------|
| 首页 | pages/index/index | 首页 | house |
| 月卡 | pages/cards/index | 月卡 | credit-card |
| 订单 | pages/orders/index | 订单 | clipboard-list |
| 我的 | pages/profile/index | 我的 | user |

### 子页面
| 页面 | 路径 | 入口 |
|------|------|------|
| 车场详情 | pages/lot-detail/index | 首页车场卡片 |
| 发布月卡 | pages/publish/index | 月卡页"发布"按钮 |
| 订单详情 | pages/order-detail/index | 订单列表项 |
| 实名认证 | pages/auth/index | 我的页 |
| 车辆管理 | pages/vehicles/index | 我的页 |

## 8. 状态展示
- 空状态：居中文案 + 插图占位，使用 `text-gray-400 text-sm`
- 加载态：使用 `Skeleton` 组件
- 订单状态标签：Badge 组件，各状态对应颜色
  - 待登记：`bg-amber-50 text-amber-700`
  - 待确认：`bg-blue-50 text-blue-700`
  - 使用中：`bg-emerald-50 text-emerald-700`
  - 已完成：`bg-gray-100 text-gray-600`
  - 退款中/已退款：`bg-red-50 text-red-700`

## 9. 小程序约束
- 图片资源必须通过 TOS 对象存储管理，代码中使用 URL 引用
- TabBar 图标使用本地 PNG（`src/assets/tabbar/`）
- 自定义业务图标在 `src/assets/icons/` 预留文件名占位
- 避免大图资源直接打包
