'use strict';

/**
 * 清理 npm 上已废弃/被取代的历史版本。
 *
 * 怎么用（不需要改 workflow 文件 —— GitHub OAuth token 没有 workflow scope，
 * 改不了 .github/workflows/ 下的东西）：
 *
 *   1. 在仓库根目录放一个 .cleanup-versions 文件，内容写要清理的版本号
 *      （空格分隔），比如：
 *          echo "1.0.82 1.0.84" > .cleanup-versions
 *
 *   2. 触发已有的 release workflow（workflow_dispatch）：
 *          gh workflow run release.yml --repo oxiaom/adoremix-npm -f version=1.0.102
 *
 *      publish-prepare.js 会看到 .cleanup-versions 存在，就切换成清理模式，
 *      不再发布新版本，只做 deprecate。
 *
 *   3. 清理完把 .cleanup-versions 删掉。
 *
 * 为什么用 deprecate 而不是 unpublish：
 *   deprecate —— 版本还在 registry，npm install 会打黄条警告"别用这个"，
 *                已经 lock 了该版本的客户不受影响。
 *   unpublish —— 彻底删掉，已经 lock 的客户 npm install 直接失败（找不到版本）。
 *                npm 官方也不建议随便 unpublish。
 *
 * 单独跑（本地有写权限的 token 时）：
 *   node scripts/cleanup-versions.js 1.0.82 1.0.84
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TRIGGER_FILE = path.join(ROOT, '.cleanup-versions');
const PKGS_FILE = path.join(ROOT, '.cleanup-pkgs');
const REASON_FILE = path.join(ROOT, '.cleanup-reason');

const SUBPKGS = [
  'adoremix',
  'adoremix-win32-x64',
  'adoremix-linux-x64',
  'adoremix-linux-arm64',
  'adoremix-linux-arm',
  'adoremix-darwin-arm64',
];

// 默认清单：changelog 明确标注废弃/被取代的版本。
//   1.0.82  darwin 包有缺陷，已被 1.0.83 取代
//   1.0.84  已废弃：二进制不含代码审查修复，请用 1.0.85
//   1.0.86  darwin-arm64 本版未重建，沿用 1.0.85 的二进制
//   1.0.92  darwin-arm64 子包发布卡住，该版本 darwin 平台不可用
//   1.0.93  为修 1.0.92 而发的过渡版
//   1.0.96  无 changelog 记录；且 install --force 会覆盖客户现场的 .Adore.db
const DEFAULT_VERSIONS = ['1.0.82', '1.0.84', '1.0.86', '1.0.92', '1.0.93', '1.0.96'];

// 1.0.97 起修掉的一个严重问题：adoremix install --force 会用包内过时的
// config.ini 覆盖客户自己的配置（IP、端口、设备通信密钥全丢）。
// 1.0.0 ~ 1.0.96 全都有这个 bug，所以统一打上警告。
const DEFAULT_REASON =
  '该版本有已知缺陷：adoremix install --force 会覆盖你现有的 config.ini（IP/端口/设备密钥丢失）。请升级到 1.0.97 或更高版本。';

function readTriggerFile() {
  if (!fs.existsSync(TRIGGER_FILE)) return null;
  const raw = fs.readFileSync(TRIGGER_FILE, 'utf-8').trim();
  if (!raw) return null;
  const versions = raw.split(/\s+/).filter(Boolean);
  return versions.length ? versions : null;
}

function npm(args, opts = {}) {
  return execSync(`npm ${args}`, {
    cwd: ROOT,
    encoding: 'utf-8',
    stdio: opts.quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    // ⚠ 必须有超时 —— 没有的话 npm 命令挂住（网络卡、registry 慢）时
    // execSync 会一直等，整个 job 就卡死了。
    // 1.0.87 就是这么卡了 30 多分钟（cancel 掉才结束）。
    timeout: 60 * 1000,
    killSignal: 'SIGKILL',
    ...opts,
  });
}

function exists(pkg, ver) {
  try {
    npm(`view @oxiaom/${pkg}@${ver} version`, { quiet: true });
    return true;
  } catch (e) {
    return false;
  }
}

function deprecate(versions, reason, onlyPkgs) {
  console.log(`==> 清理版本: ${versions.join(' ')}`);
  console.log(`==> 原因: ${reason}\n`);
  const pkgs = onlyPkgs && onlyPkgs.length ? onlyPkgs : SUBPKGS;
  let ok = 0;
  let skipped = 0;

  for (const ver of versions) {
    for (const pkg of pkgs) {
      const shortName = pkg.replace(/^@oxiaom\//, '');
      const full = `@oxiaom/${shortName}@${ver}`;
      // 不预检查存在性 —— 直接 deprecate，版本不存在会报错、跳过。
      // 预检查（npm view）会让调用次数翻倍，576 个版本时很慢。
      try {
        npm(`deprecate "${full}" "${reason}"`, { quiet: true });
        console.log(`  ✓ ${full}`);
        ok++;
      } catch (e) {
        const msg = ((e.stdout || '') + (e.stderr || '')).trim();
        // npm 的错误在最后几行，前面是 notice
        const lines = msg.split('\n').filter(Boolean);
        const errLine = lines.find((l) => /error|ENYCODE|E401|403|404/i.test(l)) || lines[lines.length - 1] || e.message;
        const why = e.killed ? '（超时被杀）' : '';
        console.log(`  ! ${full} 失败${why}: ${errLine.trim()}`);
        skipped++;
      }
    }
  }

  console.log(`\n==> 完成: 标记 ${ok} 个，跳过 ${skipped} 个`);
}

function main() {
  const argv = process.argv.slice(2);

  // 本地直接跑：node scripts/cleanup-versions.js 1.0.82 1.0.84
  if (argv.length) {
    deprecate(argv, DEFAULT_REASON);
    return;
  }

  // CI 里跑（由 publish-prepare.js 调用）：看触发文件
  const versions = readTriggerFile();
  if (!versions) return; // 没有触发文件 —— 什么都不做

  deprecate(versions, DEFAULT_REASON);
}

/**
 * 供 publish-prepare.js 显式调用。
 * （模块被 require 时 main() 不会自动跑，必须调这个）
 */
function readOptFile(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8').trim() : '';
}

function run() {
  const versions = readTriggerFile();
  if (!versions) return false;
  const pkgsRaw = readOptFile(PKGS_FILE);
  const pkgs = pkgsRaw ? pkgsRaw.split(/\s+/).filter(Boolean) : undefined;
  const reason = readOptFile(REASON_FILE) || DEFAULT_REASON;
  deprecate(versions, reason, pkgs);
  return true;
}

// 供 publish-prepare.js 调用
module.exports = { readTriggerFile, run, cleanupTriggered: () => !!readTriggerFile() };

if (require.main === module) main();
