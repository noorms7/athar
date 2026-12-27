import { Body, ConflictException, Controller, Get, Header, NotFoundException, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Throttle } from '@nestjs/throttler';
import { In, Repository } from 'typeorm';
import { Book, BorrowRequest, Collection, EventItem, Member, Message, Post as PostE, Setting, Subscriber } from './entities';
import { MemberGuard } from './members';
import { BorrowDto, MessageDto, SubscribeDto } from './dto';
import { MailService } from './mail';

const FORM = { default: { limit: 5, ttl: 60000 } };

@Controller()
export class PublicController {
  constructor(
    @InjectRepository(Book) private books: Repository<Book>,
    @InjectRepository(EventItem) private events: Repository<EventItem>,
    @InjectRepository(PostE) private posts: Repository<PostE>,
    @InjectRepository(Collection) private cols: Repository<Collection>,
    @InjectRepository(Setting) private settings: Repository<Setting>,
    @InjectRepository(BorrowRequest) private borrows: Repository<BorrowRequest>,
    @InjectRepository(Message) private msgs: Repository<Message>,
    @InjectRepository(Subscriber) private subs: Repository<Subscriber>,
    @InjectRepository(Member) private members: Repository<Member>,
    private mail: MailService,
  ) {}

  /** The public site loads this as a <script>: it defines window.ATHAR with everything the page needs. */
  @Get('public/bootstrap.js')
  @Header('Content-Type', 'application/javascript; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=30')
  async bootstrap() {
    const settings: Record<string, string> = {};
    (await this.settings.find()).forEach((s) => (settings[s.key] = s.value));
    const data = {
      books: (await this.books.find({ order: { position: 'ASC', id: 'ASC' } })).map(({ createdAt, ...b }) => b),
      events: await this.events.find({ where: { published: true }, order: { id: 'ASC' } }),
      posts: await this.posts.find({ where: { published: true }, order: { id: 'DESC' } }),
      collections: await this.cols.find({ order: { id: 'ASC' } }),
      settings,
    };
    return 'window.ATHAR=' + JSON.stringify(data).replace(/</g, '\\u003c') + ';';
  }

  /** Only logged-in members can borrow; name/email come from the account, not from the request body. */
  @Post('borrow-requests') @Throttle(FORM) @UseGuards(MemberGuard)
  async borrow(@Body() d: BorrowDto, @Req() req: any) {
    const member = await this.members.findOneBy({ id: req.member.sub });
    if (!member) throw new UnauthorizedException();
    const book = await this.books.findOneBy({ id: d.bookId });
    if (!book) throw new NotFoundException();
    const active = await this.borrows.findOne({ where: { member: { id: member.id }, book: { id: book.id }, status: In(['PENDING', 'APPROVED']) } });
    if (active) throw new ConflictException('لديك طلب فعّال لهذا الكتاب');
    await this.borrows.save(this.borrows.create({ book, member, name: member.name, email: member.email, phone: d.phone || null }));
    const kind = book.status === 'AVAILABLE' ? 'طلب استعارة' : 'انضمام لقائمة الانتظار';
    this.mail.notify(`${kind}: ${book.title}`, `${member.name} <${member.email}>\n${d.phone || ''}\nالكتاب: ${book.title} — ${book.author}`);
    this.mail.send(member.email, 'مكتبة أثر — وصلنا طلبك', `مرحبًا ${member.name}،\n\nوصلنا طلبك بخصوص «${book.title}» (${kind}). يمكنك متابعة حالته من «حسابي» في الموقع.\n\nمكتبة أثر`);
    return { ok: true };
  }

  @Post('messages') @Throttle(FORM)
  async message(@Body() d: MessageDto) {
    await this.msgs.save(this.msgs.create(d));
    this.mail.notify(`رسالة جديدة من ${d.name}`, `${d.name} <${d.email}>\n\n${d.message}`);
    return { ok: true };
  }

  @Post('newsletter') @Throttle(FORM)
  async subscribe(@Body() d: SubscribeDto) {
    const email = d.email.toLowerCase();
    if (!(await this.subs.findOneBy({ email }))) {
      await this.subs.save(this.subs.create({ email }));
      this.mail.notify('مشترك جديد بالنشرة', email);
    }
    return { ok: true };
  }
}
