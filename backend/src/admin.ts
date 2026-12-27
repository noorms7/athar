import { BadRequestException, Body, Controller, Delete, Get, Header, NotFoundException, Param, ParseIntPipe, Post, Put, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { join } from 'path';
import * as fs from 'fs';
import { AuthGuard } from './auth';
import { Book, BorrowRequest, Message, Setting, Subscriber } from './entities';
import { ReadDto, StatusDto } from './dto';
import { MailService } from './mail';

export const UPLOAD_DIR = process.env.UPLOAD_DIR || join(process.cwd(), 'uploads');
const EXT: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

@Controller('admin/borrow-requests') @UseGuards(AuthGuard)
export class RequestsController {
  constructor(@InjectRepository(BorrowRequest) private r: Repository<BorrowRequest>, @InjectRepository(Book) private books: Repository<Book>, private mail: MailService) {}
  @Get() list() { return this.r.find({ order: { id: 'DESC' } }); }
  @Put(':id') async set(@Param('id', ParseIntPipe) id: number, @Body() d: StatusDto) {
    const req = await this.r.findOneBy({ id });
    if (!req) throw new NotFoundException();
    req.status = d.status;
    await this.r.save(req);
    if (d.status === 'APPROVED') await this.books.update(req.book.id, { status: 'LOANED' });
    if (d.status === 'RETURNED') await this.books.update(req.book.id, { status: 'AVAILABLE' });
    if (d.status === 'APPROVED') this.mail.send(req.email, 'مكتبة أثر — تمت الموافقة على طلبك', `مرحبًا ${req.name}،\n\nتمت الموافقة على استعارتك «${req.book.title}». يمكنك استلامه خلال ساعات العمل.\n\nمكتبة أثر`);
    if (d.status === 'REJECTED') this.mail.send(req.email, 'مكتبة أثر — بخصوص طلبك', `مرحبًا ${req.name}،\n\nللأسف لا يمكننا تلبية طلب «${req.book.title}» حاليًا. نرحّب بتواصلك.\n\nمكتبة أثر`);
    return req;
  }
  @Delete(':id') async del(@Param('id', ParseIntPipe) id: number) { await this.r.delete(id); return { ok: true }; }
}

@Controller('admin/messages') @UseGuards(AuthGuard)
export class MessagesController {
  constructor(@InjectRepository(Message) private r: Repository<Message>) {}
  @Get() list() { return this.r.find({ order: { id: 'DESC' } }); }
  @Put(':id') async read(@Param('id', ParseIntPipe) id: number, @Body() d: ReadDto) { await this.r.update(id, { read: d.read }); return this.r.findOneBy({ id }); }
  @Delete(':id') async del(@Param('id', ParseIntPipe) id: number) { await this.r.delete(id); return { ok: true }; }
}

@Controller('admin/subscribers') @UseGuards(AuthGuard)
export class SubscribersController {
  constructor(@InjectRepository(Subscriber) private r: Repository<Subscriber>) {}
  @Get() list() { return this.r.find({ order: { id: 'DESC' } }); }
  @Get('export') @Header('Content-Type', 'text/csv; charset=utf-8') @Header('Content-Disposition', 'attachment; filename="subscribers.csv"')
  async csv() {
    const safe = (s: string) => (/^[=+\-@]/.test(s) ? "'" + s : s);
    return '\ufeffemail,date\n' + (await this.r.find({ order: { id: 'ASC' } })).map((s) => `${safe(s.email)},${s.createdAt.toISOString()}`).join('\n');
  }
  @Delete(':id') async del(@Param('id', ParseIntPipe) id: number) { await this.r.delete(id); return { ok: true }; }
}

const SETTING_KEYS = ['address', 'hours', 'phone', 'monthBookId'];
@Controller('admin/settings') @UseGuards(AuthGuard)
export class SettingsController {
  constructor(@InjectRepository(Setting) private r: Repository<Setting>) {}
  @Get() async get() { const o: Record<string, string> = {}; (await this.r.find()).forEach((s) => (o[s.key] = s.value)); return o; }
  @Put() async put(@Body() b: Record<string, unknown>) {
    for (const k of SETTING_KEYS) if (typeof b[k] === 'string' && (b[k] as string).length <= 300) await this.r.save({ key: k, value: b[k] as string });
    return this.get();
  }
}

@Controller('admin/stats') @UseGuards(AuthGuard)
export class StatsController {
  constructor(@InjectRepository(Book) private b: Repository<Book>, @InjectRepository(BorrowRequest) private q: Repository<BorrowRequest>, @InjectRepository(Message) private m: Repository<Message>, @InjectRepository(Subscriber) private s: Repository<Subscriber>) {}
  @Get() async stats() {
    return {
      books: await this.b.count(), loaned: await this.b.countBy({ status: 'LOANED' }),
      pendingRequests: await this.q.countBy({ status: 'PENDING' }),
      unreadMessages: await this.m.countBy({ read: false }), subscribers: await this.s.count(),
    };
  }
}

@Controller('admin/books') @UseGuards(AuthGuard)
export class CoverController {
  constructor(@InjectRepository(Book) private books: Repository<Book>) {}
  @Post(':id/cover')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: (_r, _f, cb) => { const d = join(UPLOAD_DIR, 'covers'); fs.mkdirSync(d, { recursive: true }); cb(null, d); },
      filename: (_r, f, cb) => cb(null, randomUUID() + (EXT[f.mimetype] || '.jpg')),
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_r, f, cb) => cb(null, !!EXT[f.mimetype]),
  }))
  async upload(@Param('id', ParseIntPipe) id: number, @UploadedFile() file: Express.Multer.File, @Body() b: any) {
    if (!file) throw new BadRequestException('صورة غير صالحة (JPG / PNG / WEBP حتى 5MB)');
    const bg = typeof b?.bg === 'string' && /^#[0-9a-f]{6}$/i.test(b.bg) ? b.bg : null;
    await this.books.update(id, { coverUrl: '/uploads/covers/' + file.filename, coverBg: bg, coverFit: b?.fit === 'meet' ? 'meet' : 'slice' });
    return this.books.findOneBy({ id });
  }
}
