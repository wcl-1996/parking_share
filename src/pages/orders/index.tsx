import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ClipboardList, MapPin, Clock, CreditCard, ChevronRight } from 'lucide-react-taro'

const ORDER_STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending_payment: { label: '待支付', className: 'bg-amber-50 text-amber-700' },
  paid: { label: '已支付', className: 'bg-green-50 text-green-700' },
  confirmed: { label: '待使用', className: 'bg-emerald-50 text-emerald-700' },
  in_use: { label: '使用中', className: 'bg-green-100 text-green-800' },
  completed: { label: '已完成', className: 'bg-gray-100 text-gray-600' },
  cancelled: { label: '已取消', className: 'bg-red-50 text-red-700' },
  refunding: { label: '退款中', className: 'bg-orange-50 text-orange-700' },
  refunded: { label: '已退款', className: 'bg-gray-100 text-gray-500' },
}

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'buyer' | 'seller'>('buyer')

  useEffect(() => {
    const userId = Taro.getStorageSync('userId')
    if (userId) {
      fetchOrders(userId, tab)
    } else {
      handleLogin()
    }
  }, [tab])

  const handleLogin = async () => {
    try {
      const res = await Network.request({
        url: '/api/users/login',
        method: 'POST',
        data: { phone: '13800138000' }
      })
      console.log('[Orders] login response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        const userId = result.data.id
        Taro.setStorageSync('userId', userId)
        fetchOrders(userId, tab)
      }
    } catch (err) {
      console.error('[Orders] login error:', err)
      setLoading(false)
    }
  }

  const fetchOrders = async (userId: string, role: string) => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: `/api/orders?${role === 'buyer' ? `buyerId=${userId}` : `sellerId=${userId}`}`
      })
      console.log('[Orders] fetchOrders response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setOrders(result.data.list || [])
      }
    } catch (err) {
      console.error('[Orders] fetchOrders error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOrderClick = (orderId: number) => {
    Taro.navigateTo({ url: `/pages/order-detail/index?id=${orderId}` })
  }

  return (
    <View className="flex flex-col min-h-full bg-gray-50">
      {/* Tab 切换 */}
      <View className="bg-white px-4 pt-3">
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'buyer' | 'seller')}>
          <TabsList className="w-full">
            <TabsTrigger value="buyer" className="flex-1">我买到的</TabsTrigger>
            <TabsTrigger value="seller" className="flex-1">我卖出的</TabsTrigger>
          </TabsList>
        </Tabs>
      </View>

      {/* 订单列表 */}
      <ScrollView scrollY className="flex-1 px-4 pt-3 pb-4">
        {loading ? (
          <View className="flex items-center justify-center py-20">
            <Text className="block text-gray-400 text-sm">加载中...</Text>
          </View>
        ) : orders.length === 0 ? (
          <View className="flex items-center justify-center py-20">
            <ClipboardList size={48} color="#D1D5DB" className="mb-3" />
            <Text className="block text-gray-400 text-sm">暂无订单</Text>
          </View>
        ) : (
          <View className="gap-3">
            {orders.map((order) => {
              const statusInfo = ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.cancelled
              return (
                <Card key={order.id} onClick={() => handleOrderClick(order.id)}>
                  <CardContent className="p-4">
                    <View className="flex flex-row items-center justify-between mb-2">
                      <Text className="block text-xs text-gray-400">订单号: {order.order_no}</Text>
                      <Badge className={statusInfo.className}>
                        <Text className="text-xs">{statusInfo.label}</Text>
                      </Badge>
                    </View>

                    <Text className="block text-base font-semibold text-gray-900">{order.monthly_cards?.title || '月卡订单'}</Text>

                    {order.parking_lots && (
                      <View className="flex flex-row items-center mt-1">
                        <MapPin size={12} color="#9CA3AF" className="mr-1" />
                        <Text className="block text-xs text-gray-500">{order.parking_lots.lot_name}</Text>
                      </View>
                    )}

                    <View className="flex flex-row items-center justify-between mt-3 pt-3 border-t border-gray-100">
                      <View className="flex flex-row items-center">
                        <CreditCard size={12} color="#16A34A" className="mr-1" />
                        <Text className="block text-lg font-bold text-green-600">{order.total_amount}元</Text>
                      </View>
                      <View className="flex flex-row items-center">
                        <Clock size={12} color="#9CA3AF" className="mr-1" />
                        <Text className="block text-xs text-gray-400">{order.created_at?.slice(0, 10)}</Text>
                        <ChevronRight size={14} color="#9CA3AF" className="ml-1" />
                      </View>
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
