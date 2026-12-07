import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AccessService } from './access.service';
import { PermissionsGuard } from './permissions.guard';

@Global()
@Module({
  providers: [
    AccessService,
    PermissionsGuard,
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
  exports: [AccessService, PermissionsGuard],
})
export class AccessModule {}
