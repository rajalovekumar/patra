import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { registerSchema, loginSchema, refreshTokenSchema } from '@mailsphere/shared';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { Public } from '../common/decorators/public.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @MinLength(1)
  firstName!: string;

  @IsString()
  @MinLength(1)
  lastName!: string;
}

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;

  @IsOptional()
  @IsString()
  totpCode?: string;
}

class RefreshDto {
  @IsString()
  refreshToken!: string;
}

class Verify2FADto {
  @IsString()
  code!: string;
}

class PasskeyVerifyDto {
  response!: Record<string, unknown>;

  @IsOptional()
  @IsString()
  name?: string;
}

class PasskeyAuthDto {
  response!: Record<string, unknown>;

  @IsString()
  sessionKey!: string;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  async register(@Body() body: RegisterDto) {
    const input = registerSchema.parse(body);
    return this.authService.register(input);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  async login(@Body() body: LoginDto) {
    const input = loginSchema.parse(body);
    return this.authService.login({ ...input, totpCode: body.totpCode });
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  async refresh(@Body() body: RefreshDto) {
    const { refreshToken } = refreshTokenSchema.parse(body);
    return this.authService.refresh(refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('logout')
  @ApiOperation({ summary: 'Logout and revoke refresh token' })
  async logout(@CurrentUser() user: JwtPayload, @Body() body: { refreshToken?: string }) {
    return this.authService.logout(user.sub, body.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Get current authenticated user' })
  async me(@CurrentUser() user: JwtPayload) {
    return this.authService.getUserFromPayload(user);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('2fa/setup')
  @ApiOperation({ summary: 'Setup TOTP 2FA' })
  async setup2FA(@CurrentUser() user: JwtPayload) {
    return this.authService.setup2FA(user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('2fa/verify')
  @ApiOperation({ summary: 'Verify and enable TOTP 2FA' })
  async verify2FA(@CurrentUser() user: JwtPayload, @Body() body: Verify2FADto) {
    return this.authService.verify2FA(user.sub, body.code);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('2fa/disable')
  @ApiOperation({ summary: 'Disable TOTP 2FA' })
  async disable2FA(@CurrentUser() user: JwtPayload, @Body() body: Verify2FADto) {
    return this.authService.disable2FA(user.sub, body.code);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('passkey/register/options')
  @ApiOperation({ summary: 'Get passkey registration options' })
  async passkeyRegisterOptions(@CurrentUser() user: JwtPayload) {
    return this.authService.getPasskeyRegistrationOptions(user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('passkey/register/verify')
  @ApiOperation({ summary: 'Verify passkey registration' })
  async passkeyRegisterVerify(
    @CurrentUser() user: JwtPayload,
    @Body() body: PasskeyVerifyDto,
  ) {
    return this.authService.verifyPasskeyRegistration(
      user.sub,
      body.response as never,
      body.name || 'Passkey',
    );
  }

  @Public()
  @Post('passkey/login/options')
  @ApiOperation({ summary: 'Get passkey authentication options' })
  async passkeyLoginOptions(@Body() body: { email?: string }) {
    return this.authService.getPasskeyAuthenticationOptions(body.email);
  }

  @Public()
  @Post('passkey/login/verify')
  @ApiOperation({ summary: 'Verify passkey authentication' })
  async passkeyLoginVerify(@Body() body: PasskeyAuthDto) {
    return this.authService.verifyPasskeyAuthentication(body.sessionKey, body.response as never);
  }
}
