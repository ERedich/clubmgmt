import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from './auth.service';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const header = (request.headers?.authorization ?? request.headers?.Authorization) as string | undefined;
    if (!header?.startsWith('Bearer ')) throw new UnauthorizedException('UNAUTHORIZED');

    const token = header.slice('Bearer '.length).trim();
    if (!token) throw new UnauthorizedException('UNAUTHORIZED');

    request.user = await this.auth.verifyAccessToken(token);
    return true;
  }
}
