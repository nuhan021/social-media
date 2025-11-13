import { Inject, Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { ConfigType } from "@nestjs/config";
import jwtRefreshTokenConfig from "../config/jwt-refresh-token.config";

@Injectable()
export class JwtRefreshTokenStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
    constructor(
        @Inject(jwtRefreshTokenConfig.KEY) private refreshTokenConfig: ConfigType<typeof jwtRefreshTokenConfig>
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: refreshTokenConfig.secret,
        })
    }

    async validate(payload: any) {
        return { id: payload.sub, userName: payload.userName, email: payload.email };
    }
}