import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { SyncService } from './sync.service';
import { SyncProcessor } from './sync.processor';
import { SyncController } from './sync.controller';
import { SYNC_QUEUE } from '../queue/queue.module';
import { SearchModule } from '../search/search.module';
import { RulesModule } from '../rules/rules.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: SYNC_QUEUE }),
    forwardRef(() => SearchModule),
    forwardRef(() => RulesModule),
    forwardRef(() => WebsocketModule),
  ],
  controllers: [SyncController],
  providers: [SyncService, SyncProcessor],
  exports: [SyncService],
})
export class SyncModule {}
