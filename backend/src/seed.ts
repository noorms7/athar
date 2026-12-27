import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import { join } from 'path';
import { Admin, Book, Collection, EventItem, Post, Setting } from './entities';
import { UPLOAD_DIR } from './admin';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private log = new Logger('Seed');
  constructor(
    @InjectRepository(Admin) private admins: Repository<Admin>, @InjectRepository(Book) private books: Repository<Book>,
    @InjectRepository(Collection) private cols: Repository<Collection>, @InjectRepository(EventItem) private events: Repository<EventItem>,
    @InjectRepository(Post) private posts: Repository<Post>, @InjectRepository(Setting) private settings: Repository<Setting>,
  ) {}

  async onApplicationBootstrap() { await this.ensureAdmin(); await this.seedContent(); }

  private async ensureAdmin() {
    const email = process.env.ADMIN_EMAIL?.toLowerCase(), pw = process.env.ADMIN_PASSWORD;
    if (!email || !pw) { if (!(await this.admins.count())) this.log.warn('لا يوجد أدمن! ضع ADMIN_EMAIL و ADMIN_PASSWORD في .env'); return; }
    const passwordHash = await bcrypt.hash(pw, 12);
    const a = await this.admins.findOneBy({ email });
    if (!a) { await this.admins.save({ email, passwordHash }); this.log.log('تم إنشاء حساب الأدمن: ' + email); }
    else if (process.env.ADMIN_RESET === 'true') { await this.admins.update(a.id, { passwordHash }); this.log.log('تم تحديث كلمة مرور الأدمن'); }
  }

  /** First run only: imports the 36 books, covers, lists, events, posts and settings from seed/seed.json. */
  private async seedContent() {
    const file = join(process.cwd(), 'seed', 'seed.json');
    if ((await this.books.count()) || !fs.existsSync(file)) return;
    const d = JSON.parse(fs.readFileSync(file, 'utf8'));
    fs.mkdirSync(join(UPLOAD_DIR, 'covers'), { recursive: true });
    const byTitle: Record<string, number> = {};
    for (const b of d.books) {
      if (b.cover) fs.copyFileSync(join(process.cwd(), 'seed', 'covers', b.cover), join(UPLOAD_DIR, 'covers', b.cover));
      const s = await this.books.save(this.books.create({
        title: b.title, author: b.author, year: b.year, genre: b.genre, lang: b.lang, synopsis: b.synopsis, position: b.position,
        coverUrl: b.cover ? '/uploads/covers/' + b.cover : null, coverFit: b.fit, coverBg: b.bg,
      }));
      byTitle[b.title] = s.id;
    }
    for (const c of d.collections) await this.cols.save({ nameAr: c.nameAr, nameEn: c.nameEn, nameFr: c.nameFr, bookIds: c.titles.map((t: string) => byTitle[t]).filter(Boolean) });
    for (const e of d.events) await this.events.save(this.events.create(e));
    for (const p of d.posts) await this.posts.save(this.posts.create(p));
    for (const [key, value] of Object.entries({ ...d.settings, monthBookId: String(byTitle[d.monthTitle] ?? '') })) await this.settings.save({ key, value: value as string });
    this.log.log(`تم استيراد المحتوى الأولي: ${d.books.length} كتابًا`);
  }
}
