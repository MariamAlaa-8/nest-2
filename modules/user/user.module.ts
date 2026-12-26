import { BadRequestException, MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import { MulterModule } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import type { Request } from 'express';
import { resolve } from 'path';
import { randomUUID } from 'crypto';
import { CloudService } from '../../common/services/cloud.service.js';

@Module({
  imports: [
   // MulterModule.register({
      //storage: diskStorage({
       // destination: (req: Request, file: Express.Multer.File, callback: Function) => {
        //  callback(null, resolve('./assets'))
       // },
        //  filename(req: Request, file: Express.Multer.File, callback: Function) {
         // callback(null, randomUUID() + "_" + file.originalname)
        //},
     /// }),  fileFilter(req: Request, file: Express.Multer.File, callback: Function) {
       // if (['image/jpeg'].includes(file.mimetype)) {
        //  callback(null, true)
        //} else {
         // callback( new BadRequestException("Invalid file format"),false)
        //}
      //},
     // limits:{
      //  fileSize:5*1024*1024
      //}
    //}),
  ],
  controllers: [UserController],
  providers: [UserService,CloudService],
})
export class UserModule {

}