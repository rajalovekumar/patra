import { Field, ID, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Theme, TaskStatus, TaskPriority, Priority } from '@prisma/client';

registerEnumType(Theme, { name: 'Theme' });
registerEnumType(TaskStatus, { name: 'TaskStatus' });
registerEnumType(TaskPriority, { name: 'TaskPriority' });
registerEnumType(Priority, { name: 'Priority' });

@ObjectType()
export class UserType {
  @Field(() => ID)
  id!: string;

  @Field()
  email!: string;

  @Field()
  firstName!: string;

  @Field()
  lastName!: string;

  @Field({ nullable: true })
  displayName?: string;

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field(() => Theme)
  theme!: Theme;

  @Field()
  locale!: string;

  @Field()
  timezone!: string;

  @Field()
  createdAt!: Date;
}

@ObjectType()
export class EmailThreadType {
  @Field(() => ID)
  id!: string;

  @Field()
  subject!: string;

  @Field({ nullable: true })
  snippet?: string;

  @Field(() => [String])
  participants!: string[];

  @Field(() => Int)
  messageCount!: number;

  @Field(() => Int)
  unreadCount!: number;

  @Field()
  hasAttachments!: boolean;

  @Field()
  isStarred!: boolean;

  @Field()
  isImportant!: boolean;

  @Field()
  lastMessageAt!: Date;
}

@ObjectType()
export class PageInfoType {
  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  limit!: number;

  @Field(() => Int)
  total!: number;

  @Field(() => Int)
  totalPages!: number;

  @Field()
  hasNext!: boolean;

  @Field()
  hasPrev!: boolean;
}

@ObjectType()
export class ThreadConnectionType {
  @Field(() => [EmailThreadType])
  edges!: EmailThreadType[];

  @Field(() => PageInfoType)
  pageInfo!: PageInfoType;
}

@ObjectType()
export class AuthPayloadType {
  @Field()
  accessToken!: string;

  @Field()
  refreshToken!: string;

  @Field(() => Int)
  expiresIn!: number;

  @Field(() => UserType)
  user!: UserType;
}

@ObjectType()
export class AiResponseType {
  @Field()
  content!: string;

  @Field()
  provider!: string;

  @Field()
  model!: string;

  @Field(() => Int)
  tokensUsed!: number;
}

@ObjectType()
export class SendEmailResultType {
  @Field(() => ID)
  messageId!: string;

  @Field({ nullable: true })
  undoToken?: string;

  @Field({ nullable: true })
  undoExpiresAt?: Date;
}

@InputType()
export class RegisterInputType {
  @Field()
  email!: string;

  @Field()
  password!: string;

  @Field()
  firstName!: string;

  @Field()
  lastName!: string;
}

@InputType()
export class LoginInputType {
  @Field()
  email!: string;

  @Field()
  password!: string;
}

@InputType()
export class PaginationInputType {
  @Field(() => Int, { defaultValue: 1 })
  page!: number;

  @Field(() => Int, { defaultValue: 25 })
  limit!: number;
}

@InputType()
export class ThreadFilterInputType {
  @Field({ nullable: true })
  folderId?: string;

  @Field({ nullable: true })
  isUnread?: boolean;

  @Field({ nullable: true })
  isStarred?: boolean;

  @Field({ nullable: true })
  search?: string;
}

@InputType()
export class EmailAddressInputType {
  @Field()
  address!: string;

  @Field({ nullable: true })
  name?: string;
}

@InputType()
export class ComposeEmailInputType {
  @Field(() => [EmailAddressInputType])
  to!: EmailAddressInputType[];

  @Field(() => [EmailAddressInputType], { nullable: true })
  cc?: EmailAddressInputType[];

  @Field(() => [EmailAddressInputType], { nullable: true })
  bcc?: EmailAddressInputType[];

  @Field()
  subject!: string;

  @Field()
  bodyHtml!: string;

  @Field(() => Priority, { nullable: true })
  priority?: Priority;
}

@InputType()
export class SearchInputType {
  @Field()
  query!: string;

  @Field(() => Int, { defaultValue: 1 })
  page!: number;

  @Field(() => Int, { defaultValue: 25 })
  limit!: number;
}

@InputType()
export class AiGenerateInputType {
  @Field()
  feature!: string;

  @Field({ nullable: true })
  messageId?: string;

  @Field({ nullable: true })
  threadId?: string;

  @Field({ nullable: true })
  prompt?: string;

  @Field({ nullable: true })
  provider?: string;
}
