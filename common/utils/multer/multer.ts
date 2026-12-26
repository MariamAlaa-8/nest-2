import { diskStorage } from "multer"
import { resolve } from "path"
import { mkdirSync } from "fs" 
import { randomUUID } from "crypto"
import { BadRequestException } from "@nestjs/common"
import type { Request } from "express"

export const multerOptions = ({ customPath = "general", validation, maxSize = 5 }: { customPath?: string, validation: string[], maxSize?: number }) => {
  return {
    storage: diskStorage({ 
      destination: (req: Request, file: Express.Multer.File, callback: (error: Error | null, destination: string) => void) => {
        const dir = resolve(`./assets/${customPath}`);
        mkdirSync(dir, { recursive: true }); // sync
        callback(null, dir);
      },
      filename(req: Request, file: Express.Multer.File, callback: (error: Error | null, filename: string) => void) {
        callback(null, randomUUID() + "_" + file.originalname)
      },
    }),
    fileFilter(req: Request, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) {
      if (validation.includes(file.mimetype)) {
        callback(null, true)
      } else {
        callback(new BadRequestException("Invalid file format"), false)
      }
    },
    limits: {
      fileSize: maxSize * 1024 * 1024
    }
  }
}