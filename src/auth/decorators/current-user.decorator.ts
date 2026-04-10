/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../entities';

export const CurrentUser = createParamDecorator(
  <T extends keyof User>(
    data: T | undefined,
    ctx: ExecutionContext,
  ): User | User[T] => {
    const request = ctx.switchToHttp().getRequest() as { user: User };
    const user: User = request.user;

    return data ? user[data] : user;
  },
);
