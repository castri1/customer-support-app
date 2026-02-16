import {
  CfnApiDestination,
  type CfnApiDestinationProps,
  CfnConnection,
  type CfnConnectionProps,
  Rule as RuleCdk,
  type RuleProps,
} from 'aws-cdk-lib/aws-events';
import type { Construct } from 'constructs';

export {
  EventBus,
  RuleTargetInput,
  Schedule,
} from 'aws-cdk-lib/aws-events';

export class Rule extends RuleCdk {
  constructor(scope: Construct, name: string, props?: RuleProps) {
    const commonRuleProps: RuleProps = {
      ...props,
      ruleName: name,
    };
    super(scope, name, commonRuleProps);
  }
}

export class ApiDestination extends CfnApiDestination {
  constructor(scope: Construct, name: string, props: CfnApiDestinationProps) {
    const commonRuleProps: CfnApiDestinationProps = {
      ...props,
      name,
    };
    super(scope, name, commonRuleProps);
  }
}

export class Connection extends CfnConnection {
  constructor(scope: Construct, name: string, props: CfnConnectionProps) {
    const commonConnectionProps: CfnConnectionProps = {
      ...props,
      name,
    };
    super(scope, name, commonConnectionProps);
  }
}
