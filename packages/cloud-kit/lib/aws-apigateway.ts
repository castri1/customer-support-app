import {
  EndpointType,
  type IntegrationOptions,
  MockIntegration as MockIntegrationCdk,
  PassthroughBehavior,
  type RestApiBaseProps,
  RestApi as RestApiCdk,
} from 'aws-cdk-lib/aws-apigateway';
import type { Construct } from 'constructs';

export {
  AuthorizationType,
  AwsIntegration,
  JsonSchemaType,
  JsonSchemaVersion,
  LambdaIntegration,
  Model,
  RequestValidator,
  type IRestApi,
  type JsonSchema,
} from 'aws-cdk-lib/aws-apigateway';

export class RestApi extends RestApiCdk {
  constructor(scope: Construct, name: string, props?: RestApiBaseProps) {
    const commonRestApiBaseProps: RestApiBaseProps = {
      ...props,
      restApiName: name,
      endpointTypes: [EndpointType.REGIONAL],
    };

    super(scope, name, commonRestApiBaseProps);
  }
}

export class MockIntegration extends MockIntegrationCdk {
  constructor(options?: IntegrationOptions) {
    const commonOptions: IntegrationOptions = {
      integrationResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers':
              "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token,X-Amz-User-Agent,id-token,x-orbita-request-id'",
            'method.response.header.Access-Control-Allow-Methods':
              "'DELETE,GET,HEAD,OPTIONS,PATCH,POST,PUT'",
            'method.response.header.Access-Control-Allow-Origin': "'*'",
          },
        },
      ],
      passthroughBehavior: PassthroughBehavior.NEVER,
      requestTemplates: {
        'application/json': '{"statusCode": 200}',
      },
      ...options,
    };

    super(commonOptions);
  }
}
