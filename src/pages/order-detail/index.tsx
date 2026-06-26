import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import {
  MapPin, CreditCard, Phone, Clock, FileText, Car,
  CheckLine, CircleAlert, Shield, User
} from 'lucide-react-taro'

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

export default function OrderDetail() {
  const router = useRouter()
  const orderId = router.params.id
  const cardId = router.params.cardId
  const action = router.params.action

  const [order, setOrder] = useState<any>(null)
  const [card, setCard] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [plateNumber, setPlateNumber] = useState('')
  const [payMethod, setPayMethod] = useState<'alipay' | 'wechat'>('wechat')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (orderId) {
      fetchOrderDetail(orderId)
    } else if (cardId && action === 'buy') {
      fetchCardDetail(Number(cardId))
    }
  }, [])

  const fetchOrderDetail = async (id: string) => {
    try {
      const res = await Network.request({ url: `/api/orders/${id}` })
      console.log('[OrderDetail] fetchOrderDetail response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setOrder(result.data)
      }
    } catch (err) {
      console.error('[OrderDetail] fetchOrderDetail error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchCardDetail = async (id: number) => {
    try {
      const res = await Network.request({ url: `/api/monthly-cards/${id}` })
      console.log('[OrderDetail] fetchCardDetail response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setCard(result.data)
      }
    } catch (err) {
      console.error('[OrderDetail] fetchCardDetail error:', err)
    } finally {
      setLoading(false)
    }
  }

  // 判断当前用户是否是卖家
  const isSeller = () => {
    const userId = Taro.getStorageSync('userId')
    return order && order.seller_id === userId
  }

  // 创建订单（购买）
  const handleCreateOrder = async () => {
    if (!plateNumber.trim()) {
      Taro.showToast({ title: '请输入车牌号', icon: 'none' })
      return
    }
    if (!plateNumber.startsWith('贵A')) {
      Taro.showToast({ title: '请输入贵A开头的车牌号', icon: 'none' })
      return
    }

    setSubmitting(true)
    try {
      const userId = Taro.getStorageSync('userId')
      if (!userId) {
        Taro.showToast({ title: '请先登录', icon: 'none' })
        return
      }
      const targetCardId = order?.card_id || card?.id

      const res = await Network.request({
        url: '/api/orders',
        method: 'POST',
        data: {
          buyerId: userId,
          cardId: targetCardId,
          plateNumber: plateNumber.trim(),
        }
      })
      console.log('[OrderDetail] createOrder response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setOrder(result.data)
        setCard(null)
        Taro.showToast({ title: '下单成功', icon: 'success' })
      } else {
        Taro.showToast({ title: result?.msg || '下单失败', icon: 'none' })
      }
    } catch (err) {
      console.error('[OrderDetail] createOrder error:', err)
      Taro.showToast({ title: '下单失败，请重试', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  // 模拟支付
  const handlePay = async () => {
    if (!order) return
    setSubmitting(true)
    try {
      const res = await Network.request({
        url: `/api/orders/${order.id}/pay`,
        method: 'POST',
        data: { payMethod }
      })
      console.log('[OrderDetail] pay response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        Taro.showToast({ title: '支付成功', icon: 'success' })
        fetchOrderDetail(order.id)
      }
    } catch (err) {
      console.error('[OrderDetail] pay error:', err)
      Taro.showToast({ title: '支付失败', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  // 卖家确认登记
  const handleConfirm = async () => {
    if (!order) return
    setSubmitting(true)
    try {
      const res = await Network.request({
        url: `/api/orders/${order.id}/confirm`,
        method: 'POST',
      })
      console.log('[OrderDetail] confirm response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        fetchOrderDetail(order.id)
        Taro.showToast({ title: '已确认', icon: 'success' })
      }
    } catch (err) {
      console.error('[OrderDetail] confirm error:', err)
      Taro.showToast({ title: '确认失败', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  // 买家确认使用
  const handleStartUse = async () => {
    if (!order) return
    setSubmitting(true)
    try {
      const res = await Network.request({
        url: `/api/orders/${order.id}/start-use`,
        method: 'POST',
      })
      console.log('[OrderDetail] startUse response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        fetchOrderDetail(order.id)
        Taro.showToast({ title: '已确认使用', icon: 'success' })
      }
    } catch (err) {
      console.error('[OrderDetail] startUse error:', err)
      Taro.showToast({ title: '确认失败', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  // 取消订单
  const handleCancel = async () => {
    if (!order) return
    setSubmitting(true)
    try {
      const res = await Network.request({
        url: `/api/orders/${order.id}/cancel`,
        method: 'POST',
      })
      console.log('[OrderDetail] cancel response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        fetchOrderDetail(order.id)
        Taro.showToast({ title: '已取消', icon: 'success' })
      }
    } catch (err) {
      console.error('[OrderDetail] cancel error:', err)
      Taro.showToast({ title: '取消失败', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <View className="flex items-center justify-center min-h-full bg-gray-50">
        <Text className="block text-gray-400">加载中...</Text>
      </View>
    )
  }

  const displayCard = order?.monthly_cards || card
  const displayLot = order?.parking_lots || card?.parking_lots
  const currentStatus = order?.status
  const sellerView = isSeller()
  const buyerInfo = order?.buyer

  return (
    <ScrollView scrollY className="min-h-full bg-gray-50 pb-6">
      <View className="px-4 pt-4">
        {/* 状态提示 */}
        {order && (
          <Alert className="mb-4">
            {currentStatus === 'pending_payment' && <CircleAlert size={16} color="#F59E0B" className="mr-2" />}
            {currentStatus === 'paid' && <Clock size={16} color="#16A34A" className="mr-2" />}
            {currentStatus === 'confirmed' && <CheckLine size={16} color="#10B981" className="mr-2" />}
            {(currentStatus === 'in_use' || currentStatus === 'completed') && <CheckLine size={16} color="#16A34A" className="mr-2" />}
            <AlertDescription>
              <Text className="text-sm">
                {sellerView && currentStatus === 'pending_payment' && '买家已下单，等待买家完成支付'}
                {!sellerView && currentStatus === 'pending_payment' && '订单已创建，请尽快完成支付'}
                {sellerView && currentStatus === 'paid' && '买家已支付，请尽快登记车牌并确认'}
                {!sellerView && currentStatus === 'paid' && '已支付，等待卖家确认登记'}
                {sellerView && currentStatus === 'confirmed' && '已确认登记，等待买家确认使用'}
                {!sellerView && currentStatus === 'confirmed' && '卖家已确认车牌登记，请确认是否可正常使用'}
                {currentStatus === 'in_use' && '月卡使用中'}
                {currentStatus === 'completed' && '订单已完成'}
                {currentStatus === 'cancelled' && '订单已取消'}
              </Text>
            </AlertDescription>
          </Alert>
        )}

        {/* 卖家视角：买家信息卡片 */}
        {sellerView && order && buyerInfo && (
          <Card className="mb-3 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <View className="flex flex-row items-center mb-3">
                <User size={16} color="#16A34A" className="mr-2" />
                <Text className="block text-sm font-semibold text-green-800">买家信息</Text>
              </View>
              <View className="gap-2">
                <View className="flex flex-row items-center">
                  <Phone size={14} color="#16A34A" className="mr-2" />
                  <Text className="block text-sm text-gray-600">联系电话: </Text>
                  <Text className="block text-sm font-medium text-gray-900">{buyerInfo.phone}</Text>
                </View>
                <View className="flex flex-row items-center">
                  <Car size={14} color="#16A34A" className="mr-2" />
                  <Text className="block text-sm text-gray-600">车牌号码: </Text>
                  <Text className="block text-sm font-bold text-green-700">{order.plate_number}</Text>
                </View>
                {buyerInfo.real_name && (
                  <View className="flex flex-row items-center">
                    <User size={14} color="#16A34A" className="mr-2" />
                    <Text className="block text-sm text-gray-600">买家姓名: </Text>
                    <Text className="block text-sm font-medium text-gray-900">{buyerInfo.real_name}</Text>
                  </View>
                )}
              </View>
            </CardContent>
          </Card>
        )}

        {/* 月卡信息 */}
        {displayCard && (
          <Card className="mb-3">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between">
                <Text className="block text-base font-semibold text-gray-900">{displayCard.title}</Text>
                {order && (
                  <Badge className={(ORDER_STATUS_MAP[currentStatus] || ORDER_STATUS_MAP.cancelled).className}>
                    <Text className="text-xs">{(ORDER_STATUS_MAP[currentStatus] || ORDER_STATUS_MAP.cancelled).label}</Text>
                  </Badge>
                )}
              </View>
              {displayLot && (
                <View className="flex flex-row items-center mt-2">
                  <MapPin size={14} color="#6B7280" className="mr-1" />
                  <Text className="block text-sm text-gray-600">{displayLot.lot_name}</Text>
                </View>
              )}
              <View className="flex flex-row items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <View className="flex flex-row items-center">
                  <CreditCard size={14} color="#16A34A" className="mr-1" />
                  <Text className="block text-lg font-bold text-green-600">{displayCard.price}元</Text>
                </View>
                <Text className="block text-sm text-gray-500">{displayCard.available_start} ~ {displayCard.available_end}</Text>
              </View>
            </CardContent>
          </Card>
        )}

        {/* 车牌登记 - 购买时填写（仅买家视角） */}
        {!sellerView && (!order || currentStatus === 'pending_payment') && (
          <Card className="mb-3">
            <CardContent className="p-4">
              <View className="flex flex-row items-center mb-2">
                <Car size={16} color="#16A34A" className="mr-2" />
                <Text className="block text-sm font-medium text-gray-700">车牌号码</Text>
              </View>
              <View className="bg-gray-50 rounded-lg px-3 py-2">
                <Input
                  className="w-full bg-transparent text-sm"
                  placeholder="请输入贵A开头的车牌号，如：贵A12345"
                  value={plateNumber}
                  onInput={(e) => setPlateNumber(e.detail.value)}
                />
              </View>
              <Text className="block text-xs text-gray-400 mt-1">仅支持贵阳市贵A车牌</Text>
            </CardContent>
          </Card>
        )}

        {/* 已登记车牌信息 */}
        {order?.plate_number && (
          <Card className="mb-3">
            <CardContent className="p-4">
              <View className="flex flex-row items-center">
                <Car size={16} color="#16A34A" className="mr-2" />
                <Text className="block text-sm font-medium text-gray-700">车牌号码: </Text>
                <Text className="block text-sm font-bold text-gray-900">{order.plate_number}</Text>
              </View>
            </CardContent>
          </Card>
        )}

        {/* 卖家视角：停车场与登记信息 */}
        {sellerView && displayLot && order && (
          <Card className="mb-3">
            <CardContent className="p-4">
              <Text className="block text-sm font-semibold text-gray-800 mb-3">停车场与登记信息</Text>
              <View className="gap-2">
                <View className="flex flex-row items-center">
                  <MapPin size={14} color="#6B7280" className="mr-2" />
                  <Text className="block text-sm text-gray-600">车场: </Text>
                  <Text className="block text-sm font-medium text-gray-900">{displayLot.lot_name}</Text>
                </View>
                <View className="flex flex-row items-center">
                  <FileText size={14} color="#6B7280" className="mr-2" />
                  <Text className="block text-sm text-gray-600">登记方式: </Text>
                  <Text className="block text-sm text-gray-900">{displayLot.plate_registration_method}</Text>
                </View>
                {displayLot.plate_registration_note && (
                  <View className="bg-amber-50 rounded-lg p-3 mt-1">
                    <Text className="block text-xs text-amber-800">{displayLot.plate_registration_note}</Text>
                  </View>
                )}
                <View className="flex flex-row items-center">
                  <Phone size={14} color="#6B7280" className="mr-2" />
                  <Text className="block text-sm text-gray-600">物业电话: </Text>
                  <Text className="block text-sm text-green-600">{displayLot.property_contact}</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        )}

        {/* 车场登记方式 - 买家视角 */}
        {!sellerView && displayLot && (
          <Card className="mb-3">
            <CardContent className="p-4">
              <Text className="block text-sm font-medium text-gray-700 mb-2">车牌登记方式</Text>
              <View className="flex flex-row items-center mb-1">
                <FileText size={14} color="#6B7280" className="mr-2" />
                <Text className="block text-sm text-gray-600">{displayLot.plate_registration_method}</Text>
              </View>
              {displayLot.plate_registration_note && (
                <View className="bg-green-50 rounded-lg p-3 mt-2">
                  <Text className="block text-xs text-green-800">{displayLot.plate_registration_note}</Text>
                </View>
              )}
              <View className="flex flex-row items-center mt-2">
                <Phone size={14} color="#6B7280" className="mr-2" />
                <Text className="block text-sm text-green-600">{displayLot.property_contact}</Text>
              </View>
            </CardContent>
          </Card>
        )}

        {/* 支付方式 - 待支付时显示（仅买家） */}
        {!sellerView && order && currentStatus === 'pending_payment' && (
          <Card className="mb-3">
            <CardContent className="p-4">
              <Text className="block text-sm font-medium text-gray-700 mb-3">选择支付方式</Text>
              <View className="gap-3">
                <View
                  className={`flex flex-row items-center p-3 rounded-lg border ${
                    payMethod === 'wechat' ? 'border-green-500 bg-green-50' : 'border-gray-200'
                  }`}
                  onClick={() => setPayMethod('wechat')}
                >
                  <View className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <Text className="block text-white text-xs font-bold">微</Text>
                  </View>
                  <Text className="block text-sm font-medium text-gray-700">微信支付</Text>
                  {payMethod === 'wechat' && <CheckLine size={18} color="#22C55E" className="ml-auto" />}
                </View>
                <View
                  className={`flex flex-row items-center p-3 rounded-lg border ${
                    payMethod === 'alipay' ? 'border-green-500 bg-green-50' : 'border-gray-200'
                  }`}
                  onClick={() => setPayMethod('alipay')}
                >
                  <View className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <Text className="block text-white text-xs font-bold">支</Text>
                  </View>
                  <Text className="block text-sm font-medium text-gray-700">支付宝</Text>
                  {payMethod === 'alipay' && <CheckLine size={18} color="#16A34A" className="ml-auto" />}
                </View>
              </View>
            </CardContent>
          </Card>
        )}

        {/* 订单信息 */}
        {order && (
          <Card className="mb-3">
            <CardContent className="p-4">
              <Text className="block text-sm font-medium text-gray-700 mb-2">订单信息</Text>
              <View className="gap-2">
                <View className="flex flex-row justify-between">
                  <Text className="block text-xs text-gray-500">订单号</Text>
                  <Text className="block text-xs text-gray-900">{order.order_no}</Text>
                </View>
                <View className="flex flex-row justify-between">
                  <Text className="block text-xs text-gray-500">创建时间</Text>
                  <Text className="block text-xs text-gray-900">{order.created_at?.slice(0, 16)}</Text>
                </View>
                {order.start_date && order.end_date && (
                  <View className="flex flex-row justify-between">
                    <Text className="block text-xs text-gray-500">使用时间</Text>
                    <Text className="block text-xs text-gray-900">{order.start_date} ~ {order.end_date}</Text>
                  </View>
                )}
                {order.pay_method && (
                  <View className="flex flex-row justify-between">
                    <Text className="block text-xs text-gray-500">支付方式</Text>
                    <Text className="block text-xs text-gray-900">{order.pay_method === 'wechat' ? '微信支付' : '支付宝'}</Text>
                  </View>
                )}
                <View className="flex flex-row justify-between">
                  <Text className="block text-xs text-gray-500">金额</Text>
                  <Text className="block text-xs font-bold text-green-600">{order.total_amount}元</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        )}

        {/* 安全提示 */}
        <View className="flex flex-row items-center justify-center py-2">
          <Shield size={12} color="#9CA3AF" className="mr-1" />
          <Text className="block text-xs text-gray-400">交易资金由平台担保，请放心交易</Text>
        </View>

        {/* 底部操作按钮 - 买家视角 */}
        {!sellerView && (!order || !order.id) && card && (
          <Button
            className="w-full bg-green-600 text-white py-3 mt-4"
            onClick={handleCreateOrder}
            disabled={submitting}
          >
            {submitting ? '提交中...' : `立即购买 - ${card.price}元`}
          </Button>
        )}

        {!sellerView && order && currentStatus === 'pending_payment' && (
          <View className="gap-2 mt-4">
            <Button
              className="w-full bg-green-600 text-white py-3"
              onClick={handlePay}
              disabled={submitting}
            >
              {submitting ? '支付中...' : `确认支付 - ${order.total_amount}元`}
            </Button>
            <Button variant="outline" className="w-full py-3" onClick={handleCancel} disabled={submitting}>
              取消订单
            </Button>
          </View>
        )}

        {!sellerView && order && currentStatus === 'confirmed' && (
          <Button
            className="w-full bg-green-600 text-white py-3 mt-4"
            onClick={handleStartUse}
            disabled={submitting}
          >
            确认开始使用
          </Button>
        )}

        {/* 底部操作按钮 - 卖家视角 */}
        {sellerView && order && currentStatus === 'paid' && (
          <View className="gap-2 mt-4">
            <Button
              className="w-full bg-emerald-600 text-white py-3"
              onClick={handleConfirm}
              disabled={submitting}
            >
              {submitting ? '确认中...' : '已登记车牌，确认月卡可用'}
            </Button>
            <View className="bg-amber-50 rounded-lg p-3 mt-1">
              <Text className="block text-xs text-amber-700">请在车场物业处登记买家车牌 {order.plate_number} 后，点击确认按钮</Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  )
}
