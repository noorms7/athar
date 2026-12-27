import { Body, CanActivate, ConflictException, Controller, Delete, ExecutionContext, Get, Injectable, NotFoundException, Param, ParseIntPipe, Post, Put, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Response } from 'express';
import { AuthGuard, COOKIE } from './auth';
import { LoginDto, RegisterDto } from './dto';
import { Admin, Book, BorrowRequest, Member } from './entities';

export const MEMBER_COOKIE = 'athar_member';

@Injectable()
export class MemberGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const token = req.cookies?.[MEMBER_COOKIE];
    if (!token) throw new UnauthorizedException();
    try { const p = this.jwt.verify(token); if (p.role !== 'member') throw new Error(); req.member = p; } catch { throw new UnauthorizedException(); }
    return true;
  }
}

const AUTH = { default: { limit: 8, ttl: 60000 } };

/** Visitor accounts: register / login / "my requests" (status is changed by the admin and shown here). */
@Controller('members')
export class MembersController {
  constructor(@InjectRepository(Member) private members: Repository<Member>, @InjectRepository(Admin) private admins: Repository<Admin>, @InjectRepository(Book) private books: Repository<Book>, @InjectRepository(BorrowRequest) private reqs: Repository<BorrowRequest>, private jwt: JwtService) {}

  private opts(days: number) { return { httpOnly: true, sameSite: 'lax' as const, secure: process.env.COOKIE_SECURE === 'true', maxAge: days * 24 * 3600 * 1000 }; }
  private setCookie(res: Response, m: Member) {
    res.clearCookie(COOKIE);
    res.cookie(MEMBER_COOKIE, this.jwt.sign({ sub: m.id, role: 'member' }), this.opts(30));
  }
  private pub(m: Member) { return { role: 'member', id: m.id, name: m.name, email: m.email }; }

  @Post('register') @Throttle(AUTH)
  async register(@Body() d: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const email = d.email.toLowerCase();
    if ((await this.members.findOneBy({ email })) || (await this.admins.findOneBy({ email }))) throw new ConflictException('هذا الإيميل مسجّل مسبقًا');
    const m = await this.members.save(this.members.create({ name: d.name.trim(), email, passwordHash: await bcrypt.hash(d.password, 12) }));
    this.setCookie(res, m);
    return this.pub(m);
  }

  @Post('login') @Throttle(AUTH)
  async login(@Body() d: LoginDto, @Res({ passthrough: true }) res: Response) {
    const email = d.email.toLowerCase();
    // one login form for everyone: if the email belongs to the admin, the admin session is created
    const a = await this.admins.findOneBy({ email });
    if (a) {
      if (!(await bcrypt.compare(d.password, a.passwordHash))) throw new UnauthorizedException('بيانات الدخول غير صحيحة');
      res.clearCookie(MEMBER_COOKIE);
      res.cookie(COOKIE, this.jwt.sign({ sub: a.id, email: a.email, role: 'admin' }), this.opts(7));
      return { role: 'admin', name: 'الأدمن', email: a.email };
    }
    const m = await this.members.findOneBy({ email });
    if (!m || !(await bcrypt.compare(d.password, m.passwordHash))) throw new UnauthorizedException('بيانات الدخول غير صحيحة');
    this.setCookie(res, m);
    return this.pub(m);
  }

  @Post('logout') logout(@Res({ passthrough: true }) res: Response) { res.clearCookie(MEMBER_COOKIE); res.clearCookie(COOKIE); return { ok: true }; }

  /** Who is logged in? Either a member (has requests) or the admin (has the dashboard). */
  @Get('me')
  async me(@Req() req: any) {
    const tryVerify = (t?: string) => { try { return t ? this.jwt.verify(t) : null; } catch { return null; } };
    const mp = tryVerify(req.cookies?.[MEMBER_COOKIE]);
    if (mp?.role === 'member') {
      const m = await this.members.findOneBy({ id: mp.sub });
      if (m) return this.pub(m);
    }
    const ap = tryVerify(req.cookies?.[COOKIE]);
    if (ap?.role === 'admin') return { role: 'admin', name: 'الأدمن', email: ap.email };
    throw new UnauthorizedException();
  }

  /** «رفّي»: favourites are stored on the account, so they disappear from the screen on logout and return on login. */
  @Get('me/favorites') @UseGuards(MemberGuard)
  async favorites(@Req() req: any) { return (await this.members.findOneBy({ id: req.member.sub }))?.favorites || []; }

  @Put('me/favorites/:bookId') @UseGuards(MemberGuard)
  async addFavorite(@Param('bookId', ParseIntPipe) bookId: number, @Req() req: any) {
    const m = await this.members.findOneBy({ id: req.member.sub });
    if (!m || !(await this.books.findOneBy({ id: bookId }))) throw new NotFoundException();
    const set = new Set(m.favorites || []); set.add(bookId);
    if (set.size > 500) throw new ConflictException('عدد كبير جدًا من المفضلة');
    m.favorites = [...set]; await this.members.save(m); return m.favorites;
  }

  @Delete('me/favorites/:bookId') @UseGuards(MemberGuard)
  async removeFavorite(@Param('bookId', ParseIntPipe) bookId: number, @Req() req: any) {
    const m = await this.members.findOneBy({ id: req.member.sub });
    if (!m) throw new NotFoundException();
    m.favorites = (m.favorites || []).filter((x) => x !== bookId); await this.members.save(m); return m.favorites;
  }

  @Get('me/requests') @UseGuards(MemberGuard)
  async myRequests(@Req() req: any) {
    const rows = await this.reqs.find({ where: { member: { id: req.member.sub } }, order: { id: 'DESC' } });
    return rows.map((r) => ({ id: r.id, status: r.status, createdAt: r.createdAt, book: { id: r.book.id, title: r.book.title, author: r.book.author } }));
  }

  /** A member can cancel only their own request, and only while it is still pending. */
  @Delete('me/requests/:id') @UseGuards(MemberGuard)
  async cancel(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const r = await this.reqs.findOne({ where: { id, member: { id: req.member.sub }, status: 'PENDING' } });
    if (!r) throw new NotFoundException();
    await this.reqs.delete(id);
    return { ok: true };
  }
}

@Controller('admin/members') @UseGuards(AuthGuard)
export class MembersAdminController {
  constructor(@InjectRepository(Member) private r: Repository<Member>) {}
  @Get() list() { return this.r.find({ order: { id: 'DESC' }, select: ['id', 'name', 'email', 'createdAt'] }); }
  @Delete(':id') async del(@Param('id', ParseIntPipe) id: number) { await this.r.delete(id); return { ok: true }; }
}
