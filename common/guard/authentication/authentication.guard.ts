import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { CTXType, IAuth } from '../../interface/auth.interface.js';
import { TokenService } from '../../services/token.service.js';
import { Reflector } from '@nestjs/core';
import { TokenTypeEnum } from '../../enum/security.enum.js';
import { tokenTypeName } from '../../decorator/token.decorater.js';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(private readonly tokenService:TokenService,
    private readonly reflector:Reflector
  ) {}
  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    try {
       const tokenType = this.reflector.getAllAndOverride<TokenTypeEnum>(
      tokenTypeName,
      [context.getHandler(),context.getClass()] )??TokenTypeEnum.ACCESS
      console.log({ context });
      const ctxTypeValue: CTXType = context.getType();

       let req!: IAuth;
      let authorization!: string;
      switch (ctxTypeValue) {
        case 'http':
          req = context.switchToHttp().getRequest();
          authorization = req.headers.authorization as string;
          break;
  // case 'ws':
  //   authorization = context.switchToWs().getClient().handshake.auth?.authorization
  //   break;

        default:
          break;
      }
       if (!authorization) {
        throw new UnauthorizedException("missing authorization");
      }
      const [key, credential] = (authorization?.split(" ") || []);
      console.log({ authorization });
      if (!key || !credential) {
        throw new UnauthorizedException("missing authorization parts");
      }


switch (key) {
  case "Bearer":
    const { payload, user } = await this.tokenService.decodeToken({ authorization: credential,tokenType});
    req.user = user;
    req.payload = payload;
    break;
  case "Basic":
    const [email, password] = Buffer.from(credential, 'base64').toString()?.split(":") as [string, string];
    req.user = await this.tokenService.basicAuth({ email, password });
    break;
  default:
     throw new UnauthorizedException
   break;
}
         return true;

    } catch (error:any) {
     throw new UnauthorizedException(error.message)
    }
  }
}