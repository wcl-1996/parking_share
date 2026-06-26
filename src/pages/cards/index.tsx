import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, CreditCard, MapPin, Clock, Pencil } from 'lucide-react-taro'

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  active: { label: '在售中', className: 'bg-emerald-50 text-emerald-700' },
  sold: { label: '已售出', className: 'bg-green-50 text-green-700' },
  expired: { label: '已过期', className: 'bg-gray-100 text-gray-500' },
  offline: { label: '已下架', className: 'bg-red-50 text-red-700' },
}

export default function MyCards() {
  const [cards, setCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState('')

  useEffect(() => {
    // 获取当前用户（先从缓存取）
    const userId = Taro.getStorageSync('userId')
    if (userId) {
      setCurrentUserId(userId)
      fetchMyCards(userId)
    } else {
      // 模拟用户登录
      handleLogin()
    }
  }, [])

  const handleLogin = async () => {
    try {
      const res = await Network.request({
        url: '/api/users/login',
        method: 'POST',
        data: { phone: '13800138000' }
      })
      console.log('[MyCards] login response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        const userId = result.data.id
        Taro.setStorageSync('userId', userId)
        setCurrentUserId(userId)
        fetchMyCards(userId)
      }
    } catch (err) {
      console.error('[MyCards] login error:', err)
      setLoading(false)
    }
  }

  const fetchMyCards = async (userId: string) => {
    setLoading(true)
    try {
      const res = await Network.request({ url: `/api/monthly-cards/my?sellerId=${userId}` })
      console.log('[MyCards] fetchMyCards response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setCards(result.data.list || [])
      }
    } catch (err) {
      console.error('[MyCards] fetchMyCards error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handlePublish = () => {
    Taro.navigateTo({ url: '/pages/publish/index' })
  }

  const handleToggleStatus = async (cardId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'offline' : 'active'
    try {
      const res = await Network.request({
        url: `/api/monthly-cards/${cardId}`,
        method: 'PATCH',
        data: { status: newStatus }
      })
      console.log('[MyCards] toggleStatus response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        Taro.showToast({ title: newStatus === 'active' ? '已上架' : '已下架', icon: 'success' })
        fetchMyCards(currentUserId)
      }
    } catch (err) {
      console.error('[MyCards] toggleStatus error:', err)
    }
  }

  return (
    <View className="flex flex-col min-h-full bg-gray-50">
      {/* 顶部操作栏 */}
      <View className="bg-white px-4 py-3 flex flex-row items-center justify-between">
        <Text className="block text-base font-semibold text-gray-900">我的月卡</Text>
        <Button size="sm" className="bg-green-600 text-white" onClick={handlePublish}>
          <Plus size={16} color="#fff" className="mr-1" />
          发布月卡
        </Button>
      </View>

      {/* 月卡列表 */}
      <ScrollView scrollY className="flex-1 px-4 pt-3 pb-4">
        {loading ? (
          <View className="flex items-center justify-center py-20">
            <Text className="block text-gray-400 text-sm">加载中...</Text>
          </View>
        ) : cards.length === 0 ? (
          <View className="flex items-center justify-center py-20">
            <CreditCard size={48} color="#D1D5DB" className="mb-3" />
            <Text className="block text-gray-400 text-sm mb-4">还没有发布月卡</Text>
            <Button className="bg-green-600 text-white" onClick={handlePublish}>
              <Plus size={16} color="#fff" className="mr-1" />
              发布第一张月卡
            </Button>
          </View>
        ) : (
          <View className="gap-3">
            {cards.map((card) => {
              const statusInfo = STATUS_MAP[card.status] || STATUS_MAP.offline
              return (
                <Card key={card.id}>
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start justify-between">
                      <View className="flex-1">
                        <View className="flex flex-row items-center gap-2">
                          <Text className="block text-base font-semibold text-gray-900">{card.title}</Text>
                          <Badge className={statusInfo.className}>
                            <Text className="text-xs">{statusInfo.label}</Text>
                          </Badge>
                        </View>
                        {card.parking_lots && (
                          <View className="flex flex-row items-center mt-1">
                            <MapPin size={12} color="#9CA3AF" className="mr-1" />
                            <Text className="block text-xs text-gray-500">{card.parking_lots.lot_name}</Text>
                          </View>
                        )}
                        <View className="flex flex-row items-center mt-1">
                          <Clock size={12} color="#9CA3AF" className="mr-1" />
                          <Text className="block text-xs text-gray-500">
                            {card.available_start} ~ {card.available_end}
                          </Text>
                        </View>
                      </View>
                      <View className="flex flex-col items-end">
                        <Text className="block text-lg font-bold text-green-600">{card.price}元</Text>
                        <Text className="block text-xs text-gray-400">{card.duration_months}个月</Text>
                      </View>
                    </View>

                    <View className="flex flex-row justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                      {(card.status === 'active' || card.status === 'offline') && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleStatus(card.id, card.status)}
                        >
                          {card.status === 'active' ? '下架' : '上架'}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => Taro.navigateTo({ url: `/pages/publish/index?id=${card.id}` })}
                      >
                        <Pencil size={14} color="#16A34A" className="mr-1" />
                        编辑
                      </Button>
                    </View>
                  </CardContent>
                </Card>
              )
            })}
          </View>
        )}
      </ScrollView>
    </View>
  )
}
