import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';

import { ConfirmEmailDto, LoginDto, ResendConfirmEmailDto, SignupDto } from './dto/authentication.dto.js';
import { SecurityService } from '../../common/module/security/security.service.js';
import { userRepository } from '../../common/repository/user.repository.js';
import { IUser } from '../../common/interface/user.interface.js';
import { NotFoundException } from '@nestjs/common';
import { ProviderEnum } from '../../common/enum/user.enum.js';
import { CacheService } from '../../common/services/cache.service.js';
import { EmailSubjectEnum } from '../../common/enum/email.enum.js';
import { ILoginResponse, ISignupWithGmailResponse } from './entities/authentication.entities.js';
import { TokenService } from '../../common/services/token.service.js';
import { EmailService } from '../../common/services/email.service.js';
import { emailEvent } from '../../common/events/email.event.js';
import { createOtp } from '../../common/utils/otp.js';
import {OAuth2Client, TokenPayload} from 'google-auth-library'
import { ConfigService } from '@nestjs/config';
@Injectable()
export class AuthenticationService {
    constructor(private readonly userRepository: userRepository,
       private readonly securityService: SecurityService
      ,private readonly cacheService:CacheService,
        private readonly configService:ConfigService,
private readonly emailService:EmailService,
private readonly client: OAuth2Client,
          private readonly tokenService: TokenService) { }
            async verifyGoogleAccount(idToken: string): Promise<TokenPayload> {
    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: (this.configService.get<string>("WEB_CLIENT_ID")as string)?.split(",")||[],
    });
    const payload = ticket.getPayload();
    // console.log({ payload });
    if (!payload?.email_verified) {
      throw new BadRequestException("Fail to verify this google account")
    }
    return payload
  }
async signupWithGmail({ idToken }: { idToken: string }, issuer: string): Promise<ISignupWithGmailResponse> {

  const { email, picture, name } = await this.verifyGoogleAccount(idToken)

  const existAccount = await this.userRepository.findOne({ filter: { email: email as string } });
  if (existAccount) {
    if (existAccount.provider != ProviderEnum.GOOGLE) {
      throw new ConflictException("Invalid login provider")
    }
    return { status: 200, data: await this.tokenService.createLoginCredentials({ user: existAccount, issuer }) }
  }
  const user = await this.userRepository.createOne({
    data: {
      email,
      username: name,
      image: picture,
      confirmEmail: new Date(),
      provider: ProviderEnum.GOOGLE
    }
  })
  return { status: 201, data: await this.tokenService.createLoginCredentials({ user, issuer }) }
}
    async signup({ email, password, phone, username }: SignupDto): Promise<IUser> {
    const exist = await this.userRepository.findOne({ filter: { email } })
    if (exist) {
      throw new ConflictException("Email exist")
    }
    const user = await this.userRepository.createOne({
      data: {
        email,
        username,
        password,
        phone,
      }
    })
      await this.sendEmailOtp({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL })
    return user.toJSON()
  }
async login({ email, password }: LoginDto, issuer: string): Promise<ILoginResponse> {
  const account = await this.userRepository.findOne({
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmEmail: { $exists: true }
    }
  })
  if (!account) throw new NotFoundException("Invalid login data")

  const match = await this.securityService.compare(password, account.password)

  if (!match) throw new NotFoundException("Invalid login data")

  return await this.tokenService.createLoginCredentials({ user: account, issuer })
}

async confirmEmail({ otp, email }: ConfirmEmailDto): Promise<void> {
  const account = await this.userRepository.findOne({
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmEmail: { $exists: false }
    }
  });
  if (!account) throw new NotFoundException("Email not Exist");

  const hashOtp = await this.cacheService.get({
    key: this.emailService.userEmailKey({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL }),
  });
  if (!hashOtp || !await this.securityService.compare(otp, hashOtp)) {
    throw new ConflictException("Invalid otp");
  }

 account.confirmEmail = new Date().toISOString();
  await account.save();

  await this.cacheService.del({
    key: await this.cacheService.keys({
      prefix: this.emailService.userEmailKey({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL })
    })
  });

  return;
}

 async resendConfirmEmail({ email }: ResendConfirmEmailDto): Promise<void> {
    const account = await this.userRepository.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        confirmEmail: { $exists: false }
      }
    })
    if (!account) throw new NotFoundException("Email not Exist")
    await this.sendEmailOtp({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL })
    return;
  }
async sendEmailOtp({
  email,
  subject,
  expiresIn = 120,
  maxTrails = 3,
  blockInSeconds = 300,
}: {
  email: string;
  subject: EmailSubjectEnum;
  expiresIn?: number;
  maxTrails?: number;
  blockInSeconds?: number;
}) {
  const existOtpTTL = await this.cacheService.ttl({
    key: this.emailService.userEmailKey({ email, subject }),
  });
  if (existOtpTTL > 0) {
    throw new ConflictException(
      `Sorry we cannot create new otp until existing one become expired please try again later `
    );
  }

  const oldTrails =
    (await this.cacheService.get({
      key: this.emailService.userEmailOtpTrialsKey({ email, subject }),
    })) ?? 0;

  if (oldTrails >= maxTrails) {
    throw new BadRequestException("Max otp trails reached");
  }

  const code = createOtp();
  await this.cacheService.set({
    key: this.emailService.userEmailKey({ email, subject }),
    ttl: expiresIn,
    value: await this.securityService.hash(code.toString()),
  });

  const currentTrails = await this.cacheService.incrBy({
    key: this.emailService.userEmailOtpTrialsKey({ email, subject }),
  });

  if (currentTrails == maxTrails) {
    await this.cacheService.expire({
      key: this.emailService.userEmailOtpTrialsKey({ email, subject }),
      ttl: blockInSeconds,
    });
  }

  emailEvent.emit("sendEmail", () => {
    this.emailService.sendEmail({
      to: [email],
      subject,
      html: this.emailService.confirmEmailTemplate({
        subject,
        title: subject,
        code: code,
      }),
    });
  });
}
}