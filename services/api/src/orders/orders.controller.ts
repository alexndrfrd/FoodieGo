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
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderDto, AddOrderItemDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole, OrderStatus } from '@prisma/client';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new order' })
  @ApiResponse({ status: 201, description: 'Order created successfully' })
  @ApiResponse({ status: 404, description: 'Restaurant or menu item not found' })
  async create(
    @CurrentUser() user: User,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(user.id, createOrderDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all orders (admin only)' })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
  async findAll() {
    return this.ordersService.findAll({});
  }

  @Get('my-orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user orders' })
  @ApiQuery({ name: 'status', required: false, enum: OrderStatus })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
  async findByUser(
    @CurrentUser() user: User,
    @Query('status') status?: OrderStatus,
  ) {
    return this.ordersService.findByUser(user.id, status);
  }

  @Get('restaurant/:restaurantId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.restaurant_staff, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get restaurant orders' })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: OrderStatus })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
  async findByRestaurant(
    @Param('restaurantId') restaurantId: string,
    @Query('date') date?: string,
    @Query('status') status?: OrderStatus,
  ) {
    return this.ordersService.findByRestaurant(
      restaurantId,
      date ? new Date(date) : undefined,
      status,
    );
  }

  @Get('restaurant/:restaurantId/statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get order statistics' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getRestaurantStatistics(
    @Param('restaurantId') restaurantId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.ordersService.getRestaurantStatistics(
      restaurantId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('restaurant/:restaurantId/popular-items')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get popular menu items' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Popular items retrieved' })
  async getPopularItems(
    @Param('restaurantId') restaurantId: string,
    @Query('limit', ParseIntPipe) limit?: number,
  ) {
    return this.ordersService.getPopularItems(restaurantId, limit);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiResponse({ status: 200, description: 'Order retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update order' })
  @ApiResponse({ status: 200, description: 'Order updated successfully' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.ordersService.update(id, user.id, updateOrderDto);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.restaurant_staff, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update order status (staff/kitchen)' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: OrderStatus },
  ) {
    return this.ordersService.updateStatus(id, body.status);
  }

  @Post(':id/items')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add items to existing order' })
  @ApiResponse({ status: 200, description: 'Items added successfully' })
  async addItems(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() body: { items: AddOrderItemDto[] },
  ) {
    return this.ordersService.addItems(id, user.id, body.items);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel order' })
  @ApiResponse({ status: 200, description: 'Order cancelled successfully' })
  async cancel(@Param('id') id: string, @CurrentUser() user: User) {
    return this.ordersService.cancel(id, user.id);
  }
}

