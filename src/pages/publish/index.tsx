import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { MapPin, FileText, CreditCard, Calendar, Info } from 'lucide-react-taro'

export default function Publish() {
  const router = useRouter()
  const editId = router.params.id

  const [lots, setLots] = useState<any[]>([])
  const [selectedLotId, setSelectedLotId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [durationMonths, setDurationMonths] = useState('1')
  const [availableStart, setAvailableStart] = useState('')
  const [availableEnd, setAvailableEnd] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchLots()
    if (editId) {
      fetchCardDetail(Number(editId))
    } else {
      // 默认设置当月
      const now = new Date()
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      setAvailableStart(month)
      setAvailableEnd(month)
    }
  }, [])

  const fetchLots = async () => {
    try {
      const res = await Network.request({ url: '/api/parking-lots' })
      console.log('[Publish] fetchLots response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setLots(result.data.list || [])
      }
    } catch (err) {
      console.error('[Publish] fetchLots error:', err)
    }
  }

  const fetchCardDetail = async (id: number) => {
    try {
      const res = await Network.request({ url: `/api/monthly-cards/${id}` })
      console.log('[Publish] fetchCardDetail response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        const card = result.data
        setTitle(card.title)
        setPrice(String(card.price))
        setDurationMonths(String(card.duration_months))
        setAvailableStart(card.available_start)
        setAvailableEnd(card.available_end)
        setDescription(card.description || '')
        setSelectedLotId(card.lot_id)
      }
    } catch (err) {
      console.error('[Publish] fetchCardDetail error:', err)
    }
  }

  const handleSubmit = async () => {
    if (!selectedLotId) {
      Taro.showToast({ title: '请选择车场', icon: 'none' })
      return
    }
    if (!title.trim()) {
      Taro.showToast({ title: '请输入标题', icon: 'none' })
      return
    }
    if (!price || Number(price) <= 0) {
      Taro.showToast({ title: '请输入有效价格', icon: 'none' })
      return
    }
    if (!availableStart || !availableEnd) {
      Taro.showToast({ title: '请设置可用时间', icon: 'none' })
      return
    }

    setSubmitting(true)
    try {
      const userId = Taro.getStorageSync('userId')
      const payload = {
        sellerId: userId,
        lotId: selectedLotId,
        title: title.trim(),
        price,
        durationMonths: Number(durationMonths),
        availableStart,
        availableEnd,
        description: description.trim(),
      }

      let res
      if (editId) {
        res = await Network.request({
          url: `/api/monthly-cards/${editId}`,
          method: 'PATCH',
          data: payload,
        })
      } else {
        res = await Network.request({
          url: '/api/monthly-cards',
          method: 'POST',
          data: payload,
        })
      }
      console.log('[Publish] handleSubmit response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        Taro.showToast({ title: editId ? '更新成功' : '发布成功', icon: 'success' })
        setTimeout(() => Taro.navigateBack(), 1500)
      }
    } catch (err) {
      console.error('[Publish] handleSubmit error:', err)
      Taro.showToast({ title: '操作失败，请重试', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ScrollView scrollY className="min-h-full bg-gray-50 pb-6">
      <View className="px-4 pt-4">
        {/* 提示 */}
        <Alert className="mb-4">
          <Info size={16} color="#F59E0B" className="mr-2" />
          <Text className="text-xs text-gray-600">
            发布月卡前请确保您已持有该车位有效的月租卡，共享价格由您自行设定。
          </Text>
        </Alert>

        {/* 选择车场 */}
        <Card className="mb-3">
          <CardContent className="p-4">
            <Label className="mb-2">
              <View className="flex flex-row items-center">
                <MapPin size={14} color="#16A34A" className="mr-1" />
                <Text className="text-sm font-medium text-gray-700">选择车场</Text>
              </View>
            </Label>
            <ScrollView scrollY className="max-h-40 mt-2">
              <View className="gap-2">
                {lots.map((lot) => (
                  <View
                    key={lot.id}
                    className={`p-2 rounded-lg border ${
                      selectedLotId === lot.id ? 'border-green-600 bg-green-50' : 'border-gray-200 bg-white'
                    }`}
                    onClick={() => setSelectedLotId(lot.id)}
                  >
                    <Text className="block text-sm font-medium text-gray-900">{lot.lot_name}</Text>
                    <Text className="block text-xs text-gray-500">{lot.address}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </CardContent>
        </Card>

        {/* 标题 */}
        <Card className="mb-3">
          <CardContent className="p-4">
            <Label className="mb-2">
              <View className="flex flex-row items-center">
                <FileText size={14} color="#16A34A" className="mr-1" />
                <Text className="text-sm font-medium text-gray-700">月卡标题</Text>
              </View>
            </Label>
            <View className="bg-gray-50 rounded-lg px-3 py-2 mt-2">
              <Input
                className="w-full bg-transparent text-sm"
                placeholder="如：花果园R1区7月月卡共享"
                value={title}
                onInput={(e) => setTitle(e.detail.value)}
              />
            </View>
          </CardContent>
        </Card>

        {/* 价格和时长 */}
        <Card className="mb-3">
          <CardContent className="p-4">
            <View className="flex flex-row gap-4">
              <View className="flex-1">
                <Label className="mb-2">
                  <View className="flex flex-row items-center">
                    <CreditCard size={14} color="#16A34A" className="mr-1" />
                    <Text className="text-sm font-medium text-gray-700">共享价格(元)</Text>
                  </View>
                </Label>
                <View className="bg-gray-50 rounded-lg px-3 py-2 mt-2">
                  <Input
                    className="w-full bg-transparent text-sm"
                    type="digit"
                    placeholder="280"
                    value={price}
                    onInput={(e) => setPrice(e.detail.value)}
                  />
                </View>
              </View>
              <View className="w-24">
                <Label className="mb-2">
                  <Text className="text-sm font-medium text-gray-700">时长(月)</Text>
                </Label>
                <View className="bg-gray-50 rounded-lg px-3 py-2 mt-2">
                  <Input
                    className="w-full bg-transparent text-sm"
                    type="number"
                    placeholder="1"
                    value={durationMonths}
                    onInput={(e) => setDurationMonths(e.detail.value)}
                  />
                </View>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 可用时间 */}
        <Card className="mb-3">
          <CardContent className="p-4">
            <Label className="mb-2">
              <View className="flex flex-row items-center">
                <Calendar size={14} color="#16A34A" className="mr-1" />
                <Text className="text-sm font-medium text-gray-700">可用月份</Text>
              </View>
            </Label>
            <View className="flex flex-row gap-4 mt-2">
              <View className="flex-1">
                <Text className="block text-xs text-gray-500 mb-1">开始月份</Text>
                <View className="bg-gray-50 rounded-lg px-3 py-2">
                  <Input
                    className="w-full bg-transparent text-sm"
                    placeholder="2026-07"
                    value={availableStart}
                    onInput={(e) => setAvailableStart(e.detail.value)}
                  />
                </View>
              </View>
              <View className="flex-1">
                <Text className="block text-xs text-gray-500 mb-1">结束月份</Text>
                <View className="bg-gray-50 rounded-lg px-3 py-2">
                  <Input
                    className="w-full bg-transparent text-sm"
                    placeholder="2026-07"
                    value={availableEnd}
                    onInput={(e) => setAvailableEnd(e.detail.value)}
                  />
                </View>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 描述 */}
        <Card className="mb-3">
          <CardContent className="p-4">
            <Label className="mb-2">
              <Text className="text-sm font-medium text-gray-700">描述说明</Text>
            </Label>
            <View className="bg-gray-50 rounded-lg p-3 mt-2">
              <Textarea
                style={{ width: '100%', minHeight: '80px', backgroundColor: 'transparent' }}
                placeholder="描述月卡详情，如使用限制、登记方式等..."
                maxlength={500}
                value={description}
                onInput={(e) => setDescription(e.detail.value)}
              />
            </View>
          </CardContent>
        </Card>

        {/* 提交按钮 */}
        <Button
          className="w-full bg-green-600 text-white py-3"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? '提交中...' : editId ? '更新月卡' : '发布月卡'}
        </Button>
      </View>
    </ScrollView>
  )
}
