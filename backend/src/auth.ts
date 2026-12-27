import { Body, CanActivate, Controller, ExecutionContext, Get, Injectable, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Response } from 'express';
import { Admin } from './entities';
import { LoginDto } from './dto';

export const COOKIE = 'athar_token';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const token = req.cookies?.[COOKIE];
    if (!token) throw new UnauthorizedException();
    try { const p = this.jwt.verify(token); if (p.role !== 'admin') throw new Error(); req.admin = p; } catch { throw new UnauthorizedException(); }
    return true;
  }
}

@Controller('auth')
export class AuthController {
  constructor(@InjectRepository(Admin) private admins: Repository<Admin>, private jwt: JwtService) {}

  @Post('logout') logout(@Res({ passthrough: true }) res: Response) { res.clearCookie(COOKIE); return { ok: true }; }
  @Get('me') @UseGuards(AuthGuard) me(@Req() req: any) { return { email: req.admin.email }; }
}
