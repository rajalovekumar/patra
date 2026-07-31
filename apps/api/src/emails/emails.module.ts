import { Module, forwardRef } from '@nestjs/common';
import { EmailsController } from './emails.controller';
import { EmailsService } from './emails.service';
import { ComposeService } from './compose.service';
import { SendService } from './send.service';
import { SearchModule } from '../search/search.module';
import { RulesModule } from '../rules/rules.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    forwardRef(() => SearchModule),
    forwardRef(() => RulesModule),
    forwardRef(() => WebsocketModule),
  ],
  controllers: [EmailsController],
  providers: [EmailsService, ComposeService, SendService],
  exports: [EmailsService, ComposeService, SendService],
})
export class EmailsModule {}
