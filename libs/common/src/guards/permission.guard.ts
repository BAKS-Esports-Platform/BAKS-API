import {
  ACCESS,
  AccessType,
  DockerApplications,
  applications,
} from '@app/common/constants/applications-names.const';
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

export interface PermissionGuardOptions {
  resource: DockerApplications;
  access: AccessType;
}

@Injectable()
export class Permission implements CanActivate {
  protected options: PermissionGuardOptions;

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.id) {
      throw new UnauthorizedException('User not authenticated');
    }

    const userPermissions = user.permission;
    if (!userPermissions || !Array.isArray(userPermissions)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    // Look for the permission corresponding to the required resource.
    const resourcePermission = userPermissions.find(
      (perm: { resource: DockerApplications; access: number }) =>
        perm.resource === this.options.resource,
    );
    const userAccessLevel = resourcePermission ? resourcePermission.access : 0;

    if (userAccessLevel < this.options.access) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }

  /**
   * Creates a PermissionGuard class pre-configured with the given options.
   *
   * @param resource - The target resource (e.g., 'applications')
   * @param access - The required access level (e.g., ACCESS.super)
   * @returns A new guard class with the options merged in.
   *
   * @example
   * // Use with a controller route:
   * @UseGuards(Permission.options('applications', ACCESS.super))
   * @Get('protected-route')
   * async getProtectedData() { ... }
   */
  public static options(
    resource: DockerApplications,
    access: AccessType,
  ): new () => Permission {
    @Injectable()
    class PermissionGuardWithOptions extends Permission {
      constructor() {
        super();
        this.options = { resource, access };
      }
    }
    return PermissionGuardWithOptions;
  }
}

/**
 * Pre-built Permission Guards for each application resource using ACCESS.super.
 * This lets you quickly import a guard for any resource without repeatedly calling
 * Permission.options(...).
 *
 * Example usage:
 *   @UseGuards(PermissionGuards.system)
 */
export const PermissionGuards: Record<
  DockerApplications,
  ReturnType<typeof Permission.options>
> = Object.freeze(
  Array.from(applications).reduce(
    (acc, resource) => {
      const res = resource as DockerApplications;
      acc[res] = Permission.options(res, ACCESS.super);
      return acc;
    },
    {} as Record<DockerApplications, ReturnType<typeof Permission.options>>,
  ),
);

/**
 * PermissionBuilder provides a nested mapping for each application resource and,
 * for each access level defined in the ACCESS enum.
 *
 * Example usage:
 *   // For a resource "auth" and access level "get":
 *   @UseGuards(PermissionBuilder.auth.get)
 */
export const PermissionBuilder: Record<
  DockerApplications,
  Record<keyof typeof ACCESS, ReturnType<typeof Permission.options>>
> = Object.freeze(
  Array.from(applications).reduce(
    (acc, resource) => {
      const res = resource as DockerApplications;
      acc[res] = {
        none: Permission.options(res, ACCESS.none),
        get: Permission.options(res, ACCESS.get),
        getRaw: Permission.options(res, ACCESS.getRaw),
        post: Permission.options(res, ACCESS.post),
        delete: Permission.options(res, ACCESS.delete),
        update: Permission.options(res, ACCESS.update),
        manage: Permission.options(res, ACCESS.manage),
        super: Permission.options(res, ACCESS.super),
      };
      return acc;
    },
    {} as Record<
      DockerApplications,
      Record<keyof typeof ACCESS, ReturnType<typeof Permission.options>>
    >,
  ),
);
