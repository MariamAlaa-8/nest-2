import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomUUID } from "crypto";

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
  ObjectCannedACL,
  CompleteMultipartUploadCommandOutput,
  GetObjectCommandOutput,
  DeleteObjectsCommandOutput,
  ListObjectsV2CommandOutput,
  DeleteObjectCommandOutput,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Upload, Progress } from "@aws-sdk/lib-storage";
import { IFile } from "../types/multer.types.js";


@Injectable()
export class CloudService {

  private readonly client: S3Client;
  private readonly APPLICATION_NAME: string;
  private readonly AWS_S3_ACCESS_KEY_ID: string;
  private readonly AWS_S3_EXPIRES_IN: number;
  private readonly AWS_S3_SECRET_KEY: string;
  private readonly BUCKET: string;
  private readonly REGION: string;

  constructor(private readonly configService: ConfigService) {
    this.APPLICATION_NAME = this.configService.get<string>("APPLICATION_NAME") as string;
    this.AWS_S3_ACCESS_KEY_ID = this.configService.get<string>("AWS_S3_ACCESS_KEY_ID") as string;
    this.AWS_S3_EXPIRES_IN = Number(this.configService.get<string>("AWS_S3_EXPIRES_IN") as string);
    this.AWS_S3_SECRET_KEY = this.configService.get<string>("AWS_S3_SECRET_KEY") as string;
    this.BUCKET = this.configService.get<string>("BUCKET") as string;
    this.REGION = this.configService.get<string>("REGION") as string;

    this.client = new S3Client({
      region: this.REGION,
      credentials: {
        accessKeyId: this.AWS_S3_ACCESS_KEY_ID,
        secretAccessKey: this.AWS_S3_SECRET_KEY,
      },
    });
  }

  private generateKey({ path = "public", file }: { path?: string; file: IFile }) {
    return `${this.APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`;
  }

  async createPreSignedUploadAssetLink({
    Bucket = this.BUCKET,
    path = "public",
    ContentType,
    Originalname,
    expiresIn = this.AWS_S3_EXPIRES_IN,
  }: {
    Bucket?: string;
    path?: string;
    ContentType: string;
    Originalname: string;
    expiresIn?: number;
  }): Promise<{ url: string; Key: string }> {
    const command = new PutObjectCommand({
      Bucket,
      Key: this.generateKey({ path, file: { originalname: Originalname } as IFile }),
      ContentType,
    });
    if (!command.input.Key) {
      throw new BadRequestException("Fail to upload this asset");
    }
    const url = await getSignedUrl(this.client, command, { expiresIn });
    return { url, Key: command.input.Key };
  }

  async uploadAsset({
    path,
    file,
    ACL,
      Bucket = this.BUCKET,
  }: {
    path?: string;
    file: IFile;
    ACL?: ObjectCannedACL;
    Bucket?: string; 
  }) {
    const command = new PutObjectCommand({
      Key: this.generateKey({ path, file }),
      ACL,
       Bucket,  
      Body: file.buffer,
      ContentType: file.mimetype,
    });
    if (!command.input.Key) {
      throw new BadRequestException("Fail to upload this asset");
    }
    await this.client.send(command);
    return command.input.Key;
  }

  async uploadLargeAsset({
    file,
    ACL = ObjectCannedACL.private,
    Bucket = this.BUCKET,
    path = "public",
    partSize = 5,
  }: {
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    partSize?: number;
    file: IFile;
  }): Promise<CompleteMultipartUploadCommandOutput> {
    const upload = new Upload({
      client: this.client,
      params: {
        Bucket,
        Key: this.generateKey({ path, file }),
        ACL,
        Body: file.buffer,
        ContentType: file.mimetype,
      },
      partSize: partSize * 1024 * 1024,
    });

    upload.on("httpUploadProgress", (process: Progress) => {
      console.log(
        `File upload is ${
          ((process.loaded as number) / (process.total as number)) * 100
        }%`
      );
    });

    return await upload.done();
  }

  async uploadAssets({
    files,
    ACL = ObjectCannedACL.private,
    Bucket = this.BUCKET,
    path = "public",
  }: {
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    files: IFile[];
  }): Promise<string[]> {
    return await Promise.all(
      files.map((file) => this.uploadAsset({ file, ACL, Bucket, path }))
    );
  }

  async uploadLargeAssets({
    files,
    ACL = ObjectCannedACL.private,
    Bucket = this.BUCKET,
    path = "public",
    partSize = 5,
  }: {
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    files: IFile[];
    partSize?: number;
  }): Promise<string[]> {
    const result = await Promise.all(
      files.map((file) =>
        this.uploadLargeAsset({ file, ACL, Bucket, path, partSize })
      )
    );
    return result.map((ele) => ele.Key) as string[];
  }

  async createPreSignedFetchAssetLink({
    Bucket = this.BUCKET,
    Key,
    expiresIn = this.AWS_S3_EXPIRES_IN,
    download = "false",
    filename,
  }: {
    Bucket?: string;
    Key: string;
    expiresIn?: number;
    download?: "true" | "false";
    filename?: string | undefined;
  }): Promise<string> {
    const command = new GetObjectCommand({
      Bucket,
      Key,
      ResponseContentDisposition:
        download == "true" ? `attachment; filename="${filename}"` : undefined,
    });
    return await getSignedUrl(this.client, command, { expiresIn });
  }

  async getAsset({
    Bucket = this.BUCKET,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }): Promise<GetObjectCommandOutput> {
    const command = new GetObjectCommand({
      Bucket,
      Key,
    });
    return await this.client.send(command);
  }

  async deleteAssets({
    Bucket = this.BUCKET,
    Keys = [],
  }: {
    Bucket?: string;
    Keys: string[];
  }): Promise<DeleteObjectsCommandOutput> {
    const command = new DeleteObjectsCommand({
      Bucket,
      Delete: {
        Objects: Keys.map((key) => {
          return { Key: key };
        }),
      },
    });
    return await this.client.send(command);
  }

  async deleteAsset({
  Bucket = this.BUCKET,
  Key,
}: {
  Bucket?: string;
  Key: string;
}): Promise<DeleteObjectCommandOutput> {
  const command = new DeleteObjectCommand({
    Bucket,
    Key,
  });
  return await this.client.send(command);
}
  async listFolderDirs({
    Bucket = this.BUCKET,
    Prefix,
  }: {
    Bucket?: string;
    Prefix: string;
  }): Promise<ListObjectsV2CommandOutput> {
    const command = new ListObjectsV2Command({
      Bucket,
      Prefix: `${this.APPLICATION_NAME}/${Prefix}`,
    });
    return await this.client.send(command);
  }

  async deleteFolderByPrefix({
    Bucket = this.BUCKET,
    Prefix,
  }: {
    Bucket?: string;
    Prefix: string;
  }): Promise<DeleteObjectsCommandOutput> {
    console.log({ Prefix });

    const { Contents } = await this.listFolderDirs({ Bucket, Prefix });
    console.log({ Contents });

    const Keys = Contents?.map((ele) => ele.Key as string) || [];
    console.log({ Keys });

    return await this.deleteAssets({ Keys, Bucket });
  }
}