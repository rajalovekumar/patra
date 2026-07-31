import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { connectEmailAccountSchema } from '@mailsphere/shared';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  getMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.getProfile(user.sub);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  updateMe(@CurrentUser() user: JwtPayload, @Body() body: Record<string, unknown>) {
    return this.usersService.updateProfile(user.sub, body);
  }

  @Get('me/settings')
  @ApiOperation({ summary: 'Get user settings' })
  getSettings(@CurrentUser() user: JwtPayload) {
    return this.usersService.getSettings(user.sub);
  }

  @Patch('me/settings')
  @ApiOperation({ summary: 'Update user settings' })
  updateSettings(@CurrentUser() user: JwtPayload, @Body() body: Record<string, unknown>) {
    return this.usersService.updateSettings(user.sub, body);
  }

  @Get('me/email-accounts')
  @ApiOperation({ summary: 'List connected email accounts' })
  listAccounts(@CurrentUser() user: JwtPayload) {
    return this.usersService.listEmailAccounts(user.sub);
  }

  @Post('me/email-accounts')
  @ApiOperation({ summary: 'Connect an email account' })
  connectAccount(@CurrentUser() user: JwtPayload, @Body() body: Record<string, unknown>) {
    const input = connectEmailAccountSchema.parse(body);
    return this.usersService.connectEmailAccount(user.sub, input);
  }
}
