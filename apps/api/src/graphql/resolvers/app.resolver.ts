import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAuthGuard } from '../guards/gql-auth.guard';
import { UsersService } from '../../users/users.service';
import { ThreadsService } from '../../threads/threads.service';
import { SearchService } from '../../search/search.service';
import { AuthService } from '../../auth/auth.service';
import {
  UserType,
  EmailThreadType,
  ThreadConnectionType,
  AuthPayloadType,
  RegisterInputType,
  LoginInputType,
  PaginationInputType,
  ThreadFilterInputType,
} from '../types/graphql.types';

interface GqlContext {
  req: { user?: { sub: string } };
}

@Resolver(() => UserType)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => UserType)
  @UseGuards(GqlAuthGuard)
  async me(@Context() ctx: GqlContext): Promise<UserType> {
    return this.usersService.getProfile(ctx.req.user!.sub) as Promise<UserType>;
  }
}

@Resolver(() => EmailThreadType)
export class ThreadsResolver {
  constructor(private readonly threadsService: ThreadsService) {}

  @Query(() => ThreadConnectionType)
  @UseGuards(GqlAuthGuard)
  async threads(
    @Context() ctx: GqlContext,
    @Args('filter', { nullable: true }) filter?: ThreadFilterInputType,
    @Args('pagination', { nullable: true }) pagination?: PaginationInputType,
  ): Promise<ThreadConnectionType> {
    const result = await this.threadsService.findAll(
      ctx.req.user!.sub,
      filter || {},
      pagination?.page || 1,
      pagination?.limit || 25,
    );
    return {
      edges: result.data as EmailThreadType[],
      pageInfo: result.meta,
    };
  }

  @Query(() => EmailThreadType)
  @UseGuards(GqlAuthGuard)
  async thread(
    @Context() ctx: GqlContext,
    @Args('id') id: string,
  ): Promise<EmailThreadType> {
    return this.threadsService.findOne(ctx.req.user!.sub, id) as Promise<EmailThreadType>;
  }
}

@Resolver()
export class SearchResolver {
  constructor(private readonly searchService: SearchService) {}

  @Query(() => String)
  @UseGuards(GqlAuthGuard)
  async search(
    @Context() ctx: GqlContext,
    @Args('input') input: { query: string; page?: number; limit?: number },
  ): Promise<string> {
    const result = await this.searchService.search(ctx.req.user!.sub, {
      query: input.query,
      page: input.page ?? 1,
      limit: input.limit ?? 25,
    });
    return JSON.stringify(result);
  }
}

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthPayloadType)
  async register(@Args('input') input: RegisterInputType): Promise<AuthPayloadType> {
    return this.authService.register(input) as Promise<AuthPayloadType>;
  }

  @Mutation(() => AuthPayloadType)
  async login(@Args('input') input: LoginInputType): Promise<AuthPayloadType> {
    return this.authService.login(input) as Promise<AuthPayloadType>;
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async logout(@Context() ctx: GqlContext): Promise<boolean> {
    await this.authService.logout(ctx.req.user!.sub);
    return true;
  }
}
