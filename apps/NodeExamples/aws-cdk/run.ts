// Runs the AWS CLI and the CDK CLI with your temporary `aws login` credentials.
// Usage: tsx run.ts <check|bootstrap|diff|deploy|destroy>
import { execFileSync, spawnSync } from 'node:child_process';

const PROFILE = process.env.AWS_PROFILE ?? 'prephub';
const REGION = 'ap-southeast-2';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// The credentials go to the child process in environment variables: nothing is written or printed.
function awsEnv(): NodeJS.ProcessEnv {
  let json: string;
  try {
    json = execFileSync('aws', ['configure', 'export-credentials', '--profile', PROFILE, '--format', 'process'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch {
    fail(`No valid AWS session. Run: aws login --profile ${PROFILE}`);
  }
  const c = JSON.parse(json) as { AccessKeyId: string; SecretAccessKey: string; SessionToken: string };
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    AWS_REGION: REGION,
    AWS_PAGER: '',
    AWS_ACCESS_KEY_ID: c.AccessKeyId,
    AWS_SECRET_ACCESS_KEY: c.SecretAccessKey,
    AWS_SESSION_TOKEN: c.SessionToken,
  };
  delete env.AWS_PROFILE;
  return env;
}

function run(command: string, args: string[], env: NodeJS.ProcessEnv): void {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { stdio: 'inherit', env });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const action = process.argv[2];

switch (action) {
  case 'check': {
    // Read-only: what exists in the account today.
    const env = awsEnv();
    run('aws', ['sts', 'get-caller-identity', '--query', 'Account', '--output', 'text'], env);
    run('aws', ['ecs', 'list-clusters'], env);
    run('aws', ['ecs', 'describe-clusters', '--clusters', 'prephub', '--include', 'SETTINGS', 'CONFIGURATIONS', 'TAGS'], env);
    run('aws', ['ecs', 'list-services', '--cluster', 'prephub'], env);
    run('aws', ['ecr', 'describe-repositories', '--query', 'repositories[].[repositoryName,imageTagMutability]', '--output', 'text'], env);
    break;
  }
  case 'bootstrap':
  case 'diff':
  case 'deploy':
  case 'destroy':
    run('yarn', ['--silent', 'cdk', action], awsEnv());
    break;
  default:
    fail('Usage: tsx run.ts <check|bootstrap|diff|deploy|destroy>');
}
