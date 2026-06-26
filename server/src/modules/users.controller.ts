import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('login')
  async login(@Body() body: { phone: string; code?: string; openid?: string }) {
    console.log('[UsersController] POST /api/users/login', body);
    return this.usersService.login(body.phone, body.code, body.openid);
  }

  @Get('profile')
  async getProfile(@Query('userId') userId: string) {
    console.log('[UsersController] GET /api/users/profile userId=', userId);
    return this.usersService.getProfile(userId);
  }

  @Post('update-role')
  async updateRole(@Body() body: { userId: string; role: string }) {
    console.log('[UsersController] POST /api/users/update-role', body);
    return this.usersService.updateRole(body.userId, body.role);
  }

  @Post('real-name')
  async submitRealName(@Body() body: { userId: string; realName: string; idCard: string }) {
    console.log('[UsersController] POST /api/users/real-name', body);
    return this.usersService.submitRealName(body.userId, body.realName, body.idCard);
  }

  @Post('seller-cert')
  async submitSellerCert(@Body() body: { userId: string; certUrl: string }) {
    console.log('[UsersController] POST /api/users/seller-cert', body);
    return this.usersService.submitSellerCert(body.userId, body.certUrl);
  }
}
