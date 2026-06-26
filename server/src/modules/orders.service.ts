import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const SERVICE_FEE_RATE = 0.1; // 服务费率 10%

function generateOrderNo(): string {
  const now = new Date();
  const ts = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0') +
    now.getHours().toString().padStart(2, '0') +
    now.getMinutes().toString().padStart(2, '0') +
    now.getSeconds().toString().padStart(2, '0');
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `PK${ts}${rand}`;
}

function calcServiceFee(amount: number): { serviceFee: number; sellerIncome: number } {
  const fee = Math.ceil(amount * SERVICE_FEE_RATE * 100) / 100;
  const income = Math.floor((amount - fee) * 100) / 100;
  return { serviceFee: fee, sellerIncome: income };
}

@Injectable()
export class OrdersService {
  private getClient() {
    return getSupabaseClient();
  }

  async create(body: {
    buyerId: string;
    cardId: number;
    vehicleId?: number;
    plateNumber: string;
    payMethod?: string;
  }) {
    const client = this.getClient();

    // 获取月卡信息
    const { data: card, error: cardError } = await client
      .from('monthly_cards')
      .select('*, parking_lots(lot_name, address)')
      .eq('id', body.cardId)
      .maybeSingle();

    if (cardError) throw new Error(`查询月卡失败: ${cardError.message}`);
    if (!card) throw new Error('月卡不存在');
    if (card.status !== 'active') throw new Error('该月卡已下架');
    if (card.seller_id === body.buyerId) throw new Error('不能购买自己发布的月卡');

    const { serviceFee, sellerIncome } = calcServiceFee(Number(card.price));
    const orderNo = generateOrderNo();

    const { data, error } = await client
      .from('orders')
      .insert({
        buyer_id: body.buyerId,
        seller_id: card.seller_id,
        card_id: body.cardId,
        lot_id: card.lot_id,
        vehicle_id: body.vehicleId || null,
        plate_number: body.plateNumber,
        order_no: orderNo,
        amount: card.price,
        service_fee: serviceFee,
        seller_income: sellerIncome,
        total_amount: Number(card.price),
        status: 'pending_payment',
        pay_method: body.payMethod || null,
        start_date: card.available_start || null,
        end_date: card.available_end || null,
      })
      .select()
      .single();

    if (error) throw new Error(`创建订单失败: ${error.message}`);

    // 创建通知给卖家
    await client.from('notifications').insert({
      user_id: card.seller_id,
      type: 'order_created',
      title: '有买家下单了',
      content: `买家已下单您的月卡「${card.title}」，请等待买家完成支付。`,
      related_id: data.id,
    });

    return { code: 200, msg: '订单创建成功', data };
  }

  async pay(orderId: string, payMethod: string) {
    const client = this.getClient();

    const { data: order, error: orderError } = await client
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();

    if (orderError) throw new Error(`查询订单失败: ${orderError.message}`);
    if (!order) throw new Error('订单不存在');
    if (order.status !== 'pending_payment') throw new Error('订单状态不正确');

    // TODO: 对接微信支付/支付宝支付 - 当前模拟支付成功
    const { data, error } = await client
      .from('orders')
      .update({
        status: 'paid',
        pay_method: payMethod,
        pay_time: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw new Error(`支付更新失败: ${error.message}`);

    // 通知卖家
    const { data: lot } = await client
      .from('parking_lots')
      .select('lot_name, property_contact, plate_registration_method, plate_registration_note')
      .eq('id', order.lot_id)
      .maybeSingle();

    const lotName = (lot as any)?.lot_name || '车场';
    const propertyContact = (lot as any)?.property_contact || '暂无';
    const registrationMethod = (lot as any)?.plate_registration_method || '线下办理';

    await client.from('notifications').insert({
      user_id: order.seller_id,
      type: 'register_needed',
      title: '请尽快登记买家车牌',
      content: `您有一笔新订单！请前往${lotName}物业登记车牌：${order.plate_number}。物业联系方式：${propertyContact}。登记方式：${registrationMethod}。请在24小时内完成登记。`,
      related_id: orderId,
    });

    return { code: 200, msg: '支付成功（模拟）', data };
  }

  async confirmRegister(orderId: string) {
    const client = this.getClient();

    const { data: order } = await client
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();

    if (!order) throw new Error('订单不存在');
    if (order.status !== 'paid') throw new Error('订单状态不正确，需买家先完成支付');

    const { data, error } = await client
      .from('orders')
      .update({
        status: 'confirmed',
        register_confirm_time: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw new Error(`确认登记失败: ${error.message}`);

    // 通知买家确认使用
    await client.from('notifications').insert({
      user_id: order.buyer_id,
      type: 'register_done',
      title: '车牌已登记，请确认使用',
      content: `卖家已确认车牌登记完成，请确认是否可以正常使用车位。24小时内未确认将自动确认。`,
      related_id: orderId,
    });

    return { code: 200, msg: '已确认登记完成', data };
  }

  async confirmUse(orderId: string) {
    const client = this.getClient();

    const { data: order } = await client
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();

    if (!order) throw new Error('订单不存在');
    if (order.status !== 'confirmed') throw new Error('订单状态不正确');

    const { data, error } = await client
      .from('orders')
      .update({
        status: 'in_use',
        use_confirm_time: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw new Error(`确认使用失败: ${error.message}`);

    // TODO: 对接打款接口 - 将托管资金打给卖家
    await client.from('notifications').insert({
      user_id: order.seller_id,
      type: 'payment_sent',
      title: '资金已打款',
      content: `买家已确认使用，订单金额 ¥${order.seller_income} 已打款到您的账户（扣除服务费 ¥${order.service_fee}）。`,
      related_id: orderId,
    });

    return { code: 200, msg: '已确认使用', data };
  }

  async cancel(orderId: string) {
    const client = this.getClient();

    const { data: order } = await client
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();

    if (!order) throw new Error('订单不存在');
    if (!['pending_payment', 'paid'].includes(order.status)) throw new Error('当前状态不可取消');

    const { data, error } = await client
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw new Error(`取消订单失败: ${error.message}`);

    // 恢复月卡状态
    await client
      .from('monthly_cards')
      .update({ status: 'active' })
      .eq('id', order.card_id);

    return { code: 200, msg: '订单已取消', data };
  }

  async requestRefund(orderId: string, reason: string) {
    const client = this.getClient();

    const { data: order } = await client
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();

    if (!order) throw new Error('订单不存在');
    if (!['paid', 'confirmed'].includes(order.status)) throw new Error('当前状态不可申请退款');

    const { data, error } = await client
      .from('orders')
      .update({ status: 'refunding' })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw new Error(`申请退款失败: ${error.message}`);

    await client.from('notifications').insert({
      user_id: order.seller_id,
      type: 'refund_request',
      title: '买家申请退款',
      content: `买家申请退款，原因：${reason}。您有2小时时间申诉。`,
      related_id: orderId,
    });

    return { code: 200, msg: '退款申请已提交', data };
  }

  async getList(params: {
    buyerId?: string;
    sellerId?: string;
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
      .from('orders')
      .select('*, parking_lots(lot_name, address, district), monthly_cards(title, cover_url), buyer:users!orders_buyer_id_users_id_fk(id, phone, real_name), seller:users!orders_seller_id_users_id_fk(id, phone, real_name)', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (params.buyerId) {
      query = query.eq('buyer_id', params.buyerId);
    }
    if (params.sellerId) {
      query = query.eq('seller_id', params.sellerId);
    }
    if (params.status) {
      query = query.eq('status', params.status);
    }

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(`查询订单列表失败: ${error.message}`);

    return {
      code: 200,
      msg: 'success',
      data: { list: data || [], total: count || 0, page, pageSize },
    };
  }

  async getDetail(orderId: string) {
    const client = this.getClient();

    const { data, error } = await client
      .from('orders')
      .select('*, parking_lots(*), monthly_cards(title, duration_months, available_start, available_end, description, price, cover_url), buyer:users!orders_buyer_id_users_id_fk(id, phone, real_name), seller:users!orders_seller_id_users_id_fk(id, phone, real_name)')
      .eq('id', orderId)
      .maybeSingle();

    if (error) throw new Error(`查询订单详情失败: ${error.message}`);
    if (!data) throw new Error('订单不存在');

    return { code: 200, msg: 'success', data };
  }
}
