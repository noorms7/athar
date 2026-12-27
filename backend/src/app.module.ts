import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController, AuthGuard } from './auth';
import { crud } from './crud';
import { BookDto, CollectionDto, EventDto, PostDto } from './dto';
import { Book, Collection, ENTITIES, EventItem, Post } from './entities';
import { CoverController, MessagesController, RequestsController, SettingsController, StatsController, SubscribersController } from './admin';
import { MailService } from './mail';
import { MemberGuard, MembersAdminController, MembersController } from './members';
import { PublicController } from './public';
import { SeedService } from './seed';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) throw new Error('JWT_SECRET مطلوب (24 حرفًا على الأقل) في .env');

@Module({
  imports: [
    TypeOrmModule.forRoot({ type: 'postgres', url: process.env.DATABASE_URL, entities: ENTITIES, synchronize: process.env.DB_SYNC !== 'false' }),
    TypeOrmModule.forFeature(ENTITIES),
    JwtModule.register({ global: true, secret: process.env.JWT_SECRET, signOptions: { expiresIn: '7d' } }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
  ],
  controllers: [
    AuthController, MembersController, MembersAdminController, PublicController, RequestsController, MessagesController, SubscribersController, SettingsController, StatsController, CoverController,
    crud('books', Book, BookDto, { position: 'ASC', id: 'ASC' }), crud('events', EventItem, EventDto), crud('posts', Post, PostDto), crud('collections', Collection, CollectionDto),
  ],
  providers: [MailService, SeedService, AuthGuard, MemberGuard, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
