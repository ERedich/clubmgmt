import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

type TokenPayload = { sub: string; typ: 'access' | 'refresh' };

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private accessTtl() {
    return process.env.JWT_ACCESS_TTL ?? '15m';
  }

  private refreshTtl() {
    return process.env.JWT_REFRESH_TTL ?? '30d';
  }

  private secret() {
    return process.env.JWT_ACCESS_SECRET ?? process.env.JWT_SECRET ?? 'change-me';
  }

  private async issueTokens(userId: string) {
    const secret = this.secret();
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        { sub: userId, typ: 'access' } satisfies TokenPayload,
        { secret, expiresIn: this.accessTtl() as `${number}m` },
      ),
      this.jwt.signAsync(
        { sub: userId, typ: 'refresh' } satisfies TokenPayload,
        { secret, expiresIn: this.refreshTtl() as `${number}d` },
      ),
    ]);
    return { accessToken, refreshToken };
  }

  private async findActiveUser(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: { id: true, email: true, locale: true },
    });
    if (!user) throw new UnauthorizedException('UNAUTHORIZED');
    return user;
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
    if (!user) throw new UnauthorizedException('UNAUTHORIZED');

    const ok = await compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('UNAUTHORIZED');

    const tokens = await this.issueTokens(user.id);
    return {
      ...tokens,
      user: { id: user.id, email: user.email, locale: user.locale },
    };
  }

  async refresh(refreshToken: string) {
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(refreshToken, { secret: this.secret() });
    } catch {
      throw new UnauthorizedException('UNAUTHORIZED');
    }
    if (payload.typ !== 'refresh' || !payload.sub) throw new UnauthorizedException('UNAUTHORIZED');

    const user = await this.findActiveUser(payload.sub);
    const tokens = await this.issueTokens(user.id);
    return {
      ...tokens,
      user,
    };
  }

  async me(userId: string) {
    return this.findActiveUser(userId);
  }

  async verifyAccessToken(token: string): Promise<{ id: string }> {
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(token, { secret: this.secret() });
    } catch {
      throw new UnauthorizedException('UNAUTHORIZED');
    }
    if (payload.typ !== 'access' || !payload.sub) throw new UnauthorizedException('UNAUTHORIZED');
    await this.findActiveUser(payload.sub);
    return { id: payload.sub };
  }
}
