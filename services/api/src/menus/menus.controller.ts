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
} from '@nestjs/swagger';
import { MenusService } from './menus.service';
import {
  CreateMenuDto,
  UpdateMenuDto,
  CreateMenuCategoryDto,
  UpdateMenuCategoryDto,
  CreateMenuItemDto,
  UpdateMenuItemDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User, UserRole } from '@prisma/client';

@ApiTags('menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  // ==================== MENUS ====================

  @Post('restaurant/:restaurantId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a menu for a restaurant' })
  @ApiResponse({ status: 201, description: 'Menu created successfully' })
  async createMenu(
    @Param('restaurantId') restaurantId: string,
    @CurrentUser() user: User,
    @Body() createMenuDto: CreateMenuDto,
  ) {
    return this.menusService.createMenu(restaurantId, user.id, createMenuDto);
  }

  @Get('restaurant/:restaurantId')
  @Public()
  @ApiOperation({ summary: 'Get all menus for a restaurant' })
  @ApiResponse({ status: 200, description: 'Menus retrieved successfully' })
  async findMenusByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.menusService.findMenusByRestaurant(restaurantId);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get menu by ID' })
  @ApiResponse({ status: 200, description: 'Menu retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async findMenuById(@Param('id') id: string) {
    return this.menusService.findMenuById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update menu' })
  @ApiResponse({ status: 200, description: 'Menu updated successfully' })
  async updateMenu(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateMenuDto: UpdateMenuDto,
  ) {
    return this.menusService.updateMenu(id, user.id, updateMenuDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete menu' })
  @ApiResponse({ status: 200, description: 'Menu deleted successfully' })
  async deleteMenu(@Param('id') id: string, @CurrentUser() user: User) {
    return this.menusService.deleteMenu(id, user.id);
  }

  // ==================== CATEGORIES ====================

  @Post(':menuId/categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a menu category' })
  @ApiResponse({ status: 201, description: 'Category created successfully' })
  async createCategory(
    @Param('menuId') menuId: string,
    @CurrentUser() user: User,
    @Body() createCategoryDto: CreateMenuCategoryDto,
  ) {
    return this.menusService.createCategory(menuId, user.id, createCategoryDto);
  }

  @Get(':menuId/categories')
  @Public()
  @ApiOperation({ summary: 'Get all categories for a menu' })
  @ApiResponse({ status: 200, description: 'Categories retrieved successfully' })
  async findCategoriesByMenu(@Param('menuId') menuId: string) {
    return this.menusService.findCategoriesByMenu(menuId);
  }

  @Patch('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update category' })
  @ApiResponse({ status: 200, description: 'Category updated successfully' })
  async updateCategory(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateCategoryDto: UpdateMenuCategoryDto,
  ) {
    return this.menusService.updateCategory(id, user.id, updateCategoryDto);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete category' })
  @ApiResponse({ status: 200, description: 'Category deleted successfully' })
  async deleteCategory(@Param('id') id: string, @CurrentUser() user: User) {
    return this.menusService.deleteCategory(id, user.id);
  }

  // ==================== ITEMS ====================

  @Post('categories/:categoryId/items')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a menu item' })
  @ApiResponse({ status: 201, description: 'Item created successfully' })
  async createItem(
    @Param('categoryId') categoryId: string,
    @CurrentUser() user: User,
    @Body() createItemDto: CreateMenuItemDto,
  ) {
    return this.menusService.createItem(categoryId, user.id, createItemDto);
  }

  @Get('categories/:categoryId/items')
  @Public()
  @ApiOperation({ summary: 'Get all items for a category' })
  @ApiResponse({ status: 200, description: 'Items retrieved successfully' })
  async findItemsByCategory(@Param('categoryId') categoryId: string) {
    return this.menusService.findItemsByCategory(categoryId);
  }

  @Get('items/:id')
  @Public()
  @ApiOperation({ summary: 'Get menu item by ID' })
  @ApiResponse({ status: 200, description: 'Item retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async findItemById(@Param('id') id: string) {
    return this.menusService.findItemById(id);
  }

  @Patch('items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update menu item' })
  @ApiResponse({ status: 200, description: 'Item updated successfully' })
  async updateItem(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateItemDto: UpdateMenuItemDto,
  ) {
    return this.menusService.updateItem(id, user.id, updateItemDto);
  }

  @Patch('items/:id/toggle-availability')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle item availability' })
  @ApiResponse({ status: 200, description: 'Availability toggled successfully' })
  async toggleItemAvailability(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.menusService.toggleItemAvailability(id, user.id);
  }

  @Delete('items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.restaurant_owner, UserRole.admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete menu item' })
  @ApiResponse({ status: 200, description: 'Item deleted successfully' })
  async deleteItem(@Param('id') id: string, @CurrentUser() user: User) {
    return this.menusService.deleteItem(id, user.id);
  }

  @Get('restaurant/:restaurantId/search')
  @Public()
  @ApiOperation({ summary: 'Search menu items' })
  @ApiResponse({ status: 200, description: 'Search results' })
  async searchItems(
    @Param('restaurantId') restaurantId: string,
    @Query('q') query: string,
  ) {
    return this.menusService.searchItems(restaurantId, query);
  }
}

