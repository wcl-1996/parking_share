import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

@Injectable()
export class ParkingLotsService {
  private getClient() {
    return getSupabaseClient();
  }

  async getList(params: {
    district?: string;
    keyword?: string;
    lotType?: string;
    page?: string;
    pageSize?: string;
  }) {
    const client = this.getClient();
    const page = Number(params.page) || 1;
    const pageSize = Number(params.pageSize) || 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = client
      .from('parking_lots')
      .select('id, lot_name, address, district, lot_type, monthly_ref_price_min, monthly_ref_price_max, cover_url, plate_registration_method', { count: 'exact' })
      .eq('status', 'normal')
      .order('id');

    if (params.district) {
      query = query.eq('district', params.district);
    }
    if (params.lotType) {
      query = query.eq('lot_type', params.lotType);
    }
    if (params.keyword) {
      query = query.or(`lot_name.ilike.%${params.keyword}%,address.ilike.%${params.keyword}%`);
    }

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(`查询车场列表失败: ${error.message}`);

    // 查询每个车场的在售月卡数量
    if (data && data.length > 0) {
      const lotIds = data.map(lot => lot.id);
      const { data: cardCounts, error: countError } = await client
        .from('monthly_cards')
        .select('lot_id')
        .in('lot_id', lotIds)
        .eq('status', 'active');

      if (countError) throw new Error(`查询月卡数量失败: ${countError.message}`);

      const countMap: Record<number, number> = {};
      (cardCounts || []).forEach((c: any) => {
        countMap[c.lot_id] = (countMap[c.lot_id] || 0) + 1;
      });

      data.forEach((lot: any) => {
        lot.card_count = countMap[lot.id] || 0;
      });
    }

    return {
      code: 200,
      msg: 'success',
      data: { list: data || [], total: count || 0, page, pageSize },
    };
  }

  async getDetail(id: number) {
    const client = this.getClient();

    const { data, error } = await client
      .from('parking_lots')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`查询车场详情失败: ${error.message}`);
    if (!data) throw new Error('车场不存在');

    return { code: 200, msg: 'success', data };
  }

  async getLotCards(id: number) {
    const client = this.getClient();

    const { data, error } = await client
      .from('monthly_cards')
      .select('id, title, price, duration_months, available_start, available_end, description, status, seller_id, users(nickname, avatar_url)')
      .eq('lot_id', id)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`查询车场月卡列表失败: ${error.message}`);

    return { code: 200, msg: 'success', data: data || [] };
  }

  async getDistricts() {
    const client = this.getClient();
    const { data, error } = await client
      .from('parking_lots')
      .select('district')
      .eq('status', 'normal');

    if (error) throw new Error(`查询区域列表失败: ${error.message}`);

    const districts = [...new Set((data || []).map((d: any) => d.district))];
    return { code: 200, msg: 'success', data: districts };
  }
}
