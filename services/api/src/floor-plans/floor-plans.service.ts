import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFloorPlanDto, UpdateFloorPlanDto, CreateTableDto, UpdateTableDto } from './dto';
import { FloorPlan, Table, TableStatus, OrderStatus } from '@prisma/client';

@Injectable()
export class FloorPlansService {
  constructor(private prisma: PrismaService) {}

  // ==================== FLOOR PLANS ====================

  /**
   * Create a new floor plan for a restaurant
   */
  async createFloorPlan(
    restaurantId: string,
    ownerId: string,
    createFloorPlanDto: CreateFloorPlanDto,
  ): Promise<FloorPlan> {
    // Verify restaurant ownership
    await this.verifyRestaurantOwnership(restaurantId, ownerId);

    // Attach to the restaurant's primary location
    const location = await this.prisma.restaurantLocation.findFirst({
      where: { restaurantId },
      orderBy: { isPrimary: 'desc' },
    });

    if (!location) {
      throw new NotFoundException('No location found for restaurant');
    }

    const { canvasWidth, canvasHeight, backgroundImageUrl, description, name } = createFloorPlanDto as any;

    return this.prisma.floorPlan.create({
      data: {
        name,
        width: canvasWidth ?? 1000,
        height: canvasHeight ?? 800,
        backgroundImageUrl,
        objects: '[]',
        location: { connect: { id: location.id } },
      },
      include: { tables: true },
    });
  }

  /**
   * Get all floor plans for a restaurant
   */
  async findFloorPlansByRestaurant(restaurantId: string) {
    return this.prisma.floorPlan.findMany({
      where: { location: { restaurantId } },
      include: { tables: { orderBy: { tableNumber: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Get a single floor plan by ID
   */
  async findFloorPlanById(id: string): Promise<FloorPlan | null> {
    return this.prisma.floorPlan.findUnique({
      where: { id },
      include: {
        tables: {
          orderBy: { tableNumber: 'asc' },
        },
      },
    });
  }

  /**
   * Update a floor plan
   */
  async updateFloorPlan(
    id: string,
    ownerId: string,
    updateFloorPlanDto: UpdateFloorPlanDto,
  ): Promise<FloorPlan> {
    const floorPlan = await this.findFloorPlanById(id);
    if (!floorPlan) {
      throw new NotFoundException('Floor plan not found');
    }

    const loc = await this.prisma.floorPlan.findUnique({
      where: { id },
      include: { location: true },
    });
    await this.verifyRestaurantOwnership(loc.location.restaurantId, ownerId);

    return this.prisma.floorPlan.update({
      where: { id },
      data: updateFloorPlanDto,
      include: {
        tables: true,
      },
    });
  }

  /**
   * Delete a floor plan
   */
  async deleteFloorPlan(id: string, ownerId: string): Promise<FloorPlan> {
    const floorPlan = await this.findFloorPlanById(id);
    if (!floorPlan) {
      throw new NotFoundException('Floor plan not found');
    }

    const fl = await this.prisma.floorPlan.findUnique({ where: { id }, include: { location: true } });
    await this.verifyRestaurantOwnership(fl.location.restaurantId, ownerId);

    return this.prisma.floorPlan.delete({
      where: { id },
    });
  }

  // ==================== TABLES ====================

  /**
   * Create a new table
   */
  async createTable(
    floorPlanId: string,
    ownerId: string,
    createTableDto: CreateTableDto,
  ): Promise<Table> {
    const floorPlan = await this.findFloorPlanById(floorPlanId);
    if (!floorPlan) {
      throw new NotFoundException('Floor plan not found');
    }

    const ownerLoc = await this.prisma.floorPlan.findUnique({ where: { id: floorPlanId }, include: { location: true } });
    await this.verifyRestaurantOwnership(ownerLoc.location.restaurantId, ownerId);

    const {
      positionX,
      positionY,
      maxCapacity,
      ...rest
    } = (createTableDto as any) || {};

    return this.prisma.table.create({
      data: {
        ...rest,
        x: positionX ?? rest.x ?? 0,
        y: positionY ?? rest.y ?? 0,
        capacity: rest.capacity ?? maxCapacity ?? rest.maxCapacity ?? rest.capacity ?? 2,
        floorPlan: { connect: { id: floorPlanId } },
      },
    });
  }

  /**
   * Get all tables for a floor plan
   */
  async findTablesByFloorPlan(floorPlanId: string) {
    return this.prisma.table.findMany({
      where: { floorPlanId },
      orderBy: { tableNumber: 'asc' },
    });
  }

  /**
   * Get all tables for a restaurant
   */
  async findTablesByRestaurant(restaurantId: string) {
    return this.prisma.table.findMany({
      where: { floorPlan: { location: { restaurantId } } },
      include: { floorPlan: true },
      orderBy: { tableNumber: 'asc' },
    });
  }

  /**
   * Get a single table by ID
   */
  async findTableById(id: string): Promise<Table | null> {
    return this.prisma.table.findUnique({
      where: { id },
      include: {
        floorPlan: true,
      },
    });
  }

  /**
   * Update a table
   */
  async updateTable(
    id: string,
    ownerId: string,
    updateTableDto: UpdateTableDto,
  ): Promise<Table> {
    const table = await this.findTableById(id);
    if (!table) {
      throw new NotFoundException('Table not found');
    }

    const tbl = await this.prisma.table.findUnique({ where: { id }, include: { floorPlan: { include: { location: true } } } });
    await this.verifyRestaurantOwnership(tbl.floorPlan.location.restaurantId, ownerId);

    const mappedUpdate: any = { ...updateTableDto };
    if (mappedUpdate.positionX !== undefined) { mappedUpdate.x = mappedUpdate.positionX; delete mappedUpdate.positionX; }
    if (mappedUpdate.positionY !== undefined) { mappedUpdate.y = mappedUpdate.positionY; delete mappedUpdate.positionY; }
    if (mappedUpdate.maxCapacity !== undefined) { mappedUpdate.capacity = mappedUpdate.maxCapacity; delete mappedUpdate.maxCapacity; }
    return this.prisma.table.update({ where: { id }, data: mappedUpdate });
  }

  /**
   * Delete a table
   */
  async deleteTable(id: string, ownerId: string): Promise<Table> {
    const table = await this.findTableById(id);
    if (!table) {
      throw new NotFoundException('Table not found');
    }

    const t2 = await this.prisma.table.findUnique({ where: { id }, include: { floorPlan: { include: { location: true } } } });
    await this.verifyRestaurantOwnership(t2.floorPlan.location.restaurantId, ownerId);

    return this.prisma.table.delete({
      where: { id },
    });
  }

  /**
   * Update table position (for drag & drop in editor)
   */
  async updateTablePosition(
    id: string,
    ownerId: string,
    x: number,
    y: number,
  ): Promise<Table> {
    const table = await this.findTableById(id);
    if (!table) {
      throw new NotFoundException('Table not found');
    }

    const ownerCtx = await this.prisma.table.findUnique({ where: { id }, include: { floorPlan: { include: { location: true } } } });
    await this.verifyRestaurantOwnership(ownerCtx.floorPlan.location.restaurantId, ownerId);

    return this.prisma.table.update({
      where: { id },
      data: { x, y },
    });
  }

  /**
   * Update table status
   */
  async updateTableStatus(id: string, status: TableStatus): Promise<Table> {
    return this.prisma.table.update({ where: { id }, data: { status } });
  }

  /**
   * Get available tables for a specific date/time and party size
   */
  async findAvailableTables(params: {
    restaurantId: string;
    date: Date;
    partySize: number;
    duration?: number; // minutes
  }) {
    const { restaurantId, date, partySize, duration = 120 } = params;

    // Get all tables that can accommodate the party size
    const tables = await this.prisma.table.findMany({
      where: {
        floorPlan: { location: { restaurantId } },
        minCapacity: { lte: partySize },
        capacity: { gte: partySize },
        isActive: true,
      },
      include: { floorPlan: true },
    });

    // Check which tables have no conflicting reservations
    const endTime = new Date(date.getTime() + duration * 60000);

    const availableTables = [];
    for (const table of tables) {
      const conflictingReservations = await this.prisma.reservation.count({
        where: {
          tableId: table.id,
          status: { in: ['pending', 'confirmed', 'seated'] },
          OR: [
            {
              // Reservation starts during our time slot
              reservationTime: {
                gte: date,
                lt: endTime,
              },
            },
            {
              // Reservation ends during our time slot
              reservationTime: {
                lte: date,
              },
              // Note: We'd need to calculate end time based on duration
              // For now, we'll assume 2 hour default reservations
            },
          ],
        },
      });

      if (conflictingReservations === 0) {
        availableTables.push(table);
      }
    }

    return availableTables;
  }

  /**
   * Get table statistics (occupancy, reservations, revenue)
   */
  async getTableStatistics(tableId: string) {
    const table = await this.findTableById(tableId);
    if (!table) {
      throw new NotFoundException('Table not found');
    }

    const [totalReservations, completedReservations, totalRevenue] = await Promise.all([
      this.prisma.reservation.count({
        where: { tableId },
      }),
      this.prisma.reservation.count({ where: { tableId, status: 'completed' as any } }),
      this.prisma.order.aggregate({ where: { reservation: { tableId }, status: OrderStatus.served }, _sum: { total: true } }),
    ]);

    return {
      table,
      totalReservations,
      completedReservations,
      totalRevenue: totalRevenue._sum.total || 0,
      occupancyRate: completedReservations / (totalReservations || 1),
    };
  }

  // ==================== HELPERS ====================

  /**
   * Verify restaurant ownership
   */
  private async verifyRestaurantOwnership(
    restaurantId: string,
    ownerId: string,
  ): Promise<void> {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { ownerId: true },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (restaurant.ownerId !== ownerId) {
      throw new ForbiddenException(
        'You do not have permission to modify this restaurant',
      );
    }
  }
}

