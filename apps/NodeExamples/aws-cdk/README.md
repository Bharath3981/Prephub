# AWS with CDK (TypeScript)

Rebuild the PrepHub AWS setup as code, one step at a time. The new resources are separate from the ones made by hand.

```
yarn cdk:deploy -> bin/app.ts -> lib/prephub-stack.ts -> CloudFormation template -> AWS
```

## Setup

```bash
yarn install
```
```bash
aws login --profile prephub
```

## Run (from this folder)

Check what exists today (read-only):

```bash
yarn aws:check
```

Once per account and region (creates the `CDKToolkit` stack: an S3 bucket, an ECR repository and IAM roles
that CDK uses to deploy):

```bash
yarn cdk:bootstrap
```

Preview, create, remove:

```bash
yarn cdk:diff
```
```bash
yarn cdk:deploy
```
```bash
yarn cdk:destroy
```

Without AWS access: `yarn typecheck` and `yarn test`.

`cdk.context.json` appears after the first diff: it caches the VPC lookup. Commit it.
`cdk:destroy` does not remove the `CDKToolkit` stack.

## Words to know

- **Construct**: a building block in code (`Cluster`).
- **Stack**: constructs deployed together.
- **Synth**: turning the code into a CloudFormation template.
- **Bootstrap**: one-time preparation of the account for CDK.

## Steps

| Step | What | Status |
|---|---|---|
| 1 | ECS cluster | done |
| 2 | ECR repositories | written |
| 3 | Security groups, IAM role, logs | |
| 4 | RDS and SSM parameters | |
| 5 | Task definitions and services | |
| 6 | Cloud Map and API Gateway | |
