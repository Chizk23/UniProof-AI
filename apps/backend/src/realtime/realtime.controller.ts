import { Controller, MessageEvent, Res, Sse, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Observable } from 'rxjs';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RealtimeService, RealtimeUserContext } from './realtime.service';

@ApiTags('Realtime')
@Controller('realtime')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RealtimeController {
  constructor(private readonly realtimeService: RealtimeService) {}

  @Sse('stream')
  @ApiOperation({ summary: 'Luồng SSE realtime theo phân quyền người dùng hiện tại' })
  stream(
    @CurrentUser() user: RealtimeUserContext,
    @Res({ passthrough: true }) res: Response,
  ): Observable<MessageEvent> {
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');
    return this.realtimeService.streamForUser({
      id: user.id,
      role: user.role,
      facultyId: user.facultyId,
    });
  }
}
