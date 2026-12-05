// Checks the generated CloudFormation without calling AWS (CDK uses a placeholder VPC).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { PrepHubStack } from '../lib/prephub-stack.js';

const app = new App();
const stack = new PrepHubStack(app, 'Test', { env: { account: '111111111111', region: 'ap-southeast-2' } });
const template = Template.fromStack(stack);

test('creates one cluster named prephub-cdk', () => {
  template.resourceCountIs('AWS::ECS::Cluster', 1);
  template.hasResourceProperties('AWS::ECS::Cluster', { ClusterName: 'prephub-cdk' });
});

test('creates no network resources that cost money', () => {
  template.resourceCountIs('AWS::EC2::VPC', 0);
  template.resourceCountIs('AWS::EC2::NatGateway', 0);
});

test('creates three repositories with immutable tags', () => {
  template.resourceCountIs('AWS::ECR::Repository', 3);
  for (const name of ['api', 'web', 'migrate']) {
    template.hasResourceProperties('AWS::ECR::Repository', {
      RepositoryName: `prephub-cdk/${name}`,
      ImageTagMutability: 'IMMUTABLE',
    });
  }
});

test('prints the template resources', () => {
  console.log(Object.values(template.toJSON().Resources as Record<string, { Type: string }>).map((r) => r.Type));
});
