import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  User, Phone, Car, Shield, CreditCard,
  Bell, ChevronRight, Settings, LifeBuoy
} from 'lucide-react-taro'

export default function Profile() {
  const [userInfo, setUserInfo] = useState<any>(null)
  const [vehicles, setVehicles] = useState<any[]>([])

  useEffect(() => {
    const userId = Taro.getStorageSync('userId')
    if (userId) {
      fetchUserInfo(userId)
      fetchVehicles(userId)
    } else {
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
      console.log('[Profile] login response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        const userId = result.data.id
        Taro.setStorageSync('userId', userId)
        fetchUserInfo(userId)
        fetchVehicles(userId)
      }
    } catch (err) {
      console.error('[Profile] login error:', err)
    }
  }

  const fetchUserInfo = async (userId: string) => {
    try {
      const res = await Network.request({ url: `/api/users/${userId}` })
      console.log('[Profile] fetchUserInfo response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setUserInfo(result.data)
      }
    } catch (err) {
      console.error('[Profile] fetchUserInfo error:', err)
    }
  }

  const fetchVehicles = async (userId: string) => {
    try {
      const res = await Network.request({ url: `/api/vehicles?userId=${userId}` })
      console.log('[Profile] fetchVehicles response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        setVehicles(result.data.list || [])
      }
    } catch (err) {
      console.error('[Profile] fetchVehicles error:', err)
    }
  }

  const handleRealName = () => {
    Taro.navigateTo({ url: '/pages/auth/index' })
  }

  const handleManageVehicles = () => {
    Taro.navigateTo({ url: '/pages/vehicles/index' })
  }

  const menuItems = [
    { icon: Car, label: '我的车辆', desc: `${vehicles.length}辆车`, onClick: handleManageVehicles },
    { icon: Shield, label: '实名认证', desc: userInfo?.real_name ? '已认证' : '未认证', onClick: handleRealName },
    { icon: CreditCard, label: '支付管理', desc: '微信/支付宝', onClick: () => {} },
    { icon: Bell, label: '消息通知', desc: '', onClick: () => {} },
  ]

  const settingItems = [
    { icon: LifeBuoy, label: '帮助与反馈', onClick: () => {} },
    { icon: Settings, label: '设置', onClick: () => {} },
  ]

  return (
    <ScrollView scrollY className="min-h-full bg-gray-50 pb-6">
      {/* 用户信息卡片 */}
      <Card className="mx-4 mt-4">
        <CardContent className="p-4">
          <View className="flex flex-row items-center">
            <View className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
              <User size={28} color="#16A34A" />
            </View>
            <View className="flex-1 ml-3">
              <View className="flex flex-row items-center gap-2">
                <Text className="block text-lg font-semibold text-gray-900">
                  {userInfo?.real_name || '未设置昵称'}
                </Text>
                {userInfo?.real_name && (
                  <Badge className="bg-emerald-50 text-emerald-700">
                    <Text className="text-xs">已认证</Text>
                  </Badge>
                )}
              </View>
              <View className="flex flex-row items-center mt-1">
                <Phone size={12} color="#9CA3AF" className="mr-1" />
                <Text className="block text-sm text-gray-500">
                  {userInfo?.phone ? userInfo.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '未登录'}
                </Text>
              </View>
            </View>
            {!userInfo?.real_name && (
              <Button size="sm" className="bg-green-600 text-white" onClick={handleRealName}>
                去认证
              </Button>
            )}
          </View>
        </CardContent>
      </Card>

      {/* 我的车牌 */}
      <Card className="mx-4 mt-3">
        <CardContent className="p-4">
          <View className="flex flex-row items-center justify-between mb-2" onClick={handleManageVehicles}>
            <View className="flex flex-row items-center">
              <Car size={16} color="#16A34A" className="mr-2" />
              <Text className="block text-sm font-medium text-gray-700">我的车牌</Text>
            </View>
            <View className="flex flex-row items-center">
              <Text className="block text-xs text-gray-400">{vehicles.length}辆</Text>
              <ChevronRight size={14} color="#9CA3AF" className="ml-1" />
            </View>
          </View>
          {vehicles.length > 0 ? (
            <View className="flex flex-row flex-wrap gap-2 mt-2">
              {vehicles.map((v) => (
                <Badge key={v.id} variant="outline">
                  <Text className="text-xs">{v.plate_number}</Text>
                </Badge>
              ))}
            </View>
          ) : (
            <Text className="block text-xs text-gray-400 mt-1">暂未添加车辆</Text>
          )}
        </CardContent>
      </Card>

      {/* 功能菜单 */}
      <Card className="mx-4 mt-3">
        <CardContent className="p-0">
          {menuItems.map((item, index) => (
            <View key={item.label}>
              <View
                className="flex flex-row items-center justify-between px-4 py-3"
                onClick={item.onClick}
              >
                <View className="flex flex-row items-center">
                  <item.icon size={18} color="#6B7280" className="mr-3" />
                  <View>
                    <Text className="block text-sm text-gray-900">{item.label}</Text>
                    {item.desc && <Text className="block text-xs text-gray-400">{item.desc}</Text>}
                  </View>
                </View>
                <ChevronRight size={14} color="#D1D5DB" />
              </View>
              {index < menuItems.length - 1 && <View className="ml-10 border-t border-gray-100" />}
            </View>
          ))}
        </CardContent>
      </Card>

      {/* 设置菜单 */}
      <Card className="mx-4 mt-3">
        <CardContent className="p-0">
          {settingItems.map((item, index) => (
            <View key={item.label}>
              <View className="flex flex-row items-center justify-between px-4 py-3" onClick={item.onClick}>
                <View className="flex flex-row items-center">
                  <item.icon size={18} color="#6B7280" className="mr-3" />
                  <Text className="block text-sm text-gray-900">{item.label}</Text>
                </View>
                <ChevronRight size={14} color="#D1D5DB" />
              </View>
              {index < settingItems.length - 1 && <View className="ml-10 border-t border-gray-100" />}
            </View>
          ))}
        </CardContent>
      </Card>

      {/* 退出登录 */}
      <View className="mx-4 mt-4">
        <Button variant="outline" className="w-full py-3 text-red-500 border-red-200">
          退出登录
        </Button>
      </View>
    </ScrollView>
  )
}
