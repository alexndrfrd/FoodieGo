import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, UpdateOrderDto, AddOrderItemDto } from './dto';
import { Order, OrderStatus, Prisma } from '@prisma/client';
// TODO: Add OrderType to schema

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new order
   */
  async create(userId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    const { restaurantId, tableId, reservationId, items, type, ...orderData } = createOrderDto as any;

    // Validate restaurant exists
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await this.prisma.menuItem.findUnique({
        where: { id: item.menuItemId },
      });

      if (!menuItem) {
        throw new NotFoundException(`Menu item ${item.menuItemId} not found`);
      }

      if (!menuItem.isAvailable) {
        throw new BadRequestException(`Menu item ${menuItem.name} is not available`);
      }

      const itemTotal = Number(menuItem.price) * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: menuItem.price,
        total: itemTotal,
        specialInstructions: item.specialInstructions,
      });
    }

    const tax = subtotal * 0.19; // 19% VAT in Romania
    const total = subtotal + tax;

    // Create order with items
    const order = await this.prisma.order.create({
      data: {
        ...orderData,
        orderType: type ?? 'dine_in',
        userId,
        restaurantId,
        tableId,
        reservationId,
        subtotal,
        tax,
        total,
        status: OrderStatus.pending,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        restaurant: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      } as any,
    });

    // TODO: Send order to kitchen display system
    // TODO: Notify restaurant staff

    return order;
  }

  /**
   * Find all orders with filters
   */
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.OrderWhereInput;
    orderBy?: Prisma.OrderOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        skip,
        take,
        where,
        orderBy,
        include: {
          items: {
            include: {
              menuItem: true,
            },
          },
          restaurant: true,
          table: true,
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        } as any,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      total,
      page: skip ? Math.floor(skip / (take || 10)) + 1 : 1,
      pageSize: take || 10,
    };
  }

  /**
   * Get user's orders
   */
  async findByUser(userId: string, status?: OrderStatus) {
    return this.prisma.order.findMany({
      where: {
        userId,
        ...(status && { status }),
      },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        restaurant: true,
      } as any,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get restaurant's orders
   */
  async findByRestaurant(restaurantId: string, date?: Date, status?: OrderStatus) {
    const where: Prisma.OrderWhereInput = {
      restaurantId,
    };

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      where.createdAt = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    if (status) {
      where.status = status;
    }

    return this.prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      } as any,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get order by ID
   */
  async findOne(id: string): Promise<Order | null> {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        restaurant: true,
        table: true,
        reservation: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      } as any,
    });
  }

  /**
   * Update order
   */
  async update(
    id: string,
    userId: string,
    updateOrderDto: UpdateOrderDto,
  ): Promise<Order> {
    const order = await this.findOne(id);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Only allow user to update their own order
    if (order.userId !== userId) {
      throw new ForbiddenException('You can only update your own orders');
    }

    // Prevent updating completed/cancelled orders
    if (['served', 'cancelled'].includes(order.status as any)) {
      throw new BadRequestException('Cannot update completed or cancelled orders');
    }

    const { restaurantId: _r, userId: _u, items: _items, ...safeUpdate } = updateOrderDto as any;
    return this.prisma.order.update({
      where: { id },
      data: safeUpdate,
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
      } as any,
    });
  }

  /**
   * Update order status (for restaurant staff/kitchen)
   */
  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.findOne(id);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Update status
    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { 
        status,
        ...((status as string) === 'served' && { completedAt: new Date() }),
      },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      } as any,
    });

    // TODO: Send notification to user
    // TODO: Update kitchen display system

    return updatedOrder;
  }

  /**
   * Add items to existing order
   */
  async addItems(orderId: string, userId: string, items: AddOrderItemDto[]) {
    const order = await this.findOne(orderId);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('You can only modify your own orders');
    }

    if (['served', 'cancelled'].includes(order.status as any)) {
      throw new BadRequestException('Cannot add items to completed or cancelled orders');
    }

    // Calculate new items totals
    let additionalSubtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await this.prisma.menuItem.findUnique({
        where: { id: item.menuItemId },
      });

      if (!menuItem) {
        throw new NotFoundException(`Menu item ${item.menuItemId} not found`);
      }

      if (!menuItem.isAvailable) {
        throw new BadRequestException(`Menu item ${menuItem.name} is not available`);
      }

      const itemTotal = Number(menuItem.price) * item.quantity;
      additionalSubtotal += itemTotal;

      orderItems.push({
        orderId,
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: menuItem.price,
        total: itemTotal,
        specialInstructions: item.specialInstructions,
      });
    }

    // Create new order items
    await (this.prisma as any).orderItem.createMany({
      data: orderItems,
    });

    // Update order totals
    const newSubtotal = Number(order.subtotal) + additionalSubtotal;
    const newTax = newSubtotal * 0.19;
    const newTotal = newSubtotal + newTax;

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        subtotal: newSubtotal,
        tax: newTax,
        total: newTotal,
      },
      // TODO: Add OrderItem model to schema
      // include: {
      //   items: {
      //     include: {
      //       menuItem: true,
      //     },
      //   },
      // },
    });
  }

  /**
   * Cancel order
   */
  async cancel(id: string, userId: string): Promise<Order> {
    const order = await this.findOne(id);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own orders');
    }

    if (['completed', 'cancelled'].includes(order.status)) {
      throw new BadRequestException('Cannot cancel completed or cancelled orders');
    }

    return this.prisma.order.update({
      where: { id },
      data: { status: 'cancelled' },
    });
  }

  /**
   * Get order statistics for a restaurant
   */
  async getRestaurantStatistics(
    restaurantId: string,
    startDate?: Date,
    endDate?: Date,
  ) {
    const where: Prisma.OrderWhereInput = { 
      restaurantId,
      status: OrderStatus.served,
    };

    if (startDate && endDate) {
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    const [totalOrders, revenue, avgOrderValue, ordersByType] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.aggregate({
        where,
        _sum: { total: true },
      }),
      this.prisma.order.aggregate({
        where,
        _avg: { total: true },
      }),
      // @ts-ignore - Prisma groupBy type issue
      this.prisma.order.groupBy({
        by: ['orderType'],
        where,
        _count: { id: true },
        _sum: { total: true },
      }) as any,
    ]);

    return {
      totalOrders,
      totalRevenue: revenue._sum.total || 0,
      avgOrderValue: avgOrderValue._avg.total || 0,
      ordersByType,
    };
  }

  /**
   * Get popular menu items for a restaurant
   */
  async getPopularItems(restaurantId: string, limit: number = 10) {
    // @ts-ignore - Prisma type issue with orderItem model
    const popularItems = await (this.prisma as any).orderItem.groupBy({
      by: ['menuItemId'],
      where: {
        order: {
          restaurantId,
          status: OrderStatus.served,
        },
      },
      _sum: {
        quantity: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: limit,
    });

    // Fetch menu item details
    const items = await Promise.all(
      popularItems.map(async (item) => {
        const menuItem = await this.prisma.menuItem.findUnique({
          where: { id: item.menuItemId },
        });
        return {
          menuItem,
          totalOrdered: item._sum.quantity,
          orderCount: item._count.id,
        };
      }),
    );

    return items;
  }
}

