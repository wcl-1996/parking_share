import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

@Injectable()
export class NotificationsService {
  private getClient() {
    return getSupabaseClient();
  }

  async getList(userId: string, page?: string, pageSize?: string) {
    const client = this.getClient();
    const p = Number(page) || 1;
    const ps = Number(pageSize) || 20;
    const from = (p - 1) * ps;
    const to = from + ps - 1;

    const { data, error, count } = await client
      .from('notifications')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(`查询通知列表失败: ${error.message}`);

    return {
      code: 200,
      msg: 'success',
      data: { list: data || [], total: count || 0, page: p, pageSize: ps },
    };
  }

  async getUnreadCount(userId: string) {
    const client = this.getClient();
    const { count, error } = await client
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw new Error(`查询未读数失败: ${error.message}`);

    return { code: 200, msg: 'success', data: { count: count || 0 } };
  }

  async markRead(id: number) {
    const client = this.getClient();
    const { error } = await client
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);

    if (error) throw new Error(`标记已读失败: ${error.message}`);
    return { code: 200, msg: '已标记为已读' };
  }

  async markAllRead(userId: string) {
    const client = this.getClient();
    const { error } = await client
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw new Error(`全部标记已读失败: ${error.message}`);
    return { code: 200, msg: '已全部标记为已读' };
  }
}
