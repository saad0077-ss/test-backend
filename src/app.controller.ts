import { Controller, Get, Head, HttpCode, HttpStatus } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHealth() {
    return { status: 'online', message: '🎮 Nelt Esports Backend Server' };
  }

  @Head()
  @HttpCode(HttpStatus.OK)
  headHealth() {
    return;
  }

  @Get('favicon.ico')
  @HttpCode(HttpStatus.NO_CONTENT)
  getFavicon() {
    return;
  }
}
