import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, UseGuards, ValidationPipe } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthGuard } from './auth';

/** Generic admin CRUD controller: GET/POST /admin/<path>, PUT/DELETE /admin/<path>/:id (validated by Dto, admin only). */
export function crud(path: string, Entity: any, Dto: any, order: any = { id: 'DESC' }) {
  const full = new ValidationPipe({ whitelist: true, expectedType: Dto });
  const part = new ValidationPipe({ whitelist: true, expectedType: Dto, skipMissingProperties: true });
  @Controller('admin/' + path)
  @UseGuards(AuthGuard)
  class Ctrl {
    constructor(@InjectRepository(Entity) public repo: Repository<any>) {}
    @Get() list() { return this.repo.find({ order }); }
    @Post() create(@Body(full) b: any) { return this.repo.save(this.repo.create(b)); }
    @Put(':id') async update(@Param('id', ParseIntPipe) id: number, @Body(part) b: any) {
      await this.repo.update(id, b);
      return this.repo.findOneBy({ id });
    }
    @Delete(':id') async remove(@Param('id', ParseIntPipe) id: number) { await this.repo.delete(id); return { ok: true }; }
  }
  return Ctrl;
}
