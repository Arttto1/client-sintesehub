import { inject, Injectable } from '@angular/core';
import { ConnectInstanceGQL, ConnectionStatusGQL } from '../../../../generated/graphql';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WhatsappService {
  private readonly connectionStatusGQL = inject(ConnectionStatusGQL);
  private readonly connectInstanceGQL = inject(ConnectInstanceGQL);

  connectionStatus() {
    return firstValueFrom(this.connectionStatusGQL.fetch());
  }

  connectInstance() {
    return firstValueFrom(this.connectInstanceGQL.fetch());
  }
}
