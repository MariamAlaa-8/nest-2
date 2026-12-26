
import { LanguageEnum } from "../enum/security.enum.js";
import { UserStatusEnum, GENDERENUM, ProviderEnum, RoleEnum} from "../enum/user.enum.js";

export interface IUser {

  status: UserStatusEnum;
  changeStatusAt: Date;
    firstName: string;
    lastName: string;
    username?: string;
    email: string;
    password: string;
    phone?: string;
    DOB?: Date;
    confirmEmail?: string;
    image?: string;
  
    gender: GENDERENUM;
    role: RoleEnum;
    provider: ProviderEnum;
    changeCredtialsTime?: Date;
 
   lang?:LanguageEnum
    createdAt?: Date;
    updatedAt?: Date;

}