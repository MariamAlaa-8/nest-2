import { SetMetadata } from "@nestjs/common"
import { TokenTypeEnum } from "../enum/security.enum.js"
import { RoleEnum } from "../enum/user.enum.js"

export const roleName = "Roles"
export const Role = (role: RoleEnum = RoleEnum.USER) => {
  return SetMetadata(roleName, role)
}