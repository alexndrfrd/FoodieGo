import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { RestaurantsService } from './restaurants.service';
import { CreateRestaurantDto, UpdateRestaurantDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User, UserRole } from '@prisma/client';

@ApiTags('restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new restaurant' })
  @ApiResponse({ status: 201, description: 'Restaurant created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(
    @CurrentUser() user: User,
    @Body() createRestaurantDto: CreateRestaurantDto,
  ) {
    return this.restaurantsService.create(user.id, createRestaurantDto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all restaurants with filters' })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  @ApiQuery({ name: 'city', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Restaurants retrieved successfully' })
  async findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('city') city?: string,
  ) {
    const s = typeof skip === 'string' ? parseInt(skip, 10) : undefined;
    const t = typeof take === 'string' ? parseInt(take, 10) : undefined;
    return this.restaurantsService.findAll({
      skip: Number.isFinite(s as number) ? (s as number) : undefined,
      take: Number.isFinite(t as number) ? (t as number) : undefined,
      where: city
        ? {
            locations: {
              some: {
                city: { equals: city, mode: 'insensitive' },
              },
            },
          }
        : undefined,
    });
  }

  @Get('search')
  @Public()
  @ApiOperation({ summary: 'Search restaurants' })
  @ApiQuery({ name: 'query', required: false })
  @ApiQuery({ name: 'city', required: false })
  @ApiQuery({ name: 'cuisineTypes', required: false, isArray: true })
  @ApiQuery({ name: 'priceRange', required: false, type: Number })
  @ApiQuery({ name: 'features', required: false, isArray: true })
  @ApiResponse({ status: 200, description: 'Search results' })
  async search(
    @Query('query') query?: string,
    @Query('city') city?: string,
    @Query('cuisineTypes') cuisineTypes?: string[],
    @Query('priceRange') priceRangeStr?: string,
    @Query('features') features?: string[],
    @Query('skip') skipStr?: string,
    @Query('take') takeStr?: string,
  ) {
    const priceRange = typeof priceRangeStr === 'string' ? parseInt(priceRangeStr, 10) : undefined;
    const skip = typeof skipStr === 'string' ? parseInt(skipStr, 10) : undefined;
    const take = typeof takeStr === 'string' ? parseInt(takeStr, 10) : undefined;
    return this.restaurantsService.search({
      query,
      city,
      cuisineTypes: Array.isArray(cuisineTypes) ? cuisineTypes : cuisineTypes ? [cuisineTypes] : undefined,
      priceRange,
      features: Array.isArray(features) ? features : features ? [features] : undefined,
      skip,
      take,
    });
  }

  @Get('trending')
  @Public()
  @ApiOperation({ summary: 'Get trending restaurants' })
  @ApiQuery({ name: 'city', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Trending restaurants' })
  async getTrending(
    @Query('city') city?: string,
    @Query('limit') limitStr?: string,
  ) {
    const limit = typeof limitStr === 'string' ? parseInt(limitStr, 10) : undefined;
    return this.restaurantsService.getTrending(city, limit);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get restaurant by ID' })
  @ApiResponse({ status: 200, description: 'Restaurant retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Restaurant not found' })
  async findOne(@Param('id') id: string) {
    return this.restaurantsService.findOne(id);
  }

  @Get(':id/statistics')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get restaurant statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getStatistics(@Param('id') id: string) {
    return this.restaurantsService.getStatistics(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update restaurant' })
  @ApiResponse({ status: 200, description: 'Restaurant updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Restaurant not found' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateRestaurantDto: UpdateRestaurantDto,
  ) {
    return this.restaurantsService.update(id, user.id, updateRestaurantDto);
  }

  @Patch(':id/features')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update restaurant features configuration' })
  @ApiResponse({ status: 200, description: 'Features updated successfully' })
  async updateFeatures(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() features: Record<string, boolean>,
  ) {
    return this.restaurantsService.updateFeatures(id, user.id, features);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete restaurant' })
  @ApiResponse({ status: 200, description: 'Restaurant deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Restaurant not found' })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.restaurantsService.remove(id, user.id);
  }
}

