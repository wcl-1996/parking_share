import { Controller, Get, Post, Put, Delete, Body, Query, Param } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  async getList(@Query('userId') userId: string) {
    console.log('[VehiclesController] GET /api/vehicles userId=', userId);
    return this.vehiclesService.getList(userId);
  }

  @Post()
  async create(@Body() body: { userId: string; plateNumber: string; vehicleColor?: string; vehicleType?: string; isDefault?: boolean }) {
    console.log('[VehiclesController] POST /api/vehicles', body);
    return this.vehiclesService.create(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: { plateNumber?: string; vehicleColor?: string; vehicleType?: string; isDefault?: boolean }) {
    console.log('[VehiclesController] PUT /api/vehicles/', id, body);
    return this.vehiclesService.update(Number(id), body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    console.log('[VehiclesController] DELETE /api/vehicles/', id);
    return this.vehiclesService.remove(Number(id));
  }
}
