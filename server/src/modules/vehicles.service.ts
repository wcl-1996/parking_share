import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

@Injectable()
export class VehiclesService {
  private getClient() {
    return getSupabaseClient();
  }

  async getList(userId: string) {
    const client = this.getClient();
    const { data, error } = await client
      .from('vehicles')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false });

    if (error) throw new Error(`查询车辆列表失败: ${error.message}`);
    return { code: 200, msg: 'success', data: data || [] };
  }

  async create(body: { userId: string; plateNumber: string; vehicleColor?: string; vehicleType?: string; isDefault?: boolean }) {
    const client = this.getClient();

    // 如果设为默认，先取消其他默认
    if (body.isDefault) {
      await client
        .from('vehicles')
        .update({ is_default: false })
        .eq('user_id', body.userId)
        .eq('is_default', true);
    }

    const { data, error } = await client
      .from('vehicles')
      .insert({
        user_id: body.userId,
        plate_number: body.plateNumber,
        vehicle_color: body.vehicleColor || null,
        vehicle_type: body.vehicleType || '轿车',
        is_default: body.isDefault || false,
      })
      .select()
      .single();

    if (error) throw new Error(`添加车辆失败: ${error.message}`);
    return { code: 200, msg: '添加成功', data };
  }

  async update(id: number, body: { plateNumber?: string; vehicleColor?: string; vehicleType?: string; isDefault?: boolean }) {
    const client = this.getClient();
    const updateData: Record<string, any> = {};
    if (body.plateNumber !== undefined) updateData.plate_number = body.plateNumber;
    if (body.vehicleColor !== undefined) updateData.vehicle_color = body.vehicleColor;
    if (body.vehicleType !== undefined) updateData.vehicle_type = body.vehicleType;
    if (body.isDefault !== undefined) updateData.is_default = body.isDefault;

    const { data, error } = await client
      .from('vehicles')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`更新车辆失败: ${error.message}`);
    return { code: 200, msg: '更新成功', data };
  }

  async remove(id: number) {
    const client = this.getClient();
    const { error } = await client
      .from('vehicles')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`删除车辆失败: ${error.message}`);
    return { code: 200, msg: '删除成功' };
  }
}
