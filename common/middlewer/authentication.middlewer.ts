// import type { NextFunction, Request, Response } from "express";

// import { BadRequestException, Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';

// import { IAuth } from "../interface/auth.interface.js";
// import { TokenTypeEnum } from "../enum/security.enum.js";
// import { TokenService } from "../services/token.service.js";

// @Injectable()
// export class AuthenticationMiddlewear implements NestMiddleware {

//   constructor(private readonly tokenService: TokenService) {}

//   async use(req: IAuth & { tokenType: TokenTypeEnum }, res: Response, next: NextFunction) {
//     try {
//       const { authorization } = req.headers;
//       // console.log({ authorization });

//       if (!authorization) {
//         throw new UnauthorizedException("Unauthorized Account")
//       }
//       const [key, credential] = (authorization.split(" ") || []) as [string, string]

//       if (!key || !credential) {
//         throw new UnauthorizedException("Unauthorized Account")
//       }
//       switch (key) {
//     case "Bearer":
//       const { payload, user } = await this.tokenService.decodeToken({ authorization: credential, tokenType: req.tokenType })
//       req.user = user;
//       req.payload = payload;
//       break;

//     case "Basic":
//       const [email, password] = Buffer.from(credential, 'base64').toString()?.split(":") as [string, string];
//       req.user = await this.tokenService.basicAuth({ email, password })
//       break;

//     default:
      
//   throw new BadRequestException("Invalid authentication ")
//   break;
//       }
//          next()
//     } catch (error) {
//       next(error)
//     }
//   }
// }
// export const preAuthMiddleware = (tokenType: TokenTypeEnum = TokenTypeEnum.ACCESS) => {
//    return (req: Request & { tokenType: TokenTypeEnum }, res: Response, next: NextFunction) => {
//         req.tokenType = tokenType
//         next()
//     }
// }
import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (!req.headers.authorization || (req.headers.authorization?.split(" ") || []).length != 2) {
      throw new UnauthorizedException();
    }

    next();
  }
}