// Entry point: the CDK CLI runs this file to learn what should exist.
import { App, Tags } from 'aws-cdk-lib';
import { PrepHubStack } from '../lib/prephub-stack.js';

const app = new App();

// A stack is one unit of deployment: it is created, updated and deleted together.
new PrepHubStack(app, 'PrepHubCdk', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'ap-southeast-2' },
});

// Added to every resource, so you can tell what CDK created.
Tags.of(app).add('Project', 'prephub');
Tags.of(app).add('ManagedBy', 'cdk');
