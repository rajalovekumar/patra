import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { UsersResolver, ThreadsResolver, SearchResolver, AuthResolver } from './resolvers/app.resolver';
import { EmailsResolver, AiResolver } from './resolvers/emails.resolver';
import { UsersModule } from '../users/users.module';
import { ThreadsModule } from '../threads/threads.module';
import { SearchModule } from '../search/search.module';
import { AuthModule } from '../auth/auth.module';
import { EmailsModule } from '../emails/emails.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/graphql/schema.gql'),
      sortSchema: true,
      path: '/api/graphql',
      context: ({ req }: { req: Request }) => ({ req }),
      playground: true,
    }),
    UsersModule,
    ThreadsModule,
    SearchModule,
    AuthModule,
    EmailsModule,
    AiModule,
  ],
  providers: [
    UsersResolver,
    ThreadsResolver,
    SearchResolver,
    AuthResolver,
    EmailsResolver,
    AiResolver,
  ],
})
export class GraphqlModule {}
