/* make.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 make.js 之前载入，挂到 window.MakeData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '基础用法', '变量', '规则与目标', '自动变量', '函数',
    '条件与循环', '模式规则', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'make',
      title: '运行默认目标',
      cat: '基础用法',
      desc: '不指定目标时，make 执行 Makefile 中第一个普通目标（通常是 all），并先构建它的依赖。',
      usage: 'make [目标] [变量=值]',
      example: 'make\n# 构建默认目标\n\nmake all\n# 显式指定目标\n\nmake -s\n# 静默模式，不打印执行的命令',
      tags: ['make', '默认目标', '构建', 'all']
    },
    {
      cmd: 'make target',
      title: '构建指定目标',
      cat: '基础用法',
      desc: '只构建指定目标及其依赖链，不会执行其他无关目标。可一次传入多个目标。',
      usage: 'make <目标> [目标...]',
      example: 'make build\nmake test\nmake build test\nmake -n install\n# 预演 install 会执行什么',
      tags: ['目标', 'target', '构建', '依赖']
    },
    {
      cmd: 'make -f',
      title: '指定构建文件',
      cat: '基础用法',
      desc: '指定要读取的构建文件，默认依次查找 GNUmakefile、makefile、Makefile。',
      usage: 'make -f <文件> [目标]',
      example: 'make -f Makefile.dev\nmake -f build/Makefile release\nmake --file=Makefile.ci test',
      tags: ['-f', 'makefile', '构建文件', '指定']
    },
    {
      cmd: 'make -n',
      title: '预演构建命令',
      cat: '基础用法',
      desc: '只打印将要执行的命令而不真正执行，用于检查规则和变量展开是否符合预期。',
      usage: 'make -n [目标]',
      example: 'make -n\nmake -n install\nmake -n -f Makefile.prod deploy',
      tags: ['-n', 'dry-run', '预演', '调试']
    },
    {
      cmd: 'make -j',
      title: '并行构建',
      cat: '基础用法',
      desc: '并行执行互不依赖的规则，显著加快多核机器上的构建。数字为并发任务数。',
      usage: 'make -j<N> [目标]',
      example: 'make -j4\nmake -j$(nproc)\nmake -j8 all\n\n# 排查并行构建问题时退回串行\nmake -j1',
      tags: ['-j', '并行', '加速', '多核']
    },
    {
      cmd: 'make -B',
      title: '强制重新构建',
      cat: '基础用法',
      desc: '忽略文件时间戳，强制重新构建所有目标，等价于把所有目标视为过期。',
      usage: 'make -B [目标]',
      example: 'make -B\nmake -B all\n\n# 更常见的等价做法\nmake clean && make',
      tags: ['-B', '强制', '重建', '时间戳']
    },
    {
      cmd: 'make -C',
      title: '指定工作目录',
      cat: '基础用法',
      desc: '先切换到指定目录再执行 make，适合在项目根目录调用子目录的构建。',
      usage: 'make -C <目录> [目标]',
      example: 'make -C build\nmake -C services/api test\nmake --directory=./docs html',
      tags: ['-C', '目录', '切换', '子项目']
    },
    {
      cmd: 'make -k',
      title: '出错后继续构建',
      cat: '基础用法',
      desc: '某个目标失败后继续构建其他不依赖它的目标，便于一次看到尽可能多的错误。',
      usage: 'make -k [目标]',
      example: 'make -k\nmake -k test\nmake -k -j4 all',
      tags: ['-k', '继续', '错误', '批量']
    },
    {
      cmd: 'VAR = value',
      title: '递归展开赋值',
      cat: '变量',
      desc: '等号右侧在使用时才展开，可引用后面才定义的变量；注意避免循环引用。',
      usage: 'VAR = value',
      example: 'CC = gcc\nCFLAGS = -O2 -Wall\nSRC = $(wildcard src/*.c)\n\nall:\n\t$(CC) $(CFLAGS) $(SRC)',
      tags: ['变量', '赋值', '递归', '=']
    },
    {
      cmd: 'VAR := value',
      title: '立即展开赋值',
      cat: '变量',
      desc: '右侧在定义时立即展开，结果固定，不受后续变量变化影响，行为更可预测。',
      usage: 'VAR := value',
      example: 'NOW := $(shell date +%Y%m%d)\nSRC := $(wildcard src/*.c)\nOBJ := $(SRC:.c=.o)\n\nall:\n\t@echo $(NOW)',
      tags: ['变量', '赋值', '立即展开', ':=']
    },
    {
      cmd: 'VAR ?= value',
      title: '条件赋值',
      cat: '变量',
      desc: '仅当变量尚未定义时才赋值，适合提供可被环境变量或命令行覆盖的默认值。',
      usage: 'VAR ?= value',
      example: 'PORT ?= 8080\nPREFIX ?= /usr/local\n\n# 命令行覆盖\n# make PORT=3000',
      tags: ['变量', '默认值', '条件赋值', '?=']
    },
    {
      cmd: 'VAR += value',
      title: '追加赋值',
      cat: '变量',
      desc: '在现有值后追加内容，中间补一个空格。原变量是递归展开还是立即展开取决于最初定义。',
      usage: 'VAR += value',
      example: 'CFLAGS = -Wall\nCFLAGS += -O2\nCFLAGS += -g\n\n# 结果：-Wall -O2 -g',
      tags: ['变量', '追加', '+=', '编译选项']
    },
    {
      cmd: '$(VAR)',
      title: '引用变量',
      cat: '变量',
      desc: '用 $(名称) 展开变量；单字符变量也可写 $X。未定义变量展开为空。',
      usage: '$(变量名)',
      example: 'CC := gcc\nCFLAGS := -O2\n\nbuild:\n\t$(CC) $(CFLAGS) -o app main.c\n\n# 打印变量值\nprint:\n\t@echo $(CFLAGS)',
      tags: ['引用', '展开', '变量', '$()']
    },
    {
      cmd: 'export VAR',
      title: '导出环境变量',
      cat: '变量',
      desc: '把变量传给 recipe 启动的子进程；export 不带参数表示导出所有变量。',
      usage: 'export VAR [= value]',
      example: 'export PATH := $(PWD)/bin:$(PATH)\nexport NODE_ENV := production\n\n# 只给某条命令设置\nrun:\n\tAPP_ENV=dev ./server',
      tags: ['export', '环境变量', '子进程', '传递']
    },
    {
      cmd: 'override VAR',
      title: '覆盖命令行变量',
      cat: '变量',
      desc: '命令行传入的变量优先级最高，override 可让 Makefile 中的赋值覆盖它，常用于强制关键配置。',
      usage: 'override VAR = value',
      example: 'override CFLAGS += -fPIC\noverride VERSION := 1.0.0\n\n# 即使 make CFLAGS=... 也保留 -fPIC',
      tags: ['override', '优先级', '命令行', '覆盖']
    },
    {
      cmd: 'define ... endef',
      title: '定义多行变量',
      cat: '变量',
      desc: '定义可包含换行的变量，常配合 eval 生成规则，或存放多行命令与帮助文本。',
      usage: 'define VAR\n内容\nendef',
      example: 'define HELP\nbuild  构建项目\ntest   运行测试\nendef\n\nhelp:\n\t@echo "$(HELP)"',
      tags: ['define', '多行', '变量', '帮助']
    },
    {
      cmd: 'target: prerequisites',
      title: '显式规则',
      cat: '规则与目标',
      desc: '声明目标、依赖和命令。依赖比目标新或目标不存在时执行命令；命令行必须以 Tab 开头。',
      usage: 'target: prerequisites\n\tcommand',
      example: 'app: main.o util.o\n\t$(CC) -o app main.o util.o\n\nmain.o: main.c\n\t$(CC) -c main.c',
      tags: ['规则', '目标', '依赖', 'recipe']
    },
    {
      cmd: '.PHONY',
      title: '声明伪目标',
      cat: '规则与目标',
      desc: '标记不产生同名文件的目标，避免目录中存在同名文件时跳过执行。clean、test、help 通常都是伪目标。',
      usage: '.PHONY: target...',
      example: '.PHONY: all clean test help\n\nclean:\n\trm -f *.o app\n\ntest:\n\tgo test ./...',
      tags: ['.PHONY', '伪目标', 'clean', 'test']
    },
    {
      cmd: '.DEFAULT_GOAL',
      title: '设置默认目标',
      cat: '规则与目标',
      desc: '指定不带参数执行 make 时使用的目标，通常放在 Makefile 开头，避免默认落到第一个规则。',
      usage: '.DEFAULT_GOAL := target',
      example: '.DEFAULT_GOAL := help\n\nhelp:\n\t@echo "make build | make test"\n\nbuild:\n\t@echo building',
      tags: ['.DEFAULT_GOAL', '默认目标', 'help', '入口']
    },
    {
      cmd: 'include',
      title: '引入其他 Makefile',
      cat: '规则与目标',
      desc: '读取并展开另一个文件，常用于拆分公共变量、平台配置或自动生成的依赖文件。文件不存在时可加 -include 忽略。',
      usage: 'include <文件>',
      example: 'include config.mk\ninclude $(wildcard deps/*.mk)\n\n# 可选文件，不存在也不报错\n-include .env.mk',
      tags: ['include', '引入', '拆分', '配置']
    },
    {
      cmd: 'all:',
      title: '聚合目标',
      cat: '规则与目标',
      desc: '把所有需要构建的产物列为依赖，作为项目默认入口。通常配合 .PHONY 使用。',
      usage: 'all: target1 target2',
      example: '.PHONY: all\nall: build test\n\nbuild:\n\t@echo build\n\ntest:\n\t@echo test',
      tags: ['all', '聚合', '默认', '入口']
    },
    {
      cmd: 'clean:',
      title: '清理目标',
      cat: '规则与目标',
      desc: '删除构建产物。建议用 -rm 或 rm -f 避免文件不存在时报错，并在 .PHONY 中声明。',
      usage: 'clean:\n\tcommand',
      example: '.PHONY: clean\nclean:\n\trm -rf build dist node_modules\n\trm -f *.o *.out\n\n# 忽略删除失败\nclean:\n\t-rm -f *.o',
      tags: ['clean', '清理', '删除', '伪目标']
    },
    {
      cmd: '$@',
      title: '目标文件名',
      cat: '自动变量',
      desc: '当前规则的目标名。在模式规则中是完整目标路径，常用于输出文件和日志。',
      usage: '$@',
      example: 'app: main.o\n\t$(CC) -o $@ $^\n\nbuild/%.o: src/%.c\n\t@mkdir -p $(@D)\n\t$(CC) -c $< -o $@',
      tags: ['$@', '自动变量', '目标', '输出']
    },
    {
      cmd: '$<',
      title: '第一个依赖',
      cat: '自动变量',
      desc: '规则中的第一个依赖文件。模式规则中通常是源文件，适合编译单文件。',
      usage: '$<',
      example: '%.o: %.c\n\t$(CC) -c $< -o $@\n\napp: main.c\n\t$(CC) -o $@ $<',
      tags: ['$<', '自动变量', '依赖', '源文件']
    },
    {
      cmd: '$^',
      title: '全部依赖（去重）',
      cat: '自动变量',
      desc: '展开为所有依赖文件，重复项只保留一次，常用于链接。需要保留重复时用 $+。',
      usage: '$^',
      example: 'app: main.o util.o\n\t$(CC) -o $@ $^\n\n# 依赖很多时\napp: $(OBJS)\n\t$(CC) -o $@ $^ $(LDFLAGS)',
      tags: ['$^', '自动变量', '依赖', '链接']
    },
    {
      cmd: '$*',
      title: '模式主干',
      cat: '自动变量',
      desc: '模式规则中 % 匹配到的部分。例如 build/%.o 匹配 build/foo.o 时，$* 为 build/foo。',
      usage: '$*',
      example: '%.o: %.c\n\t@echo 正在编译 $*\n\t$(CC) -c $< -o $@\n\n# 生成同名依赖文件\n%.d: %.c\n\t@echo "$*: $<" > $@',
      tags: ['$*', '自动变量', '模式', '主干']
    },
    {
      cmd: '$?',
      title: '比目标新的依赖',
      cat: '自动变量',
      desc: '只列出修改时间晚于目标的依赖，适合增量打包或只处理变化文件。',
      usage: '$?',
      example: 'bundle.tar: $(SRCS)\n\ttar -rf $@ $?\n\n# 只把更新过的文件加入归档\n# 注意首次构建时包含全部依赖',
      tags: ['$?', '自动变量', '增量', '时间戳']
    },
    {
      cmd: '$(@D) / $(@F)',
      title: '目标目录与文件名',
      cat: '自动变量',
      desc: '对自动变量做目录/文件名拆分：D 取目录部分，F 取文件名部分，也可用于 $(<D)、$(^F)。',
      usage: '$(<自动变量>D) / $(<自动变量>F)',
      example: 'build/%.o: src/%.c\n\t@mkdir -p $(@D)\n\t$(CC) -c $< -o $@\n\n# $@ = build/app.o\n# $(@D) = build\n# $(@F) = app.o',
      tags: ['$(@D)', '$(@F)', '目录', '文件名']
    },
    {
      cmd: '$(wildcard pattern)',
      title: '匹配文件',
      cat: '函数',
      desc: '按通配符返回存在的文件列表，不匹配时返回空。常用于收集源码。',
      usage: '$(wildcard <模式>)',
      example: 'SRCS := $(wildcard src/*.c)\nHEADERS := $(wildcard include/*.h)\nMKS := $(wildcard *.mk)\n\n# 递归收集\nSRCS := $(wildcard src/**/*.c)',
      tags: ['wildcard', '通配符', '文件', '源码']
    },
    {
      cmd: '$(patsubst pattern,replacement,text)',
      title: '模式替换',
      cat: '函数',
      desc: '把 text 中匹配 pattern 的单词替换为 replacement，% 表示通配部分。常用于 .c 转 .o。',
      usage: '$(patsubst <模式>,<替换>,<文本>)',
      example: 'SRCS := main.c util.c\nOBJS := $(patsubst %.c,%.o,$(SRCS))\n\n# 简写形式，效果相同\nOBJS := $(SRCS:.c=.o)',
      tags: ['patsubst', '替换', '后缀', '目标文件']
    },
    {
      cmd: '$(notdir names)',
      title: '去掉目录部分',
      cat: '函数',
      desc: '返回每个路径的文件名部分，去掉目录前缀。常与 wildcard、patsubst 组合。',
      usage: '$(notdir <文件列表>)',
      example: 'SRCS := src/main.c src/util.c\nNAMES := $(notdir $(SRCS))\n# main.c util.c\n\nOBJS := $(patsubst %.c,%.o,$(NAMES))',
      tags: ['notdir', '文件名', '路径', '列表']
    },
    {
      cmd: '$(addprefix prefix,names)',
      title: '添加前缀',
      cat: '函数',
      desc: '给列表中的每个单词加上统一前缀，常用于生成 build/ 下的目标路径。',
      usage: '$(addprefix <前缀>,<列表>)',
      example: 'OBJS := $(addprefix build/,$(notdir $(SRCS:.c=.o)))\n\n# build/main.o build/util.o\n\nBINS := $(addprefix bin/,app worker)',
      tags: ['addprefix', '前缀', '路径', '列表']
    },
    {
      cmd: '$(foreach var,list,text)',
      title: '遍历列表',
      cat: '函数',
      desc: '对 list 中每个元素设置 var 并展开 text，结果以空格连接。适合批量生成规则或路径。',
      usage: '$(foreach <变量>,<列表>,<表达式>)',
      example: 'DIRS := api web admin\n\nPATHS := $(foreach d,$(DIRS),cmd/$(d)/main.go)\n\n# 批量生成目标\n$(foreach d,$(DIRS),$(d)-build):\n\t@echo building $@',
      tags: ['foreach', '遍历', '循环', '列表']
    },
    {
      cmd: '$(shell command)',
      title: '执行 shell 命令',
      cat: '函数',
      desc: '执行命令并返回标准输出（去掉末尾换行）。适合获取版本号、Git 信息、系统架构。',
      usage: '$(shell <命令>)',
      example: 'VERSION := $(shell git describe --tags --always)\nCOMMIT := $(shell git rev-parse --short HEAD)\nOS := $(shell uname -s)\nNPROC := $(shell nproc)\n\nbuild:\n\t@echo $(VERSION) $(COMMIT)',
      tags: ['shell', '命令', '版本', 'git']
    },
    {
      cmd: '$(subst from,to,text)',
      title: '字符串替换',
      cat: '函数',
      desc: '把 text 中所有 from 替换为 to，不做模式匹配，纯文本替换。',
      usage: '$(subst <原串>,<新串>,<文本>)',
      example: 'SRC := src/main.c src/util.c\nOBJS := $(subst .c,.o,$(SRC))\n\nPATHS := $(subst :, ,$(PATH))\n# 把冒号分隔的 PATH 拆成空格列表',
      tags: ['subst', '替换', '字符串', '文本']
    },
    {
      cmd: '$(filter pattern...,text)',
      title: '筛选列表',
      cat: '函数',
      desc: '只保留匹配任一模式的单词，反向筛选用 $(filter-out ...)。',
      usage: '$(filter <模式...>,<列表>)',
      example: 'SRCS := main.c util.c main_test.c\nAPP := $(filter-out %_test.c,$(SRCS))\nTESTS := $(filter %_test.c,$(SRCS))\n\n# APP: main.c util.c',
      tags: ['filter', 'filter-out', '筛选', '列表']
    },
    {
      cmd: 'ifeq',
      title: '条件相等判断',
      cat: '条件与循环',
      desc: '比较两个值，相等时执行分支。常用于按平台或变量切换编译选项。',
      usage: 'ifeq (<a>,<b>)\n...\nendif',
      example: 'ifeq ($(OS),Windows_NT)\n    RM := del /Q\nelse\n    RM := rm -f\nendif\n\nifeq ($(DEBUG),1)\n    CFLAGS += -g\nendif',
      tags: ['ifeq', '条件', '平台', '判断']
    },
    {
      cmd: 'ifneq',
      title: '条件不等判断',
      cat: '条件与循环',
      desc: '两个值不相等时执行分支，与 ifeq 相反。',
      usage: 'ifneq (<a>,<b>)\n...\nendif',
      example: 'ifneq ($(VERSION),)\n    CFLAGS += -DVERSION=\"$(VERSION)\"\nendif\n\nifneq ($(filter release,$(MAKECMDGOALS)),)\n    CFLAGS += -O2\nendif',
      tags: ['ifneq', '条件', '不等', '判断']
    },
    {
      cmd: 'ifdef',
      title: '变量已定义判断',
      cat: '条件与循环',
      desc: '变量非空时执行分支。注意只判断是否定义且非空，不比较具体值。',
      usage: 'ifdef <变量>\n...\nendif',
      example: 'ifdef CI\n    FLAGS += --ci\nendif\n\nifdef DEBUG\n    CFLAGS += -g -O0\nendif',
      tags: ['ifdef', '条件', '已定义', 'CI']
    },
    {
      cmd: 'ifndef',
      title: '变量未定义判断',
      cat: '条件与循环',
      desc: '变量为空或未定义时执行分支，常用于提供默认配置。',
      usage: 'ifndef <变量>\n...\nendif',
      example: 'ifndef PREFIX\n    PREFIX := /usr/local\nendif\n\nifndef GO\n    GO := go\nendif',
      tags: ['ifndef', '条件', '未定义', '默认']
    },
    {
      cmd: 'else / endif',
      title: '条件分支收尾',
      cat: '条件与循环',
      desc: 'else 连接多个分支，endif 结束条件块。条件可以嵌套，注意每个 if 都要有对应 endif。',
      usage: 'else\n...\nendif',
      example: 'ifeq ($(MODE),debug)\n    FLAGS := -g\nelse ifeq ($(MODE),release)\n    FLAGS := -O2\nelse\n    FLAGS := -O1\nendif',
      tags: ['else', 'endif', '分支', '嵌套']
    },
    {
      cmd: '%.o: %.c',
      title: '模式规则',
      cat: '模式规则',
      desc: '用 % 匹配文件名主干，为同类文件批量定义规则，无需逐个列出目标。',
      usage: '%.o: %.c\n\tcommand',
      example: '%.o: %.c\n\t$(CC) $(CFLAGS) -c $< -o $@\n\n# 带目录\nbuild/%.o: src/%.c\n\t@mkdir -p $(@D)\n\t$(CC) -c $< -o $@',
      tags: ['模式规则', '%', '批量', '编译']
    },
    {
      cmd: 'targets: target-pattern: prereq-patterns',
      title: '静态模式规则',
      cat: '模式规则',
      desc: '目标列表明确，但用模式描述依赖，比普通模式规则更可控，适合只对指定文件生效。',
      usage: 'targets: target-pattern: prereq-patterns',
      example: 'OBJS := build/main.o build/util.o\n\n$(OBJS): build/%.o: src/%.c\n\t@mkdir -p $(@D)\n\t$(CC) -c $< -o $@',
      tags: ['静态模式', '模式规则', '目标', '依赖']
    },
    {
      cmd: 'vpath',
      title: '搜索源文件路径',
      cat: '模式规则',
      desc: '指定依赖文件的搜索目录，类似编译器的 -I。vpath 可按模式限定，VPATH 则是全局目录列表。',
      usage: 'vpath <模式> <目录...>',
      example: 'vpath %.c src\nvpath %.h include\nvpath %.c src:vendor/src\n\n# 清除搜索路径\nvpath %.c',
      tags: ['vpath', 'VPATH', '搜索', '目录']
    },
    {
      cmd: '.SECONDARY',
      title: '保留中间文件',
      cat: '模式规则',
      desc: '声明中间文件不应被自动删除，便于调试或后续增量构建。.PRECIOUS 还可防止被中断删除。',
      usage: '.SECONDARY: files...',
      example: '.SECONDARY: build/main.o build/util.o\n\n# 或保留所有中间文件\n.SECONDARY:\n\n# 保护文件不被删除\n.PRECIOUS: %.o',
      tags: ['.SECONDARY', '中间文件', '保留', '调试']
    },
    {
      cmd: 'CC := gcc',
      title: 'C/C++ 构建片段',
      cat: '常用片段',
      desc: '常见的 C 项目骨架：收集源码、生成目标文件、链接可执行文件，并支持增量编译。',
      usage: 'CC := gcc',
      example: 'CC := gcc\nCFLAGS := -O2 -Wall -Iinclude\nSRCS := $(wildcard src/*.c)\nOBJS := $(SRCS:src/%.c=build/%.o)\nBIN := build/app\n\nall: $(BIN)\n\n$(BIN): $(OBJS)\n\t$(CC) -o $@ $^\n\nbuild/%.o: src/%.c\n\t@mkdir -p $(@D)\n\t$(CC) $(CFLAGS) -c $< -o $@\n\nclean:\n\trm -rf build\n\n.PHONY: all clean',
      tags: ['C', 'gcc', '编译', '片段']
    },
    {
      cmd: 'GO ?= go',
      title: 'Go 构建片段',
      cat: '常用片段',
      desc: 'Go 项目常用目标：编译、测试、静态检查，产物统一放到 bin 目录。',
      usage: 'GO ?= go',
      example: 'GO ?= go\nBIN := bin/app\n\nall: build\n\nbuild:\n\t$(GO) build -o $(BIN) ./cmd/app\n\ntest:\n\t$(GO) test ./...\n\nlint:\n\t$(GO) vet ./...\n\nclean:\n\trm -rf bin\n\n.PHONY: all build test lint clean',
      tags: ['Go', 'go build', '测试', '片段']
    },
    {
      cmd: 'NPM := npm',
      title: 'Node 构建片段',
      cat: '常用片段',
      desc: 'Node 前端项目常用目标：安装依赖、构建、测试与清理，适合作为统一入口。',
      usage: 'NPM := npm',
      example: 'NPM := npm\n\nall: install build\n\ninstall:\n\t$(NPM) ci\n\nbuild:\n\t$(NPM) run build\n\ntest:\n\t$(NPM) test\n\nclean:\n\trm -rf node_modules dist\n\n.PHONY: all install build test clean',
      tags: ['Node', 'npm', '前端', '片段']
    },
    {
      cmd: 'help:',
      title: '帮助目标',
      cat: '常用片段',
      desc: '列出可用目标及说明，执行 make help 即可查看所有常用命令，通常设为默认目标。',
      usage: 'help:\n\tcommand',
      example: '.DEFAULT_GOAL := help\n\nhelp:\n\t@echo "可用目标:"\n\t@echo "  build  构建项目"\n\t@echo "  test   运行测试"\n\nbuild: ## 构建项目\n\t@echo build',
      tags: ['help', '帮助', '注释', '入口']
    },
    {
      cmd: 'install:',
      title: '安装目标',
      cat: '常用片段',
      desc: '把构建产物复制到目标目录，支持 DESTDIR 与 PREFIX，便于打包和系统安装。',
      usage: 'install:\n\tcommand',
      example: 'PREFIX ?= /usr/local\nDESTDIR ?=\n\ninstall: build\n\tinstall -d $(DESTDIR)$(PREFIX)/bin\n\tinstall -m 755 build/app $(DESTDIR)$(PREFIX)/bin/app\n\nuninstall:\n\trm -f $(DESTDIR)$(PREFIX)/bin/app\n\n.PHONY: install uninstall',
      tags: ['install', '安装', 'PREFIX', '部署']
    },
    {
      cmd: 'test:',
      title: '测试目标',
      cat: '常用片段',
      desc: '统一测试入口，可按语言调用对应测试命令；配合 -j 并行执行多个测试目标。',
      usage: 'test:\n\tcommand',
      example: 'test:\n\tgo test ./...\n\n# 前端项目\ntest:\n\tnpm test -- --runInBand\n\n# 带覆盖率\ncover:\n\tgo test -coverprofile=cover.out ./...\n\tgo tool cover -html=cover.out',
      tags: ['test', '测试', '覆盖率', '片段']
    },
    {
      cmd: 'make -q',
      title: '静默检查是否需要重建',
      cat: '基础用法',
      desc: '不执行任何命令，只检查目标是否已最新。返回 0 表示无需重建，返回 1 表示需要重建，常用于脚本判断。',
      usage: 'make -q [目标]',
      example: 'if make -q build; then\n    echo "已是最新，跳过"\nelse\n    make build\nfi',
      tags: ['-q', 'question', '检查', '脚本', '增量']
    },
    {
      cmd: 'make -p',
      title: '打印内部数据库',
      cat: '基础用法',
      desc: '输出所有规则、变量和隐式规则，配合 -n 或重定向可排查变量取值为空、规则未生效等问题。',
      usage: 'make -p [目标]',
      example: '# 只看变量部分\nmake -p -f /dev/null | grep -E "^[A-Z_]+ :="\n\n# 查看某目标被如何解析\nmake -p 2>/dev/null | grep -A5 "^build:"',
      tags: ['-p', 'print-data-base', '数据库', '调试', '变量']
    },
    {
      cmd: 'make -t',
      title: '把目标标记为已更新',
      cat: '基础用法',
      desc: '不执行 recipe，直接更新目标文件时间戳，让它看起来是最新的；没有目标文件时会创建空文件（可用 -o 规避）。',
      usage: 'make -t [目标]',
      example: 'make -t build/app\n\n# 只对指定文件生效\nmake -t -o config.h app\n\n# 常用于跳过已确认无误的步骤\nmake -t docs',
      tags: ['-t', 'touch', '时间戳', '跳过']
    },
    {
      cmd: 'make -o <file>',
      title: '忽略指定文件的时间',
      cat: '基础用法',
      desc: '把指定文件当作很旧处理，不让它触发重建；与 -t 搭配可避免误创建文件，常用于生成文件不参与依赖判断。',
      usage: 'make -o <文件> [目标]',
      example: 'make -o config.h\nmake -o package-lock.json install\n\n# 配合 -t 只标记目标不改依赖\nmake -t -o config.h app',
      tags: ['-o', 'old-file', '忽略', '时间戳']
    },
    {
      cmd: 'make -r',
      title: '禁用内建规则',
      cat: '基础用法',
      desc: '关闭 make 内置的隐式规则和变量，加快解析并避免意料之外的构建；通常与 -R 一起用。',
      usage: 'make -r [-R] [目标]',
      example: 'make -r\nmake -r -R all\n\n# 对比：默认会尝试 .c -> .o 的隐式规则\nmake -p -r 2>/dev/null | grep -c "^%.o"',
      tags: ['-r', 'no-builtin-rules', '内建规则', '加速']
    },
    {
      cmd: 'make --debug',
      title: '输出调试信息',
      cat: '基础用法',
      desc: '打印目标为何重建、依赖比较过程和隐式规则搜索；-d 是其简写，可组合 basic、verbose、implicit 等类别。',
      usage: 'make --debug[=类别] [目标]',
      example: 'make --debug\nmake --debug=implicit\n\n# 只看为什么重建\nmake --debug=b build 2>&1 | head -40',
      tags: ['--debug', '-d', '调试', '依赖', '隐式规则']
    },
    {
      cmd: 'make --dry-run',
      title: '预演的长选项写法',
      cat: '基础用法',
      desc: '与 -n 等价，只打印将执行的命令；脚本里用长选项可读性更好。',
      usage: 'make --dry-run [目标]',
      example: 'make --dry-run\nmake --dry-run --file=Makefile.ci deploy\n\n# 结合 --debug 看依赖决策\nmake --dry-run --debug=b install',
      tags: ['--dry-run', '-n', '预演', '长选项']
    },
    {
      cmd: 'make -e',
      title: '环境变量优先',
      cat: '变量',
      desc: '让环境变量覆盖 Makefile 中的普通赋值，便于在不改文件的情况下注入配置；命令行 VAR=value 仍优先级最高。',
      usage: 'make -e [目标]',
      example: 'CC=clang make -e\nCFLAGS="-O0 -g" make -e debug\n\n# 注意与 override 的区别\n# override 可反过来压过 -e 和环境变量',
      tags: ['-e', '环境变量', '优先级', '覆盖']
    },
    {
      cmd: 'make VAR=value',
      title: '命令行传变量',
      cat: '变量',
      desc: '在命令行覆盖 Makefile 中的变量，优先级高于文件内赋值（除非用了 override），是最常用的参数注入方式。',
      usage: 'make VAR=value [VAR2=value2] [目标]',
      example: 'make PORT=3000\nmake MODE=release VERSION=1.2.0 build\nmake CFLAGS="-O0 -g" DEBUG=1 test\n\n# 值里有空格要用引号\nmake MSG="hello world"',
      tags: ['命令行', '变量', '覆盖', 'VAR=value']
    },
    {
      cmd: 'VAR != command',
      title: '用 shell 输出赋值',
      cat: '变量',
      desc: '执行命令并把标准输出赋给变量（去掉末尾换行），是 $(shell ...) 的简写，属于立即展开。',
      usage: 'VAR != command',
      example: 'VERSION != git describe --tags --always\nBRANCH != git rev-parse --abbrev-ref HEAD\nDATE != date +%Y%m%d\n\nbuild:\n\t@echo $(VERSION) $(BRANCH)',
      tags: ['!=', 'shell', '赋值', '立即展开']
    },
    {
      cmd: '${VAR}',
      title: '大括号引用变量',
      cat: '变量',
      desc: '与 $(VAR) 完全等价，只是括号形式不同；当变量名后紧跟字符时，大括号能明确变量边界。',
      usage: '${变量名}',
      example: 'PREFIX := /usr/local\n\ninstall:\n\t@echo ${PREFIX}/bin\n\n# 与 $() 混用也可以\n@echo $(PREFIX)/bin',
      tags: ['${}', '引用', '变量', '展开']
    },
    {
      cmd: '.DELETE_ON_ERROR',
      title: '失败时删除目标',
      cat: '规则与目标',
      desc: 'recipe 执行失败时自动删除已部分写入的目标文件，避免留下半成品导致下次误判为已构建。',
      usage: '.DELETE_ON_ERROR:',
      example: '.DELETE_ON_ERROR:\n\n%.o: %.c\n\t$(CC) -c $< -o $@\n\n# 编译中断时不会留下损坏的 .o\nbuild: main.o',
      tags: ['.DELETE_ON_ERROR', '失败', '删除', '一致性']
    },
    {
      cmd: '.ONESHELL',
      title: '整个目标共用同一个 shell',
      cat: '规则与目标',
      desc: '让同一目标的多个 recipe 行在同一个 shell 中执行，变量和 cd 可以跨行保留；可用 .SHELLFLAGS 加 -e 控制出错即停。',
      usage: '.ONESHELL:',
      example: '.ONESHELL:\n.SHELLFLAGS := -ec\n\nbuild:\n\tcd src\n\tfor f in *.c; do\n\t\t$(CC) -c $$f\n\tdone',
      tags: ['.ONESHELL', 'shell', 'cd', '多行']
    },
    {
      cmd: '.INTERMEDIATE',
      title: '声明中间文件',
      cat: '规则与目标',
      desc: '把文件标记为中间产物：不存在时会按规则重建，构建结束后仍会被自动删除，适合临时生成文件。',
      usage: '.INTERMEDIATE: files...',
      example: '.INTERMEDIATE: build/app.i build/app.s\n\nbuild/%.i: src/%.c\n\t$(CC) -E $< -o $@\n\nbuild/%.s: build/%.i\n\t$(CC) -S $< -o $@',
      tags: ['.INTERMEDIATE', '中间文件', '临时', '清理']
    },
    {
      cmd: 'sinclude',
      title: '静默引入文件',
      cat: '规则与目标',
      desc: '与 -include 等价：文件不存在时不报错也不警告，适合引入可能尚未生成的依赖文件。',
      usage: 'sinclude <文件>',
      example: 'sinclude config.local.mk\nsinclude $(wildcard build/*.d)\n\n# include 缺少文件会报错\n# -include 与 sinclude 则忽略',
      tags: ['sinclude', 'include', '静默', '可选']
    },
    {
      cmd: '$|',
      title: '仅顺序依赖',
      cat: '自动变量',
      desc: '展开为 order-only 依赖列表（竖线右侧）。这些依赖缺失时会先构建，但时间戳变化不会触发目标重建。',
      usage: '$|',
      example: 'build/app: main.o | build\n\t$(CC) -o $@ $<\n\nbuild:\n\tmkdir -p $@\n\n# 这里 $| 是 build 目录',
      tags: ['$|', 'order-only', '顺序依赖', '目录']
    },
    {
      cmd: '$(addsuffix suffix,names)',
      title: '添加后缀',
      cat: '函数',
      desc: '给列表中每个单词追加统一后缀，常与 addprefix 组合生成完整路径。',
      usage: '$(addsuffix <后缀>,<列表>)',
      example: 'NAMES := main util\nFILES := $(addsuffix .c,$(NAMES))\n# main.c util.c\n\nOBJS := $(addprefix build/,$(addsuffix .o,$(NAMES)))',
      tags: ['addsuffix', '后缀', '列表', '路径']
    },
    {
      cmd: '$(basename names)',
      title: '去掉后缀',
      cat: '函数',
      desc: '删除每个文件名的最后一个后缀（含点），保留目录部分；与 notdir、dir 常配合使用。',
      usage: '$(basename <文件列表>)',
      example: 'FILES := src/main.c src/util.c\nNAMES := $(basename $(FILES))\n# src/main src/util\n\nOBJS := $(addsuffix .o,$(NAMES))',
      tags: ['basename', '去后缀', '文件名', '列表']
    },
    {
      cmd: '$(dir names)',
      title: '取目录部分',
      cat: '函数',
      desc: '返回每个文件名的目录部分，包含末尾斜杠；没有目录时返回 ./。',
      usage: '$(dir <文件列表>)',
      example: 'FILES := src/main.c include/util.h\nDIRS := $(dir $(FILES))\n# src/ include/\n\n# 去重后创建目录\nUNIQ := $(sort $(dir $(FILES)))',
      tags: ['dir', '目录', '路径', '列表']
    },
    {
      cmd: '$(suffix names)',
      title: '取后缀',
      cat: '函数',
      desc: '返回每个文件名的后缀（含点），没有后缀的单词返回空；可用于按类型筛选文件。',
      usage: '$(suffix <文件列表>)',
      example: 'FILES := a.c b.h c.txt\nSUFFIXES := $(suffix $(FILES))\n# .c .h .txt\n\n# 只保留 .c\nCSRC := $(filter %.c,$(FILES))',
      tags: ['suffix', '后缀', '文件类型', '列表']
    },
    {
      cmd: '$(realpath names)',
      title: '规范化为绝对路径',
      cat: '函数',
      desc: '把路径转成不含符号链接和 .. 的绝对路径；文件不存在时返回空，适合校验路径是否存在。',
      usage: '$(realpath <路径列表>)',
      example: 'ROOT := $(realpath .)\nSRC := $(realpath src)\n\n# 文件不存在会得到空值\nCFG := $(realpath config.mk)\nifeq ($(CFG),)\n    $(error 缺少 config.mk)\nendif',
      tags: ['realpath', '绝对路径', '符号链接', '校验']
    },
    {
      cmd: '$(abspath names)',
      title: '转为绝对路径',
      cat: '函数',
      desc: '把相对路径拼到当前目录前并消掉 . 和 ..，不解析符号链接；路径是否存在都返回结果。',
      usage: '$(abspath <路径列表>)',
      example: 'BUILD := $(abspath build)\nOUT := $(abspath ./dist/../dist)\n\n# 与 realpath 的区别：不检查存在、不解析链接\n@echo $(BUILD)',
      tags: ['abspath', '绝对路径', '路径', '目录']
    },
    {
      cmd: '$(strip string)',
      title: '去除多余空白',
      cat: '函数',
      desc: '去掉首尾空白并把内部连续空白压缩为一个空格，常用于比较变量前先清理。',
      usage: '$(strip <文本>)',
      example: 'RAW :=   hello   world  \nCLEAN := $(strip $(RAW))\n# hello world\n\nifeq ($(strip $(MODE)),release)\n    CFLAGS += -O2\nendif',
      tags: ['strip', '空白', '清理', '比较']
    },
    {
      cmd: '$(sort list)',
      title: '排序并去重',
      cat: '函数',
      desc: '按字典序排序并删除重复单词，常用于生成稳定的文件列表或目录集合。',
      usage: '$(sort <列表>)',
      example: 'SRCS := b.c a.c b.c\nUNIQ := $(sort $(SRCS))\n# a.c b.c\n\n# 收集目录并去重\nDIRS := $(sort $(dir $(SRCS)))',
      tags: ['sort', '排序', '去重', '列表']
    },
    {
      cmd: '$(words text)',
      title: '统计单词数',
      cat: '函数',
      desc: '返回文本中的单词个数，可用于生成序号或判断列表是否为空。',
      usage: '$(words <文本>)',
      example: 'SRCS := a.c b.c c.c\nCOUNT := $(words $(SRCS))\n# 3\n\nifeq ($(words $(SRCS)),0)\n    $(error 没有找到源文件)\nendif',
      tags: ['words', '计数', '单词', '列表']
    },
    {
      cmd: '$(word n,text)',
      title: '取第 n 个单词',
      cat: '函数',
      desc: '返回列表中的第 n 个单词，n 从 1 开始；越界时返回空。',
      usage: '$(word <n>,<列表>)',
      example: 'SRCS := main.c util.c net.c\nFIRST := $(word 1,$(SRCS))\n# main.c\nTHIRD := $(word 3,$(SRCS))\n# net.c',
      tags: ['word', '取元素', '索引', '列表']
    },
    {
      cmd: '$(firstword names)',
      title: '取第一个单词',
      cat: '函数',
      desc: '返回列表第一个单词，等价于 $(word 1,names)，适合从候选路径中取第一个可用值。',
      usage: '$(firstword <列表>)',
      example: 'CC := $(firstword $(wildcard clang gcc cc))\n\n# 从多个配置路径取第一个存在的\nCFG := $(firstword $(wildcard config.local.mk config.mk))',
      tags: ['firstword', '第一个', '选择', '列表']
    },
    {
      cmd: '$(lastword names)',
      title: '取最后一个单词',
      cat: '函数',
      desc: '返回列表最后一个单词，处理版本号、路径结尾时很方便。',
      usage: '$(lastword <列表>)',
      example: 'PATH_LIST := /usr/bin /bin /usr/local/bin\nLAST := $(lastword $(PATH_LIST))\n# /usr/local/bin\n\nVER := 1.2.3\nPATCH := $(lastword $(subst ., ,$(VER)))',
      tags: ['lastword', '最后一个', '列表', '版本号']
    },
    {
      cmd: '$(call var,args...)',
      title: '调用自定义函数',
      cat: '函数',
      desc: '把变量的值当函数展开，用 $(1)、$(2) 接收参数；配合 define 可封装可复用的规则片段。',
      usage: '$(call <变量名>,<参数...>)',
      example: 'define compile\n\t$(CC) $(CFLAGS) -c $(1) -o $(2)\nendef\n\nbuild/main.o:\n$(call compile,src/main.c,$@)\n\n# 返回值的函数写法\nupper = $(shell echo $(1) | tr a-z A-Z)\n$(call upper,hello)',
      tags: ['call', '函数', 'define', '参数']
    },
    {
      cmd: '$(eval text)',
      title: '展开并执行文本',
      cat: '函数',
      desc: '把展开后的文本当作 Makefile 语法解析，可在运行时动态生成规则或变量；常与 foreach、call 组合。',
      usage: '$(eval <makefile 文本>)',
      example: 'MODULES := api web\n\n$(foreach m,$(MODULES),\\\n  $(eval $(m)-build: ; @echo building $(m)))\n\n# 生成变量\n$(eval VERSION := 1.2.0)\n@echo $(VERSION)',
      tags: ['eval', '动态规则', 'foreach', '元编程']
    },
    {
      cmd: '$(info text)',
      title: '打印信息',
      cat: '函数',
      desc: '在解析阶段打印文本到标准输出，不影响返回值（返回空）；是最轻量的调试手段。',
      usage: '$(info <文本>)',
      example: '$(info 当前版本 $(VERSION))\n$(info 源文件: $(SRCS))\n\n# 放在规则里打印变量\nbuild:\n\t@echo start',
      tags: ['info', '打印', '调试', '解析']
    },
    {
      cmd: '$(warning text)',
      title: '输出警告',
      cat: '函数',
      desc: '打印带文件名和行号的警告，但继续执行；适合提示已弃用的变量或缺失的可选配置。',
      usage: '$(warning <文本>)',
      example: 'ifeq ($(MODE),)\n    $(warning MODE 未设置，使用默认值 debug)\n    MODE := debug\nendif\n\n$(warning 旧变量 CFLAGS_EXTRA 已弃用)',
      tags: ['warning', '警告', '弃用', '提示']
    },
    {
      cmd: '$(error text)',
      title: '报错并终止',
      cat: '函数',
      desc: '立即打印错误并停止 make，适合校验必需变量、工具链或参数组合。',
      usage: '$(error <文本>)',
      example: 'ifeq ($(strip $(VERSION)),)\n    $(error 必须指定 VERSION，例如 make VERSION=1.2.0)\nendif\n\nifeq ($(filter $(MODE),debug release),)\n    $(error MODE 只能是 debug 或 release)\nendif',
      tags: ['error', '报错', '校验', '终止']
    },
    {
      cmd: '$(or cond1,cond2,...)',
      title: '取第一个非空值',
      cat: '函数',
      desc: '依次返回第一个非空参数，全部为空时返回空；常用于多级默认值。',
      usage: '$(or <值1>,<值2>,...)',
      example: 'PORT := $(or $(PORT),$(DEFAULT_PORT),8080)\nCC := $(or $(CC),$(shell command -v gcc),cc)\n\n# 空字符串也算空\nX := $(or ,,fallback)',
      tags: ['or', '默认值', '非空', '回退']
    },
    {
      cmd: '$(and cond1,cond2,...)',
      title: '全部非空才返回最后值',
      cat: '函数',
      desc: '从左到右展开，遇到空值立即返回空；全部非空时返回最后一个参数的值。',
      usage: '$(and <值1>,<值2>,...)',
      example: 'ifeq ($(and $(CI),$(DEPLOY_KEY)),)\n    $(info 跳过部署：缺少 CI 或 DEPLOY_KEY)\nendif\n\n# 全部有值才得到 yes\nFLAG := $(and $(MODE),$(VERSION),yes)',
      tags: ['and', '条件', '非空', '组合']
    },
    {
      cmd: '$(MAKE)',
      title: '递归调用 make',
      cat: '变量',
      desc: '展开为当前 make 的可执行文件及参数，递归调用子目录 make 时应使用它，以便正确传递 -j、-n 等选项。',
      usage: '$(MAKE) -C <目录> [目标]',
      example: 'SUBDIRS := api web\n\nall:\n\tfor d in $(SUBDIRS); do \\\n\t\t$(MAKE) -C $$d || exit 1; \\\n\tdone\n\n# 并行递归\n$(MAKE) -j4 -C api',
      tags: ['$(MAKE)', '递归', '子目录', '并行']
    },
    {
      cmd: '$(MAKEFLAGS)',
      title: '当前 make 选项',
      cat: '变量',
      desc: '保存本次调用生效的选项（如 j4、s、k），递归 make 时会自动传递；也可读取它以调整行为。',
      usage: '$(MAKEFLAGS)',
      example: '$(info 当前选项: $(MAKEFLAGS))\n\n# 判断是否并行构建\nifneq ($(findstring j,$(MAKEFLAGS)),)\n    $(info 并行模式)\nendif\n\n# 递归时手动透传\n$(MAKE) $(MAKEFLAGS) -C sub',
      tags: ['$(MAKEFLAGS)', '选项', '递归', '并行']
    },
    {
      cmd: '$(CURDIR)',
      title: '当前工作目录',
      cat: '变量',
      desc: 'make 启动时的绝对工作目录，不受 recipe 中 cd 影响；常用于拼接绝对路径或生成路径前缀。',
      usage: '$(CURDIR)',
      example: 'ROOT := $(CURDIR)\nBUILD := $(CURDIR)/build\n\n$(info 项目根目录: $(ROOT))\n\nrun:\n\tcd $(BUILD) && ./app',
      tags: ['$(CURDIR)', '工作目录', '绝对路径', '根目录']
    }
  ];

  window.MakeData = { CATS: CATS, COMMANDS: COMMANDS };
})();
