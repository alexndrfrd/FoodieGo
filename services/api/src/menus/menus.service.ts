import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateMenuDto,
  UpdateMenuDto,
  CreateMenuCategoryDto,
  UpdateMenuCategoryDto,
  CreateMenuItemDto,
  UpdateMenuItemDto,
} from './dto';
import { Menu, MenuCategory, MenuItem } from '@prisma/client';

@Injectable()
export class MenusService {
  constructor(private prisma: PrismaService) {}

  // ==================== MENUS ====================

  /**
   * Create a new menu for a restaurant
   */
  async createMenu(
    restaurantId: string,
    ownerId: string,
    createMenuDto: CreateMenuDto,
  ): Promise<Menu> {
    // Verify restaurant ownership
    await this.verifyRestaurantOwnership(restaurantId, ownerId);

    return this.prisma.menu.create({
      data: {
        ...createMenuDto,
        restaurantId,
      },
      include: {
        categories: {
          include: {
            items: true,
          },
        },
      },
    });
  }

  /**
   * Get all menus for a restaurant
   */
  async findMenusByRestaurant(restaurantId: string) {
    return this.prisma.menu.findMany({
      where: { restaurantId },
      include: {
        categories: {
          orderBy: { displayOrder: 'asc' },
          include: {
            items: {
              orderBy: { displayOrder: 'asc' },
            },
          },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });
  }

  /**
   * Get a single menu by ID
   */
  async findMenuById(id: string): Promise<Menu | null> {
    return this.prisma.menu.findUnique({
      where: { id },
      include: {
        categories: {
          orderBy: { displayOrder: 'asc' },
          include: {
            items: {
              orderBy: { displayOrder: 'asc' },
            },
          },
        },
      },
    });
  }

  /**
   * Update a menu
   */
  async updateMenu(
    id: string,
    ownerId: string,
    updateMenuDto: UpdateMenuDto,
  ): Promise<Menu> {
    const menu = await this.findMenuById(id);
    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    await this.verifyRestaurantOwnership(menu.restaurantId, ownerId);

    return this.prisma.menu.update({
      where: { id },
      data: updateMenuDto,
    });
  }

  /**
   * Delete a menu
   */
  async deleteMenu(id: string, ownerId: string): Promise<Menu> {
    const menu = await this.findMenuById(id);
    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    await this.verifyRestaurantOwnership(menu.restaurantId, ownerId);

    return this.prisma.menu.delete({
      where: { id },
    });
  }

  // ==================== MENU CATEGORIES ====================

  /**
   * Create a new menu category
   */
  async createCategory(
    menuId: string,
    ownerId: string,
    createCategoryDto: CreateMenuCategoryDto,
  ): Promise<MenuCategory> {
    const menu = await this.findMenuById(menuId);
    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    await this.verifyRestaurantOwnership(menu.restaurantId, ownerId);

    return this.prisma.menuCategory.create({
      data: {
        ...createCategoryDto,
        menuId,
      },
      include: {
        items: true,
      },
    });
  }

  /**
   * Get all categories for a menu
   */
  async findCategoriesByMenu(menuId: string) {
    return this.prisma.menuCategory.findMany({
      where: { menuId },
      include: {
        items: {
          orderBy: { displayOrder: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });
  }

  /**
   * Update a category
   */
  async updateCategory(
    id: string,
    ownerId: string,
    updateCategoryDto: UpdateMenuCategoryDto,
  ): Promise<MenuCategory> {
    const category = await this.prisma.menuCategory.findUnique({
      where: { id },
      include: { menu: true },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.verifyRestaurantOwnership(category.menu.restaurantId, ownerId);

    return this.prisma.menuCategory.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  /**
   * Delete a category
   */
  async deleteCategory(id: string, ownerId: string): Promise<MenuCategory> {
    const category = await this.prisma.menuCategory.findUnique({
      where: { id },
      include: { menu: true },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.verifyRestaurantOwnership(category.menu.restaurantId, ownerId);

    return this.prisma.menuCategory.delete({
      where: { id },
    });
  }

  // ==================== MENU ITEMS ====================

  /**
   * Create a new menu item
   */
  async createItem(
    categoryId: string,
    ownerId: string,
    createItemDto: CreateMenuItemDto,
  ): Promise<MenuItem> {
    const category = await this.prisma.menuCategory.findUnique({
      where: { id: categoryId },
      include: { menu: true },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.verifyRestaurantOwnership(category.menu.restaurantId, ownerId);

    const {
      name,
      description,
      price,
      imageUrl,
      isAvailable,
      displayOrder,
      calories,
      preparationTime,
    } = createItemDto as any;

    const data: any = {
      name,
      description,
      price,
      imageUrl,
      isAvailable,
      displayOrder,
      calories,
      restaurantId: category.menu.restaurantId,
      category: { connect: { id: categoryId } },
    };
    if (typeof preparationTime === 'string') {
      const parsed = parseInt(preparationTime, 10);
      if (!isNaN(parsed)) data.preparationTime = parsed;
    }

    return this.prisma.menuItem.create({ data });
  }

  /**
   * Get all items for a category
   */
  async findItemsByCategory(categoryId: string) {
    return this.prisma.menuItem.findMany({
      where: { categoryId },
      orderBy: { displayOrder: 'asc' },
    });
  }

  /**
   * Get a single menu item by ID
   */
  async findItemById(id: string): Promise<MenuItem | null> {
    return this.prisma.menuItem.findUnique({
      where: { id },
      include: {
        category: {
          include: {
            menu: true,
          },
        },
      },
    });
  }

  /**
   * Update a menu item
   */
  async updateItem(
    id: string,
    ownerId: string,
    updateItemDto: UpdateMenuItemDto,
  ): Promise<MenuItem> {
    const item = await this.prisma.menuItem.findUnique({
      where: { id },
      include: {
        category: {
          include: {
            menu: true,
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException('Menu item not found');
    }

    await this.verifyRestaurantOwnership((item as any).category.menu.restaurantId, ownerId);

    const data: any = { ...updateItemDto };
    if (typeof (data.preparationTime as any) === 'string') {
      const parsed = parseInt(data.preparationTime as any, 10);
      if (!isNaN(parsed)) data.preparationTime = parsed;
    }

    return this.prisma.menuItem.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete a menu item
   */
  async deleteItem(id: string, ownerId: string): Promise<MenuItem> {
    const item = await this.prisma.menuItem.findUnique({
      where: { id },
      include: {
        category: {
          include: {
            menu: true,
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException('Menu item not found');
    }

    await this.verifyRestaurantOwnership((item as any).category.menu.restaurantId, ownerId);

    return this.prisma.menuItem.delete({
      where: { id },
    });
  }

  /**
   * Toggle item availability
   */
  async toggleItemAvailability(
    id: string,
    ownerId: string,
  ): Promise<MenuItem> {
    const item = await this.findItemById(id);
    if (!item) {
      throw new NotFoundException('Menu item not found');
    }

    await this.verifyRestaurantOwnership((item as any).category.menu.restaurantId, ownerId);

    return this.prisma.menuItem.update({
      where: { id },
      data: {
        isAvailable: !item.isAvailable,
      },
    });
  }

  /**
   * Search menu items
   */
  async searchItems(restaurantId: string, query: string) {
    return this.prisma.menuItem.findMany({
      where: {
        category: {
          menu: {
            restaurantId,
          },
        },
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: {
        category: {
          include: {
            menu: true,
          },
        },
      },
    });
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

