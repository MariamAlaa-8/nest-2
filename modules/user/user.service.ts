import { Injectable } from "@nestjs/common";
import { HUser } from "../../model/user.model.js";
import { CloudService } from "../../common/services/cloud.service.js";
import { IFile } from "../../common/types/multer.types.js";
import { IUser } from "../../common/interface/user.interface.js";

@Injectable()
export class UserService {
  constructor(private readonly cloudService:CloudService) { }

 async profile(user:HUser) {
    return user
  }
    async profileImage(file: IFile, user: HUser): Promise<IUser> {
    const oldImage = user.image
    const { Key } = await this.cloudService.uploadLargeAsset({ file, path:` User/${user._id.toString()}/profile `})
    user.image = Key as string
    await user.save();
    if (oldImage?.length) {
      await this.cloudService.deleteAsset({ Key: oldImage })
    }
    return user.toJSON()
  }
}