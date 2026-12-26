import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { TokenTypeEnum } from '../../enum/security.enum.js';
import { Reflector } from '@nestjs/core';
import { TokenService } from '../../services/token.service.js';
import { tokenTypeName } from '../../decorator/token.decorater.js';
import { CTXType, IAuth } from '../../interface/auth.interface.js';
import { HUser } from '../../../model/user.model.js';
import { RoleEnum } from '../../enum/user.enum.js';
import { roleName } from '../../decorator/role.decorater.js';

@Injectable()
export class AuthorizationGuard implements CanActivate {
   constructor(
     private readonly reflector:Reflector
   ) {}
   async canActivate(
     context: ExecutionContext,
   ): Promise<boolean> {
     try {
        const currentRequiredRole = this.reflector.getAllAndOverride<RoleEnum>(
       roleName,
       [context.getHandler(),context.getClass()] )
       console.log({ context });
       const ctxTypeValue: CTXType = context.getType();
 
        let user!: HUser;
       let authorization!: string;
       switch (ctxTypeValue) {
         case 'http':
          user = context.switchToHttp().getRequest().user;
           break;
   // case 'ws':
   //   authorization = context.switchToWs().getClient().handshake.auth?.authorization
   //   break;
 
         default:
           break;
       }
       

    return user?.role >= currentRequiredRole;
 
     } catch (error:any) {
   return false
     }
   }
}