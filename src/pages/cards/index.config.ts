export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '月卡' })
  : { navigationBarTitleText: '月卡' }
