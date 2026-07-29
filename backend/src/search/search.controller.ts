import { SearchService } from './search.service';
import { SearchQueryDto } from './dto/search-query.dto';
import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SearchProductDto } from './dto/search-product.dto';
import { JwtCustomerGuard } from 'src/customer-auth/guards/jwt-customer.guard';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}
  @Get()
  search(@Query('q') query: string) {
    return this.searchService.search(query);
  }

  @Get('hybrid')
  hybridSearch(@Query('q') query: string) {
    return this.searchService.hybridSearch(query);
  }
  @Post('sync')
  syncProducts() {
    return this.searchService.syncProducts();
  }

  @Post('configure')
  configureSearch() {
    return this.searchService.configureSearch();
  }

  @Post('searchProducts')
  searchproducr(@Body() dto: SearchProductDto) {
    return this.searchService.searchProducts(dto);
  }
}
