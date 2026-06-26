export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/cards/index',
    'pages/orders/index',
    'pages/profile/index',
    'pages/lot-detail/index',
    'pages/publish/index',
    'pages/order-detail/index',
    'pages/auth/index',
    'pages/vehicles/index',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '月卡车位共享',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#2563EB',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页',
        iconPath: './assets/tabbar/house.png',
        selectedIconPath: './assets/tabbar/house-active.png',
      },
      {
        pagePath: 'pages/cards/index',
        text: '月卡',
        iconPath: './assets/tabbar/credit-card.png',
        selectedIconPath: './assets/tabbar/credit-card-active.png',
      },
      {
        pagePath: 'pages/orders/index',
        text: '订单',
        iconPath: './assets/tabbar/clipboard-list.png',
        selectedIconPath: './assets/tabbar/clipboard-list-active.png',
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: './assets/tabbar/user.png',
        selectedIconPath: './assets/tabbar/user-active.png',
      }
    ]
  }
})
