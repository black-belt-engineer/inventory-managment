import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from './auth.service';
import { UserRole } from '../user/entities/user.entity';

export interface RequestUser extends JwtPayload {
  id: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET')!,
    });
  }

  validate(payload: JwtPayload): RequestUser {
    if (!payload.sub) throw new UnauthorizedException();
    return {
      id: payload.sub,
      sub: payload.sub,
      email: payload.email,
      role: payload.role as UserRole,
      employeeId: payload.employeeId ?? null,
    };
  }
}
