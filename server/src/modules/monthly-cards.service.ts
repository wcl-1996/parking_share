import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

@Injectable()
export class MonthlyCardsService {
  private getClient() {
    return getSupabaseClient();
  }

  async create(body: {
    sellerId: string;
    lotId: number;
    title: string;
    price: string;
    durationMonths: number;
    availableStart?: string;
    availableEnd?: string;
    description?: string;
    coverUrl?: string;
  }) {
    const client = this.getClient();
    const { data, error } = await client
      .from('monthly_cards')
      .insert({
        seller_id: body.sellerId,
        lot_id: body.lotId,
        title: body.title,
        price: body.price,
        duration_months: body.durationMonths,
        available_start: body.availableStart || null,
        available_end: body.availableEnd || null,
        description: body.description || null,
        cover_url: body.coverUrl || null,
        status: 'active',
      })
      .select()
      .single();

    if (error) throw new Error(`创建月卡失败: ${error.message}`);
    return { code: 200, msg: '发布成功', data };
  }

  async getList(params: {
    sellerId?: string;
    lotId?: string;
    status?: string;
    page?: string;
    pageSize?: string;
  }) {
    const client = this.getClient();
    const page = Number(params.page) || 1;
    const pageSize = Number(params.pageSize) || 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = client
      .from('monthly_cards')
      .select('*, parking_lots(lot_name, address, district, lot_type)', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (params.sellerId) {
      query = query.eq('seller_id', params.sellerId);
    }
    if (params.lotId) {
      query = query.eq('lot_id', Number(params.lotId));
    }
    if (params.status) {
      query = query.eq('status', params.status);
    }

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(`查询月卡列表失败: ${error.message}`);

    return {
      code: 200,
      msg: 'success',
      data: { list: data || [], total: count || 0, page, pageSize },
    };
  }

  async search(params: {
    district?: string;
    priceMin?: string;
    priceMax?: string;
    page?: string;
    pageSize?: string;
  }) {
    const client = this.getClient();
    const page = Number(params.page) || 1;
    const pageSize = Number(params.pageSize) || 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    // 先查符合区域条件且有在售月卡的车场
    let lotQuery = client
      .from('parking_lots')
      .select('id')
      .eq('status', 'normal');

    if (params.district) {
      lotQuery = lotQuery.eq('district', params.district);
    }

    const { data: lots, error: lotError } = await lotQuery;
    if (lotError) throw new Error(`查询车场失败: ${lotError.message}`);

    if (!lots || lots.length === 0) {
      return { code: 200, msg: 'success', data: { list: [], total: 0, page, pageSize } };
    }

    const lotIds = lots.map((l: any) => l.id);

    // 查询这些车场下的在售月卡
    let cardQuery = client
      .from('monthly_cards')
      .select('*, parking_lots(lot_name, address, district, lot_type, cover_url)', { count: 'exact' })
      .in('lot_id', lotIds)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (params.priceMin) {
      cardQuery = cardQuery.gte('price', Number(params.priceMin));
    }
    if (params.priceMax) {
      cardQuery = cardQuery.lte('price', Number(params.priceMax));
    }

    const { data, error, count } = await cardQuery.range(from, to);
    if (error) throw new Error(`搜索月卡失败: ${error.message}`);

    return {
      code: 200,
      msg: 'success',
      data: { list: data || [], total: count || 0, page, pageSize },
    };
  }

  async getDetail(id: number) {
    const client = this.getClient();
    const { data, error } = await client
      .from('monthly_cards')
      .select('*, parking_lots(*), users!monthly_cards_seller_id_fkey(nickname, avatar_url, phone)')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`查询月卡详情失败: ${error.message}`);
    if (!data) throw new Error('月卡不存在');

    // 不返回卖家手机号完整信息
    if (data.users) {
      data.users.phone = data.users.phone ? data.users.phone.slice(0, 3) + '****' + data.users.phone.slice(-4) : '';
    }

    return { code: 200, msg: 'success', data };
  }

  async update(id: number, body: {
    title?: string;
    price?: string;
    durationMonths?: number;
    availableStart?: string;
    availableEnd?: string;
    description?: string;
    status?: string;
    coverUrl?: string;
  }) {
    const client = this.getClient();
    const updateData: Record<string, any> = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.price !== undefined) updateData.price = body.price;
    if (body.durationMonths !== undefined) updateData.duration_months = body.durationMonths;
    if (body.availableStart !== undefined) updateData.available_start = body.availableStart;
    if (body.availableEnd !== undefined) updateData.available_end = body.availableEnd;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.coverUrl !== undefined) updateData.cover_url = body.coverUrl;

    const { data, error } = await client
      .from('monthly_cards')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`更新月卡失败: ${error.message}`);
    return { code: 200, msg: '更新成功', data };
  }
}
