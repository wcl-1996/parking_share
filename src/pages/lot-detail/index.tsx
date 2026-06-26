import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, Phone, FileText, CreditCard } from 'lucide-react-taro'

export default function LotDetail() {
  const router = useRouter()
  const [lot, setLot] = useState<any>(null)
  const [cards, setCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const id = router.params.id
    if (id) {
      fetchLotDetail(Number(id))
      fetchLotCards(Number(id))
    }
  }, [])

  const fetchLotDetail = async (id: number) => {
    try {
      const res = await Network.request({ url: `/api/parking-lots/${id}` })
      console.log('[LotDetail] fetchLotDetail response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setLot(result.data)
      }
    } catch (err) {
      console.error('[LotDetail] fetchLotDetail error:', err)
    }
  }

  const fetchLotCards = async (lotId: number) => {
    try {
      const res = await Network.request({ url: `/api/monthly-cards?lotId=${lotId}` })
      console.log('[LotDetail] fetchLotCards response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setCards(result.data.list || [])
      }
    } catch (err) {
      console.error('[LotDetail] fetchLotCards error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleBuyCard = (cardId: number) => {
    Taro.navigateTo({ url: `/pages/order-detail/index?cardId=${cardId}&action=buy` })
  }

  if (loading) {
    return (
      <View className="flex items-center justify-center min-h-full bg-gray-50">
        <Text className="block text-gray-400">加载中...</Text>
      </View>
    )
  }

  if (!lot) {
    return (
      <View className="flex items-center justify-center min-h-full bg-gray-50">
        <Text className="block text-gray-400">车场信息不存在</Text>
      </View>
    )
  }

  return (
    <ScrollView scrollY className="min-h-full bg-gray-50 pb-6">
      {/* 车场基本信息 */}
      <Card className="mx-4 mt-4">
        <CardContent className="p-4">
          <Text className="block text-xl font-bold text-gray-900">{lot.lot_name}</Text>
          <View className="flex flex-row items-center mt-2">
            <MapPin size={14} color="#6B7280" className="mr-1" />
            <Text className="block text-sm text-gray-600">{lot.address}</Text>
          </View>
          <View className="flex flex-row items-center gap-2 mt-2">
            <Badge variant="secondary"><Text className="text-xs">{lot.district}</Text></Badge>
            <Badge variant="outline"><Text className="text-xs">{lot.lot_type}</Text></Badge>
            <Badge className={lot.status === 'normal' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}>
              <Text className="text-xs">{lot.status === 'normal' ? '正常运营' : '暂停服务'}</Text>
            </Badge>
          </View>
        </CardContent>
      </Card>

      {/* 参考月价 */}
      <Card className="mx-4 mt-3">
        <CardContent className="p-4">
          <View className="flex flex-row items-center justify-between">
            <View className="flex flex-row items-center">
              <CreditCard size={18} color="#16A34A" className="mr-2" />
              <Text className="block text-sm font-medium text-gray-700">参考月租价格</Text>
            </View>
            <View className="flex flex-row items-baseline">
              <Text className="block text-xl font-bold text-green-600">{lot.monthly_ref_price_min}</Text>
              <Text className="block text-sm text-gray-400"> - {lot.monthly_ref_price_max} 元/月</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 车牌登记信息 */}
      <Card className="mx-4 mt-3">
        <CardContent className="p-4">
          <Text className="block text-sm font-medium text-gray-700 mb-2">车牌登记方式</Text>
          <View className="flex flex-row items-center mb-2">
            <FileText size={14} color="#6B7280" className="mr-2" />
            <Text className="block text-sm text-gray-600">{lot.plate_registration_method}</Text>
          </View>
          {lot.plate_registration_note && (
            <View className="bg-green-50 rounded-lg p-3 mt-2">
              <Text className="block text-xs text-green-800">{lot.plate_registration_note}</Text>
            </View>
          )}
        </CardContent>
      </Card>

      {/* 物业联系方式 */}
      <Card className="mx-4 mt-3">
        <CardContent className="p-4">
          <View className="flex flex-row items-center justify-between">
            <View className="flex flex-row items-center">
              <Phone size={18} color="#16A34A" className="mr-2" />
              <Text className="block text-sm font-medium text-gray-700">物业联系方式</Text>
            </View>
            <View className="flex flex-row items-center">
              <Text className="block text-sm text-green-600 mr-2">{lot.property_contact}</Text>
              <Phone size={14} color="#16A34A" />
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 在售月卡 */}
      <View className="mx-4 mt-4">
        <Text className="block text-base font-semibold text-gray-900 mb-3">在售月卡</Text>
        {cards.length === 0 ? (
          <Card>
            <CardContent className="p-6 flex items-center justify-center">
              <Text className="block text-gray-400 text-sm">暂无在售月卡</Text>
            </CardContent>
          </Card>
        ) : (
          <View className="gap-3">
            {cards.map((card) => (
              <Card key={card.id}>
                <CardContent className="p-4">
                  <View className="flex flex-row items-start justify-between">
                    <View className="flex-1">
                      <Text className="block text-base font-semibold text-gray-900">{card.title}</Text>
                      <Text className="block text-xs text-gray-500 mt-1">
                        {card.available_start} ~ {card.available_end} | {card.duration_months}个月
                      </Text>
                      {card.description && (
                        <Text className="block text-xs text-gray-400 mt-1">{card.description}</Text>
                      )}
                    </View>
                    <View className="flex flex-col items-end">
                      <Text className="block text-lg font-bold text-green-600">{card.price}元</Text>
                      <Button
                        size="sm"
                        className="bg-green-600 text-white mt-2"
                        onClick={() => handleBuyCard(card.id)}
                      >
                        购买
                      </Button>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  )
}
