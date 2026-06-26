import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Car, Plus, Trash2 } from 'lucide-react-taro'

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [plateNumber, setPlateNumber] = useState('')
  const [vehicleType, setVehicleType] = useState('sedan')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const userId = Taro.getStorageSync('userId')
    if (userId) {
      fetchVehicles(userId)
    }
  }, [])

  const fetchVehicles = async (userId: string) => {
    setLoading(true)
    try {
      const res = await Network.request({ url: `/api/vehicles?userId=${userId}` })
      console.log('[Vehicles] fetchVehicles response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setVehicles(result.data.list || [])
      }
    } catch (err) {
      console.error('[Vehicles] fetchVehicles error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddVehicle = async () => {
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
      const res = await Network.request({
        url: '/api/vehicles',
        method: 'POST',
        data: {
          userId,
          plateNumber: plateNumber.trim(),
          vehicleType,
        }
      })
      console.log('[Vehicles] addVehicle response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        Taro.showToast({ title: '添加成功', icon: 'success' })
        setPlateNumber('')
        setShowAdd(false)
        fetchVehicles(userId)
      }
    } catch (err) {
      console.error('[Vehicles] addVehicle error:', err)
      Taro.showToast({ title: '添加失败', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteVehicle = async (id: number) => {
    try {
      const res = await Network.request({
        url: `/api/vehicles/${id}`,
        method: 'DELETE',
      })
      console.log('[Vehicles] deleteVehicle response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        Taro.showToast({ title: '已删除', icon: 'success' })
        const userId = Taro.getStorageSync('userId')
        fetchVehicles(userId)
      }
    } catch (err) {
      console.error('[Vehicles] deleteVehicle error:', err)
    }
  }

  const VEHICLE_TYPE_MAP: Record<string, string> = {
    sedan: '轿车',
    suv: 'SUV',
    van: '面包车',
    new_energy: '新能源',
  }

  return (
    <ScrollView scrollY className="min-h-full bg-gray-50 pb-6">
      <View className="px-4 pt-4">
        {/* 添加车辆 */}
        {showAdd ? (
          <Card className="mb-3">
            <CardContent className="p-4">
              <Text className="block text-sm font-medium text-gray-700 mb-2">添加车辆</Text>
              <View className="bg-gray-50 rounded-lg px-3 py-2 mb-3">
                <Input
                  className="w-full bg-transparent text-sm"
                  placeholder="贵A12345"
                  value={plateNumber}
                  onInput={(e) => setPlateNumber(e.detail.value)}
                />
              </View>
              <Text className="block text-xs text-gray-500 mb-2">车辆类型</Text>
              <View className="flex flex-row flex-wrap gap-2 mb-3">
                {Object.entries(VEHICLE_TYPE_MAP).map(([key, label]) => (
                  <View key={key} onClick={() => setVehicleType(key)}>
                    <Badge variant={vehicleType === key ? 'default' : 'secondary'} className={vehicleType === key ? 'bg-green-600 text-white' : ''}>
                      <Text className="text-xs">{label}</Text>
                    </Badge>
                  </View>
                ))}
              </View>
              <View className="flex flex-row gap-2">
                <Button size="sm" className="bg-green-600 text-white flex-1" onClick={handleAddVehicle} disabled={submitting}>
                  {submitting ? '添加中...' : '确认添加'}
                </Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setShowAdd(false)}>
                  取消
                </Button>
              </View>
            </CardContent>
          </Card>
        ) : (
          <Button className="w-full bg-green-600 text-white mb-4" onClick={() => setShowAdd(true)}>
            <Plus size={16} color="#fff" className="mr-1" />
            添加车辆
          </Button>
        )}

        {/* 车辆列表 */}
        {loading ? (
          <View className="flex items-center justify-center py-20">
            <Text className="block text-gray-400 text-sm">加载中...</Text>
          </View>
        ) : vehicles.length === 0 ? (
          <View className="flex items-center justify-center py-20">
            <Car size={48} color="#D1D5DB" className="mb-3" />
            <Text className="block text-gray-400 text-sm">暂未添加车辆</Text>
          </View>
        ) : (
          <View className="gap-3">
            {vehicles.map((v) => (
              <Card key={v.id}>
                <CardContent className="p-4">
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center">
                      <Car size={20} color="#16A34A" className="mr-3" />
                      <View>
                        <Text className="block text-base font-semibold text-gray-900">{v.plate_number}</Text>
                        <Badge variant="secondary" className="mt-1">
                          <Text className="text-xs">{VEHICLE_TYPE_MAP[v.vehicle_type] || v.vehicle_type}</Text>
                        </Badge>
                      </View>
                    </View>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteVehicle(v.id)}>
                      <Trash2 size={16} color="#EF4444" />
                    </Button>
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
