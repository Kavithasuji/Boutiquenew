import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SearchHistoryService } from './search-history.service';
import { CreateSearchHistoryDto } from './dto/create-search-history.dto';
import { JwtCustomerGuard } from 'src/customer-auth/guards/jwt-customer.guard';

@Controller('search-history')
export class SearchHistoryController {
  constructor(private readonly searchHistoryService: SearchHistoryService) {}

  @UseGuards(JwtCustomerGuard)
  @Post()
  saveSearch(@Req() req: any, @Body() dto: CreateSearchHistoryDto) {
    return this.searchHistoryService.saveSearch(dto, req.user.id);
  }

  @UseGuards(JwtCustomerGuard)
  @Get()
  @UseGuards(JwtCustomerGuard)
  @Get()
  getHistory(@Req() req: any) {
    return this.searchHistoryService.getRecentSearches(req.user.id);
  }

  @UseGuards(JwtCustomerGuard)
  @Delete(':id')
  deleteSearch(@Req() req: any, @Param('id') id: string) {
    return this.searchHistoryService.deleteSearch(id, req.user.id);
  }

  @UseGuards(JwtCustomerGuard)
  @Delete()
  clearHistory(@Req() req: any) {
    return this.searchHistoryService.clearHistory(req.user.id);
  }
}
