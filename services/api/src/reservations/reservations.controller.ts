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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto, UpdateReservationDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User, UserRole, ReservationStatus } from '@prisma/client';

@ApiTags('reservations')
@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new reservation' })
  @ApiResponse({ status: 201, description: 'Reservation created successfully' })
  @ApiResponse({ status: 404, description: 'Restaurant not found' })
  @ApiResponse({ status: 409, description: 'Table not available' })
  async create(
    @CurrentUser() user: User,
    @Body() createReservationDto: CreateReservationDto,
  ) {
    return this.reservationsService.create(user.id, createReservationDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all reservations (admin only)' })
  @ApiResponse({ status: 200, description: 'Reservations retrieved successfully' })
  async findAll() {
    return this.reservationsService.findAll({});
  }

  @Get('my-reservations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user reservations' })
  @ApiQuery({ name: 'status', required: false, enum: ReservationStatus })
  @ApiResponse({ status: 200, description: 'Reservations retrieved successfully' })
  async findByUser(
    @CurrentUser() user: User,
    @Query('status') status?: ReservationStatus,
  ) {
    return this.reservationsService.findByUser(user.id, status);
  }

  @Get('restaurant/:restaurantId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.restaurant_staff, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get restaurant reservations' })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Reservations retrieved successfully' })
  async findByRestaurant(
    @Param('restaurantId') restaurantId: string,
    @Query('date') date?: string,
  ) {
    return this.reservationsService.findByRestaurant(
      restaurantId,
      date ? new Date(date) : undefined,
    );
  }

  @Get('restaurant/:restaurantId/available-slots')
  @Public()
  @ApiOperation({ summary: 'Get available time slots' })
  @ApiQuery({ name: 'date', required: true, type: String })
  @ApiQuery({ name: 'partySize', required: true, type: Number })
  @ApiResponse({ status: 200, description: 'Available slots retrieved' })
  async getAvailableSlots(
    @Param('restaurantId') restaurantId: string,
    @Query('date') date: string,
    @Query('partySize') partySize: string,
  ) {
    return this.reservationsService.getAvailableSlots(
      restaurantId,
      new Date(date),
      parseInt(partySize),
    );
  }

  @Get('restaurant/:restaurantId/statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get reservation statistics' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getRestaurantStatistics(
    @Param('restaurantId') restaurantId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reservationsService.getRestaurantStatistics(
      restaurantId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get reservation by ID' })
  @ApiResponse({ status: 200, description: 'Reservation retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  async findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update reservation' })
  @ApiResponse({ status: 200, description: 'Reservation updated successfully' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateReservationDto: UpdateReservationDto,
  ) {
    return this.reservationsService.update(id, user.id, updateReservationDto);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.restaurant_staff, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update reservation status (staff only)' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: ReservationStatus },
  ) {
    return this.reservationsService.updateStatus(id, body.status);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel reservation' })
  @ApiResponse({ status: 200, description: 'Reservation cancelled successfully' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  async cancel(@Param('id') id: string, @CurrentUser() user: User) {
    return this.reservationsService.cancel(id, user.id);
  }
}

