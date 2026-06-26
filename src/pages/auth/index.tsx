import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Shield, User, FileText, Info } from 'lucide-react-taro'

export default function Auth() {
  const [realName, setRealName] = useState('')
  const [idCard, setIdCard] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!realName.trim()) {
      Taro.showToast({ title: '请输入真实姓名', icon: 'none' })
      return
    }
    if (!idCard.trim() || idCard.length < 15) {
      Taro.showToast({ title: '请输入有效身份证号', icon: 'none' })
      return
    }

    setSubmitting(true)
    try {
      const userId = Taro.getStorageSync('userId')
      const res = await Network.request({
        url: `/api/users/${userId}`,
        method: 'PATCH',
        data: {
          realName: realName.trim(),
          idCard: idCard.trim(),
        }
      })
      console.log('[Auth] submit response:', res.data)
      const result = res.data
      if (result?.code === 200) {
        Taro.showToast({ title: '认证成功', icon: 'success' })
        setTimeout(() => Taro.navigateBack(), 1500)
      }
    } catch (err) {
      console.error('[Auth] submit error:', err)
      Taro.showToast({ title: '认证失败', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ScrollView scrollY className="min-h-full bg-gray-50 pb-6">
      <View className="px-4 pt-4">
        <Alert className="mb-4">
          <Info size={16} color="#16A34A" className="mr-2" />
          <AlertDescription>
            <Text className="text-xs text-gray-600">
              实名认证用于保障交易安全，您的信息将被加密保存，不会对外公开。
            </Text>
          </AlertDescription>
        </Alert>

        <Card className="mb-3">
          <CardContent className="p-4">
            <Label className="mb-2">
              <View className="flex flex-row items-center">
                <User size={14} color="#16A34A" className="mr-1" />
                <Text className="text-sm font-medium text-gray-700">真实姓名</Text>
              </View>
            </Label>
            <View className="bg-gray-50 rounded-lg px-3 py-2 mt-2">
              <Input
                className="w-full bg-transparent text-sm"
                placeholder="请输入身份证上的姓名"
                value={realName}
                onInput={(e) => setRealName(e.detail.value)}
              />
            </View>
          </CardContent>
        </Card>

        <Card className="mb-3">
          <CardContent className="p-4">
            <Label className="mb-2">
              <View className="flex flex-row items-center">
                <FileText size={14} color="#16A34A" className="mr-1" />
                <Text className="text-sm font-medium text-gray-700">身份证号</Text>
              </View>
            </Label>
            <View className="bg-gray-50 rounded-lg px-3 py-2 mt-2">
              <Input
                className="w-full bg-transparent text-sm"
                placeholder="请输入18位身份证号"
                maxlength={18}
                value={idCard}
                onInput={(e) => setIdCard(e.detail.value)}
              />
            </View>
          </CardContent>
        </Card>

        <View className="flex flex-row items-center py-2">
          <Shield size={12} color="#9CA3AF" className="mr-1" />
          <Text className="block text-xs text-gray-400">信息已加密传输，仅用于身份核验</Text>
        </View>

        <Button
          className="w-full bg-green-600 text-white py-3 mt-4"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? '认证中...' : '提交认证'}
        </Button>
      </View>
    </ScrollView>
  )
}
