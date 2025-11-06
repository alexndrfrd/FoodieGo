import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReservationDto, UpdateReservationDto } from './dto';
import { Reservation, ReservationStatus, Prisma } from '@prisma/client';

@Injectable()
export class ReservationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new reservation
   */
  async create(
    userId: string,
    createReservationDto: CreateReservationDto,
  ): Promise<Reservation> {
    const { restaurantId, reservationTime, partySize, tableId, ...otherData } = createReservationDto;

    // Validate restaurant exists
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (!restaurant.acceptsReservations) {
      throw new BadRequestException('Restaurant does not accept reservations');
    }

    // Check if table is available
    if (tableId) {
      const isAvailable = await this.isTableAvailable(
        tableId,
        reservationTime,
        120, // default 2 hours
      );

      if (!isAvailable) {
        throw new ConflictException('Table is not available at this time');
      }
    } else {
      // Auto-assign table using AI algorithm
      const suggestedTable = await this.findBestTable(
        restaurantId,
        reservationTime,
        partySize,
      );

      if (suggestedTable) {
        createReservationDto.tableId = suggestedTable.id;
      }
    }

    // Create reservation
    const reservation = await this.prisma.reservation.create({
      data: {
        ...createReservationDto,
        userId,
        status: 'pending' as any,
      } as any,
      include: {
        restaurant: true,
        table: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });

    // TODO: Send confirmation notification/email

    return reservation;
  }

  /**
   * Find all reservations with filters
   */
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ReservationWhereInput;
    orderBy?: Prisma.ReservationOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params;

    const [reservations, total] = await Promise.all([
      this.prisma.reservation.findMany({
        skip,
        take,
        where,
        orderBy,
        include: {
          restaurant: true,
          table: true,
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      }),
      this.prisma.reservation.count({ where }),
    ]);

    return {
      data: reservations,
      total,
      page: skip ? Math.floor(skip / (take || 10)) + 1 : 1,
      pageSize: take || 10,
    };
  }

  /**
   * Get user's reservations
   */
  async findByUser(userId: string, status?: ReservationStatus) {
    return this.prisma.reservation.findMany({
      where: {
        userId,
        ...(status && { status }),
      },
      include: {
        restaurant: {
          include: {
            locations: {
              where: { isPrimary: true },
              take: 1,
            },
          },
        },
        table: true,
      },
      orderBy: { reservationTime: 'desc' },
    });
  }

  /**
   * Get restaurant's reservations
   */
  async findByRestaurant(restaurantId: string, date?: Date) {
    const where: Prisma.ReservationWhereInput = {
      restaurantId,
    };

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      where.reservationTime = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    return this.prisma.reservation.findMany({
      where,
      include: {
        table: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
      orderBy: { reservationTime: 'asc' },
    });
  }

  /**
   * Find reservation by ID
   */
  async findOne(id: string): Promise<Reservation | null> {
    return this.prisma.reservation.findUnique({
      where: { id },
      include: {
        restaurant: true,
        table: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  /**
   * Update reservation
   */
  async update(
    id: string,
    userId: string,
    updateReservationDto: UpdateReservationDto,
  ): Promise<Reservation> {
    const reservation = await this.findOne(id);

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    // Only allow user to update their own reservation
    if (reservation.userId !== userId) {
      throw new BadRequestException('You can only update your own reservations');
    }

    // Prevent updating past reservations
    if (new Date(reservation.reservationTime) < new Date()) {
      throw new BadRequestException('Cannot update past reservations');
    }

    return this.prisma.reservation.update({
      where: { id },
      data: updateReservationDto,
      include: {
        restaurant: true,
        table: true,
      },
    });
  }

  /**
   * Update reservation status (for restaurant staff)
   */
  async updateStatus(
    id: string,
    status: ReservationStatus,
  ): Promise<Reservation> {
    return this.prisma.reservation.update({
      where: { id },
      data: { status },
      include: {
        restaurant: true,
        table: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });
  }

  /**
   * Cancel reservation
   */
  async cancel(id: string, userId: string): Promise<Reservation> {
    const reservation = await this.findOne(id);

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.userId !== userId) {
      throw new BadRequestException('You can only cancel your own reservations');
    }

    // Prevent canceling past reservations
    if (new Date(reservation.reservationTime) < new Date()) {
      throw new BadRequestException('Cannot cancel past reservations');
    }

    return this.prisma.reservation.update({
      where: { id },
      data: { status: 'cancelled' },
    });
  }

  /**
   * Check if a table is available at a specific time
   */
  async isTableAvailable(
    tableId: string,
    time: Date,
    duration: number = 120,
  ): Promise<boolean> {
    const endTime = new Date(time.getTime() + duration * 60000);

    const conflictingReservations = await this.prisma.reservation.count({
      where: {
        tableId,
        status: { in: ['pending', 'confirmed', 'seated'] },
        OR: [
          {
            reservationTime: {
              gte: time,
              lt: endTime,
            },
          },
          {
            // Assuming 2-hour reservations
            reservationTime: {
              gte: new Date(time.getTime() - 120 * 60000),
              lt: time,
            },
          },
        ],
      },
    });

    return conflictingReservations === 0;
  }

  /**
   * Get available time slots for a restaurant
   */
  async getAvailableSlots(
    restaurantId: string,
    date: Date,
    partySize: number,
  ): Promise<Date[]> {
    // Get restaurant operating hours
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    // Generate time slots (e.g., every 30 minutes)
    const slots: Date[] = [];
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const hours = (restaurant as any).operatingHours;

    if (hours && hours[dayOfWeek] && !hours[dayOfWeek].closed) {
      const openTime = hours[dayOfWeek].open;
      const closeTime = hours[dayOfWeek].close;

      // Parse hours and generate slots
      const [openHour, openMinute] = openTime.split(':').map(Number);
      const [closeHour, closeMinute] = closeTime.split(':').map(Number);

      let currentTime = new Date(date);
      currentTime.setHours(openHour, openMinute, 0, 0);

      const endTime = new Date(date);
      endTime.setHours(closeHour, closeMinute, 0, 0);

      while (currentTime < endTime) {
        // Check if any table is available at this time
        const availableTables = await this.findAvailableTablesAtTime(
          restaurantId,
          currentTime,
          partySize,
        );

        if (availableTables.length > 0) {
          slots.push(new Date(currentTime));
        }

        // Next slot (30 minutes later)
        currentTime = new Date(currentTime.getTime() + 30 * 60000);
      }
    }

    return slots;
  }

  /**
   * AI-powered table assignment - finds the best table for a reservation
   */
  private async findBestTable(
    restaurantId: string,
    time: Date,
    partySize: number,
  ) {
    const availableTables = await this.findAvailableTablesAtTime(
      restaurantId,
      time,
      partySize,
    );

    if (availableTables.length === 0) {
      return null;
    }

    // Score tables based on:
    // 1. Exact capacity match (best)
    // 2. Slightly larger capacity (good)
    // 3. Premium features
    const scoredTables = availableTables.map((table) => {
      let score = 0;

      // Perfect capacity match
      if (table.maxCapacity === partySize) {
        score += 10;
      } else if (table.maxCapacity === partySize + 1) {
        score += 8;
      } else if (table.maxCapacity > partySize) {
        score += 5 - (table.maxCapacity - partySize);
      }

      // Prefer non-premium tables for regular bookings
      if (!table.isPremium) {
        score += 3;
      }

      return { table, score };
    });

    // Return table with highest score
    scoredTables.sort((a, b) => b.score - a.score);
    return scoredTables[0].table;
  }

  /**
   * Find available tables at a specific time
   */
  private async findAvailableTablesAtTime(
    restaurantId: string,
    time: Date,
    partySize: number,
  ) {
    // Get tables that can accommodate party size via FloorPlan
    const tables = await this.prisma.table.findMany({
      where: {
        floorPlan: {
          location: {
            restaurantId: restaurantId,
          },
        },
        minCapacity: { lte: partySize },
        capacity: { gte: partySize }, // Note: schema uses 'capacity' not 'maxCapacity'
        isActive: true,
      },
    });

    // Filter out tables with conflicting reservations
    const availableTables = [];
    for (const table of tables) {
      const isAvailable = await this.isTableAvailable(table.id, time);
      if (isAvailable) {
        availableTables.push(table);
      }
    }

    return availableTables;
  }

  /**
   * Get reservation statistics for a restaurant
   */
  async getRestaurantStatistics(restaurantId: string, startDate?: Date, endDate?: Date) {
    const where: Prisma.ReservationWhereInput = { restaurantId };

    if (startDate && endDate) {
      where.reservationTime = {
        gte: startDate,
        lte: endDate,
      };
    }

    const [total, byStatus, avgPartySize] = await Promise.all([
      this.prisma.reservation.count({ where }),
      this.prisma.reservation.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
      }),
      this.prisma.reservation.aggregate({
        where,
        _avg: { partySize: true },
      }),
    ]);

    return {
      total,
      byStatus,
      avgPartySize: avgPartySize._avg.partySize || 0,
    };
  }
}

