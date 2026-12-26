import { Global, Module } from "@nestjs/common";
import { UserModel } from "../../../model/user.model.js";
import { SecurityService } from "../security/security.service.js";
import { JwtService } from "@nestjs/jwt";
import { userRepository } from "../../repository/user.repository.js";
import { TokenService } from "../../services/token.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuthenticationService } from "../../../modules/authentication/authentication.service.js";
import { ConfigService } from "@nestjs/config";
import { createClient } from "redis";
@Global()
@Module({
    imports: [UserModel],
    exports: [
        "REDIS_CLIENT",
        CacheService,
     
        userRepository,
        SecurityService,
        TokenService,
        JwtService
    ],
   providers: [
    {
        provide: "REDIS_CLIENT",
        inject: [ConfigService],
        useFactory: async (configService: ConfigService) => {
            const client = createClient({
                url: configService.get<string>("REDIS_URI"),
            });

            client.on('error', (err) => console.error('Redis Client Error', err));

            await client.connect();
            console.log('✅ Redis connected');

            return client;
        },
       },
        CacheService,
      
        userRepository,
        SecurityService,
        TokenService,
        JwtService
    ]
})
export class SharedAuthModule {
    constructor() { }
}