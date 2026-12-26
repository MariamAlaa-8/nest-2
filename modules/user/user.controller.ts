import { Controller, Get, ParseFilePipe, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service.js';

import { type HUser } from '../../model/user.model.js';
import { RoleEnum } from '../../common/enum/user.enum.js';

import { User } from '../../common/decorator/user.decorater.js';
import { Auth } from '../../common/decorator/auth.decorator.js';
import { type IAuth } from '../../common/interface/auth.interface.js';
import { Language } from '../../common/decorator/lang.decorater copy.js';
import { LanguageEnum } from '../../common/enum/security.enum.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerOptions } from '../../common/utils/multer/multer.js';
import { fileValidation, localFileUpload } from '../../common/utils/multer/local.multer.js';
import { MulterInterceptor } from '../../common/interceptor/multer.interceptor.js';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) { }
  @UseInterceptors(
    FileInterceptor("attachment", localFileUpload({  })),
    MulterInterceptor({customPath:"user",validation:fileValidation.image})
  )
  @Auth(RoleEnum.USER)
  @Patch("profile-image")
  profileImage(
    @User() user: HUser,
    @UploadedFile(new ParseFilePipe({ fileIsRequired: true })) file: Express.Multer.File,
  ) {
     return this.userService.profileImage(file, user)
  }
  @Auth(RoleEnum.USER)
  @Get()
  async profile(
    @User() user: HUser,
    @Req()req:IAuth,
    @Language() lang:LanguageEnum
  ) {
     return { lang :req.headers['accept-language'] }
  }

  @Post("info")
  lol() {
    return { message: "Done" }
  }

  @Get("info/")
  info() {
    return { message: "Done" }
  }
}