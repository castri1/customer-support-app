import type { QueueProps } from 'aws-cdk-lib/aws-sqs';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import type { Construct } from 'constructs';

export { Queue, type DeadLetterQueue } from 'aws-cdk-lib/aws-sqs';

export class FifoQueue extends Queue {
  constructor(scope: Construct, name: string, props: QueueProps) {
    let queueName = name;

    if (!queueName.endsWith('.fifo')) {
      queueName = `${queueName}.fifo`;
    }

    const commonQueueProps: QueueProps = {
      fifo: true,
      queueName: name,
      contentBasedDeduplication: true,
    };

    super(scope, queueName, {
      ...commonQueueProps,
      ...props,
    });
  }
}
