import { Duration } from 'aws-cdk-lib';
import { Architecture, Runtime, Tracing } from 'aws-cdk-lib/aws-lambda';
import type { NodejsFunctionProps } from 'aws-cdk-lib/aws-lambda-nodejs';
import { NodejsFunction as NodejsFunctionCdk } from 'aws-cdk-lib/aws-lambda-nodejs';
import type { Construct } from 'constructs';

export class NodejsFunction extends NodejsFunctionCdk {
  constructor(scope: Construct, name: string, props: NodejsFunctionProps) {
    const commonNodeJsFunctionProps: NodejsFunctionProps = {
      functionName: name,
      handler: 'handler',
      runtime: Runtime.NODEJS_22_X,
      timeout: Duration.seconds(30),
      memorySize: 1024,
      tracing: Tracing.ACTIVE,
      architecture: props.architecture ?? Architecture.ARM_64,
    };

    super(scope, name, {
      ...commonNodeJsFunctionProps,
      bundling: {
        externalModules: ['@aws-sdk/*'],
        ...props.bundling,
      },
      ...props,
    });
  }
}
