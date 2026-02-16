import type { RoleProps } from 'aws-cdk-lib/aws-iam';
import { ManagedPolicy, Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import type { Construct } from 'constructs';
import { join } from 'node:path';

export {
  Effect,
  PolicyDocument,
  PolicyStatement,
  Role,
  ServicePrincipal,
} from 'aws-cdk-lib/aws-iam';

export class RoleLambda extends Role {
  constructor(scope: Construct, functionName: string, props?: RoleProps) {
    const roleName = join(functionName, '-role');

    const assumedBy = new ServicePrincipal('lambda.amazonaws.com');

    const commonManagedPolicies = [
      ManagedPolicy.fromAwsManagedPolicyName(
        'service-role/AWSLambdaBasicExecutionRole',
      ),
      ManagedPolicy.fromAwsManagedPolicyName('AWSXrayWriteOnlyAccess'),
      ManagedPolicy.fromAwsManagedPolicyName(
        'service-role/AWSLambdaVPCAccessExecutionRole',
      ),
      ManagedPolicy.fromAwsManagedPolicyName(
        'CloudWatchLambdaInsightsExecutionRolePolicy',
      ),
    ];

    super(scope, roleName, {
      assumedBy,
      ...(props ?? {}),
      managedPolicies: [
        ...commonManagedPolicies,
        ...(props?.managedPolicies ?? []),
      ],
    });
  }
}
