import { Body, Controller, HttpCode, HttpStatus, Patch, Post, Req, Res, UsePipes } from "@nestjs/common";
import { AuthenticationService } from "./authentication.service.js";
import { CValidationPipe } from "../../common/piper/custom.validation.pipe.js";
import { login } from "./authentication.validation.js";
import type { ConfirmEmailDto, LoginDto, ResendConfirmEmailDto, SignupDto } from "./dto/authentication.dto.js";
import {type Response, type Request} from'express'
import { getIssuer } from "../../common/utils/request.util.js";
@Controller("auth")
export class AuthenticationController {
    constructor(private readonly authenticationService: AuthenticationService) { }

 
  @HttpCode(HttpStatus.OK)
  @Post("login")
  async login(
    @Req() req: Request,
    @Body() body: LoginDto
  ) {
    const data = await this.authenticationService.login(body, getIssuer(req))
    return { message: "Done login", data }
  }

    @HttpCode(HttpStatus.OK)
    @Post("/signup")
    async signup(@Body() body: SignupDto) {
        const data = await this.authenticationService.signup(body);
        return { message: "signup", data };
    }
    @Post("signup-with-gmail")
async SignupWithGmail(
  @Req() req: Request,
  @Body() body: any,
  @Res({ passthrough: true }) res: Response
) {
  const  { data, status } = await this.authenticationService.signupWithGmail(body, getIssuer(req))
  res.status(status)
  return { data }
}
     @HttpCode(HttpStatus.NO_CONTENT)
  @Patch("confirm-email")
  async confirmEmail(
    @Body() body: ConfirmEmailDto,
  ) {
    return await this.authenticationService.confirmEmail(body)
  }

  @Patch("resend-confirm-email")
  async resendConfirmEmail(
    @Body() body: ResendConfirmEmailDto,
  ) {
    return await this.authenticationService.resendConfirmEmail(body)
  }
}
