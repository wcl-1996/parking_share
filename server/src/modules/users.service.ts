import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

@Injectable()
export class UsersService {
  private getClient() {
    return getSupabaseClient();
  }

  async login(phone: string, code?: string, openid?: string) {
    const client = this.getClient();

    // 查找是否已有该手机号用户
    const { data: existing, error: findError } = await client
      .from('users')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (findError) throw new Error(`查询用户失败: ${findError.message}`);

    if (existing) {
      // 已有用户，更新 openid 如果提供了
      if (openid && !existing.openid) {
        const { data, error } = await client
          .from('users')
          .update({ openid })
          .eq('id', existing.id)
          .select()
          .single();
        if (error) throw new Error(`更新openid失败: ${error.message}`);
        return { code: 200, msg: '登录成功', data };
      }
      return { code: 200, msg: '登录成功', data: existing };
    }

    // 新用户注册
    const { data, error } = await client
      .from('users')
      .insert({ phone, openid: openid || null, current_role: 'buyer', id_card_status: 'none', seller_cert_status: 'none' })
      .select()
      .single();

    if (error) throw new Error(`注册失败: ${error.message}`);
    return { code: 200, msg: '注册成功', data };
  }

  async getProfile(userId: string) {
    const client = this.getClient();
    const { data, error } = await client
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw new Error(`获取用户信息失败: ${error.message}`);
    if (!data) throw new Error('用户不存在');

    return { code: 200, msg: 'success', data };
  }

  async updateRole(userId: string, role: string) {
    if (!['buyer', 'seller'].includes(role)) {
      throw new Error('角色必须是 buyer 或 seller');
    }
    const client = this.getClient();
    const { data, error } = await client
      .from('users')
      .update({ current_role: role })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw new Error(`更新角色失败: ${error.message}`);
    return { code: 200, msg: '角色切换成功', data };
  }

  async submitRealName(userId: string, realName: string, idCard: string) {
    const client = this.getClient();
    const { data, error } = await client
      .from('users')
      .update({ real_name: realName, id_card: idCard, id_card_status: 'pending' })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw new Error(`提交实名认证失败: ${error.message}`);
    return { code: 200, msg: '实名认证已提交，等待审核', data };
  }

  async submitSellerCert(userId: string, certUrl: string) {
    const client = this.getClient();
    const { data, error } = await client
      .from('users')
      .update({ seller_cert_url: certUrl, seller_cert_status: 'pending' })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw new Error(`提交卖家认证失败: ${error.message}`);
    return { code: 200, msg: '卖家认证已提交，等待审核', data };
  }
}
