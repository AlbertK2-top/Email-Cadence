import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { CadenceService } from './cadence.service';

@Controller('cadences')
export class CadencesController {
  constructor(private readonly cadences: CadenceService) {}

  @Post()
  create(@Body() body: any) {
    // expects the cadence JSON shape from Task.md
    return this.cadences.create(body);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.cadences.get(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.cadences.update(id, body);
  }
}
