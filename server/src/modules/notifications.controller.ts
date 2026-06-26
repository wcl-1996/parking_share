import { Controller, Get, Put, Body, Query, Param } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifService: NotificationsService) {}

  @Get()
  async getList(@Query('userId') userId: string, @Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    console.log('[NotificationsController] GET /api/notifications userId=', userId);
    return this.notifService.getList(userId, page, pageSize);
  }

  @Get('unread-count')
  async getUnreadCount(@Query('userId') userId: string) {
    console.log('[NotificationsController] GET /api/notifications/unread-count userId=', userId);
    return this.notifService.getUnreadCount(userId);
  }

  @Put(':id/read')
  async markRead(@Param('id') id: string) {
    console.log('[NotificationsController] PUT /api/notifications/', id, '/read');
    return this.notifService.markRead(Number(id));
  }

  @Put('read-all')
  async markAllRead(@Body() body: { userId: string }) {
    console.log('[NotificationsController] PUT /api/notifications/read-all');
    return this.notifService.markAllRead(body.userId);
  }
}
