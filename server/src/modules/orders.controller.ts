import { Controller, Get, Post, Put, Patch, Body, Query, Param } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(@Body() body: {
    buyerId: string;
    cardId: number;
    vehicleId?: number;
    plateNumber: string;
    payMethod?: string;
  }) {
    console.log('[OrdersController] POST /api/orders', body);
    return this.ordersService.create(body);
  }

  @Get()
  async getList(
    @Query('buyerId') buyerId?: string,
    @Query('sellerId') sellerId?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    console.log('[OrdersController] GET /api/orders', { buyerId, sellerId, status, page, pageSize });
    return this.ordersService.getList({ buyerId, sellerId, status, page, pageSize });
  }

  @Get(':id')
  async getDetail(@Param('id') id: string) {
    console.log('[OrdersController] GET /api/orders/', id);
    return this.ordersService.getDetail(id);
  }

  @Post(':id/pay')
  async pay(@Param('id') id: string, @Body() body: { payMethod: string }) {
    console.log('[OrdersController] POST /api/orders/', id, '/pay');
    return this.ordersService.pay(id, body.payMethod);
  }

  @Post(':id/confirm')
  async confirm(@Param('id') id: string) {
    console.log('[OrdersController] POST /api/orders/', id, '/confirm');
    return this.ordersService.confirmRegister(id);
  }

  @Post(':id/start-use')
  async startUse(@Param('id') id: string) {
    console.log('[OrdersController] POST /api/orders/', id, '/start-use');
    return this.ordersService.confirmUse(id);
  }

  @Post(':id/cancel')
  async cancel(@Param('id') id: string) {
    console.log('[OrdersController] POST /api/orders/', id, '/cancel');
    return this.ordersService.cancel(id);
  }

  @Post(':id/refund-request')
  async requestRefund(@Param('id') id: string, @Body() body: { reason: string }) {
    console.log('[OrdersController] POST /api/orders/', id, '/refund-request');
    return this.ordersService.requestRefund(id, body.reason);
  }
}
