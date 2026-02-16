import {
  WebSocketApi as WebSocketApiCdk,
  type WebSocketApiProps,
} from 'aws-cdk-lib/aws-apigatewayv2';
import type { Construct } from 'constructs';

export { WebSocketStage } from 'aws-cdk-lib/aws-apigatewayv2';

export class WebSocketApi extends WebSocketApiCdk {
  constructor(scope: Construct, name: string, props?: WebSocketApiProps) {
    const commonWebSocketApiProps: WebSocketApiProps = {
      apiName: name,
      ...props,
    };
    super(scope, name, commonWebSocketApiProps);
  }
}
