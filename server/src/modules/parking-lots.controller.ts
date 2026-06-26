import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { ParkingLotsService } from './parking-lots.service';

@Controller('parking-lots')
export class ParkingLotsController {
  constructor(private readonly lotsService: ParkingLotsService) {}

  @Get()
  async getList(
    @Query('district') district?: string,
    @Query('keyword') keyword?: string,
    @Query('lotType') lotType?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    console.log('[ParkingLotsController] GET /api/parking-lots', { district, keyword, lotType, page, pageSize });
    return this.lotsService.getList({ district, keyword, lotType, page, pageSize });
  }

  @Get(':id')
  async getDetail(@Param('id') id: string) {
    console.log('[ParkingLotsController] GET /api/parking-lots/', id);
    return this.lotsService.getDetail(Number(id));
  }

  @Get(':id/cards')
  async getLotCards(@Param('id') id: string) {
    console.log('[ParkingLotsController] GET /api/parking-lots/', id, '/cards');
    return this.lotsService.getLotCards(Number(id));
  }

  @Get('districts/list')
  async getDistricts() {
    console.log('[ParkingLotsController] GET /api/parking-lots/districts/list');
    return this.lotsService.getDistricts();
  }
}
