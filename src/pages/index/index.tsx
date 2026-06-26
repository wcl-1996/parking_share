import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { MapPin, Search, ListFilter, Phone } from 'lucide-react-taro'

// 区域列表
const DISTRICTS = ['全部', '南明区', '观山湖区', '云岩区', '花溪区', '白云区', '乌当区']

// 车场类型
const LOT_TYPES = [
  { label: '全部', value: '' },
  { label: '住宅小区', value: '住宅小区' },
  { label: '写字楼', value: '写字楼' },
  { label: '商场', value: '商场' },
  { label: '公共', value: '公共' },
]

export default function Index() {
  const [lots, setLots] = useState<any[]>([])
  const [district, setDistrict] = useState('全部')
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showFilter, setShowFilter] = useState(false)
  const [lotType, setLotType] = useState('')

  useEffect(() => {
    fetchLots()
  }, [district, lotType])

  const fetchLots = async () => {
    setLoading(true)
    try {
      const params: Record<string, string> = {}
      if (district !== '全部') params.district = district
      if (keyword) params.keyword = keyword
      if (lotType) params.lotType = lotType

      const queryStr = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
      const res = await Network.request({ url: `/api/parking-lots?${queryStr}` })
      console.log('[Index] fetchLots response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setLots(result.data.list || [])
      }
    } catch (err) {
      console.error('[Index] fetchLots error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchLots()
  }

  const handleLotClick = (lotId: number) => {
    Taro.navigateTo({ url: `/pages/lot-detail/index?id=${lotId}` })
  }


  return (
    <View className="flex flex-col min-h-full bg-gray-50">
      {/* 搜索栏 */}
      <View className="bg-white px-4 pt-2 pb-3">
        <View className="flex flex-row items-center gap-2">
          <View className="flex-1 bg-gray-50 rounded-lg px-3 py-2">
            <Input
              className="w-full bg-transparent text-sm"
              placeholder="搜索车场名称或地址"
              value={keyword}
              onInput={(e) => setKeyword(e.detail.value)}
              onConfirm={handleSearch}
            />
          </View>
          <Button size="sm" className="bg-green-600 text-white" onClick={handleSearch}>
            <Search size={16} color="#fff" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowFilter(!showFilter)}>
            <ListFilter size={16} color="#666" />
          </Button>
        </View>

        {/* 区域筛选 */}
        <ScrollView scrollX className="mt-3 flex flex-row gap-2" style={{ whiteSpace: 'nowrap' }}>
          {DISTRICTS.map((d) => (
            <View key={d} className="inline-block" style={{ flexShrink: 0 }} onClick={() => setDistrict(d)}>
              <Badge
                variant={district === d ? 'default' : 'secondary'}
                className={district === d ? 'bg-green-600 text-white' : ''}
              >
                <Text className="text-xs">{d}</Text>
              </Badge>
            </View>
          ))}
        </ScrollView>

        {/* 类型筛选 */}
        {showFilter && (
          <View className="flex flex-row flex-wrap gap-2 mt-3">
            {LOT_TYPES.map((t) => (
              <View key={t.value} onClick={() => setLotType(t.value)}>
                <Badge
                  variant={lotType === t.value ? 'default' : 'secondary'}
                  className={lotType === t.value ? 'bg-green-600 text-white' : ''}
                >
                  <Text className="text-xs">{t.label}</Text>
                </Badge>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* 车场列表 */}
      <ScrollView scrollY className="flex-1 px-4 pt-3 pb-4">
        {loading ? (
          <View className="flex items-center justify-center py-20">
            <Text className="block text-gray-400 text-sm">加载中...</Text>
          </View>
        ) : lots.length === 0 ? (
          <View className="flex items-center justify-center py-20">
            <MapPin size={48} color="#D1D5DB" className="mb-3" />
            <Text className="block text-gray-400 text-sm">暂无车场信息</Text>
          </View>
        ) : (
          <View className="gap-3">
            {lots.map((lot) => (
              <Card key={lot.id} className="overflow-hidden" onClick={() => handleLotClick(lot.id)}>
                <CardContent className="p-4">
                  <View className="flex flex-row items-start justify-between">
                    <View className="flex-1">
                      <Text className="block text-base font-semibold text-gray-900">{lot.lot_name}</Text>
                      <View className="flex flex-row items-center mt-1">
                        <MapPin size={12} color="#9CA3AF" className="mr-1" />
                        <Text className="block text-xs text-gray-500">{lot.address}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-2 mt-2">
                        <Badge variant="secondary">
                          <Text className="text-xs">{lot.district}</Text>
                        </Badge>
                        <Badge variant="outline">
                          <Text className="text-xs">{lot.lot_type}</Text>
                        </Badge>
                        {lot.card_count > 0 && (
                          <Badge className="bg-emerald-50 text-emerald-700">
                            <Text className="text-xs">{lot.card_count}张在售</Text>
                          </Badge>
                        )}
                      </View>
                    </View>
                    <View className="flex flex-col items-end">
                      <Text className="block text-xs text-gray-400">参考月价</Text>
                      <View className="flex flex-row items-baseline">
                        <Text className="block text-lg font-bold text-green-600">{lot.monthly_ref_price_min}</Text>
                        <Text className="block text-xs text-gray-400">-{lot.monthly_ref_price_max}元</Text>
                      </View>
                      {lot.plate_registration_method && (
                        <View className="flex flex-row items-center mt-1">
                          <Phone size={10} color="#9CA3AF" className="mr-1" />
                          <Text className="block text-xs text-gray-400">{lot.plate_registration_method}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  )
}
