import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

export const SYNC_QUEUE = 'email-sync';
export const SEND_QUEUE = 'email-send';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          url: config.get<string>('redis.url'),
        },
      }),
    }),
    BullModule.registerQueue(
      { name: SYNC_QUEUE },
      { name: SEND_QUEUE },
    ),
  ],
  exports: [BullModule],
})
export class QueueModule {}
