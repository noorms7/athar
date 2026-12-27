import { Entity, PrimaryGeneratedColumn, PrimaryColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';

@Entity('admins')
export class Admin {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) email: string;
  @Column() passwordHash: string;
}

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn() id: number;
  @Column() title: string;
  @Column() author: string;
  @Column() year: string;
  @Column({ default: 'رواية' }) genre: string;
  @Column({ length: 2 }) lang: string; // ar | en | fr
  @Column('text', { default: '' }) synopsis: string;
  @Column({ type: 'varchar', nullable: true }) coverUrl: string | null;
  @Column({ default: 'slice' }) coverFit: string; // slice | meet
  @Column({ type: 'varchar', nullable: true }) coverBg: string | null;
  @Column({ default: 'AVAILABLE' }) status: string; // AVAILABLE | LOANED
  @Column({ default: 0 }) position: number;
  @CreateDateColumn() createdAt: Date;
}

@Entity('members')
export class Member {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  @Column({ unique: true }) email: string;
  @Column() passwordHash: string;
  @Column({ type: 'simple-json', nullable: true }) favorites: number[] | null;
  @CreateDateColumn() createdAt: Date;
}

@Entity('borrow_requests')
export class BorrowRequest {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => Book, { onDelete: 'CASCADE', eager: true }) book: Book;
  @ManyToOne(() => Member, { nullable: true, onDelete: 'SET NULL' }) member: Member | null;
  @Column() name: string;
  @Column() email: string;
  @Column({ type: 'varchar', nullable: true }) phone: string | null;
  @Column({ default: 'PENDING' }) status: string; // PENDING | APPROVED | REJECTED | RETURNED
  @CreateDateColumn() createdAt: Date;
}

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  @Column() email: string;
  @Column('text') message: string;
  @Column({ default: false }) read: boolean;
  @CreateDateColumn() createdAt: Date;
}

@Entity('subscribers')
export class Subscriber {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) email: string;
  @CreateDateColumn() createdAt: Date;
}

@Entity('events')
export class EventItem {
  @PrimaryGeneratedColumn() id: number;
  @Column() title: string;
  @Column('text', { default: '' }) description: string;
  @Column({ type: 'varchar', nullable: true }) date: string | null;
  @Column({ default: true }) published: boolean;
  @CreateDateColumn() createdAt: Date;
}

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn() id: number;
  @Column() title: string;
  @Column('text', { default: '' }) excerpt: string;
  @Column('text', { default: '' }) body: string;
  @Column({ default: true }) published: boolean;
  @CreateDateColumn() createdAt: Date;
}

@Entity('collections')
export class Collection {
  @PrimaryGeneratedColumn() id: number;
  @Column() nameAr: string;
  @Column({ default: '' }) nameEn: string;
  @Column({ default: '' }) nameFr: string;
  @Column('simple-json') bookIds: number[];
}

@Entity('settings')
export class Setting {
  @PrimaryColumn() key: string;
  @Column('text') value: string;
}

export const ENTITIES = [Admin, Member, Book, BorrowRequest, Message, Subscriber, EventItem, Post, Collection, Setting];
