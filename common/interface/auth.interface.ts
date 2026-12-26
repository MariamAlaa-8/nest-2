import { Request } from "express";
import { HUser } from "../../model/user.model.js";
import { JwtPayloadType } from "../services/token.service.js";


export type CTXType = 'http' | 'ws' | 'rpc'|'gql'
export interface IAuth extends Request {
    user: HUser;
    payload: JwtPayloadType
}