import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Find user by ID
   */
  async findOne(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        oauthAccounts: true,
      },
    });
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Update user profile
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id },
      data: updateUserDto,
    });
  }

  /**
   * Delete user (soft delete)
   */
  async remove(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  /**
   * Get user statistics (gamification)
   */
  async getStatistics(userId: string) {
    const [user, reservationCount, achievementCount, challengeCount] = await Promise.all([
      this.findOne(userId),
      this.prisma.reservation.count({
        where: { userId, status: 'completed' },
      }),
      this.prisma.userAchievement.count({
        where: { userId, completed: true },
      }),
      this.prisma.userChallenge.count({
        where: { userId, completed: true },
      }),
    ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      totalReservations: reservationCount,
      completedAchievements: achievementCount,
      completedChallenges: challengeCount,
      totalPoints: user.totalPoints,
      currentTier: user.currentTier,
    };
  }

  /**
   * Get user's recent activity
   */
  async getActivity(userId: string, limit: number = 10) {
    const [reservations, reviews, posts] = await Promise.all([
      this.prisma.reservation.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          restaurant: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
            },
          },
        },
      }),
      this.prisma.review.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          restaurant: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
            },
          },
        },
      }),
      this.prisma.post.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
    ]);

    return {
      reservations,
      reviews,
      posts,
    };
  }

  /**
   * Get user's achievements
   */
  async getAchievements(userId: string) {
    return this.prisma.userAchievement.findMany({
      where: { userId },
      include: {
        achievement: true,
      },
      orderBy: { completedAt: 'desc' },
    });
  }

  /**
   * Get user's active challenges
   */
  async getActiveChallenges(userId: string) {
    return this.prisma.userChallenge.findMany({
      where: {
        userId,
        completed: false,
      },
      include: {
        challenge: true,
      },
      orderBy: { startedAt: 'desc' },
    });
  }

  /**
   * Follow another user
   */
  async followUser(followerId: string, followingId: string) {
    return this.prisma.userFollow.create({
      data: {
        followerId,
        followingId,
      },
    });
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(followerId: string, followingId: string) {
    return this.prisma.userFollow.deleteMany({
      where: {
        followerId,
        followingId,
      },
    });
  }

  /**
   * Get user's followers
   */
  async getFollowers(userId: string) {
    return this.prisma.userFollow.findMany({
      where: { followingId: userId },
      include: {
        follower: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            totalPoints: true,
            currentTier: true,
          },
        },
      },
    });
  }

  /**
   * Get users that this user is following
   */
  async getFollowing(userId: string) {
    return this.prisma.userFollow.findMany({
      where: { followerId: userId },
      include: {
        following: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            totalPoints: true,
            currentTier: true,
          },
        },
      },
    });
  }
}

