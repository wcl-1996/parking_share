import { Controller, Get, Post, Put, Patch, Body, Query, Param } from '@nestjs/common';
import { MonthlyCardsService } from './monthly-cards.service';

@Controller('monthly-cards')
export class MonthlyCardsController {
  constructor(private readonly cardsService: MonthlyCardsService) {}

  @Post()
  async create(@Body() body: {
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
    console.log('[MonthlyCardsController] POST /api/monthly-cards', body);
    return this.cardsService.create(body);
  }

  @Get('my')
  async getMyCards(
    @Query('sellerId') sellerId: string,
    @Query('status') status?: string,
  ) {
    console.log('[MonthlyCardsController] GET /api/monthly-cards/my', { sellerId, status });
    return this.cardsService.getList({ sellerId, status });
  }

  @Get('search')
  async search(
    @Query('district') district?: string,
    @Query('priceMin') priceMin?: string,
    @Query('priceMax') priceMax?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    console.log('[MonthlyCardsController] GET /api/monthly-cards/search', { district, priceMin, priceMax, page, pageSize });
    return this.cardsService.search({ district, priceMin, priceMax, page, pageSize });
  }

  @Get()
  async getList(
    @Query('sellerId') sellerId?: string,
    @Query('lotId') lotId?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    console.log('[MonthlyCardsController] GET /api/monthly-cards', { sellerId, lotId, status, page, pageSize });
    return this.cardsService.getList({ sellerId, lotId, status, page, pageSize });
  }

  @Get(':id')
  async getDetail(@Param('id') id: string) {
    console.log('[MonthlyCardsController] GET /api/monthly-cards/', id);
    return this.cardsService.getDetail(Number(id));
  }

  @Patch(':id')
  async patchUpdate(@Param('id') id: string, @Body() body: {
    title?: string;
    price?: string;
    durationMonths?: number;
    availableStart?: string;
    availableEnd?: string;
    description?: string;
    status?: string;
    coverUrl?: string;
  }) {
    console.log('[MonthlyCardsController] PATCH /api/monthly-cards/', id, body);
    return this.cardsService.update(Number(id), body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: {
    title?: string;
    price?: string;
    durationMonths?: number;
    availableStart?: string;
    availableEnd?: string;
    description?: string;
    status?: string;
    coverUrl?: string;
  }) {
    console.log('[MonthlyCardsController] PUT /api/monthly-cards/', id, body);
    return this.cardsService.update(Number(id), body);
  }
}
