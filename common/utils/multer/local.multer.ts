import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import { fileTypeFromBuffer } from 'file-type'
import { tmpdir } from 'node:os'
import { StorageApproachEnum } from '../../enum/multer.enum.js'
import type { Request } from 'express'

import { BadRequestException } from '@nestjs/common'
import { IFile } from '../../types/multer.types.js'
export const fileValidation = {
  image: ['image/jpg', 'image/jpeg', 'image/png', 'image/gif'],
  files: ['application/pdf', 'application/json'],
}

export const localFileUpload = ({ maxFileSize = 5, storageApproach = StorageApproachEnum.MEMORY }: { maxFileSize?: number, storageApproach?: StorageApproachEnum }) => {
  const storage = storageApproach == StorageApproachEnum.MEMORY ? multer.memoryStorage() : multer.diskStorage({
    filename(
      req: Request,
      file: Express.Multer.File,
      callback: (error: Error | null, filename: string) => void,
    ) {
      callback(null, randomUUID() + file.originalname)
    },
    destination(
      req: Request,
      file: Express.Multer.File,
      callback: (error: Error | null, filename: string) => void,
    ) {
      callback(null, tmpdir())
        },
      })
  return ({ storage, limits: { fileSize: maxFileSize * 1024 * 1024 } })
}

export const processFile = async ({ customPath = "general", file, validation }: { customPath?: string | undefined, file: IFile, validation: string[] }) => {
  if (file.path) {
    file.buffer = await readFile(file.path)
  }
  const result = await fileTypeFromBuffer(file.buffer)
  if (!result || !validation.includes(result.mime)) {
    if (file.path) {
      await unlink(file.path)
    }
    throw new BadRequestException("Invalid file format")
  }
  
  if (file.path) {
    await unlink(file.path)
  }
  
  return file
}





export const processFiles = async ({ customPath, files, validation = [] }: { customPath: string | undefined, files: Express.Multer.File[], validation: string[] }) => {
  const assets = []
  for (const file of files) {
    const asset = await processFile({ customPath, file, validation });
    assets.push(asset)
  }
  return assets
}

export const processFields = async ({
  customPath,
  fields,
  validation = []
}: {
  customPath: string,
  fields: { [field: string]: Express.Multer.File[] },
  validation?: string[]
}) => {
  const assets = []
  for (const field of Object.keys(fields)) {
    const files = await processFiles({ files: fields[field] as IFile[], validation, customPath })
    assets.push({ field, files })
  }

  return assets
}













export const processMulterUpload = async ({ req, customPath = "general", isRequired = true, validation }: { req: any, customPath?: string, isRequired?: boolean, validation: string[] }) => {

  if (
    isRequired &&
    (
      !req.file
      &&
      !(Array.isArray(req.files) && req.files?.length)
      &&
      !(typeof req.files == "object" && Object.keys(req.files))
    )
  ) {
     throw new BadRequestException("File is required")
}

if (req.file) {
  await processFile({ file: req.file, validation, customPath })
} else if (Array.isArray(req.files) && req.files?.length) {
  await processFiles({ files: req.files, validation, customPath })
} else if (typeof req.files == "object" && Object.keys(req.files ?? {}).length) {
  await processFields({ fields: req.files as Record<string, IFile[]>, validation, customPath })
}
}