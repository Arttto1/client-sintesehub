import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom, retry } from 'rxjs';
import { DatabaseService } from 'src/infra/database/database.service';
import { MeService } from '../me/me.service';
import { User } from '../users/dto/user.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WhatsappService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly meService: MeService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async connectionStatus(user: User): Promise<boolean> {
    console.log('🚀 ~ WhatsappService ~ connectionStatus ~ user:', user);
    const instance = await this.getInstanceStatus(user.instance_token);

    const connected = instance?.status === 'connected';

    if (!connected) return connected;

    const status = await this.meService.setQuestionPhone(
      user.id,
      instance.owner,
    );

    if (status !== 'Aguardando ativação') return connected;

    await this.sendText(
      user.instance_token,
      '5518991413473',
      'Ativação numero de dúvidas 🤖',
    );

    await this.meService.setStatus(user.id, 'Ativo');

    return connected;
  }

  async connectInstance(user: User): Promise<string> {
    try {
      if (!user.instance_token) {
        const instance = await this.createInstance(user.username);
        user.instance_token = instance.token;
        await this.setWebhook(instance.token, user.agent_webhook);
        await this.meService.setInstanceToken(user.id, instance.token);
      }

      const qrCode = await this.generateQrCode(user.instance_token);

      await this.meService.setStatus(user.id, 'Aguardando ativação');

      return qrCode;
    } catch (error) {
      throw new Error(`Erro ao gerar QR Code: ${error}`);
    }
  }

  async createInstance(username: string): Promise<any> {
    const createInstanceUrl = `https://gruposintesedigital.uazapi.com/instance/init`;

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          createInstanceUrl,
          {
            name: username.replace(/\s/g, ''),
            systemName: 'gruposintese',
          },
          {
            headers: {
              Accept: 'application/json',
              AdminToken: this.configService.get('UAZAPI_ADMIN_TOKEN'),
            },
          },
        ),
      );
      return response.data;
    } catch (error) {
      console.error('Error creating instance', error.response.data);
    }
  }

  async generateQrCode(instanceToken: string): Promise<string> {
    const generateQrCodeUrl = `https://gruposintesedigital.uazapi.com/instance/connect`;

    try {
      const response = await firstValueFrom(
        this.httpService.post(generateQrCodeUrl, null, {
          headers: {
            Accept: 'application/json',
            token: instanceToken,
          },
        }),
      );
      return response.data.instance.qrcode;
    } catch (error) {
      const instance = await this.getInstanceStatus(instanceToken);
      return instance.qrcode;
    }
  }

  async getInstanceStatus(instanceToken: string) {
    console.log(
      '🚀 ~ WhatsappService ~ getInstanceStatus ~ instanceToken:',
      instanceToken,
    );
    const getInstanceStatusUrl = `https://gruposintesedigital.uazapi.com/instance/status`;

    try {
      const response = await firstValueFrom(
        this.httpService.get(getInstanceStatusUrl, {
          headers: {
            Accept: 'application/json',
            token: instanceToken,
          },
        }),
      );
      return response.data.instance;
    } catch (error) {
      throw new Error(`Erro ao pegar a instância: ${error}`);
    }
  }

  async setWebhook(instanceToken: string, webhookUrl: string): Promise<any> {
    const generateQrCodeUrl = `https://gruposintesedigital.uazapi.com/webhook`;

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          generateQrCodeUrl,
          {
            url: webhookUrl,
            enabled: true,
            events: ['messages', 'connection'],
            excludeMessages: ['wasSentByApi', 'isGroupYes'],
          },
          {
            headers: {
              Accept: 'application/json',
              token: instanceToken,
            },
          },
        ),
      );
      return response.data;
    } catch (error) {
      throw new Error(`Erro ao gerar QR Code: ${error}`);
    }
  }

  async sendText(
    instanceToken: string,
    to: string,
    text: string,
  ): Promise<any> {
    const sendTextUrl = `https://gruposintesedigital.uazapi.com/send/text`;

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          sendTextUrl,
          {
            to,
            text,
          },
          {
            headers: {
              Accept: 'application/json',
              token: instanceToken,
            },
          },
        ),
      );
      return response.data;
    } catch (error) {
      throw new Error(`Erro ao enviar mensagem: ${error}`);
    }
  }
}
