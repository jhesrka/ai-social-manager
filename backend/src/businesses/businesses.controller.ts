import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessesService } from './businesses.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';

@UseGuards(JwtAuthGuard)
@Controller('businesses')
export class BusinessesController {
  constructor(private readonly businessesService: BusinessesService) {}

  @Get()
  findAll(@Req() req: { user: { userId: string } }) {
    return this.businessesService.findAllForUser(req.user.userId);
  }

  @Get(':id')
  findOne(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
  ) {
    return this.businessesService.findOne(req.user.userId, id);
  }

  @Post()
  create(
    @Req() req: { user: { userId: string } },
    @Body() dto: CreateBusinessDto,
  ) {
    return this.businessesService.create(req.user.userId, dto);
  }

  @Patch(':id')
  update(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
    @Body() dto: UpdateBusinessDto,
  ) {
    return this.businessesService.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
  ) {
    return this.businessesService.remove(req.user.userId, id);
  }
}
