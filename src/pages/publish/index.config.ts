export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '发布月卡' })
  : { navigationBarTitleText: '发布月卡' }
