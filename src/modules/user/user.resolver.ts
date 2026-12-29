import { Resolver, Query, ObjectType, Field, Int } from '@nestjs/graphql';
import { UserService } from './user.service';
import { CurrentUser } from '../auth/current-user.decorator';

interface AuthUser {
  email: string;
  name?: string;
  image?: string;
}

@ObjectType()
export class UsageLimits {
  @Field(() => Int) nicheSearches: number;
  @Field(() => Int) hookGenerations: number;
}

@ObjectType()
export class MyUsage {
  @Field(() => Int) nicheSearches: number;
  @Field(() => Int) hookGenerations: number;
  @Field(() => Int) nicheSearchesLimit: number;
  @Field(() => Int) hookGenerationsLimit: number;
  @Field(() => Int) nicheSearchesRemaining: number;
  @Field(() => Int) hookGenerationsRemaining: number;
  @Field() plan: string;
  @Field() resetAt: string;
}

@Resolver()
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => MyUsage, { description: 'Get current user usage stats' })
  async myUsage(@CurrentUser() user: AuthUser): Promise<MyUsage> {
    await this.userService.findOrCreate(user.email, user.name, user.image);
    const usage = await this.userService.getUsage(user.email);
    return {
      nicheSearches: usage.nicheSearches,
      hookGenerations: usage.hookGenerations,
      nicheSearchesLimit: usage.limits.nicheSearches,
      hookGenerationsLimit: usage.limits.hookGenerations,
      nicheSearchesRemaining: Math.max(0, usage.limits.nicheSearches - usage.nicheSearches),
      hookGenerationsRemaining: Math.max(0, usage.limits.hookGenerations - usage.hookGenerations),
      plan: usage.plan,
      resetAt: usage.resetAt,
    };
  }
}
