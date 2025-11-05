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
import { FloorPlansService } from './floor-plans.service';
import { CreateFloorPlanDto, UpdateFloorPlanDto, CreateTableDto, UpdateTableDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User, UserRole } from '@prisma/client';

@ApiTags('floor-plans')
@Controller('floor-plans')
export class FloorPlansController {
  constructor(private readonly floorPlansService: FloorPlansService) {}

  // ==================== FLOOR PLANS ====================

  @Post('restaurant/:restaurantId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a floor plan for a restaurant' })
  @ApiResponse({ status: 201, description: 'Floor plan created successfully' })
  async createFloorPlan(
    @Param('restaurantId') restaurantId: string,
    @CurrentUser() user: User,
    @Body() createFloorPlanDto: CreateFloorPlanDto,
  ) {
    return this.floorPlansService.createFloorPlan(
      restaurantId,
      user.id,
      createFloorPlanDto,
    );
  }

  @Get('restaurant/:restaurantId')
  @Public()
  @ApiOperation({ summary: 'Get all floor plans for a restaurant' })
  @ApiResponse({ status: 200, description: 'Floor plans retrieved successfully' })
  async findFloorPlansByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.floorPlansService.findFloorPlansByRestaurant(restaurantId);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get floor plan by ID' })
  @ApiResponse({ status: 200, description: 'Floor plan retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Floor plan not found' })
  async findFloorPlanById(@Param('id') id: string) {
    return this.floorPlansService.findFloorPlanById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update floor plan' })
  @ApiResponse({ status: 200, description: 'Floor plan updated successfully' })
  async updateFloorPlan(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateFloorPlanDto: UpdateFloorPlanDto,
  ) {
    return this.floorPlansService.updateFloorPlan(id, user.id, updateFloorPlanDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete floor plan' })
  @ApiResponse({ status: 200, description: 'Floor plan deleted successfully' })
  async deleteFloorPlan(@Param('id') id: string, @CurrentUser() user: User) {
    return this.floorPlansService.deleteFloorPlan(id, user.id);
  }

  // ==================== TABLES ====================

  @Post(':floorPlanId/tables')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a table in a floor plan' })
  @ApiResponse({ status: 201, description: 'Table created successfully' })
  async createTable(
    @Param('floorPlanId') floorPlanId: string,
    @CurrentUser() user: User,
    @Body() createTableDto: CreateTableDto,
  ) {
    return this.floorPlansService.createTable(floorPlanId, user.id, createTableDto);
  }

  @Get(':floorPlanId/tables')
  @Public()
  @ApiOperation({ summary: 'Get all tables for a floor plan' })
  @ApiResponse({ status: 200, description: 'Tables retrieved successfully' })
  async findTablesByFloorPlan(@Param('floorPlanId') floorPlanId: string) {
    return this.floorPlansService.findTablesByFloorPlan(floorPlanId);
  }

  @Get('restaurant/:restaurantId/tables')
  @Public()
  @ApiOperation({ summary: 'Get all tables for a restaurant' })
  @ApiResponse({ status: 200, description: 'Tables retrieved successfully' })
  async findTablesByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.floorPlansService.findTablesByRestaurant(restaurantId);
  }

  @Get('tables/:id')
  @Public()
  @ApiOperation({ summary: 'Get table by ID' })
  @ApiResponse({ status: 200, description: 'Table retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Table not found' })
  async findTableById(@Param('id') id: string) {
    return this.floorPlansService.findTableById(id);
  }

  @Patch('tables/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update table' })
  @ApiResponse({ status: 200, description: 'Table updated successfully' })
  async updateTable(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateTableDto: UpdateTableDto,
  ) {
    return this.floorPlansService.updateTable(id, user.id, updateTableDto);
  }

  @Patch('tables/:id/position')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update table position (drag & drop)' })
  @ApiResponse({ status: 200, description: 'Position updated successfully' })
  async updateTablePosition(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() position: { x: number; y: number },
  ) {
    return this.floorPlansService.updateTablePosition(
      id,
      user.id,
      position.x,
      position.y,
    );
  }

  @Delete('tables/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete table' })
  @ApiResponse({ status: 200, description: 'Table deleted successfully' })
  async deleteTable(@Param('id') id: string, @CurrentUser() user: User) {
    return this.floorPlansService.deleteTable(id, user.id);
  }

  @Get('restaurant/:restaurantId/available')
  @Public()
  @ApiOperation({ summary: 'Find available tables' })
  @ApiQuery({ name: 'date', required: true, type: String })
  @ApiQuery({ name: 'partySize', required: true, type: Number })
  @ApiQuery({ name: 'duration', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Available tables found' })
  async findAvailableTables(
    @Param('restaurantId') restaurantId: string,
    @Query('date') date: string,
    @Query('partySize', ParseIntPipe) partySize: number,
    @Query('duration', ParseIntPipe) duration?: number,
  ) {
    return this.floorPlansService.findAvailableTables({
      restaurantId,
      date: new Date(date),
      partySize,
      duration,
    });
  }

  @Get('tables/:id/statistics')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get table statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getTableStatistics(@Param('id') id: string) {
    return this.floorPlansService.getTableStatistics(id);
  }
}

