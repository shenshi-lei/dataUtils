/* cloud-data.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 cloud.js 之前载入，挂到 window.CloudData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', 'AWS 基础', 'AWS S3', 'AWS EC2', 'AWS IAM', 'AWS Lambda 与日志',
    'AWS 容器与编排', 'AWS 数据库与消息', 'AWS 管理与监控',
    'GCP 基础', 'GCP 存储', 'GCP 计算', 'GCP 服务',
    'Azure 基础', 'Azure 存储', 'Azure 计算', 'Azure 服务',
    '通用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'aws configure',
      title: '配置 AWS 凭证',
      cat: 'AWS 基础',
      desc: '交互式配置 access key、secret、默认区域和输出格式。凭证写入 ~/.aws/credentials，区域等配置写入 ~/.aws/config。',
      usage: 'aws configure [--profile <name>]',
      example: 'aws configure\naws configure --profile prod\n\n# 查看当前生效配置\naws configure list',
      tags: ['configure', '凭证', 'region', 'profile']
    },
    {
      cmd: 'aws configure list',
      title: '查看当前配置',
      cat: 'AWS 基础',
      desc: '显示当前生效的凭证来源、区域和输出格式，可快速确认是否用错账号或区域。',
      usage: 'aws configure list [--profile <name>]',
      example: 'aws configure list\naws configure list --profile prod\naws configure list --profile dev',
      tags: ['configure', 'list', '区域', '账号']
    },
    {
      cmd: 'aws configure set',
      title: '非交互写入配置',
      cat: 'AWS 基础',
      desc: '直接写入单项配置，适合脚本初始化。可设置 region、output、aws_access_key_id 等键。',
      usage: 'aws configure set <key> <value> [--profile <name>]',
      example: 'aws configure set region ap-northeast-1\naws configure set output json --profile prod\naws configure set aws_access_key_id AKIAEXAMPLE --profile dev',
      tags: ['configure', 'set', 'region', 'output']
    },
    {
      cmd: 'aws sts get-caller-identity',
      title: '验证当前身份',
      cat: 'AWS 基础',
      desc: '返回当前凭证对应的账号、用户或角色 ARN。排查权限问题前先运行它确认身份。',
      usage: 'aws sts get-caller-identity [--profile <name>]',
      example: 'aws sts get-caller-identity\naws sts get-caller-identity --profile prod\naws sts get-caller-identity --query Account --output text',
      tags: ['sts', 'identity', '账号', '身份']
    },
    {
      cmd: 'aws --profile --region --output',
      title: '全局参数',
      cat: 'AWS 基础',
      desc: '--profile 选择凭证，--region 指定区域，--output 控制 json、table、text 等输出格式。三个参数可放在任意子命令之后。',
      usage: 'aws <service> <action> --profile <name> --region <region> --output <format>',
      example: 'aws s3 ls --profile prod --region us-east-1\naws ec2 describe-instances --output table\naws iam list-users --output json\n\n# 也可用环境变量\nexport AWS_PROFILE=prod\nexport AWS_REGION=us-east-1',
      tags: ['profile', 'region', 'output', '全局参数']
    },
    {
      cmd: 'aws sso login',
      title: 'SSO 登录',
      cat: 'AWS 基础',
      desc: '使用 IAM Identity Center（SSO）登录并缓存临时凭证。登录后按 profile 正常调用命令，过期后重新执行即可。',
      usage: 'aws sso login [--profile <name>]',
      example: 'aws sso login --profile corp\naws sts get-caller-identity --profile corp\naws sso logout',
      tags: ['sso', 'login', 'identity center', '临时凭证']
    },
    {
      cmd: 'aws ec2 describe-regions',
      title: '列出可用区域',
      cat: 'AWS 基础',
      desc: '查询账号可用的区域名称，常用于批量遍历区域或确认区域代码。',
      usage: 'aws ec2 describe-regions [--all-regions]',
      example: 'aws ec2 describe-regions --query "Regions[].RegionName" --output text\naws ec2 describe-regions --all-regions --query "Regions[].RegionName" --output text',
      tags: ['ec2', 'region', '区域', '列表']
    },
    {
      cmd: 'aws s3 ls',
      title: '列出 S3 对象',
      cat: 'AWS S3',
      desc: '不带参数列出账号下所有 bucket；带 bucket 或前缀时列出对象。--human-readable 与 --summarize 便于查看大小。',
      usage: 'aws s3 ls [s3://<bucket>[/<prefix>]]',
      example: 'aws s3 ls\naws s3 ls s3://my-bucket\naws s3 ls s3://my-bucket/logs/ --human-readable --summarize',
      tags: ['s3', 'ls', 'bucket', '对象']
    },
    {
      cmd: 'aws s3 cp',
      title: '复制单个对象',
      cat: 'AWS S3',
      desc: '在本地与 S3 之间上传、下载，或在两个 S3 位置之间复制。源或目标写 - 表示标准输入输出。',
      usage: 'aws s3 cp <src> <dst> [--recursive]',
      example: 'aws s3 cp ./app.zip s3://my-bucket/releases/app.zip\naws s3 cp s3://my-bucket/config.json ./\naws s3 cp - s3://my-bucket/stdin.txt < input.txt\naws s3 cp s3://src-bucket/a.txt s3://dst-bucket/a.txt',
      tags: ['s3', 'cp', '上传', '下载']
    },
    {
      cmd: 'aws s3 cp --recursive',
      title: '递归复制目录',
      cat: 'AWS S3',
      desc: '递归复制整个目录或前缀，可用 --exclude 与 --include 过滤文件，规则按顺序生效。',
      usage: 'aws s3 cp <src> <dst> --recursive [--exclude <pat>] [--include <pat>]',
      example: 'aws s3 cp ./dist s3://my-bucket/site --recursive\naws s3 cp s3://my-bucket/data ./data --recursive\naws s3 cp ./dist s3://my-bucket/site --recursive --exclude "*.map"',
      tags: ['s3', 'cp', 'recursive', '目录']
    },
    {
      cmd: 'aws s3 sync',
      title: '增量同步',
      cat: 'AWS S3',
      desc: '只传输有变化的文件，默认不会删除目标端多余对象。先用 --dryrun 查看将要执行的操作。',
      usage: 'aws s3 sync <src> <dst> [--delete] [--dryrun]',
      example: 'aws s3 sync ./dist s3://my-bucket/site\naws s3 sync s3://my-bucket/backup ./backup\naws s3 sync ./dist s3://my-bucket/site --dryrun',
      tags: ['s3', 'sync', '同步', '增量']
    },
    {
      cmd: 'aws s3 sync --delete',
      title: '镜像同步并删除',
      cat: 'AWS S3',
      desc: '让目标与源完全一致，会删除目标端源中不存在的对象，适合部署静态站点。执行前务必先 --dryrun。',
      usage: 'aws s3 sync <src> <dst> --delete [--dryrun]',
      example: 'aws s3 sync ./dist s3://my-bucket/site --delete --dryrun\naws s3 sync ./dist s3://my-bucket/site --delete',
      tags: ['s3', 'sync', 'delete', '镜像']
    },
    {
      cmd: 'aws s3 rm',
      title: '删除 S3 对象',
      cat: 'AWS S3',
      desc: '删除单个对象或整个前缀。--recursive 会删除前缀下全部对象，操作不可恢复，建议先 dryrun。',
      usage: 'aws s3 rm <s3://...> [--recursive] [--dryrun]',
      example: 'aws s3 rm s3://my-bucket/tmp/a.txt\naws s3 rm s3://my-bucket/tmp/ --recursive\naws s3 rm s3://my-bucket/tmp/ --recursive --dryrun',
      tags: ['s3', 'rm', '删除', 'recursive']
    },
    {
      cmd: 'aws s3 presign',
      title: '生成预签名 URL',
      cat: 'AWS S3',
      desc: '生成带签名的临时访问 URL，默认 3600 秒，最长 604800 秒（7 天）。适合临时分享私有对象。',
      usage: 'aws s3 presign <s3://bucket/key> [--expires-in <seconds>]',
      example: 'aws s3 presign s3://my-bucket/report.pdf\naws s3 presign s3://my-bucket/report.pdf --expires-in 600\naws s3 presign s3://my-bucket/report.pdf --expires-in 86400 --region us-east-1',
      tags: ['s3', 'presign', '签名', '临时链接']
    },
    {
      cmd: 'aws s3 mb',
      title: '创建 bucket',
      cat: 'AWS S3',
      desc: '创建 bucket，名称全局唯一。通常需要指定与账号所在区域匹配的 --region；删除用 aws s3 rb。',
      usage: 'aws s3 mb s3://<bucket> [--region <region>]',
      example: 'aws s3 mb s3://my-unique-bucket-2026\naws s3 mb s3://my-unique-bucket-2026 --region ap-northeast-1\naws s3 rb s3://my-unique-bucket-2026 --force',
      tags: ['s3', 'mb', 'bucket', '创建']
    },
    {
      cmd: 'aws s3api list-objects-v2',
      title: '分页列出对象',
      cat: 'AWS S3',
      desc: '底层 S3 API，支持前缀、分页和 JMESPath 查询，适合脚本处理大 bucket。',
      usage: 'aws s3api list-objects-v2 --bucket <bucket> [--prefix <p>] [--query <expr>]',
      example: 'aws s3api list-objects-v2 --bucket my-bucket --prefix logs/ --max-items 20\naws s3api list-objects-v2 --bucket my-bucket --query "Contents[].Key" --output text\naws s3api list-objects-v2 --bucket my-bucket --query "sort_by(Contents,&LastModified)[-5:].[Key,Size]" --output table',
      tags: ['s3api', 'list-objects-v2', '分页', '对象']
    },
    {
      cmd: 'aws ec2 describe-instances',
      title: '查看 EC2 实例',
      cat: 'AWS EC2',
      desc: '列出实例详情，默认包含已终止实例。常用 --query 只保留实例 ID、状态和 IP。',
      usage: 'aws ec2 describe-instances [--filters ...] [--query ...]',
      example: 'aws ec2 describe-instances --query "Reservations[].Instances[].[InstanceId,State.Name,PrivateIpAddress]" --output table\naws ec2 describe-instances --filters "Name=instance-state-name,Values=running"',
      tags: ['ec2', 'describe', '实例', '状态']
    },
    {
      cmd: 'aws ec2 describe-instances --filters',
      title: '按条件过滤实例',
      cat: 'AWS EC2',
      desc: '按状态、标签、VPC、实例类型等过滤。标签过滤写成 Name=tag:Name,Values=web-*。',
      usage: 'aws ec2 describe-instances --filters "Name=<field>,Values=<v1,v2>"',
      example: 'aws ec2 describe-instances --filters "Name=instance-state-name,Values=running"\naws ec2 describe-instances --filters "Name=tag:Env,Values=prod" "Name=instance-type,Values=t3.micro"\naws ec2 describe-instances --filters "Name=tag:Name,Values=web-*" --query "Reservations[].Instances[].InstanceId" --output text',
      tags: ['ec2', 'filters', '标签', '过滤']
    },
    {
      cmd: 'aws ec2 start-instances',
      title: '启动实例',
      cat: 'AWS EC2',
      desc: '启动已停止的实例，可一次传入多个 ID。配合 aws ec2 wait 等待进入 running 状态。',
      usage: 'aws ec2 start-instances --instance-ids <id...>',
      example: 'aws ec2 start-instances --instance-ids i-0123456789abcdef0\naws ec2 start-instances --instance-ids i-aaa i-bbb i-ccc\naws ec2 wait instance-running --instance-ids i-0123456789abcdef0',
      tags: ['ec2', 'start', '启动', '实例']
    },
    {
      cmd: 'aws ec2 stop-instances',
      title: '停止实例',
      cat: 'AWS EC2',
      desc: '停止实例并保留 EBS 磁盘，停止后不计 CPU 费用。--force 强制停止可能造成数据丢失。',
      usage: 'aws ec2 stop-instances --instance-ids <id...> [--force]',
      example: 'aws ec2 stop-instances --instance-ids i-0123456789abcdef0\naws ec2 stop-instances --instance-ids i-aaa i-bbb\naws ec2 stop-instances --instance-ids i-0123456789abcdef0 --force\naws ec2 wait instance-stopped --instance-ids i-0123456789abcdef0',
      tags: ['ec2', 'stop', '停止', '实例']
    },
    {
      cmd: 'aws ec2 terminate-instances',
      title: '终止实例',
      cat: 'AWS EC2',
      desc: '永久终止实例，根卷默认随实例删除，操作不可恢复。批量终止前先确认实例 ID。',
      usage: 'aws ec2 terminate-instances --instance-ids <id...>',
      example: 'aws ec2 terminate-instances --instance-ids i-0123456789abcdef0\naws ec2 terminate-instances --instance-ids i-aaa i-bbb\naws ec2 wait instance-terminated --instance-ids i-0123456789abcdef0',
      tags: ['ec2', 'terminate', '终止', '删除']
    },
    {
      cmd: 'aws ec2 describe-security-groups',
      title: '查看安全组',
      cat: 'AWS EC2',
      desc: '查看安全组入站和出站规则，端口不通时先用它确认放行范围。',
      usage: 'aws ec2 describe-security-groups [--group-ids ...] [--filters ...]',
      example: 'aws ec2 describe-security-groups --group-ids sg-0123456789abcdef0\naws ec2 describe-security-groups --filters "Name=group-name,Values=web-sg"\naws ec2 describe-security-groups --query "SecurityGroups[].IpPermissions" --output json',
      tags: ['ec2', 'security-group', '安全组', '端口']
    },
    {
      cmd: 'aws ec2 describe-images',
      title: '查询 AMI 镜像',
      cat: 'AWS EC2',
      desc: '按所有者与名称过滤镜像，常用来取最新 Amazon Linux 或 Ubuntu AMI ID。',
      usage: 'aws ec2 describe-images --owners <owner> --filters "Name=name,Values=<pattern>"',
      example: 'aws ec2 describe-images --owners self\naws ec2 describe-images --owners amazon --filters "Name=name,Values=al2023-ami-*-x86_64" --query "reverse(sort_by(Images,&CreationDate))[0].ImageId" --output text',
      tags: ['ec2', 'ami', '镜像', 'image']
    },
    {
      cmd: 'aws ec2 create-tags',
      title: '给资源打标签',
      cat: 'AWS EC2',
      desc: '为实例、卷、快照等资源添加或覆盖标签，便于成本分摊和批量筛选。',
      usage: 'aws ec2 create-tags --resources <id...> --tags Key=<k>,Value=<v>',
      example: 'aws ec2 create-tags --resources i-0123456789abcdef0 --tags Key=Env,Value=prod\naws ec2 create-tags --resources i-aaa i-bbb --tags Key=Owner,Value=team-a Key=Env,Value=dev',
      tags: ['ec2', 'tag', '标签', '资源']
    },
    {
      cmd: 'aws iam list-users',
      title: '列出 IAM 用户',
      cat: 'AWS IAM',
      desc: '列出账号下的 IAM 用户及创建时间，可用于审计长期未登录或多余账号。',
      usage: 'aws iam list-users [--query ...]',
      example: 'aws iam list-users\naws iam list-users --query "Users[].[UserName,CreateDate]" --output table\naws iam list-users --query "Users[?PasswordLastUsed==null].UserName" --output text',
      tags: ['iam', 'user', '用户', '审计']
    },
    {
      cmd: 'aws iam create-user',
      title: '创建 IAM 用户',
      cat: 'AWS IAM',
      desc: '创建 IAM 用户，默认没有任何权限，需要再附加策略或加入用户组。',
      usage: 'aws iam create-user --user-name <name>',
      example: 'aws iam create-user --user-name deploy-bot\naws iam create-user --user-name alice --tags Key=Team,Value=dev\naws iam get-user --user-name deploy-bot',
      tags: ['iam', 'create-user', '用户', '创建']
    },
    {
      cmd: 'aws iam attach-user-policy',
      title: '附加托管策略',
      cat: 'AWS IAM',
      desc: '把 AWS 托管策略或自定义策略附加到用户。策略 ARN 可用 iam list-policies 查询。',
      usage: 'aws iam attach-user-policy --user-name <name> --policy-arn <arn>',
      example: 'aws iam attach-user-policy --user-name deploy-bot --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess\naws iam list-attached-user-policies --user-name deploy-bot\naws iam attach-user-policy --user-name deploy-bot --policy-arn arn:aws:iam::123456789012:policy/DeployPolicy',
      tags: ['iam', 'policy', '策略', '权限']
    },
    {
      cmd: 'aws iam list-attached-user-policies',
      title: '查看用户策略',
      cat: 'AWS IAM',
      desc: '列出用户已附加的托管策略，排查权限来源时配合策略模拟器使用。',
      usage: 'aws iam list-attached-user-policies --user-name <name>',
      example: 'aws iam list-attached-user-policies --user-name deploy-bot\naws iam list-attached-user-policies --user-name deploy-bot --query "AttachedPolicies[].PolicyArn" --output text',
      tags: ['iam', 'policy', '用户策略', '权限']
    },
    {
      cmd: 'aws iam create-access-key',
      title: '创建访问密钥',
      cat: 'AWS IAM',
      desc: '为用户创建 access key，SecretAccessKey 只在创建时返回一次，务必立即安全保存。',
      usage: 'aws iam create-access-key --user-name <name>',
      example: 'aws iam create-access-key --user-name deploy-bot\naws iam list-access-keys --user-name deploy-bot\naws iam update-access-key --user-name deploy-bot --access-key-id AKIAEXAMPLE --status Inactive',
      tags: ['iam', 'access-key', '密钥', '凭证']
    },
    {
      cmd: 'aws iam list-roles',
      title: '列出 IAM 角色',
      cat: 'AWS IAM',
      desc: '列出角色及 ARN，常用于确认 CI/CD、Lambda 或跨账号角色是否存在。',
      usage: 'aws iam list-roles [--query ...]',
      example: 'aws iam list-roles\naws iam list-roles --query "Roles[].[RoleName,Arn]" --output table\naws iam get-role --role-name github-actions-deploy',
      tags: ['iam', 'role', '角色', '权限']
    },
    {
      cmd: 'aws lambda list-functions',
      title: '列出 Lambda 函数',
      cat: 'AWS Lambda 与日志',
      desc: '列出函数名称、运行时、内存和最近修改时间，快速了解账号下的函数清单。',
      usage: 'aws lambda list-functions [--query ...]',
      example: 'aws lambda list-functions\naws lambda list-functions --query "Functions[].[FunctionName,Runtime,MemorySize]" --output table',
      tags: ['lambda', 'list', '函数', '运行时']
    },
    {
      cmd: 'aws lambda invoke',
      title: '调用 Lambda 函数',
      cat: 'AWS Lambda 与日志',
      desc: '同步调用函数，响应体写入指定文件。--payload 传 JSON，新版 CLI 需加 --cli-binary-format raw-in-base64-out。',
      usage: 'aws lambda invoke --function-name <name> --payload <json> <outfile>',
      example: 'aws lambda invoke --function-name hello out.json\naws lambda invoke --function-name hello --payload "{\"name\":\"Ada\"}" --cli-binary-format raw-in-base64-out out.json\ncat out.json',
      tags: ['lambda', 'invoke', '调用', 'payload']
    },
    {
      cmd: 'aws lambda update-function-code',
      title: '部署函数代码',
      cat: 'AWS Lambda 与日志',
      desc: '上传新的 zip 包或指向 S3 对象来更新函数代码，之后可用 wait 等待更新完成。',
      usage: 'aws lambda update-function-code --function-name <name> --zip-file fileb://<path>',
      example: 'aws lambda update-function-code --function-name hello --zip-file fileb://dist/function.zip\naws lambda update-function-code --function-name hello --s3-bucket my-bucket --s3-key function.zip\naws lambda wait function-updated --function-name hello',
      tags: ['lambda', 'deploy', '部署', 'zip']
    },
    {
      cmd: 'aws lambda get-function',
      title: '查看函数详情',
      cat: 'AWS Lambda 与日志',
      desc: '查看函数配置、代码下载位置和最近修改时间，排查环境变量与超时设置。',
      usage: 'aws lambda get-function --function-name <name>',
      example: 'aws lambda get-function --function-name hello\naws lambda get-function --function-name hello --query "Configuration.[Runtime,MemorySize,LastModified]" --output table',
      tags: ['lambda', 'get', '配置', '详情']
    },
    {
      cmd: 'aws logs tail',
      title: '实时跟踪日志',
      cat: 'AWS Lambda 与日志',
      desc: '类似 tail -f 跟踪 CloudWatch 日志组，--since 指定回看时间，--filter-pattern 过滤关键字。',
      usage: 'aws logs tail <log-group> [--follow] [--since <duration>]',
      example: 'aws logs tail /aws/lambda/hello --follow\naws logs tail /aws/lambda/hello --since 1h\naws logs tail /aws/lambda/hello --since 30m --filter-pattern ERROR',
      tags: ['logs', 'tail', '日志', 'cloudwatch']
    },
    {
      cmd: 'aws logs filter-log-events',
      title: '检索历史日志',
      cat: 'AWS Lambda 与日志',
      desc: '按时间范围和过滤模式检索日志事件，适合定位历史错误。时间戳单位为毫秒。',
      usage: 'aws logs filter-log-events --log-group-name <group> [--filter-pattern <p>]',
      example: 'aws logs filter-log-events --log-group-name /aws/lambda/hello --start-time 1700000000000\naws logs filter-log-events --log-group-name /aws/lambda/hello --filter-pattern "ERROR"\naws logs filter-log-events --log-group-name /aws/lambda/hello --filter-pattern "{ $.level = \"error\" }"',
      tags: ['logs', 'filter', '检索', '错误']
    },
    {
      cmd: 'aws logs describe-log-groups',
      title: '列出日志组',
      cat: 'AWS Lambda 与日志',
      desc: '列出日志组、保留天数和存储量，便于清理未设置保留期的日志组。',
      usage: 'aws logs describe-log-groups [--log-group-name-prefix <p>]',
      example: 'aws logs describe-log-groups\naws logs describe-log-groups --log-group-name-prefix /aws/lambda/\naws logs describe-log-groups --query "logGroups[].[logGroupName,retentionInDays]" --output table',
      tags: ['logs', 'log-group', '日志组', '保留期']
    },
    {
      cmd: 'gcloud init',
      title: '初始化 gcloud',
      cat: 'GCP 基础',
      desc: '引导完成登录、选择默认项目和区域。新环境第一次使用 gcloud 时运行。',
      usage: 'gcloud init',
      example: 'gcloud init\ngcloud init --console-only\ngcloud version',
      tags: ['gcloud', 'init', '初始化', '项目']
    },
    {
      cmd: 'gcloud auth login',
      title: '登录 Google 账号',
      cat: 'GCP 基础',
      desc: '通过浏览器登录个人账号，凭证供 gcloud 命令使用。可指定账号邮箱避免登错。',
      usage: 'gcloud auth login [account]',
      example: 'gcloud auth login\ngcloud auth login alice@example.com\ngcloud auth list',
      tags: ['gcloud', 'auth', 'login', '登录']
    },
    {
      cmd: 'gcloud auth list',
      title: '查看已登录账号',
      cat: 'GCP 基础',
      desc: '列出所有已认证账号，星号表示当前激活账号。脚本中可用 --filter 只取激活账号。',
      usage: 'gcloud auth list [--filter=...]',
      example: 'gcloud auth list\ngcloud auth list --filter=status:ACTIVE --format="value(account)"\ngcloud config get-value account',
      tags: ['gcloud', 'auth', '账号', '激活']
    },
    {
      cmd: 'gcloud auth application-default login',
      title: '生成 ADC 凭证',
      cat: 'GCP 基础',
      desc: '生成 Application Default Credentials，供本地代码中的 Google 客户端库自动读取。',
      usage: 'gcloud auth application-default login',
      example: 'gcloud auth application-default login\ngcloud auth application-default print-access-token\ngcloud auth application-default revoke',
      tags: ['gcloud', 'adc', '凭证', '客户端库']
    },
    {
      cmd: 'gcloud config set project',
      title: '设置默认项目',
      cat: 'GCP 基础',
      desc: '设置后续 gcloud 命令默认使用的项目，避免每条命令都带 --project。',
      usage: 'gcloud config set project <project-id>',
      example: 'gcloud config set project my-project-123\ngcloud config get-value project\ngcloud config list',
      tags: ['gcloud', 'config', 'project', '项目']
    },
    {
      cmd: 'gcloud config configurations',
      title: '管理多套配置',
      cat: 'GCP 基础',
      desc: '创建和切换命名配置，把账号、项目、区域组合隔离，适合在多个客户或环境间切换。',
      usage: 'gcloud config configurations <create|activate|list|describe> [name]',
      example: 'gcloud config configurations create work\ngcloud config configurations activate work\ngcloud config set account alice@example.com\ngcloud config set project my-project-123\ngcloud config configurations list',
      tags: ['gcloud', 'config', '配置', '切换']
    },
    {
      cmd: 'gcloud projects list',
      title: '列出项目',
      cat: 'GCP 基础',
      desc: '列出当前账号可访问的项目及项目号，确认 project-id 时使用。',
      usage: 'gcloud projects list [--filter ...]',
      example: 'gcloud projects list\ngcloud projects list --filter="name:prod"\ngcloud projects list --format="table(projectId,name)"',
      tags: ['gcloud', 'projects', '项目', '列表']
    },
    {
      cmd: 'gcloud config list',
      title: '查看当前配置',
      cat: 'GCP 基础',
      desc: '显示当前账号、项目、区域和 zone，排查命令作用到错误项目时先看这里。',
      usage: 'gcloud config list [section]',
      example: 'gcloud config list\ngcloud config list compute\ngcloud config list --format=json',
      tags: ['gcloud', 'config', '区域', '账号']
    },
    {
      cmd: 'gcloud storage ls',
      title: '列出存储对象',
      cat: 'GCP 存储',
      desc: '列出 bucket 或对象，-l 显示大小和时间，-r 递归展开前缀。',
      usage: 'gcloud storage ls [gs://...] [-l] [-r]',
      example: 'gcloud storage ls\ngcloud storage ls gs://my-bucket\ngcloud storage ls -l gs://my-bucket/logs/\ngcloud storage ls -r gs://my-bucket/**',
      tags: ['gcloud', 'storage', 'ls', 'bucket']
    },
    {
      cmd: 'gcloud storage cp',
      title: '上传下载对象',
      cat: 'GCP 存储',
      desc: '在本地与 Cloud Storage 之间复制对象，-r 递归处理目录，支持通配符。',
      usage: 'gcloud storage cp <src> <dst> [-r]',
      example: 'gcloud storage cp ./app.zip gs://my-bucket/app.zip\ngcloud storage cp gs://my-bucket/report.pdf ./\ngcloud storage cp -r ./dist gs://my-bucket/site',
      tags: ['gcloud', 'storage', 'cp', '上传']
    },
    {
      cmd: 'gcloud storage rsync',
      title: '增量同步目录',
      cat: 'GCP 存储',
      desc: '递归同步目录，只传输变化内容。加 --delete-unmatched-destination-objects 可删除目标端多余对象。',
      usage: 'gcloud storage rsync <src> <dst> [-r] [--delete-unmatched-destination-objects]',
      example: 'gcloud storage rsync -r ./dist gs://my-bucket/site\ngcloud storage rsync -r ./dist gs://my-bucket/site --delete-unmatched-destination-objects\ngcloud storage rsync -r gs://my-bucket/backup ./backup',
      tags: ['gcloud', 'storage', 'rsync', '同步']
    },
    {
      cmd: 'gcloud storage rm',
      title: '删除存储对象',
      cat: 'GCP 存储',
      desc: '删除对象或整个前缀，-r 递归删除。开启版本控制时可加 --all-versions 一并清理历史版本。',
      usage: 'gcloud storage rm <gs://...> [-r] [--all-versions]',
      example: 'gcloud storage rm gs://my-bucket/tmp/a.txt\ngcloud storage rm -r gs://my-bucket/tmp/\ngcloud storage rm --all-versions gs://my-bucket/tmp/a.txt',
      tags: ['gcloud', 'storage', 'rm', '删除']
    },
    {
      cmd: 'gcloud storage mv',
      title: '移动或重命名对象',
      cat: 'GCP 存储',
      desc: '移动对象到新路径或重命名，跨 bucket 也可使用。底层是复制后删除。',
      usage: 'gcloud storage mv <src> <dst>',
      example: 'gcloud storage mv gs://my-bucket/a.txt gs://my-bucket/archive/a.txt\ngcloud storage mv gs://src-bucket/a.txt gs://dst-bucket/a.txt',
      tags: ['gcloud', 'storage', 'mv', '重命名']
    },
    {
      cmd: 'gcloud storage buckets create',
      title: '创建 bucket',
      cat: 'GCP 存储',
      desc: '创建 Cloud Storage bucket，名称全局唯一，需指定位置，可选存储类别和访问控制。',
      usage: 'gcloud storage buckets create gs://<bucket> --location=<loc>',
      example: 'gcloud storage buckets create gs://my-bucket-2026 --location=asia-northeast1\ngcloud storage buckets create gs://my-bucket-2026 --location=US --default-storage-class=NEARLINE\ngcloud storage buckets list',
      tags: ['gcloud', 'storage', 'bucket', '创建']
    },
    {
      cmd: 'gcloud compute instances list',
      title: '列出 Compute 实例',
      cat: 'GCP 计算',
      desc: '列出实例、状态、内外网 IP 和 zone。可用 --filter 与 --format 精简输出。',
      usage: 'gcloud compute instances list [--filter ...] [--format ...]',
      example: 'gcloud compute instances list\ngcloud compute instances list --filter="status=RUNNING"\ngcloud compute instances list --format="table(name,zone,networkInterfaces[0].accessConfigs[0].natIP)"',
      tags: ['gcloud', 'compute', 'instances', '实例']
    },
    {
      cmd: 'gcloud compute instances start',
      title: '启动 Compute 实例',
      cat: 'GCP 计算',
      desc: '启动已停止的实例，需要指定 zone，可一次启动同 zone 下的多个实例。',
      usage: 'gcloud compute instances start <name...> [--zone=<zone>]',
      example: 'gcloud compute instances start web-1 --zone=asia-northeast1-a\ngcloud compute instances start web-1 web-2 --zone=asia-northeast1-a',
      tags: ['gcloud', 'compute', 'start', '启动']
    },
    {
      cmd: 'gcloud compute instances stop',
      title: '停止 Compute 实例',
      cat: 'GCP 计算',
      desc: '停止实例并保留磁盘，停止后不计 CPU 费用。--async 立即返回，不等待操作完成。',
      usage: 'gcloud compute instances stop <name...> [--zone=<zone>]',
      example: 'gcloud compute instances stop web-1 --zone=asia-northeast1-a\ngcloud compute instances stop web-1 --zone=asia-northeast1-a --async',
      tags: ['gcloud', 'compute', 'stop', '停止']
    },
    {
      cmd: 'gcloud compute instances describe',
      title: '查看实例详情',
      cat: 'GCP 计算',
      desc: '查看实例完整配置，包括磁盘、网络、元数据和标签。',
      usage: 'gcloud compute instances describe <name> --zone=<zone>',
      example: 'gcloud compute instances describe web-1 --zone=asia-northeast1-a\ngcloud compute instances describe web-1 --zone=asia-northeast1-a --format=json',
      tags: ['gcloud', 'compute', 'describe', '详情']
    },
    {
      cmd: 'gcloud compute ssh',
      title: 'SSH 登录实例',
      cat: 'GCP 计算',
      desc: '自动处理密钥并登录实例。没有外部 IP 时可加 --tunnel-through-iap 走 IAP 隧道。',
      usage: 'gcloud compute ssh <name> --zone=<zone>',
      example: 'gcloud compute ssh web-1 --zone=asia-northeast1-a\ngcloud compute ssh web-1 --zone=asia-northeast1-a --tunnel-through-iap\ngcloud compute ssh web-1 --zone=asia-northeast1-a --command="uptime"',
      tags: ['gcloud', 'compute', 'ssh', '登录']
    },
    {
      cmd: 'gcloud container clusters get-credentials',
      title: '获取 GKE 凭证',
      cat: 'GCP 计算',
      desc: '拉取 GKE 集群凭证并写入 kubeconfig，之后可直接用 kubectl 操作集群。',
      usage: 'gcloud container clusters get-credentials <cluster> --zone=<zone>|--region=<region>',
      example: 'gcloud container clusters get-credentials prod --region=asia-northeast1\ngcloud container clusters get-credentials dev --zone=asia-northeast1-a --project=my-project\nkubectl config current-context',
      tags: ['gcloud', 'gke', 'kubeconfig', 'kubectl']
    },
    {
      cmd: 'gcloud compute instances create',
      title: '创建 Compute 实例',
      cat: 'GCP 计算',
      desc: '创建虚拟机，需指定 zone、机器类型和镜像。可用 --tags 绑定防火墙规则。',
      usage: 'gcloud compute instances create <name> --zone=<zone> --machine-type=<type>',
      example: 'gcloud compute instances create web-1 --zone=asia-northeast1-a --machine-type=e2-micro --image-family=debian-12 --image-project=debian-cloud\ngcloud compute instances create web-2 --zone=asia-northeast1-a --machine-type=e2-small --tags=http-server',
      tags: ['gcloud', 'compute', 'create', '创建']
    },
    {
      cmd: 'az login',
      title: '登录 Azure',
      cat: 'Azure 基础',
      desc: '通过浏览器登录 Azure，可指定租户。无图形界面时使用 --use-device-code 设备码登录。',
      usage: 'az login [--tenant <tenant>]',
      example: 'az login\naz login --tenant contoso.onmicrosoft.com\naz login --use-device-code\naz account show',
      tags: ['az', 'login', '登录', '租户']
    },
    {
      cmd: 'az account show',
      title: '查看当前订阅',
      cat: 'Azure 基础',
      desc: '显示当前订阅、租户和登录用户，确认命令作用在正确订阅上。',
      usage: 'az account show',
      example: 'az account show\naz account show --query "{sub:name,id:id,user:user.name}" --output table\naz account show --output json',
      tags: ['az', 'account', '订阅', '租户']
    },
    {
      cmd: 'az account list',
      title: '列出订阅',
      cat: 'Azure 基础',
      desc: '列出可访问的订阅，默认只显示已启用订阅，--all 包含已禁用订阅。',
      usage: 'az account list [--all] [--output table]',
      example: 'az account list --output table\naz account list --all --output table\naz account list --query "[].{Name:name,Id:id}" --output table',
      tags: ['az', 'account', '订阅', '列表']
    },
    {
      cmd: 'az account set',
      title: '切换默认订阅',
      cat: 'Azure 基础',
      desc: '切换当前默认订阅，后续命令都会作用于该订阅。可用订阅名称或 ID。',
      usage: 'az account set --subscription <id|name>',
      example: 'az account set --subscription "My Subscription"\naz account set --subscription 00000000-0000-0000-0000-000000000000\naz account show --query name --output tsv',
      tags: ['az', 'account', 'set', '订阅']
    },
    {
      cmd: 'az group create',
      title: '创建资源组',
      cat: 'Azure 基础',
      desc: '创建资源组，需指定名称和区域。资源组是 Azure 资源的基本管理边界。',
      usage: 'az group create --name <name> --location <loc>',
      example: 'az group create --name rg-demo --location japaneast\naz group create --name rg-demo --location japaneast --tags env=dev owner=team-a\naz group show --name rg-demo',
      tags: ['az', 'group', '资源组', '创建']
    },
    {
      cmd: 'az group list',
      title: '列出资源组',
      cat: 'Azure 基础',
      desc: '列出当前订阅下的资源组及区域，配合 --query 可只取名称。',
      usage: 'az group list [--output table]',
      example: 'az group list --output table\naz group list --query "[].{Name:name,Location:location}" --output table',
      tags: ['az', 'group', '资源组', '列表']
    },
    {
      cmd: 'az group delete',
      title: '删除资源组',
      cat: 'Azure 基础',
      desc: '删除资源组及其内部所有资源，操作不可恢复。--no-wait 异步执行，--yes 跳过确认。',
      usage: 'az group delete --name <name> [--yes] [--no-wait]',
      example: 'az group delete --name rg-demo --yes\naz group delete --name rg-demo --yes --no-wait\naz group list --query "[].name" --output tsv',
      tags: ['az', 'group', 'delete', '删除']
    },
    {
      cmd: 'az configure --defaults',
      title: '设置默认参数',
      cat: 'Azure 基础',
      desc: '为当前 CLI 配置设置默认资源组、位置等，减少重复参数。用空值可清除默认项。',
      usage: 'az configure --defaults group=<name> location=<loc>',
      example: 'az configure --defaults group=rg-demo location=japaneast\naz configure --list-defaults\naz configure --defaults group=',
      tags: ['az', 'configure', '默认值', '资源组']
    },
    {
      cmd: 'az storage account create',
      title: '创建存储账户',
      cat: 'Azure 存储',
      desc: '创建存储账户，名称全局唯一且只能使用小写字母和数字。--sku 决定冗余级别。',
      usage: 'az storage account create --name <name> --resource-group <rg> --location <loc> --sku <sku>',
      example: 'az storage account create --name mystorage2026 --resource-group rg-demo --location japaneast --sku Standard_LRS\naz storage account create --name mystorage2026 --resource-group rg-demo --location japaneast --sku Standard_GRS --kind StorageV2',
      tags: ['az', 'storage', 'account', '存储账户']
    },
    {
      cmd: 'az storage account list',
      title: '列出存储账户',
      cat: 'Azure 存储',
      desc: '列出存储账户及基本信息，可限定资源组或只看名称。',
      usage: 'az storage account list [--resource-group <rg>]',
      example: 'az storage account list --output table\naz storage account list --resource-group rg-demo --output table\naz storage account show --name mystorage2026 --resource-group rg-demo',
      tags: ['az', 'storage', 'account', '列表']
    },
    {
      cmd: 'az storage account keys list',
      title: '获取存储账户密钥',
      cat: 'Azure 存储',
      desc: '获取账户访问密钥，用于生成连接字符串或 SAS。密钥权限很高，注意不要提交到仓库。',
      usage: 'az storage account keys list --account-name <name> --resource-group <rg>',
      example: 'az storage account keys list --account-name mystorage2026 --resource-group rg-demo --output table\naz storage account show-connection-string --name mystorage2026 --resource-group rg-demo',
      tags: ['az', 'storage', 'keys', '密钥']
    },
    {
      cmd: 'az storage container create',
      title: '创建 Blob 容器',
      cat: 'Azure 存储',
      desc: '在存储账户中创建 Blob 容器，--public-access 控制匿名读取级别。',
      usage: 'az storage container create --name <name> --account-name <acct> [--public-access <level>]',
      example: 'az storage container create --name assets --account-name mystorage2026\naz storage container create --name public --account-name mystorage2026 --public-access blob\naz storage container list --account-name mystorage2026 --output table',
      tags: ['az', 'storage', 'container', '容器']
    },
    {
      cmd: 'az storage container list',
      title: '列出 Blob 容器',
      cat: 'Azure 存储',
      desc: '列出存储账户下的容器，可配合 --query 只输出容器名。',
      usage: 'az storage container list --account-name <acct> [--output table]',
      example: 'az storage container list --account-name mystorage2026 --output table\naz storage container list --account-name mystorage2026 --query "[].name" --output tsv',
      tags: ['az', 'storage', 'container', '列表']
    },
    {
      cmd: 'az storage blob upload',
      title: '上传 Blob',
      cat: 'Azure 存储',
      desc: '上传本地文件到容器，同名 Blob 需加 --overwrite 才会覆盖。',
      usage: 'az storage blob upload --account-name <acct> --container-name <c> --name <blob> --file <path>',
      example: 'az storage blob upload --account-name mystorage2026 --container-name assets --name app.js --file ./dist/app.js\naz storage blob upload --account-name mystorage2026 --container-name assets --name app.js --file ./dist/app.js --overwrite',
      tags: ['az', 'storage', 'blob', '上传']
    },
    {
      cmd: 'az storage blob download',
      title: '下载 Blob',
      cat: 'Azure 存储',
      desc: '把容器中的 Blob 下载到本地文件，目标存在时需加 --overwrite。',
      usage: 'az storage blob download --account-name <acct> --container-name <c> --name <blob> --file <path>',
      example: 'az storage blob download --account-name mystorage2026 --container-name assets --name app.js --file ./app.js\naz storage blob download --account-name mystorage2026 --container-name assets --name app.js --file ./app.js --overwrite',
      tags: ['az', 'storage', 'blob', '下载']
    },
    {
      cmd: 'az storage blob list',
      title: '列出 Blob',
      cat: 'Azure 存储',
      desc: '列出容器内 Blob 及大小、修改时间，适合脚本核对文件。',
      usage: 'az storage blob list --account-name <acct> --container-name <c> [--output table]',
      example: 'az storage blob list --account-name mystorage2026 --container-name assets --output table\naz storage blob list --account-name mystorage2026 --container-name assets --query "[].name" --output tsv',
      tags: ['az', 'storage', 'blob', '列表']
    },
    {
      cmd: 'az storage blob delete',
      title: '删除 Blob',
      cat: 'Azure 存储',
      desc: '删除指定 Blob，存在快照时需用 --delete-snapshots include 一并删除。',
      usage: 'az storage blob delete --account-name <acct> --container-name <c> --name <blob>',
      example: 'az storage blob delete --account-name mystorage2026 --container-name assets --name app.js\naz storage blob delete --account-name mystorage2026 --container-name assets --name app.js --delete-snapshots include',
      tags: ['az', 'storage', 'blob', '删除']
    },
    {
      cmd: 'az vm list',
      title: '列出虚拟机',
      cat: 'Azure 计算',
      desc: '列出虚拟机，--show-details 显示电源状态和 IP，--output table 更易读。',
      usage: 'az vm list [--resource-group <rg>] [--show-details] [--output table]',
      example: 'az vm list --output table\naz vm list --show-details --output table\naz vm list --resource-group rg-demo --show-details --query "[].{Name:name,Power:powerState}" --output table',
      tags: ['az', 'vm', '虚拟机', '列表']
    },
    {
      cmd: 'az vm start',
      title: '启动虚拟机',
      cat: 'Azure 计算',
      desc: '启动已停止或已释放的虚拟机，--no-wait 立即返回。',
      usage: 'az vm start --name <vm> --resource-group <rg>',
      example: 'az vm start --name vm-web --resource-group rg-demo\naz vm start --name vm-web --resource-group rg-demo --no-wait\naz vm get-instance-view --name vm-web --resource-group rg-demo --query instanceView.statuses',
      tags: ['az', 'vm', 'start', '启动']
    },
    {
      cmd: 'az vm stop',
      title: '停止虚拟机',
      cat: 'Azure 计算',
      desc: '停止虚拟机但仍保留资源分配。要停止计费需使用 deallocate 释放资源。',
      usage: 'az vm stop --name <vm> --resource-group <rg> [--deallocate]',
      example: 'az vm stop --name vm-web --resource-group rg-demo\naz vm deallocate --name vm-web --resource-group rg-demo\naz vm stop --name vm-web --resource-group rg-demo --deallocate',
      tags: ['az', 'vm', 'stop', '停止']
    },
    {
      cmd: 'az vm show',
      title: '查看虚拟机详情',
      cat: 'Azure 计算',
      desc: '查看虚拟机配置和状态，--show-details 会附带电源状态与 IP。',
      usage: 'az vm show --name <vm> --resource-group <rg> [--show-details]',
      example: 'az vm show --name vm-web --resource-group rg-demo\naz vm show --name vm-web --resource-group rg-demo --show-details\naz vm show --name vm-web --resource-group rg-demo --query "hardwareProfile.vmSize" --output tsv',
      tags: ['az', 'vm', 'show', '详情']
    },
    {
      cmd: 'az vm list-ip-addresses',
      title: '查看虚拟机 IP',
      cat: 'Azure 计算',
      desc: '列出虚拟机的公网和私网 IP，排查连接问题时使用。',
      usage: 'az vm list-ip-addresses [--resource-group <rg>] [--output table]',
      example: 'az vm list-ip-addresses --output table\naz vm list-ip-addresses --resource-group rg-demo --output table\naz vm list-ip-addresses --name vm-web --resource-group rg-demo --query "[].virtualMachine.network.publicIpAddresses[0].ipAddress" --output tsv',
      tags: ['az', 'vm', 'ip', '网络']
    },
    {
      cmd: 'az aks get-credentials',
      title: '获取 AKS 凭证',
      cat: 'Azure 计算',
      desc: '下载 AKS 集群的 kubeconfig，之后可用 kubectl 操作集群。--overwrite-existing 覆盖同名上下文。',
      usage: 'az aks get-credentials --resource-group <rg> --name <cluster>',
      example: 'az aks get-credentials --resource-group rg-demo --name aks-prod\naz aks get-credentials --resource-group rg-demo --name aks-prod --overwrite-existing\nkubectl config current-context',
      tags: ['az', 'aks', 'kubeconfig', 'kubectl']
    },
    {
      cmd: 'az aks list',
      title: '列出 AKS 集群',
      cat: 'Azure 计算',
      desc: '列出 AKS 集群及 Kubernetes 版本，确认集群名称和资源组。',
      usage: 'az aks list [--resource-group <rg>] [--output table]',
      example: 'az aks list --output table\naz aks list --resource-group rg-demo --query "[].{Name:name,Version:kubernetesVersion}" --output table',
      tags: ['az', 'aks', '集群', '列表']
    },
    {
      cmd: 'jq 提取 JSON 字段',
      title: '用 jq 提取字段',
      cat: '通用片段',
      desc: '把 CLI 的 JSON 输出交给 jq 过滤，比 --query 更灵活，适合复杂脚本。',
      usage: 'aws ... --output json | jq <filter>',
      example: 'aws ec2 describe-instances --output json | jq -r ".Reservations[].Instances[].InstanceId"\naws s3api list-objects-v2 --bucket my-bucket --output json | jq -r ".Contents[].Key"\ngcloud compute instances list --format=json | jq -r ".[].name"',
      tags: ['jq', 'json', '管道', '脚本']
    },
    {
      cmd: 'aws --query',
      title: 'JMESPath 查询',
      cat: '通用片段',
      desc: 'AWS CLI 内置 JMESPath 过滤，无需额外依赖即可裁剪字段、过滤数组。',
      usage: 'aws <service> <action> --query <expr> --output <format>',
      example: 'aws ec2 describe-instances --query "Reservations[].Instances[].InstanceId" --output text\naws iam list-users --query "Users[?PasswordLastUsed==null].UserName" --output text\naws s3api list-objects-v2 --bucket my-bucket --query "Contents[?Size > \'1048576\'].Key" --output text',
      tags: ['aws', 'query', 'jmespath', '过滤']
    },
    {
      cmd: 'for 批量操作实例',
      title: '批量操作资源',
      cat: '通用片段',
      desc: '用 shell 循环或 xargs 把查询结果逐条传给操作命令，适合批量停止、打标签。',
      usage: 'for id in $(aws ... --query ... --output text); do aws ... "$id"; done',
      example: 'for id in $(aws ec2 describe-instances --filters "Name=tag:Env,Values=dev" --query "Reservations[].Instances[].InstanceId" --output text); do\n  aws ec2 stop-instances --instance-ids "$id"\ndone\n\n# 用 xargs 逐条执行\naws ec2 describe-instances --query "Reservations[].Instances[].InstanceId" --output text | xargs -n 1 aws ec2 stop-instances --instance-ids',
      tags: ['批量', '循环', 'xargs', '脚本']
    },
    {
      cmd: 'export AWS_PROFILE',
      title: '切换 AWS 账号',
      cat: '通用片段',
      desc: '通过环境变量切换默认 profile，适合在同一终端临时切换账号。PowerShell 使用 $env: 语法。',
      usage: 'export AWS_PROFILE=<name>',
      example: 'export AWS_PROFILE=prod\naws sts get-caller-identity\nexport AWS_PROFILE=dev\n\n# Windows PowerShell\n$env:AWS_PROFILE = "prod"',
      tags: ['profile', '环境变量', '切换', '账号']
    },
    {
      cmd: 'for region 遍历区域',
      title: '遍历所有区域',
      cat: '通用片段',
      desc: '对多个区域执行同一命令，快速定位资源分布在哪些区域。',
      usage: 'for r in $(aws ec2 describe-regions --query "Regions[].RegionName" --output text); do ...; done',
      example: 'for r in $(aws ec2 describe-regions --query "Regions[].RegionName" --output text); do\n  echo "== $r"\n  aws ec2 describe-instances --region "$r" --query "Reservations[].Instances[].InstanceId" --output text\ndone',
      tags: ['region', '遍历', '批量', '排查']
    },
    {
      cmd: 'GCP 多项目切换',
      title: 'GCP 多项目切换',
      cat: '通用片段',
      desc: '用命名配置隔离不同客户或环境的账号与项目，切换时只需 activate 一次。',
      usage: 'gcloud config configurations activate <name>',
      example: 'gcloud config configurations create client-a\ngcloud config configurations activate client-a\ngcloud config set account alice@example.com\ngcloud config set project client-a-prod\ngcloud config list',
      tags: ['gcp', '配置', '项目', '切换']
    },
    {
      cmd: 'az --query -o tsv',
      title: 'Azure 脚本化输出',
      cat: '通用片段',
      desc: '用 JMESPath 查询配合 tsv 输出，去掉引号和表头，便于 shell 直接消费。',
      usage: 'az <group> <cmd> --query <expr> --output tsv',
      example: 'az vm list --query "[].name" --output tsv\naz account show --query id --output tsv\naz group list --query "[].{Name:name,Location:location}" --output table',
      tags: ['az', 'query', 'tsv', '脚本']
    },
    {
      cmd: 'aws --version / gcloud version / az version',
      title: '检查 CLI 版本',
      cat: '通用片段',
      desc: '排查参数不兼容或功能缺失时先确认 CLI 版本，必要时升级。',
      usage: 'aws --version',
      example: 'aws --version\ngcloud version\naz version\naz upgrade',
      tags: ['version', '版本', '升级', '排查']
    },
    {
      cmd: 'aws configure sso',
      title: '配置 SSO 登录',
      cat: 'AWS 基础',
      desc: '按向导写入 SSO 会话与 profile：起始 URL、SSO 区域、账号和角色。配置完成后用 aws sso login --profile 登录并缓存临时凭证。',
      usage: 'aws configure sso [--profile <name>]',
      example: 'aws configure sso --profile corp\naws sso login --profile corp\naws sts get-caller-identity --profile corp\n\n# 查看 sso 会话配置\ncat ~/.aws/config',
      tags: ['sso', 'configure', 'identity center', 'profile']
    },
    {
      cmd: 'aws sts assume-role',
      title: '代入角色获取临时凭证',
      cat: 'AWS 基础',
      desc: '用当前身份调用 AssumeRole 换取目标角色的临时凭证，返回 AccessKeyId、SecretAccessKey 和 SessionToken。适合跨账号访问与最小权限运维。',
      usage: 'aws sts assume-role --role-arn <arn> --role-session-name <name> [--duration-seconds <n>]',
      example: 'aws sts assume-role --role-arn arn:aws:iam::123456789012:role/Admin --role-session-name cli\n\n# 取单个字段\naws sts assume-role --role-arn arn:aws:iam::123456789012:role/ReadOnly --role-session-name audit --query "Credentials.AccessKeyId" --output text\n\n# 代入后写入环境变量（jq）\nCREDS=$(aws sts assume-role --role-arn arn:aws:iam::123456789012:role/Admin --role-session-name cli --output json)\nexport AWS_ACCESS_KEY_ID=$(echo "$CREDS" | jq -r .Credentials.AccessKeyId)\nexport AWS_SECRET_ACCESS_KEY=$(echo "$CREDS" | jq -r .Credentials.SecretAccessKey)\nexport AWS_SESSION_TOKEN=$(echo "$CREDS" | jq -r .Credentials.SessionToken)',
      tags: ['sts', 'assume-role', '临时凭证', '跨账号']
    },
    {
      cmd: 'aws --region',
      title: '指定调用区域',
      cat: 'AWS 基础',
      desc: '为单条命令指定区域，优先级高于 profile 和环境变量 AWS_REGION。多数资源是区域级的，查不到资源时先确认区域是否写对。',
      usage: 'aws <service> <action> --region <region>',
      example: 'aws ec2 describe-instances --region ap-northeast-1\naws s3 ls --region us-west-2\n\n# 也可用环境变量\nAWS_REGION=eu-west-1 aws ec2 describe-vpcs --query "Vpcs[].VpcId" --output text',
      tags: ['region', '区域', '全局参数', '排查']
    },
    {
      cmd: 'aws --output',
      title: '指定输出格式',
      cat: 'AWS 基础',
      desc: '控制命令输出为 json（默认）、table、text 或 yaml。table 便于人读，text 便于 shell 取单值，yaml 便于查看完整结构。',
      usage: 'aws <service> <action> --output <json|table|text|yaml>',
      example: 'aws iam list-users --output table\naws ec2 describe-regions --query "Regions[].RegionName" --output text\naws s3api get-bucket-location --bucket my-bucket --output yaml',
      tags: ['output', 'table', 'text', 'json']
    },
    {
      cmd: 'aws ec2 run-instances',
      title: '创建 EC2 实例',
      cat: 'AWS EC2',
      desc: '按 AMI、实例类型、密钥对、安全组和子网创建实例。--count 批量创建，--tag-specifications 创建时即打标签。',
      usage: 'aws ec2 run-instances --image-id <ami> --instance-type <type> --key-name <key> [--security-group-ids ...] [--subnet-id ...]',
      example: 'aws ec2 run-instances --image-id ami-0123456789abcdef0 --instance-type t3.micro --key-name my-key --security-group-ids sg-0123456789abcdef0 --subnet-id subnet-0123456789abcdef0\n\naws ec2 run-instances --image-id ami-0123456789abcdef0 --instance-type t3.micro --key-name my-key --count 2 --tag-specifications "ResourceType=instance,Tags=[{Key=Env,Value=dev}]"\n\naws ec2 wait instance-running --instance-ids i-0123456789abcdef0',
      tags: ['ec2', 'run-instances', '创建', 'ami']
    },
    {
      cmd: 'aws ec2 create-key-pair',
      title: '创建密钥对',
      cat: 'AWS EC2',
      desc: '生成 SSH 密钥对，私钥只在创建时返回一次，需保存到本地并设置 400 权限。已有密钥可改用 import-key-pair 导入公钥。',
      usage: 'aws ec2 create-key-pair --key-name <name> [--key-type rsa|ed25519] [--query KeyMaterial --output text]',
      example: 'aws ec2 create-key-pair --key-name my-key --query "KeyMaterial" --output text > my-key.pem\nchmod 400 my-key.pem\nssh -i my-key.pem ec2-user@<public-ip>\n\naws ec2 describe-key-pairs --key-names my-key',
      tags: ['ec2', 'key-pair', 'ssh', '密钥']
    },
    {
      cmd: 'aws s3api get-object',
      title: '下载对象（底层 API）',
      cat: 'AWS S3',
      desc: '直接调用 GetObject，把对象写到本地文件，可同时读取 ETag、ContentType、Metadata 等响应头。与 aws s3 cp 不同，它不做分片与并发管理。',
      usage: 'aws s3api get-object --bucket <bucket> --key <key> <outfile>',
      example: 'aws s3api get-object --bucket my-bucket --key logs/app.log ./app.log\n\n# 只看元数据（配合 head-object）\naws s3api head-object --bucket my-bucket --key logs/app.log\naws s3api get-object --bucket my-bucket --key config.json ./config.json --range bytes=0-1023',
      tags: ['s3api', 'get-object', '下载', 'metadata']
    },
    {
      cmd: 'aws iam create-role',
      title: '创建 IAM 角色',
      cat: 'AWS IAM',
      desc: '创建角色并用信任策略限定谁能代入（如 ec2.amazonaws.com、lambda.amazonaws.com 或另一个账号）。创建后再附加权限策略。',
      usage: 'aws iam create-role --role-name <name> --assume-role-policy-document file://<trust.json>',
      example: 'cat > trust.json <<\'EOF\'\n{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}\nEOF\n\naws iam create-role --role-name ec2-s3-read --assume-role-policy-document file://trust.json\naws iam attach-role-policy --role-name ec2-s3-read --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess',
      tags: ['iam', 'create-role', '信任策略', '角色']
    },
    {
      cmd: 'aws iam assume-role',
      title: '代入角色（IAM 说明）',
      cat: 'AWS IAM',
      desc: 'IAM 本身没有 assume-role 子命令，代入角色由 STS 提供：aws sts assume-role。角色需在信任策略中允许当前主体，并具备 sts:AssumeRole 权限。',
      usage: 'aws sts assume-role --role-arn <arn> --role-session-name <name>',
      example: 'aws sts assume-role --role-arn arn:aws:iam::123456789012:role/Deploy --role-session-name deploy\n\n# 查看角色信任策略\naws iam get-role --role-name Deploy --query "Role.AssumeRolePolicyDocument"\n\n# 当前身份能否代入\naws sts get-caller-identity',
      tags: ['iam', 'assume-role', 'sts', '角色']
    },
    {
      cmd: 'aws ecr',
      title: 'ECR 镜像仓库操作',
      cat: 'AWS 容器与编排',
      desc: '管理私有镜像仓库：建仓、登录、打标签推送。登录令牌有效期 12 小时，CI 中每次构建前重新 get-login-password。',
      usage: 'aws ecr create-repository --repository-name <name>\naws ecr get-login-password | docker login ...\ndocker push <registry>/<repo>:<tag>',
      example: 'aws ecr create-repository --repository-name myapp\n\naws ecr get-login-password --region ap-northeast-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.ap-northeast-1.amazonaws.com\n\ndocker tag myapp:latest 123456789012.dkr.ecr.ap-northeast-1.amazonaws.com/myapp:latest\ndocker push 123456789012.dkr.ecr.ap-northeast-1.amazonaws.com/myapp:latest\n\naws ecr describe-images --repository-name myapp --query "sort_by(imageDetails,&imagePushedAt)[-5:].imageTags"',
      tags: ['ecr', 'docker', '镜像', '推送']
    },
    {
      cmd: 'aws ecs',
      title: 'ECS 集群与服务',
      cat: 'AWS 容器与编排',
      desc: '查看集群、服务和任务，强制新部署以拉取最新镜像。排查任务反复重启时看 stoppedReason 与 CloudWatch 日志。',
      usage: 'aws ecs list-clusters\naws ecs list-services --cluster <cluster>\naws ecs update-service --cluster <c> --service <s> --force-new-deployment',
      example: 'aws ecs list-clusters\naws ecs list-services --cluster prod\naws ecs describe-services --cluster prod --services web --query "services[].{name:serviceName,running:runningCount,desired:desiredCount}" --output table\n\n# 重新部署\naws ecs update-service --cluster prod --service web --force-new-deployment\n\n# 查看失败任务原因\naws ecs list-tasks --cluster prod --service-name web\naws ecs describe-tasks --cluster prod --tasks <task-arn> --query "tasks[].stoppedReason"',
      tags: ['ecs', 'fargate', '服务', '部署']
    },
    {
      cmd: 'aws eks',
      title: 'EKS 集群与 kubeconfig',
      cat: 'AWS 容器与编排',
      desc: '列出集群并更新本地 kubeconfig，之后用 kubectl 操作。update-kubeconfig 会写入 aws eks get-token 的 exec 凭证配置。',
      usage: 'aws eks list-clusters\naws eks update-kubeconfig --name <cluster> [--region <region>]',
      example: 'aws eks list-clusters\naws eks update-kubeconfig --name prod --region ap-northeast-1\nkubectl config current-context\nkubectl get nodes\n\n# 指定别名，避免覆盖同名上下文\naws eks update-kubeconfig --name prod --alias prod-eks --region ap-northeast-1',
      tags: ['eks', 'kubernetes', 'kubeconfig', 'kubectl']
    },
    {
      cmd: 'aws rds',
      title: 'RDS 实例管理',
      cat: 'AWS 数据库与消息',
      desc: '查看实例端点、状态和引擎版本，创建快照或重启实例。连接前确认安全组放行与 publicly-accessible 设置。',
      usage: 'aws rds describe-db-instances [--db-instance-identifier <id>]\naws rds create-db-snapshot --db-instance-identifier <id> --db-snapshot-identifier <snap>',
      example: 'aws rds describe-db-instances --query "DBInstances[].{id:DBInstanceIdentifier,engine:Engine,endpoint:Endpoint.Address,status:DBInstanceStatus}" --output table\n\naws rds create-db-snapshot --db-instance-identifier prod-db --db-snapshot-identifier prod-db-20261205\n\naws rds reboot-db-instance --db-instance-identifier prod-db',
      tags: ['rds', '数据库', '快照', '端点']
    },
    {
      cmd: 'aws dynamodb',
      title: 'DynamoDB 表与数据',
      cat: 'AWS 数据库与消息',
      desc: '查看表结构、扫描或查询条目。query 需指定分区键，scan 会读全表且消耗容量，尽量只在排查时使用。',
      usage: 'aws dynamodb list-tables\naws dynamodb describe-table --table-name <t>\naws dynamodb query --table-name <t> --key-condition-expression ...',
      example: 'aws dynamodb list-tables\naws dynamodb describe-table --table-name Orders --query "Table.{keys:KeySchema,count:ItemCount}"\n\naws dynamodb query --table-name Orders --key-condition-expression "userId = :u" --expression-attribute-values "{\":u\":{\"S\":\"u-1\"}}" --max-items 5\n\naws dynamodb scan --table-name Orders --max-items 10',
      tags: ['dynamodb', 'nosql', '表', '查询']
    },
    {
      cmd: 'aws sqs',
      title: 'SQS 队列操作',
      cat: 'AWS 数据库与消息',
      desc: '列出队列、查看积压、收发消息。接收后消息进入可见性超时，处理失败需显式不删除以便重投。',
      usage: 'aws sqs list-queues\naws sqs get-queue-attributes --queue-url <url> --attribute-names All\naws sqs send-message --queue-url <url> --message-body <body>',
      example: 'aws sqs list-queues\n\naws sqs get-queue-attributes --queue-url https://sqs.ap-northeast-1.amazonaws.com/123456789012/jobs --attribute-names ApproximateNumberOfMessages ApproximateNumberOfMessagesNotVisible\n\naws sqs send-message --queue-url https://sqs.ap-northeast-1.amazonaws.com/123456789012/jobs --message-body "{\"task\":\"resize\"}"\n\naws sqs receive-message --queue-url https://sqs.ap-northeast-1.amazonaws.com/123456789012/jobs --max-number-of-messages 5',
      tags: ['sqs', '队列', '消息', '积压']
    },
    {
      cmd: 'aws sns',
      title: 'SNS 主题与订阅',
      cat: 'AWS 数据库与消息',
      desc: '创建主题、订阅邮箱或 HTTPS 端点并发布消息。邮件订阅需确认后才生效；发布时可用 --message-attributes 做消息过滤。',
      usage: 'aws sns list-topics\naws sns publish --topic-arn <arn> --message <msg>',
      example: 'aws sns list-topics\naws sns create-topic --name alerts\naws sns subscribe --topic-arn arn:aws:sns:ap-northeast-1:123456789012:alerts --protocol email --notification-endpoint ops@example.com\n\naws sns publish --topic-arn arn:aws:sns:ap-northeast-1:123456789012:alerts --subject "Deploy" --message "deploy finished"\n\naws sns list-subscriptions-by-topic --topic-arn arn:aws:sns:ap-northeast-1:123456789012:alerts',
      tags: ['sns', '主题', '订阅', '通知']
    },
    {
      cmd: 'aws cloudwatch',
      title: 'CloudWatch 指标与告警',
      cat: 'AWS 管理与监控',
      desc: '查询指标统计数据、查看告警状态、读取日志。get-metric-statistics 需指定命名空间、指标名、时间范围和统计方式。',
      usage: 'aws cloudwatch get-metric-statistics --namespace <ns> --metric-name <m> --start-time <t> --end-time <t> --period <s> --statistics <s>\naws cloudwatch describe-alarms',
      example: 'aws cloudwatch describe-alarms --state-value ALARM --query "MetricAlarms[].{name:AlarmName,metric:MetricName}" --output table\n\naws cloudwatch get-metric-statistics --namespace AWS/EC2 --metric-name CPUUtilization --dimensions Name=InstanceId,Value=i-0123456789abcdef0 --start-time 2026-12-04T00:00:00Z --end-time 2026-12-05T00:00:00Z --period 3600 --statistics Average\n\naws cloudwatch list-metrics --namespace AWS/Lambda',
      tags: ['cloudwatch', '监控', '告警', '指标']
    },
    {
      cmd: 'aws cloudformation',
      title: 'CloudFormation 栈管理',
      cat: 'AWS 管理与监控',
      desc: '用模板创建和更新栈，deploy 会自动打包本地模板并展示变更集。删除栈前确认没有需要保留的资源。',
      usage: 'aws cloudformation deploy --template-file <file> --stack-name <name> [--capabilities CAPABILITY_IAM]\naws cloudformation describe-stacks',
      example: 'aws cloudformation deploy --template-file template.yaml --stack-name app --capabilities CAPABILITY_IAM\n\naws cloudformation describe-stacks --stack-name app --query "Stacks[].StackStatus" --output text\naws cloudformation describe-stack-events --stack-name app --query "StackEvents[0:5].[Timestamp,ResourceStatus,ResourceType]" --output table\n\naws cloudformation delete-stack --stack-name app\naws cloudformation wait stack-delete-complete --stack-name app',
      tags: ['cloudformation', 'iac', '栈', '部署']
    },
    {
      cmd: 'gcloud auth revoke',
      title: '撤销账号授权',
      cat: 'GCP 基础',
      desc: '撤销指定账号或 ADC 的本地凭证。账号有多个时需指定邮箱；--all 撤销全部账号。共享机器上使用完应清理。',
      usage: 'gcloud auth revoke [<account>] [--all]',
      example: 'gcloud auth revoke alice@example.com\ngcloud auth revoke --all\ngcloud auth list\n\n# 同时撤销 ADC\ngcloud auth application-default revoke',
      tags: ['gcloud', 'auth', 'revoke', '撤销']
    },
    {
      cmd: 'gcloud auth activate-service-account',
      title: '使用服务账号密钥',
      cat: 'GCP 基础',
      desc: '用 JSON 密钥文件激活服务账号，适合 CI 与无浏览器环境。密钥是长期凭证，用完应删除或轮换。',
      usage: 'gcloud auth activate-service-account --key-file <key.json> [--project <id>]',
      example: 'gcloud auth activate-service-account --key-file ./sa-key.json\ngcloud auth activate-service-account sa@my-project.iam.gserviceaccount.com --key-file ./sa-key.json --project my-project-123\n\ngcloud auth list\n\n# ADC 也指向该密钥\nexport GOOGLE_APPLICATION_CREDENTIALS=./sa-key.json',
      tags: ['gcloud', 'service account', '密钥', 'ci']
    },
    {
      cmd: 'gsutil ls',
      title: 'gsutil 列出对象',
      cat: 'GCP 存储',
      desc: '旧版存储工具，ls 列出 bucket 或对象，-l 显示大小与时间，-r 递归，-b 只列 bucket。新项目可用 gcloud storage ls 代替。',
      usage: 'gsutil ls [-l] [-r] [-b] [gs://...]',
      example: 'gsutil ls\ngsutil ls -b gs://my-bucket\ngsutil ls -l gs://my-bucket/logs/\ngsutil ls -r gs://my-bucket/**',
      tags: ['gsutil', 'ls', 'bucket', '对象']
    },
    {
      cmd: 'gsutil cp',
      title: 'gsutil 复制对象',
      cat: 'GCP 存储',
      desc: '在本地与 GCS 之间上传下载，-r 递归目录，-m 并行传输，-n 跳过已存在对象。源或目标写 - 表示标准输入输出。',
      usage: 'gsutil cp [-r] [-m] <src> <dst>',
      example: 'gsutil cp ./app.zip gs://my-bucket/app.zip\ngsutil cp gs://my-bucket/report.pdf ./\ngsutil cp -r ./dist gs://my-bucket/site\ngsutil cp -m -r ./logs gs://my-bucket/logs\ngsutil cp - gs://my-bucket/stdin.txt < input.txt',
      tags: ['gsutil', 'cp', '上传', '下载']
    },
    {
      cmd: 'gcloud compute scp',
      title: '与实例互传文件',
      cat: 'GCP 计算',
      desc: '基于 SSH 的 scp 封装，自动处理密钥与网络。--recurse 传目录，--tunnel-through-iap 让无公网 IP 的实例也能传输。',
      usage: 'gcloud compute scp [--recurse] <src> <instance>:<path> --zone=<zone>',
      example: 'gcloud compute scp ./app.tar.gz web-1:~/app.tar.gz --zone=asia-northeast1-a\ngcloud compute scp web-1:/var/log/app.log ./app.log --zone=asia-northeast1-a\ngcloud compute scp --recurse ./dist web-1:/srv/site --zone=asia-northeast1-a --tunnel-through-iap',
      tags: ['gcloud', 'compute', 'scp', '传输']
    },
    {
      cmd: 'gcloud container clusters list',
      title: '列出 GKE 集群',
      cat: 'GCP 计算',
      desc: '列出项目内 GKE 集群、位置、版本和节点数。取到集群名后再用 get-credentials 写入 kubeconfig。',
      usage: 'gcloud container clusters list [--region=<region>|--zone=<zone>]',
      example: 'gcloud container clusters list\ngcloud container clusters list --region=asia-northeast1 --format="table(name,location,currentMasterVersion,currentNodeCount)"\ngcloud container clusters describe prod --region=asia-northeast1 --format="value(endpoint)"',
      tags: ['gcloud', 'gke', '集群', '列表']
    },
    {
      cmd: 'gcloud sql',
      title: 'Cloud SQL 实例管理',
      cat: 'GCP 服务',
      desc: '列出、查看和创建 Cloud SQL 实例，查看连接名用于 Cloud SQL Auth Proxy。备份与恢复也用 gcloud sql backups 子命令。',
      usage: 'gcloud sql instances list\ngcloud sql instances describe <name>\ngcloud sql connect <name> --user=<user>',
      example: 'gcloud sql instances list\ngcloud sql instances describe prod-db --format="value(connectionName)"\n\n# 本地代理连接\ngcloud sql connect prod-db --user=app\n\n# 备份\ngcloud sql backups create --instance=prod-db',
      tags: ['gcloud', 'cloud sql', '数据库', '备份']
    },
    {
      cmd: 'gcloud functions',
      title: 'Cloud Functions 部署',
      cat: 'GCP 服务',
      desc: '部署、列出与查看函数日志。deploy 需指定运行时、入口点和触发方式（--trigger-http 或 --trigger-topic）。',
      usage: 'gcloud functions deploy <name> --runtime <rt> --trigger-http --allow-unauthenticated [--region <r>]',
      example: 'gcloud functions list\ngcloud functions deploy hello --runtime=nodejs20 --trigger-http --allow-unauthenticated --region=asia-northeast1\ngcloud functions describe hello --region=asia-northeast1 --format="value(serviceConfig.uri)"\ngcloud functions logs read hello --region=asia-northeast1 --limit=20',
      tags: ['gcloud', 'functions', 'serverless', '部署']
    },
    {
      cmd: 'gcloud run',
      title: 'Cloud Run 部署服务',
      cat: 'GCP 服务',
      desc: '把容器镜像部署为无服务器服务，按需伸缩。--allow-unauthenticated 公开访问，--set-env-vars 注入环境变量，流量按 revision 分配。',
      usage: 'gcloud run deploy <service> --image <image> --region <r> [--allow-unauthenticated]',
      example: 'gcloud run deploy web --image=asia-northeast1-docker.pkg.dev/my-project/app/web:latest --region=asia-northeast1 --allow-unauthenticated\ngcloud run services list --region=asia-northeast1\ngcloud run revisions list --service=web --region=asia-northeast1\ngcloud run deploy web --image=<image> --region=asia-northeast1 --set-env-vars=ENV=prod',
      tags: ['gcloud', 'cloud run', '容器', '部署']
    },
    {
      cmd: 'gcloud builds',
      title: 'Cloud Build 构建',
      cat: 'GCP 服务',
      desc: '提交构建任务，默认读取 cloudbuild.yaml。submit 会上传当前目录作为构建上下文，也可用 --tag 直接构建镜像。',
      usage: 'gcloud builds submit [--tag <image>] [--config <file>]',
      example: 'gcloud builds submit --tag asia-northeast1-docker.pkg.dev/my-project/app/web:latest\ngcloud builds submit --config=cloudbuild.yaml\ngcloud builds list --limit=5\ngcloud builds log <build-id>',
      tags: ['gcloud', 'builds', 'ci', '镜像']
    },
    {
      cmd: 'gcloud app',
      title: 'App Engine 部署',
      cat: 'GCP 服务',
      desc: '部署 App Engine 应用并查看版本与流量分配。deploy 读取 app.yaml，可用 --version 指定版本以便灰度与回滚。',
      usage: 'gcloud app deploy [app.yaml] [--version <v>] [--no-promote]',
      example: 'gcloud app deploy app.yaml --version=v2 --no-promote\ngcloud app versions list\ngcloud app services set-traffic default --splits v2=0.1\ngcloud app browse\ngcloud app logs tail',
      tags: ['gcloud', 'app engine', '部署', '版本']
    },
    {
      cmd: 'gcloud logging',
      title: '查询 Cloud Logging',
      cat: 'GCP 服务',
      desc: '按过滤表达式读取日志，支持时间范围、严重级别和资源类型筛选。tail 可实时跟踪，日志可用 Cloud Logging 查询语法组合。',
      usage: 'gcloud logging read "<filter>" [--limit <n>] [--freshness <dur>]',
      example: 'gcloud logging read "resource.type=cloud_run_revision AND severity>=ERROR" --limit=20 --freshness=1h\ngcloud logging read "resource.labels.function_name=hello" --limit=50\ngcloud logging logs list\ngcloud logging tail "resource.type=gce_instance"',
      tags: ['gcloud', 'logging', '日志', '排错']
    },
    {
      cmd: 'gcloud kms',
      title: 'Cloud KMS 密钥管理',
      cat: 'GCP 基础',
      desc: '管理密匙环、密钥与版本，用于加密数据和 CMEK。加解密走 encrypt/decrypt 子命令，密钥版本不可删除只能禁用或销毁。',
      usage: 'gcloud kms keyrings list --location <loc>\ngcloud kms keys create <key> --keyring <kr> --location <loc> --purpose encryption',
      example: 'gcloud kms keyrings list --location=asia-northeast1\ngcloud kms keys create app-key --keyring=app --location=asia-northeast1 --purpose=encryption\ngcloud kms keys list --keyring=app --location=asia-northeast1\n\necho -n "secret" > plain.txt\ngcloud kms encrypt --key=app-key --keyring=app --location=asia-northeast1 --plaintext-file=plain.txt --ciphertext-file=secret.enc\ngcloud kms decrypt --key=app-key --keyring=app --location=asia-northeast1 --ciphertext-file=secret.enc --plaintext-file=out.txt',
      tags: ['gcloud', 'kms', '加密', '密钥']
    },
    {
      cmd: 'gcloud iam',
      title: 'IAM 策略与角色',
      cat: 'GCP 基础',
      desc: '查看和修改项目、文件夹或资源的 IAM 绑定。add-iam-policy-binding 追加成员角色，remove 移除，条件绑定用 --condition。',
      usage: 'gcloud iam roles list\ngcloud projects add-iam-policy-binding <project> --member=<m> --role=<r>',
      example: 'gcloud projects get-iam-policy my-project-123 --format="table(bindings.role,bindings.members)"\ngcloud projects add-iam-policy-binding my-project-123 --member="user:alice@example.com" --role="roles/viewer"\ngcloud projects remove-iam-policy-binding my-project-123 --member="user:alice@example.com" --role="roles/viewer"\ngcloud iam roles list --filter="stage:GA"',
      tags: ['gcloud', 'iam', '权限', '绑定']
    },
    {
      cmd: 'az logout',
      title: '退出 Azure 登录',
      cat: 'Azure 基础',
      desc: '清除本地保存的登录凭证与令牌缓存。--username 只退出指定账号；共享环境使用完应执行。',
      usage: 'az logout [--username <user>]',
      example: 'az logout\naz logout --username alice@example.com\n\n# 清理后确认\naz account show\naz account clear',
      tags: ['az', 'logout', '退出', '凭证']
    },
    {
      cmd: 'az storage blob copy',
      title: '复制 Blob',
      cat: 'Azure 存储',
      desc: '在容器内或跨存储账户复制 Blob。跨账户需用 --source-uri 并携带 SAS 授权，默认异步，可加 --wait 等待完成。',
      usage: 'az storage blob copy start --account-name <acct> --destination-container <c> --destination-blob <name> --source-uri <uri>',
      example: 'az storage blob copy start --account-name mystorage2026 --destination-container backup --destination-blob app.js --source-container assets --source-blob app.js\n\naz storage blob copy start --account-name mystorage2026 --destination-container backup --destination-blob app.js --source-uri "https://other.blob.core.windows.net/assets/app.js?<sas>" --wait\n\naz storage blob copy start-batch --account-name mystorage2026 --destination-container backup --pattern "logs/*" --source-container logs',
      tags: ['az', 'storage', 'blob', '复制']
    },
    {
      cmd: 'az vm create',
      title: '创建虚拟机',
      cat: 'Azure 计算',
      desc: '创建 VM，需指定资源组、名称、镜像与管理员登录方式。可用 --generate-ssh-keys 自动生成密钥，--custom-data 注入 cloud-init。',
      usage: 'az vm create --resource-group <rg> --name <vm> --image <image> --admin-username <user> [--generate-ssh-keys]',
      example: 'az vm create --resource-group rg-demo --name vm-web --image Ubuntu2204 --admin-username azureuser --generate-ssh-keys\n\naz vm create --resource-group rg-demo --name vm-app --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys --custom-data cloud-init.yaml\n\naz vm show --resource-group rg-demo --name vm-web --show-details --query publicIps --output tsv',
      tags: ['az', 'vm', 'create', '创建']
    },
    {
      cmd: 'az vm delete',
      title: '删除虚拟机',
      cat: 'Azure 计算',
      desc: '删除 VM，默认保留磁盘与网卡。--yes 跳过确认，--force-deletion true 对已加锁的 VM 强制删除，必要时再清理关联资源。',
      usage: 'az vm delete --resource-group <rg> --name <vm> [--yes]',
      example: 'az vm delete --resource-group rg-demo --name vm-web --yes\n\n# 连带删除磁盘与网卡\naz vm delete --resource-group rg-demo --name vm-web --yes\naz disk list --resource-group rg-demo --query "[].name" --output tsv\n\naz vm list --resource-group rg-demo --output table',
      tags: ['az', 'vm', 'delete', '删除']
    },
    {
      cmd: 'az vm open-port',
      title: '开放虚拟机端口',
      cat: 'Azure 计算',
      desc: '在关联的网络安全组上添加放行规则，本质是创建 NSG 规则。--priority 冲突时调整，--port 支持范围写法。',
      usage: 'az vm open-port --resource-group <rg> --name <vm> --port <port> [--priority <n>]',
      example: 'az vm open-port --resource-group rg-demo --name vm-web --port 80\naz vm open-port --resource-group rg-demo --name vm-web --port 443 --priority 1100\n\n# 查看规则\naz network nsg rule list --resource-group rg-demo --nsg-name vm-webNSG --output table',
      tags: ['az', 'vm', 'port', 'nsg']
    },
    {
      cmd: 'az acr',
      title: 'ACR 镜像仓库操作',
      cat: 'Azure 计算',
      desc: '创建、登录和查看容器镜像仓库。az acr login 写入本地 docker 凭证，--expose-token 可拿临时令牌供 CI 使用。',
      usage: 'az acr create --resource-group <rg> --name <acr> --sku <sku>\naz acr login --name <acr>\naz acr repository list --name <acr>',
      example: 'az acr create --resource-group rg-demo --name myacr2026 --sku Basic --admin-enabled true\naz acr login --name myacr2026\n\ndocker tag myapp:latest myacr2026.azurecr.io/myapp:latest\ndocker push myacr2026.azurecr.io/myapp:latest\n\naz acr repository list --name myacr2026 --output table\naz acr repository show-tags --name myacr2026 --repository myapp --orderby time_desc --top 5',
      tags: ['az', 'acr', 'docker', '镜像']
    },
    {
      cmd: 'az network',
      title: '虚拟网络与安全组',
      cat: 'Azure 计算',
      desc: '管理 VNet、子网、NSG 和公网 IP。排查连通性时按 子网关联 NSG 与网卡关联 NSG 两层规则依次确认。',
      usage: 'az network vnet list\naz network nsg rule list --resource-group <rg> --nsg-name <nsg>\naz network nic list',
      example: 'az network vnet list --output table\naz network vnet subnet list --resource-group rg-demo --vnet-name vnet-demo --output table\n\naz network nsg list --resource-group rg-demo --output table\naz network nsg rule list --resource-group rg-demo --nsg-name vm-webNSG --query "[].{name:name,port:destinationPortRange,access:access}" --output table\n\naz network public-ip list --resource-group rg-demo --output table',
      tags: ['az', 'network', 'vnet', 'nsg']
    },
    {
      cmd: 'az keyvault',
      title: 'Key Vault 密钥与机密',
      cat: 'Azure 服务',
      desc: '创建保管库并读写机密、密钥和证书。需先授予访问策略或用 RBAC 角色，否则会出现 403。',
      usage: 'az keyvault create --name <vault> --resource-group <rg> --location <loc>\naz keyvault secret set --vault-name <v> --name <n> --value <value>',
      example: 'az keyvault create --name kv-demo-2026 --resource-group rg-demo --location japaneast\n\naz keyvault secret set --vault-name kv-demo-2026 --name db-password --value "Str0ngPass!"\naz keyvault secret show --vault-name kv-demo-2026 --name db-password --query value --output tsv\naz keyvault secret list --vault-name kv-demo-2026 --output table\n\naz keyvault key create --vault-name kv-demo-2026 --name app-key --protection software',
      tags: ['az', 'keyvault', '机密', '密钥']
    },
    {
      cmd: 'az role assignment',
      title: '角色分配',
      cat: 'Azure 服务',
      desc: '在订阅、资源组或单个资源上给用户、组或服务主体分配角色，实现最小权限。create 前可用 --assignee 查已分配角色。',
      usage: 'az role assignment create --assignee <upn|objectId> --role <role> --scope <scope>\naz role assignment list --assignee <upn>',
      example: 'az role assignment list --assignee alice@example.com --all --output table\n\naz role assignment create --assignee alice@example.com --role "Reader" --resource-group rg-demo\naz role assignment create --assignee alice@example.com --role "Contributor" --scope /subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-demo\n\naz role assignment delete --assignee alice@example.com --role "Contributor" --resource-group rg-demo',
      tags: ['az', 'rbac', '角色', '授权']
    },
    {
      cmd: 'az ad user',
      title: 'Entra ID 用户管理',
      cat: 'Azure 服务',
      desc: '在 Microsoft Entra ID 中创建、查询、重置密码或删除用户。需要相应目录权限，普通订阅角色通常不够。',
      usage: 'az ad user create --display-name <n> --user-principal-name <upn> --password <p>\naz ad user list [--filter ...]',
      example: 'az ad user list --query "[].{upn:userPrincipalName,name:displayName}" --output table\naz ad user show --id alice@example.com\n\naz ad user create --display-name "Alice" --user-principal-name alice@example.com --password "Str0ngPass!"\naz ad user update --id alice@example.com --password "NewStr0ng!"\naz ad user delete --id alice@example.com',
      tags: ['az', 'ad', '用户', 'entra']
    },
    {
      cmd: 'az functionapp',
      title: 'Function App 部署',
      cat: 'Azure 服务',
      desc: '创建、部署和重启函数应用。--consumption-plan-location 走消费计划，部署代码用 az functionapp deployment source 或 zip deploy。',
      usage: 'az functionapp create --resource-group <rg> --name <app> --storage-account <sa> --consumption-plan-location <loc> --runtime <rt>\naz functionapp deployment source config-zip ...',
      example: 'az functionapp create --resource-group rg-demo --name func-demo-2026 --storage-account mystorage2026 --consumption-plan-location japaneast --runtime node --runtime-version 20 --functions-version 4\n\naz functionapp deployment source config-zip --resource-group rg-demo --name func-demo-2026 --src dist.zip\naz functionapp list --resource-group rg-demo --output table\naz functionapp restart --resource-group rg-demo --name func-demo-2026\naz functionapp log tail --resource-group rg-demo --name func-demo-2026',
      tags: ['az', 'functions', 'serverless', '部署']
    },
    {
      cmd: 'aws ec2 describe-instance-status',
      title: '实例健康状态检查',
      cat: 'AWS 管理与监控',
      desc: '查看实例的系统状态与实例状态检查结果。排查「实例在运行但连不上」时，先确认这两项是否 passed，再查安全组与系统内部服务。',
      usage: 'aws ec2 describe-instance-status --instance-ids <id> [--include-all-instances]',
      example: 'aws ec2 describe-instance-status --instance-ids i-0123456789abcdef0\n\naws ec2 describe-instance-status --include-all-instances --query "InstanceStatuses[].{id:InstanceId,state:InstanceState.Name,system:SystemStatus.Status,instance:InstanceStatus.Status}" --output table\n\naws ec2 describe-instance-status --filters Name=instance-status.status,Values=impaired',
      tags: ['ec2', 'status', '健康检查', '排障', '监控']
    },
    {
      cmd: 'aws resourcegroupstaggingapi get-resources',
      title: '按标签批量查询资源',
      cat: 'AWS 管理与监控',
      desc: '用 Resource Groups Tagging API 按标签跨服务查资源，适合盘点成本归属、定位某项目或环境下所有资源，以及清理前的资源核对。',
      usage: 'aws resourcegroupstaggingapi get-resources --tag-filters Key=<k>,Values=<v>',
      example: 'aws resourcegroupstaggingapi get-resources --tag-filters Key=env,Values=prod\n\naws resourcegroupstaggingapi get-resources --tag-filters Key=project,Values=demo --query "ResourceTagMappingList[].ResourceARN" --output text\n\naws resourcegroupstaggingapi get-tag-keys\naws resourcegroupstaggingapi get-tag-values --key project',
      tags: ['tag', 'tagging', '资源盘点', '成本', '审计']
    },
    {
      cmd: 'aws cloudtrail lookup-events',
      title: '审计历史 API 调用',
      cat: 'AWS 管理与监控',
      desc: '查询 CloudTrail 记录的 API 调用历史，定位谁在什么时候删了实例或改了安全组，是故障复盘与安全审计的第一手证据。默认只保留 90 天事件历史。',
      usage: 'aws cloudtrail lookup-events --lookup-attributes AttributeKey=<k>,AttributeValue=<v> --start-time <t>',
      example: 'aws cloudtrail lookup-events --max-items 10\n\naws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=TerminateInstances --start-time 2026-12-01T00:00:00Z\n\naws cloudtrail lookup-events --lookup-attributes AttributeKey=ResourceName,AttributeValue=i-0123456789abcdef0 --query "Events[].{time:EventTime,user:Username,event:EventName}" --output table',
      tags: ['cloudtrail', '审计', '安全', '日志', '溯源']
    },
    {
      cmd: 'aws cloudwatch put-metric-alarm',
      title: '创建指标告警',
      cat: 'AWS 管理与监控',
      desc: '用命令行创建 CloudWatch 告警并绑定 SNS 主题做通知。比控制台更适合纳入 IaC 或脚本化批量配置，注意 Period、EvaluationPeriods 与阈值要匹配业务窗口。',
      usage: 'aws cloudwatch put-metric-alarm --alarm-name <n> --metric-name <m> --namespace <ns> --threshold <n> --comparison-operator <op> --evaluation-periods <n> --period <s> --statistic <s> --alarm-actions <sns-arn>',
      example: 'aws cloudwatch put-metric-alarm --alarm-name high-cpu --metric-name CPUUtilization --namespace AWS/EC2 --statistic Average --period 300 --threshold 80 --comparison-operator GreaterThanThreshold --evaluation-periods 2 --alarm-actions arn:aws:sns:ap-northeast-1:123456789012:alerts --dimensions Name=InstanceId,Value=i-0123456789abcdef0\n\naws cloudwatch describe-alarms --alarm-names high-cpu --query "MetricAlarms[].StateValue" --output text',
      tags: ['cloudwatch', 'alarm', '告警', '监控', 'sns']
    }
  ];

  window.CloudData = { CATS: CATS, COMMANDS: COMMANDS };
})();
