export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '车场详情' })
  : { navigationBarTitleText: '车场详情' }
