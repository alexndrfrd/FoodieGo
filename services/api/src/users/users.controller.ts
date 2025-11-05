import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  Post,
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
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  async getProfile(@CurrentUser() user: User) {
    return this.usersService.findOne(user.id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  async updateProfile(
    @CurrentUser() user: User,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(user.id, updateUserDto);
  }

  @Delete('me')
  @ApiOperation({ summary: 'Delete current user account' })
  @ApiResponse({ status: 200, description: 'Account deleted successfully' })
  async deleteAccount(@CurrentUser() user: User) {
    return this.usersService.remove(user.id);
  }

  @Get('me/statistics')
  @ApiOperation({ summary: 'Get user statistics and gamification data' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getStatistics(@CurrentUser() user: User) {
    return this.usersService.getStatistics(user.id);
  }

  @Get('me/activity')
  @ApiOperation({ summary: 'Get user recent activity' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Activity retrieved' })
  async getActivity(
    @CurrentUser() user: User,
    @Query('limit') limit?: number,
  ) {
    return this.usersService.getActivity(user.id, limit);
  }

  @Get('me/achievements')
  @ApiOperation({ summary: 'Get user achievements' })
  @ApiResponse({ status: 200, description: 'Achievements retrieved' })
  async getAchievements(@CurrentUser() user: User) {
    return this.usersService.getAchievements(user.id);
  }

  @Get('me/challenges')
  @ApiOperation({ summary: 'Get user active challenges' })
  @ApiResponse({ status: 200, description: 'Challenges retrieved' })
  async getActiveChallenges(@CurrentUser() user: User) {
    return this.usersService.getActiveChallenges(user.id);
  }

  @Post('follow/:userId')
  @ApiOperation({ summary: 'Follow another user' })
  @ApiResponse({ status: 201, description: 'User followed successfully' })
  async followUser(
    @CurrentUser() user: User,
    @Param('userId') followingId: string,
  ) {
    return this.usersService.followUser(user.id, followingId);
  }

  @Delete('follow/:userId')
  @ApiOperation({ summary: 'Unfollow a user' })
  @ApiResponse({ status: 200, description: 'User unfollowed successfully' })
  async unfollowUser(
    @CurrentUser() user: User,
    @Param('userId') followingId: string,
  ) {
    return this.usersService.unfollowUser(user.id, followingId);
  }

  @Get('me/followers')
  @ApiOperation({ summary: 'Get user followers' })
  @ApiResponse({ status: 200, description: 'Followers retrieved' })
  async getFollowers(@CurrentUser() user: User) {
    return this.usersService.getFollowers(user.id);
  }

  @Get('me/following')
  @ApiOperation({ summary: 'Get users that current user is following' })
  @ApiResponse({ status: 200, description: 'Following list retrieved' })
  async getFollowing(@CurrentUser() user: User) {
    return this.usersService.getFollowing(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user profile by ID' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}

