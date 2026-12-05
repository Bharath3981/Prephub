import { CfnOutput, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import { Vpc } from 'aws-cdk-lib/aws-ec2';
import { Repository, TagMutability } from 'aws-cdk-lib/aws-ecr';
import { Cluster, ContainerInsights } from 'aws-cdk-lib/aws-ecs';
import type { Construct } from 'constructs';

export class PrepHubStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Reuse the default VPC. Without this, CDK creates a new VPC with NAT gateways, which cost money.
    const vpc = Vpc.fromLookup(this, 'Vpc', { isDefault: true });

    // Step 1: an empty cluster. "prephub-cdk", so the cluster you made by hand is not touched.
    const cluster = new Cluster(this, 'Cluster', {
      clusterName: 'prephub-cdk',
      vpc,
      containerInsightsV2: ContainerInsights.DISABLED, // extra CloudWatch metrics are paid
    });
    cluster.enableFargateCapacityProviders(); // FARGATE and FARGATE_SPOT

    new CfnOutput(this, 'ClusterName', { value: cluster.clusterName });

    // Step 2: one image repository per container. ECS pulls the images from here.
    for (const name of ['api', 'web', 'migrate']) {
      const repository = new Repository(this, `Repository-${name}`, {
        repositoryName: `prephub-cdk/${name}`,
        imageTagMutability: TagMutability.IMMUTABLE, // a pushed tag can never point to a different image
        lifecycleRules: [{ description: 'Keep the last 10 images', maxImageCount: 10 }],
        // CDK keeps repositories on `destroy` by default. This deletes them, but only while they are empty.
        removalPolicy: RemovalPolicy.DESTROY,
      });

      new CfnOutput(this, `RepositoryUri-${name}`, { value: repository.repositoryUri });
    }
  }
}
