import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRestaurantDto, UpdateRestaurantDto } from './dto';
import { Restaurant, RestaurantLocation, Prisma } from '@prisma/client';

@Injectable()
export class RestaurantsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new restaurant
   */
  async create(
    ownerId: string,
    createRestaurantDto: CreateRestaurantDto,
  ): Promise<Restaurant> {
    const { locations, ...restaurantData } = createRestaurantDto;

    // Generate slug from name
    const slug = this.generateSlug(restaurantData.name);

    const restaurant = await this.prisma.restaurant.create({
      data: {
        ...restaurantData,
        slug,
        ownerId,
        // TODO: Fix locations nested creation - will add separately
      },
      include: {
        locations: true,
      },
    });

    return restaurant;
  }

  /**
   * Find all restaurants with filters
   */
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.RestaurantWhereInput;
    orderBy?: Prisma.RestaurantOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params;

    const [restaurants, total] = await Promise.all([
      this.prisma.restaurant.findMany({
        skip,
        take,
        where: {
          ...where,
          deletedAt: null, // Don't show deleted restaurants
        },
        orderBy,
        include: {
          locations: true,
        },
      }),
      this.prisma.restaurant.count({
        where: {
          ...where,
          deletedAt: null,
        },
      }),
    ]);

    return {
      data: restaurants,
      total,
      page: skip ? Math.floor(skip / (take || 10)) + 1 : 1,
      pageSize: take || 10,
    };
  }

  /**
   * Find restaurant by ID
   */
  async findOne(id: string): Promise<Restaurant | null> {
    return this.prisma.restaurant.findUnique({
      where: { id },
      include: {
        locations: true,
        // TODO: Fix staff relation include
        // staff: {
        //   include: {
        //     user: {
        //       select: {
        //         id: true,
        //         email: true,
        //         firstName: true,
        //         lastName: true,
        //         avatarUrl: true,
        //       },
        //     },
        //   },
        // },
        menus: {
          where: { isActive: true },
          include: {
            categories: {
              include: {
                items: {
                  where: { isAvailable: true },
                },
              },
            },
          },
        },
      },
    });
  }

  /**
   * Find restaurant by slug
   */
  async findBySlug(slug: string): Promise<Restaurant | null> {
    return this.prisma.restaurant.findUnique({
      where: { slug },
      include: {
        locations: true,
      },
    });
  }

  /**
   * Update restaurant
   */
  async update(
    id: string,
    ownerId: string,
    updateRestaurantDto: UpdateRestaurantDto,
  ): Promise<Restaurant> {
    // Verify ownership
    await this.verifyOwnership(id, ownerId);

    // Remove locations from update (will handle separately)
    const { locations, ...updateData } = updateRestaurantDto as any;

    const restaurant = await this.prisma.restaurant.update({
      where: { id },
      data: updateData,
      include: {
        locations: true,
      },
    });

    return restaurant;
  }

  /**
   * Delete restaurant (soft delete)
   */
  async remove(id: string, ownerId: string): Promise<Restaurant> {
    // Verify ownership
    await this.verifyOwnership(id, ownerId);

    return this.prisma.restaurant.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  /**
   * Search restaurants by location, cuisine, etc.
   */
  async search(params: {
    query?: string;
    city?: string;
    cuisineTypes?: string[];
    priceRange?: number;
    features?: string[];
    lat?: number;
    lng?: number;
    radius?: number; // km
    skip?: number;
    take?: number;
  }) {
    const {
      query,
      city,
      cuisineTypes,
      priceRange,
      features,
      skip,
      take = 20,
    } = params;

    const where: Prisma.RestaurantWhereInput = {
      deletedAt: null,
      verified: true,
      acceptsReservations: true,
    };

    // Text search
    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    // City filter
    if (city) {
      where.locations = {
        some: {
          city: { equals: city, mode: 'insensitive' },
        },
      };
    }

    // Cuisine types
    if (cuisineTypes && cuisineTypes.length > 0) {
      where.cuisineTypes = {
        hasSome: cuisineTypes,
      };
    }

    // Price range
    if (priceRange) {
      where.priceRange = priceRange;
    }

    // Features
    if (features && features.length > 0) {
      where.features = {
        hasSome: features,
      };
    }

    return this.findAll({
      skip,
      take,
      where,
      orderBy: { averageRating: 'desc' },
    });
  }

  /**
   * Get restaurant statistics
   */
  async getStatistics(restaurantId: string) {
    const [
      restaurant,
      totalReservations,
      completedReservations,
      totalReviews,
      averageRating,
      totalRevenue,
    ] = await Promise.all([
      this.findOne(restaurantId),
      this.prisma.reservation.count({
        where: { restaurantId },
      }),
      this.prisma.reservation.count({
        where: { restaurantId, status: 'completed' },
      }),
      this.prisma.review.count({
        where: { restaurantId },
      }),
      this.prisma.review.aggregate({
        where: { restaurantId },
        _avg: { overallRating: true },
      }),
      this.prisma.order.aggregate({
        where: { 
          restaurantId, 
          status: 'completed' as any // TODO: Fix OrderStatus enum
        },
        _sum: { total: true },
      }),
    ]);

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return {
      totalReservations,
      completedReservations,
      totalReviews,
      averageRating: averageRating._avg.overallRating || 0,
      totalRevenue: totalRevenue._sum.total || 0,
      occupancyRate: completedReservations / (totalReservations || 1),
    };
  }

  /**
   * Update restaurant features configuration
   */
  async updateFeatures(
    restaurantId: string,
    ownerId: string,
    features: Record<string, boolean>,
  ) {
    await this.verifyOwnership(restaurantId, ownerId);

    return this.prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        featuresEnabled: features,
      },
    });
  }

  /**
   * Get trending/popular restaurants
   */
  async getTrending(city?: string, limit: number = 10) {
    const where: Prisma.RestaurantWhereInput = {
      deletedAt: null,
      verified: true,
    };

    if (city) {
      where.locations = {
        some: {
          city: { equals: city, mode: 'insensitive' },
        },
      };
    }

    return this.prisma.restaurant.findMany({
      where,
      orderBy: [
        { averageRating: 'desc' },
        { totalReviews: 'desc' },
      ],
      take: limit,
      include: {
        locations: {
          take: 1,
          where: {
            isPrimary: true,
          },
        },
      },
    });
  }

  /**
   * Helper: Generate URL-friendly slug
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * Helper: Verify restaurant ownership
   */
  private async verifyOwnership(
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
      throw new ForbiddenException('You do not have permission to modify this restaurant');
    }
  }
}

