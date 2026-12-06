/* terraform.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 terraform.js 之前载入，挂到 window.TerraformData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '初始化', '计划与应用', '状态管理', '资源操作', '变量与输出',
    '工作区', '导入与迁移', '模块', '调试与格式', '常见片段'
  ];

  var COMMANDS = [
    {
      cmd: 'terraform init',
      title: '初始化工作目录',
      cat: '初始化',
      desc: '下载 provider 与模块、初始化后端并生成 .terraform 目录。任何新克隆的项目第一步都先执行它。',
      usage: 'terraform init [options]',
      example: 'terraform init\n\n# 初始化并升级 provider 到允许的最新版本\nterraform init -upgrade\n\n# 不交互，适合 CI\nterraform init -input=false',
      tags: ['init', '初始化', 'provider', 'backend', '模块']
    },
    {
      cmd: 'terraform init -upgrade',
      title: '升级 provider 与模块',
      cat: '初始化',
      desc: '在满足版本约束的前提下把 provider 和模块更新到最新版本，并重写锁文件。',
      usage: 'terraform init -upgrade',
      example: 'terraform init -upgrade\nterraform init -upgrade -backend=false',
      tags: ['init', 'upgrade', '升级', 'provider', 'lock']
    },
    {
      cmd: 'terraform init -reconfigure',
      title: '重新配置后端',
      cat: '初始化',
      desc: '忽略已有后端配置，按当前 backend 块重新初始化，不迁移旧状态。切换后端时使用。',
      usage: 'terraform init -reconfigure',
      example: 'terraform init -reconfigure\nterraform init -reconfigure -backend-config=prod.hcl',
      tags: ['init', 'reconfigure', 'backend', '后端']
    },
    {
      cmd: 'terraform init -input=false',
      title: '非交互初始化',
      cat: '初始化',
      desc: '禁止任何交互提问，缺少必要参数时直接失败，适合流水线中快速暴露配置问题。',
      usage: 'terraform init -input=false',
      example: 'terraform init -input=false\nterraform init -input=false -no-color',
      tags: ['init', 'input', 'CI', '非交互']
    },
    {
      cmd: 'terraform init -backend-config',
      title: '外部传入后端配置',
      cat: '初始化',
      desc: '从文件或键值对补充 backend 配置，便于用不同参数连接不同环境的状态存储。',
      usage: 'terraform init -backend-config=<path|key=value>',
      example: 'terraform init -backend-config=backend.hcl\nterraform init -backend-config="bucket=my-tf-state" -backend-config="key=prod/terraform.tfstate"',
      tags: ['backend-config', 'backend', '状态存储', '环境']
    },
    {
      cmd: 'terraform providers',
      title: '查看 provider 树',
      cat: '初始化',
      desc: '列出当前配置及其模块依赖的 provider 和版本要求，排查 provider 来源与版本问题。',
      usage: 'terraform providers',
      example: 'terraform providers\nterraform providers schema -json > schema.json',
      tags: ['providers', 'provider', '版本', '依赖']
    },
    {
      cmd: 'terraform version',
      title: '查看版本',
      cat: '初始化',
      desc: '输出 Terraform 版本及已安装 provider 版本，确认与团队要求是否一致。',
      usage: 'terraform version',
      example: 'terraform version\nterraform version -json',
      tags: ['version', '版本', 'provider', '升级']
    },
    {
      cmd: 'terraform plan',
      title: '预览变更',
      cat: '计划与应用',
      desc: '对比配置、状态与真实资源，输出将要执行的新增、修改、销毁计划，不产生实际变更。',
      usage: 'terraform plan [options]',
      example: 'terraform plan\nterraform plan -var-file=prod.tfvars\nterraform plan -target=aws_instance.web',
      tags: ['plan', '预览', '变更', 'dry-run']
    },
    {
      cmd: 'terraform plan -out',
      title: '保存执行计划',
      cat: '计划与应用',
      desc: '把计划写入文件，之后 apply 该文件可保证实际执行与审阅过的计划完全一致。',
      usage: 'terraform plan -out=<file>',
      example: 'terraform plan -out=tfplan\nterraform show tfplan\nterraform apply tfplan',
      tags: ['plan', '-out', '计划文件', '审批', 'CI']
    },
    {
      cmd: 'terraform apply',
      title: '应用变更',
      cat: '计划与应用',
      desc: '再次生成计划并交互确认后创建、修改或删除资源。生产环境建议先 plan 再 apply 计划文件。',
      usage: 'terraform apply [options]',
      example: 'terraform apply\nterraform apply -var-file=prod.tfvars\nterraform apply -parallelism=5',
      tags: ['apply', '应用', '变更', '资源']
    },
    {
      cmd: 'terraform apply tfplan',
      title: '应用已保存的计划',
      cat: '计划与应用',
      desc: '直接执行 plan -out 保存的计划，不再重新计算，确保变更与审阅内容一致。',
      usage: 'terraform apply <planfile>',
      example: 'terraform plan -out=tfplan\nterraform apply tfplan',
      tags: ['apply', 'planfile', '计划文件', '一致性']
    },
    {
      cmd: 'terraform apply -auto-approve',
      title: '跳过确认应用',
      cat: '计划与应用',
      desc: '不询问 yes 直接应用，仅建议在 CI 或明确受控的环境中使用。',
      usage: 'terraform apply -auto-approve',
      example: 'terraform apply -auto-approve\nterraform apply -auto-approve -var-file=prod.tfvars',
      tags: ['auto-approve', 'CI', '自动化', 'apply']
    },
    {
      cmd: 'terraform destroy',
      title: '销毁全部资源',
      cat: '计划与应用',
      desc: '按状态文件删除由该配置管理的全部资源，执行前会要求输入 yes 确认。',
      usage: 'terraform destroy [options]',
      example: 'terraform destroy\nterraform destroy -var-file=prod.tfvars\nterraform destroy -target=aws_instance.web',
      tags: ['destroy', '销毁', '删除', '清理']
    },
    {
      cmd: 'terraform destroy -auto-approve',
      title: '跳过确认销毁',
      cat: '计划与应用',
      desc: '无交互销毁资源，风险极高，只应在临时环境或自动化清理脚本中使用。',
      usage: 'terraform destroy -auto-approve',
      example: 'terraform destroy -auto-approve\nterraform destroy -auto-approve -target=module.tmp',
      tags: ['destroy', 'auto-approve', '清理', 'CI']
    },
    {
      cmd: 'terraform plan -target',
      title: '只规划指定资源',
      cat: '计划与应用',
      desc: '把操作限制在某个资源或模块上，用于紧急修复；长期使用会掩盖配置漂移，应尽快全量 plan。',
      usage: 'terraform plan -target=<address>',
      example: 'terraform plan -target=aws_instance.web\nterraform plan -target=module.vpc\nterraform apply -target=aws_s3_bucket.logs',
      tags: ['-target', '定向', '资源', '紧急修复']
    },
    {
      cmd: 'terraform apply -replace',
      title: '强制重建资源',
      cat: '计划与应用',
      desc: '先销毁再创建指定资源，替代已废弃的 taint，适合替换损坏或需要重置的实例。',
      usage: 'terraform apply -replace=<address>',
      example: 'terraform apply -replace=aws_instance.web\nterraform plan -replace=aws_instance.web\nterraform apply -replace=module.app.aws_instance.worker',
      tags: ['-replace', '重建', 'taint', '资源']
    },
    {
      cmd: 'terraform plan -refresh=false',
      title: '跳过状态刷新',
      cat: '计划与应用',
      desc: '不访问云 API 刷新状态，直接基于本地状态计算计划，速度快但可能遗漏外部漂移。',
      usage: 'terraform plan -refresh=false',
      example: 'terraform plan -refresh=false\nterraform plan -refresh=false -target=module.vpc',
      tags: ['refresh', '刷新', '漂移', '加速']
    },
    {
      cmd: 'terraform plan -detailed-exitcode',
      title: '用退出码判断变更',
      cat: '计划与应用',
      desc: '计划无变更返回 0，有变更返回 2，出错返回 1，适合在脚本中判断是否需要 apply。',
      usage: 'terraform plan -detailed-exitcode',
      example: 'terraform plan -detailed-exitcode\nterraform plan -detailed-exitcode -out=tfplan\n\n# 0 无变更，2 有变更，1 出错',
      tags: ['detailed-exitcode', '退出码', 'CI', '判断']
    },
    {
      cmd: 'terraform state list',
      title: '列出状态中的资源',
      cat: '状态管理',
      desc: '列出当前状态文件跟踪的所有资源地址，快速确认某资源是否被管理。',
      usage: 'terraform state list [address]',
      example: 'terraform state list\nterraform state list aws_instance\nterraform state list module.vpc',
      tags: ['state', 'list', '状态', '资源地址']
    },
    {
      cmd: 'terraform state show',
      title: '查看资源状态详情',
      cat: '状态管理',
      desc: '显示单个资源在状态中的全部属性，排查属性值与预期不一致时使用。',
      usage: 'terraform state show <address>',
      example: 'terraform state show aws_instance.web\nterraform state show module.vpc.aws_vpc.this',
      tags: ['state', 'show', '属性', '资源']
    },
    {
      cmd: 'terraform state mv',
      title: '移动状态中的资源',
      cat: '状态管理',
      desc: '把资源在状态中改地址，重命名资源或调整模块结构时避免销毁重建。优先考虑 moved 块。',
      usage: 'terraform state mv <src> <dst>',
      example: 'terraform state mv aws_instance.old aws_instance.new\nterraform state mv aws_instance.web module.app.aws_instance.web',
      tags: ['state', 'mv', '重命名', '迁移', 'moved']
    },
    {
      cmd: 'terraform state rm',
      title: '从状态移除资源',
      cat: '状态管理',
      desc: '只把资源从状态中摘除，不删除真实资源，常用于交给其他配置接管。',
      usage: 'terraform state rm <address>',
      example: 'terraform state rm aws_instance.web\nterraform state rm module.legacy',
      tags: ['state', 'rm', '移除', '接管']
    },
    {
      cmd: 'terraform state pull',
      title: '导出远程状态',
      cat: '状态管理',
      desc: '把远程后端中的状态下载到标准输出，可重定向保存用于备份或分析。',
      usage: 'terraform state pull > <file>',
      example: 'terraform state pull > backup.tfstate\nterraform state pull | jq ".resources | length"',
      tags: ['state', 'pull', '备份', '远程状态']
    },
    {
      cmd: 'terraform state push',
      title: '推送状态到后端',
      cat: '状态管理',
      desc: '用本地状态文件覆盖远程状态，高风险操作，执行前务必备份并确认序列号更高。',
      usage: 'terraform state push <file>',
      example: 'terraform state pull > backup.tfstate\nterraform state push recovered.tfstate',
      tags: ['state', 'push', '恢复', '覆盖', '高风险']
    },
    {
      cmd: 'terraform state replace-provider',
      title: '替换 provider 来源',
      cat: '状态管理',
      desc: '把状态中记录的 provider 地址替换为新地址，迁移到新命名空间或 fork 时使用。',
      usage: 'terraform state replace-provider <from> <to>',
      example: 'terraform state replace-provider registry.terraform.io/-/aws registry.terraform.io/hashicorp/aws',
      tags: ['state', 'replace-provider', 'provider', '迁移']
    },
    {
      cmd: 'terraform force-unlock',
      title: '强制解除状态锁',
      cat: '状态管理',
      desc: '当进程异常退出导致锁未释放时，用锁 ID 强制解锁；务必先确认没有其他人在执行。',
      usage: 'terraform force-unlock <lock_id>',
      example: 'terraform force-unlock 8f3a1c2d\nterraform force-unlock -force 8f3a1c2d',
      tags: ['force-unlock', '锁', 'lock', '并发']
    },
    {
      cmd: 'terraform plan -lock=false',
      title: '禁用状态锁',
      cat: '状态管理',
      desc: '执行期间不获取状态锁，只读操作偶尔使用；并发写操作禁用锁可能导致状态损坏。',
      usage: 'terraform plan -lock=false',
      example: 'terraform plan -lock=false\nterraform plan -lock-timeout=60s',
      tags: ['lock', 'lock-timeout', '并发', '只读']
    },
    {
      cmd: 'terraform import',
      title: '导入已有资源',
      cat: '资源操作',
      desc: '把已存在的基础设施写入状态，配置块仍需手写。Terraform 1.5+ 更推荐 import 块。',
      usage: 'terraform import <address> <id>',
      example: 'terraform import aws_instance.web i-1234567890abcdef0\nterraform import aws_s3_bucket.logs my-bucket-name\nterraform import module.vpc.aws_vpc.this vpc-123',
      tags: ['import', '导入', '存量资源', 'state']
    },
    {
      cmd: 'terraform refresh',
      title: '刷新状态',
      cat: '资源操作',
      desc: '读取真实资源属性并更新状态，不修改基础设施。新版本推荐使用 apply -refresh-only。',
      usage: 'terraform refresh [options]',
      example: 'terraform refresh\nterraform refresh -var-file=prod.tfvars',
      tags: ['refresh', '刷新', '状态', '漂移']
    },
    {
      cmd: 'terraform apply -refresh-only',
      title: '仅刷新状态',
      cat: '资源操作',
      desc: '只把真实资源的最新属性同步到状态，不执行配置中的其他变更，适合处理外部漂移。',
      usage: 'terraform apply -refresh-only',
      example: 'terraform apply -refresh-only\nterraform plan -refresh-only\nterraform apply -refresh-only -auto-approve',
      tags: ['refresh-only', '漂移', '状态同步', 'apply']
    },
    {
      cmd: 'terraform taint',
      title: '标记资源待重建',
      cat: '资源操作',
      desc: '把资源标记为损坏，下次 apply 会销毁重建。已废弃，改用 apply -replace。',
      usage: 'terraform taint <address>',
      example: 'terraform taint aws_instance.web\nterraform untaint aws_instance.web',
      tags: ['taint', '重建', '废弃', 'replace']
    },
    {
      cmd: 'terraform untaint',
      title: '取消重建标记',
      cat: '资源操作',
      desc: '撤销 taint 标记，使资源恢复正常管理，不再被强制重建。',
      usage: 'terraform untaint <address>',
      example: 'terraform untaint aws_instance.web\nterraform untaint module.app.aws_instance.worker',
      tags: ['untaint', '取消', '重建', 'taint']
    },
    {
      cmd: 'terraform console',
      title: '交互式表达式求值',
      cat: '资源操作',
      desc: '打开 REPL，实时求值函数、变量和资源属性，调试复杂表达式非常方便。',
      usage: 'terraform console',
      example: 'terraform console\n> var.region\n> cidrsubnet("10.0.0.0/16", 8, 2)\n> aws_instance.web.public_ip',
      tags: ['console', 'REPL', '表达式', '函数', '调试']
    },
    {
      cmd: 'terraform graph',
      title: '输出依赖图',
      cat: '资源操作',
      desc: '以 DOT 格式输出资源依赖关系，配合 Graphviz 生成图片，理解执行顺序。',
      usage: 'terraform graph [options]',
      example: 'terraform graph\nterraform graph | dot -Tsvg > graph.svg\nterraform graph -type=plan',
      tags: ['graph', '依赖图', 'dot', 'Graphviz']
    },
    {
      cmd: 'terraform output',
      title: '查看输出值',
      cat: '变量与输出',
      desc: '读取状态中保存的 output 值，常用于脚本获取 IP、域名等部署结果。',
      usage: 'terraform output [name]',
      example: 'terraform output\nterraform output public_ip\nterraform output -state=prod.tfstate',
      tags: ['output', '输出', '状态', '脚本']
    },
    {
      cmd: 'terraform output -json',
      title: 'JSON 格式输出',
      cat: '变量与输出',
      desc: '把全部输出以 JSON 打印，便于 jq 解析或供其他程序消费。',
      usage: 'terraform output -json',
      example: 'terraform output -json\nterraform output -json | jq -r ".public_ip.value"\nterraform output -json > outputs.json',
      tags: ['output', 'json', 'jq', '集成']
    },
    {
      cmd: 'terraform output -raw',
      title: '输出原始值',
      cat: '变量与输出',
      desc: '只打印字符串值本身，不带引号，适合直接赋给 shell 变量或写入文件。',
      usage: 'terraform output -raw <name>',
      example: 'IP=$(terraform output -raw public_ip)\necho $IP\nterraform output -raw kubeconfig > kubeconfig.yaml',
      tags: ['output', 'raw', 'shell', '变量']
    },
    {
      cmd: 'terraform plan -var',
      title: '命令行传变量',
      cat: '变量与输出',
      desc: '以 -var key=value 传入单个变量，可重复使用；复杂类型需用 HCL 或 JSON 语法。',
      usage: 'terraform plan -var="<key>=<value>"',
      example: 'terraform plan -var="region=us-east-1"\nterraform plan -var="instance_count=3"\nterraform apply -var="tags={env="prod"}"',
      tags: ['-var', '变量', '参数', 'plan']
    },
    {
      cmd: 'terraform plan -var-file',
      title: '从文件读取变量',
      cat: '变量与输出',
      desc: '加载 tfvars 文件中的变量集合，按环境拆分配置时最常用。',
      usage: 'terraform plan -var-file=<file>',
      example: 'terraform plan -var-file=prod.tfvars\nterraform apply -var-file=dev.tfvars\nterraform plan -var-file=common.tfvars -var-file=prod.tfvars',
      tags: ['-var-file', 'tfvars', '环境', '变量']
    },
    {
      cmd: 'TF_VAR_',
      title: '环境变量传参',
      cat: '变量与输出',
      desc: '以 TF_VAR_变量名 的环境变量提供值，适合 CI 中避免把敏感值写进文件或命令行。',
      usage: 'export TF_VAR_<name>=<value>',
      example: 'export TF_VAR_region=us-east-1\nexport TF_VAR_db_password="$DB_PASSWORD"\nterraform plan',
      tags: ['TF_VAR', '环境变量', 'CI', '敏感信息']
    },
    {
      cmd: 'variable "x" { sensitive = true }',
      title: '敏感变量声明',
      cat: '变量与输出',
      desc: '把变量标记为 sensitive，计划与输出中会隐藏其值，防止密码泄露到日志。',
      usage: 'variable "<name>" { sensitive = true }',
      example: 'variable "db_password" {\n  type      = string\n  sensitive = true\n}\n\noutput "conn" {\n  value     = "user:${var.db_password}@host"\n  sensitive = true\n}',
      tags: ['sensitive', '敏感', '变量', '密码', '日志']
    },
    {
      cmd: 'terraform workspace list',
      title: '列出工作区',
      cat: '工作区',
      desc: '显示所有工作区，当前工作区以星号标记。每个工作区对应独立的状态文件。',
      usage: 'terraform workspace list',
      example: 'terraform workspace list\nterraform workspace show',
      tags: ['workspace', '工作区', '状态隔离', '环境']
    },
    {
      cmd: 'terraform workspace new',
      title: '创建工作区',
      cat: '工作区',
      desc: '新建工作区并切换过去，得到一份独立状态，常用于区分 dev、staging、prod。',
      usage: 'terraform workspace new <name>',
      example: 'terraform workspace new dev\nterraform workspace new prod\nterraform workspace new -state=dev.tfstate staging',
      tags: ['workspace', 'new', '环境隔离', '状态']
    },
    {
      cmd: 'terraform workspace select',
      title: '切换工作区',
      cat: '工作区',
      desc: '切换到指定工作区，后续 plan/apply 都作用于该工作区的状态。',
      usage: 'terraform workspace select <name>',
      example: 'terraform workspace select dev\nterraform workspace select prod',
      tags: ['workspace', 'select', '切换', '环境']
    },
    {
      cmd: 'terraform workspace show',
      title: '显示当前工作区',
      cat: '工作区',
      desc: '输出当前工作区名称，脚本中常用于校验是否在正确的环境执行。',
      usage: 'terraform workspace show',
      example: 'terraform workspace show\n[ "$(terraform workspace show)" = "prod" ] || exit 1',
      tags: ['workspace', 'show', '当前', '校验']
    },
    {
      cmd: 'terraform workspace delete',
      title: '删除工作区',
      cat: '工作区',
      desc: '删除空工作区；仍有资源时需先销毁，或用 -force 强制删除状态。',
      usage: 'terraform workspace delete <name>',
      example: 'terraform workspace delete dev\nterraform workspace delete -force dev',
      tags: ['workspace', 'delete', '删除', '清理']
    },
    {
      cmd: 'terraform -chdir',
      title: '指定工作目录',
      cat: '工作区',
      desc: '在不切换 shell 目录的情况下对指定目录执行命令，脚本中组织多环境目录时很方便。',
      usage: 'terraform -chdir=<dir> <subcommand>',
      example: 'terraform -chdir=envs/prod plan\nterraform -chdir=envs/dev apply -auto-approve',
      tags: ['-chdir', '目录', '多环境', '脚本']
    },
    {
      cmd: 'import { to = ... }',
      title: '声明式导入块',
      cat: '导入与迁移',
      desc: 'Terraform 1.5+ 的 import 块，把导入写进配置并随 plan 审阅，可配合生成配置。',
      usage: 'import { to = <address>\\n  id = "<id>" }',
      example: 'import {\n  to = aws_instance.web\n  id = "i-1234567890abcdef0"\n}\n\n# 自动生成对应配置\nterraform plan -generate-config-out=generated.tf',
      tags: ['import', '导入块', '1.5', '声明式']
    },
    {
      cmd: 'moved { from = ... }',
      title: '声明资源迁移',
      cat: '导入与迁移',
      desc: '在配置中记录资源地址变更，Terraform 会自动迁移状态，替代手工 state mv。',
      usage: 'moved { from = <old>\\n  to = <new> }',
      example: 'moved {\n  from = aws_instance.old\n  to   = aws_instance.new\n}\n\nmoved {\n  from = module.legacy\n  to   = module.app\n}',
      tags: ['moved', '重构', '迁移', 'state mv']
    },
    {
      cmd: 'terraform plan -generate-config-out',
      title: '生成导入配置',
      cat: '导入与迁移',
      desc: '根据 import 块和真实资源自动生成 HCL 配置草稿，减少手写导入代码的工作量。',
      usage: 'terraform plan -generate-config-out=<file>',
      example: 'terraform plan -generate-config-out=generated.tf\nterraform plan -generate-config-out=imported.tf -var-file=prod.tfvars',
      tags: ['generate-config-out', '导入', '生成配置', '1.5']
    },
    {
      cmd: 'terraform init -migrate-state',
      title: '迁移后端状态',
      cat: '导入与迁移',
      desc: '切换 backend 时把旧后端的状态迁移到新后端，交互确认后完成搬迁。',
      usage: 'terraform init -migrate-state',
      example: 'terraform init -migrate-state\nterraform init -migrate-state -backend-config=backend.hcl',
      tags: ['migrate-state', 'backend', '迁移', '状态']
    },
    {
      cmd: 'module "vpc" { source = ... }',
      title: '调用模块',
      cat: '模块',
      desc: '通过 module 块引用本地或远程模块，source 支持本地路径、Git、Registry 等来源。',
      usage: 'module "<name>" { source = "<path>" }',
      example: 'module "vpc" {\n  source  = "terraform-aws-modules/vpc/aws"\n  version = "5.8.1"\n  cidr    = "10.0.0.0/16"\n}',
      tags: ['module', '模块', 'source', 'registry']
    },
    {
      cmd: 'terraform get',
      title: '下载模块',
      cat: '模块',
      desc: '单独下载或更新配置中引用的模块。通常 init 已包含此步骤，调试模块时可单独执行。',
      usage: 'terraform get [-update]',
      example: 'terraform get\nterraform get -update',
      tags: ['get', '模块', '下载', 'update']
    },
    {
      cmd: 'module.<name>.<output>',
      title: '引用模块输出',
      cat: '模块',
      desc: '用 module.模块名.输出名 读取子模块暴露的值，跨模块传递网络、地址等信息。',
      usage: 'module.<name>.<output>',
      example: 'module "vpc" {\n  source = "./modules/vpc"\n}\n\nresource "aws_instance" "web" {\n  subnet_id = module.vpc.public_subnet_id\n}',
      tags: ['module', 'output', '输出', '引用']
    },
    {
      cmd: 'module "x" { count / for_each }',
      title: '批量创建模块实例',
      cat: '模块',
      desc: '模块同样支持 count 和 for_each，用索引或键区分多个实例，地址形如 module.x[0]。',
      usage: 'module "<name>" { for_each = ... }',
      example: 'module "bucket" {\n  source   = "./modules/bucket"\n  for_each = toset(["logs", "assets"])\n  name     = each.key\n}\n\n# 引用：module.bucket["logs"].arn',
      tags: ['module', 'for_each', 'count', '批量']
    },
    {
      cmd: 'providers = { aws = aws.west }',
      title: '为模块指定 provider',
      cat: '模块',
      desc: '向子模块显式传递 provider 配置，实现跨区域或多账号部署，避免使用默认 provider。',
      usage: 'module "<name>" { providers = { ... } }',
      example: 'provider "aws" {\n  alias  = "west"\n  region = "us-west-2"\n}\n\nmodule "app" {\n  source    = "./modules/app"\n  providers = { aws = aws.west }\n}',
      tags: ['providers', 'alias', '多区域', '模块']
    },
    {
      cmd: 'terraform fmt',
      title: '格式化配置',
      cat: '调试与格式',
      desc: '按官方风格重写 .tf 文件的对齐与缩进，提交前统一格式，减少无意义 diff。',
      usage: 'terraform fmt [options] [target]',
      example: 'terraform fmt\nterraform fmt ./modules\nterraform fmt -recursive',
      tags: ['fmt', '格式化', '风格', '提交']
    },
    {
      cmd: 'terraform fmt -check',
      title: '检查格式',
      cat: '调试与格式',
      desc: '只检查不修改，存在未格式化文件时返回非零退出码，适合放入 CI 卡口。',
      usage: 'terraform fmt -check',
      example: 'terraform fmt -check\nterraform fmt -check -recursive\nterraform fmt -check -diff',
      tags: ['fmt', 'check', 'CI', '格式检查']
    },
    {
      cmd: 'terraform fmt -recursive',
      title: '递归格式化',
      cat: '调试与格式',
      desc: '递归处理子目录中的所有 .tf 文件，多模块仓库一次性统一格式。',
      usage: 'terraform fmt -recursive',
      example: 'terraform fmt -recursive\nterraform fmt -recursive -check',
      tags: ['fmt', 'recursive', '递归', '子目录']
    },
    {
      cmd: 'terraform validate',
      title: '校验配置语法',
      cat: '调试与格式',
      desc: '检查配置的语法与内部引用是否合法，不访问远程 API，是 plan 之前的快速体检。',
      usage: 'terraform validate',
      example: 'terraform validate\nterraform validate -json\nterraform init -backend=false && terraform validate',
      tags: ['validate', '校验', '语法', 'CI']
    },
    {
      cmd: 'TF_LOG',
      title: '开启调试日志',
      cat: '调试与格式',
      desc: '设置 TF_LOG=TRACE/DEBUG/INFO 输出内部日志，排查 provider 与网络问题时使用。',
      usage: 'export TF_LOG=<level>',
      example: 'export TF_LOG=DEBUG\nterraform plan\n\n# 只记录 provider 日志\nexport TF_LOG_PROVIDER=TRACE',
      tags: ['TF_LOG', '日志', '调试', 'TRACE', 'provider']
    },
    {
      cmd: 'TF_LOG_PATH',
      title: '日志写入文件',
      cat: '调试与格式',
      desc: '配合 TF_LOG 把日志写入指定文件，避免大量输出淹没终端。',
      usage: 'export TF_LOG_PATH=<file>',
      example: 'export TF_LOG=TRACE\nexport TF_LOG_PATH=terraform.log\nterraform apply\n\ntail -f terraform.log',
      tags: ['TF_LOG_PATH', '日志', '文件', '调试']
    },
    {
      cmd: 'terraform show -json',
      title: '导出状态或计划 JSON',
      cat: '调试与格式',
      desc: '把状态或计划文件转为 JSON，便于用 jq 分析、生成报表或接入策略检查。',
      usage: 'terraform show -json [planfile]',
      example: 'terraform show -json\nterraform show -json tfplan > plan.json\nterraform show -json | jq ".values.root_module.resources"',
      tags: ['show', 'json', 'jq', '策略', '分析']
    },
    {
      cmd: 'backend "s3" { ... }',
      title: 'S3 远程后端',
      cat: '常见片段',
      desc: '把状态存入 S3 并可用 DynamoDB 加锁，团队协作的标准做法，避免本地状态冲突。',
      usage: 'terraform { backend "s3" { ... } }',
      example: 'terraform {\n  backend "s3" {\n    bucket         = "my-tf-state"\n    key            = "prod/terraform.tfstate"\n    region         = "us-east-1"\n    dynamodb_table = "tf-lock"\n    encrypt        = true\n  }\n}',
      tags: ['backend', 's3', '远程状态', 'dynamodb', '锁']
    },
    {
      cmd: 'required_providers { ... }',
      title: '锁定 provider 版本',
      cat: '常见片段',
      desc: '声明 provider 来源与版本约束，配合 .terraform.lock.hcl 保证团队解析到同一版本。',
      usage: 'terraform { required_providers { ... } }',
      example: 'terraform {\n  required_version = ">= 1.6.0"\n  required_providers {\n    aws = {\n      source  = "hashicorp/aws"\n      version = "~> 5.0"\n    }\n  }\n}',
      tags: ['required_providers', 'version', 'provider', 'lock']
    },
    {
      cmd: 'lifecycle { ... }',
      title: '生命周期控制',
      cat: '常见片段',
      desc: '控制资源的创建与销毁行为，如 prevent_destroy、create_before_destroy、ignore_changes。',
      usage: 'lifecycle { <rule> = ... }',
      example: 'resource "aws_instance" "web" {\n  # ...\n  lifecycle {\n    create_before_destroy = true\n    prevent_destroy       = true\n    ignore_changes        = [tags["LastModified"]]\n  }\n}',
      tags: ['lifecycle', 'prevent_destroy', 'ignore_changes', '重建']
    },
    {
      cmd: 'locals { ... }',
      title: '定义局部值',
      cat: '常见片段',
      desc: '把重复表达式抽成局部变量，用 local.名字 引用，简化配置并统一命名规则。',
      usage: 'locals { <name> = <expr> }',
      example: 'locals {\n  name_prefix = "${var.project}-${var.env}"\n  common_tags = {\n    Project = var.project\n    Env     = var.env\n  }\n}\n\n# 引用：local.name_prefix',
      tags: ['locals', '局部变量', '复用', '命名']
    },
    {
      cmd: 'for_each = { ... }',
      title: '按键批量创建',
      cat: '常见片段',
      desc: '用 map 或 set 驱动资源实例，地址带键更稳定，增删元素不会影响其他实例。',
      usage: 'for_each = <map|set>',
      example: 'resource "aws_s3_bucket" "this" {\n  for_each = toset(["logs", "assets", "backup"])\n  bucket   = "${var.project}-${each.key}"\n}\n\n# 引用：aws_s3_bucket.this["logs"].id',
      tags: ['for_each', 'each', '批量', 'map', 'set']
    },
    {
      cmd: 'count = <n>',
      title: '按数量批量创建',
      cat: '常见片段',
      desc: '按数字创建多个实例，用 count.index 区分；删除中间元素会导致后续实例重建，稳定性不如 for_each。',
      usage: 'count = <number>',
      example: 'resource "aws_instance" "web" {\n  count         = var.instance_count\n  ami           = var.ami\n  instance_type = "t3.micro"\n  tags = { Name = "web-${count.index}" }\n}',
      tags: ['count', 'count.index', '批量', '数量']
    },
    {
      cmd: 'data "<type>" "<name>" { ... }',
      title: '读取现有资源',
      cat: '常见片段',
      desc: 'data 块只读查询已有资源或外部信息，用 data.类型.名字.属性 引用，不纳入管理。',
      usage: 'data "<type>" "<name>" { ... }',
      example: 'data "aws_ami" "ubuntu" {\n  most_recent = true\n  owners      = ["099720109477"]\n  filter {\n    name   = "name"\n    values = ["ubuntu/images/hvm-ssd/ubuntu-22.04-amd64-*"]\n  }\n}\n\nresource "aws_instance" "web" {\n  ami = data.aws_ami.ubuntu.id\n}',
      tags: ['data', '数据源', '查询', 'ami']
    },
    {
      cmd: 'depends_on = [ ... ]',
      title: '显式声明依赖',
      cat: '常见片段',
      desc: '当依赖关系无法通过表达式推断时，用 depends_on 强制先后顺序，例如权限策略先于资源。',
      usage: 'depends_on = [<address>]',
      example: 'resource "aws_instance" "web" {\n  # ...\n  depends_on = [\n    aws_iam_role_policy_attachment.web,\n    aws_security_group.web\n  ]\n}',
      tags: ['depends_on', '依赖', '顺序', '显式']
    },
    {
      cmd: 'dynamic "<name>" { ... }',
      title: '动态生成嵌套块',
      cat: '常见片段',
      desc: '用 for_each 动态生成重复的嵌套块，避免大段复制粘贴，常见于安全组规则。',
      usage: 'dynamic "<block>" { for_each = ... }',
      example: 'dynamic "ingress" {\n  for_each = var.ingress_rules\n  content {\n    from_port   = ingress.value.port\n    to_port     = ingress.value.port\n    protocol    = "tcp"\n    cidr_blocks = ingress.value.cidrs\n  }\n}',
      tags: ['dynamic', '嵌套块', 'for_each', '安全组']
    },
    {
      cmd: 'terraform plan -json',
      title: '机器可读的计划',
      cat: '计划与应用',
      desc: '以 JSON 行流输出计划，便于 CI 解析变更；机器可读模式下不再显示彩色交互输出。',
      usage: 'terraform plan -json',
      example: 'terraform plan -json\n\n# 保存输出便于后续分析\nterraform plan -json > plan.jsonl\n\n# 计划文件转 JSON\nterraform show -json tfplan > plan.json',
      tags: ['plan', 'json', 'CI', '自动化']
    },
    {
      cmd: 'terraform apply -json',
      title: '机器可读的应用输出',
      cat: '计划与应用',
      desc: '以 JSON 流输出 apply 过程与结果，适合流水线记录；注意它仍会真正变更资源。',
      usage: 'terraform apply -json',
      example: 'terraform apply -json\n\n# 应用到已保存的计划文件\nterraform apply -json tfplan > apply.jsonl',
      tags: ['apply', 'json', 'CI', '自动化']
    },
    {
      cmd: 'terraform providers lock',
      title: '写入跨平台校验和',
      cat: '初始化',
      desc: '为指定平台的 provider 生成并写入 .terraform.lock.hcl，保证不同系统拿到一致的哈希。',
      usage: 'terraform providers lock -platform=<os_arch>',
      example: 'terraform providers lock -platform=linux_amd64 -platform=darwin_arm64 -platform=windows_amd64\nterraform providers lock -platform=linux_amd64 -fs-mirror=./mirror\n\ngit diff .terraform.lock.hcl',
      tags: ['providers', 'lock', '校验和', '跨平台']
    },
    {
      cmd: 'terraform providers mirror',
      title: '镜像 provider 到本地',
      cat: '初始化',
      desc: '把 provider 包下载到本地目录，配合 filesystem_mirror 供离线或内网环境安装。',
      usage: 'terraform providers mirror <dir>',
      example: 'terraform providers mirror ./vendor/providers\nterraform providers mirror -platform=linux_amd64 ./vendor/providers\n\n# 之后在 ~/.terraformrc 中配置 provider_installation 指向该目录',
      tags: ['providers', 'mirror', '离线', '镜像']
    },
    {
      cmd: 'terraform login',
      title: '登录 HCP Terraform / Registry',
      cat: '初始化',
      desc: '打开浏览器完成 OAuth 登录并把 API token 写入本地凭据文件，私有模块和远程状态需要它。',
      usage: 'terraform login [hostname]',
      example: 'terraform login\nterraform login app.terraform.io\n\n# 查看凭据文件位置\ncat ~/.terraform.d/credentials.tfrc.json',
      tags: ['login', '登录', 'token', 'registry']
    },
    {
      cmd: 'terraform logout',
      title: '退出登录',
      cat: '初始化',
      desc: '删除 terraform login 保存的 token，共享机器或排查权限问题时使用。',
      usage: 'terraform logout [hostname]',
      example: 'terraform logout\nterraform logout app.terraform.io\ncat ~/.terraform.d/credentials.tfrc.json',
      tags: ['logout', '登出', 'token', '凭据']
    },
    {
      cmd: 'terraform test',
      title: '运行 Terraform 测试',
      cat: '调试与格式',
      desc: 'Terraform 1.6+ 原生测试：执行 .tftest.hcl 中的 run 块校验 plan/apply 结果，支持 mock provider 不创建真实资源。',
      usage: 'terraform test [options]',
      example: 'terraform test\nterraform test -filter=tests/network.tftest.hcl\nterraform test -verbose\n\n# CI 中输出机器可读结果\nterraform test -json',
      tags: ['test', 'tftest', '测试', 'mock']
    },
    {
      cmd: 'terraform metadata functions',
      title: '查看可用函数',
      cat: '调试与格式',
      desc: '列出当前 Terraform 版本支持的内置函数及其签名，排查函数名或参数是否可用。',
      usage: 'terraform metadata functions',
      example: 'terraform metadata functions\nterraform metadata functions -json\nterraform metadata functions -json > functions.json',
      tags: ['metadata', 'functions', '函数', '内置']
    },
    {
      cmd: 'TF_CLI_ARGS',
      title: '全局追加 CLI 参数',
      cat: '调试与格式',
      desc: '通过环境变量给所有 terraform 命令追加参数，如 TF_CLI_ARGS="-no-color"；TF_CLI_ARGS_plan 只作用于 plan。',
      usage: 'export TF_CLI_ARGS="<flags>"',
      example: 'export TF_CLI_ARGS="-no-color"\nexport TF_CLI_ARGS_plan="-input=false"\n\n# 临时覆盖（空值表示清除）\nTF_CLI_ARGS="" terraform plan',
      tags: ['TF_CLI_ARGS', '环境变量', '参数', 'CI']
    }
  ];

  window.TerraformData = { CATS: CATS, COMMANDS: COMMANDS };
})();
