import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../common/prisma/prisma.service';
import { AgentsService } from '../agents/agents.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly agentsService: AgentsService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email is already registered');

    const organization = await this.prisma.organization.create({
      data: { name: dto.organizationName },
    });

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        name: dto.name,
        organizationId: organization.id,
      },
    });

    // Every new organization starts with its core AI workforce.
    await this.agentsService.seedCoreAgents(organization.id);

    return this.buildAuthResponse(user.id, user.email, organization.id, user.name);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) throw new UnauthorizedException('Invalid credentials');

    return this.buildAuthResponse(user.id, user.email, user.organizationId, user.name);
  }

  private buildAuthResponse(
    userId: string,
    email: string,
    organizationId: string,
    name: string,
  ) {
    const accessToken = this.jwtService.sign({
      sub: userId,
      email,
      organizationId,
    });

    return {
      accessToken,
      user: { id: userId, email, name, organizationId },
    };
  }
}
