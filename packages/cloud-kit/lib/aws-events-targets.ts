import type {
  CfnRule,
  IRule,
  IRuleTarget,
  RuleTargetConfig,
  RuleTargetInput,
  RuleTargetInputProperties,
} from 'aws-cdk-lib/aws-events';
import type { IRole } from 'aws-cdk-lib/aws-iam';

export { LambdaFunction } from 'aws-cdk-lib/aws-events-targets';

export class CustomEventTransformerTarget implements RuleTargetInput {
  constructor(
    private readonly inputPathsMap: Record<string, string>,
    private readonly inputTemplate: string,
  ) {}

  bind(_rule: IRule): RuleTargetInputProperties {
    return {
      inputPathsMap: this.inputPathsMap,
      inputTemplate: this.inputTemplate,
    };
  }
}

export class ApiDestinationTarget implements IRuleTarget {
  constructor(
    private readonly apiEndpointArn: string,
    private readonly apiDestinationTargetOps: {
      apiKey: string;
      input?: RuleTargetInput;
    },
    private readonly role?: IRole,
    private readonly httpParameters?: CfnRule.HttpParametersProperty,
  ) {}

  bind(_rule: IRule, _id?: string): RuleTargetConfig {
    return {
      arn: this.apiEndpointArn,
      role: this.role,
      input: this.apiDestinationTargetOps?.input,
      httpParameters: {
        ...this.httpParameters,
        headerParameters: {
          'X-Api-Key': this.apiDestinationTargetOps.apiKey,
        },
      },
      retryPolicy: {
        maximumRetryAttempts: 2,
      },
    };
  }
}
