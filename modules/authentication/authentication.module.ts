import { Module } from "@nestjs/common";
import { AuthenticationController } from "./authentication.controller.js";
import { AuthenticationService } from "./authentication.service.js";
import { OAuth2Client } from "google-auth-library";
import { SharedAuthModule } from "../../common/module/auth/auth.module.js";
import { EmailService } from "../../common/services/email.service.js";
@Module({
    imports: [],
    exports: [],
    controllers: [AuthenticationController],
    providers: [
       
        EmailService,
        AuthenticationService,
        OAuth2Client
    ]
})
export class AuthenticationModule {
    constructor() { }
}