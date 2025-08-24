import { Args, Query, Resolver } from '@nestjs/graphql';
import { WhatsappService } from './whatsapp.service';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/common/guards/auth/auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { User } from '../users/dto/user.dto';

@Resolver()
export class WhatsappResolver {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Query(() => Boolean)
  @UseGuards(AuthGuard)
  async connectionStatus(@CurrentUser() user: User) {
    return this.whatsappService.connectionStatus(user);
  }

  @Query(() => String)
  @UseGuards(AuthGuard)
  async connectInstance(@CurrentUser() user: User) {
    return this.whatsappService.connectInstance(user);
  }
}
