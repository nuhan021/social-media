import { Inject, Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { ConfigType } from "@nestjs/config";
import jwtAccessTokenConfig from "../config/jwt-access-token.config";


@Injectable()
export class JwtAccessTokenStrategy extends PassportStrategy(Strategy, 'jwt-access') {
    constructor(
        @Inject(jwtAccessTokenConfig.KEY) private accessTokenConfig: ConfigType<typeof jwtAccessTokenConfig>
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: accessTokenConfig.secret,
        })
    }

    async validate(payload: any) {
        return { id: payload.sub, userName: payload.userName, email: payload.email };
    }
}