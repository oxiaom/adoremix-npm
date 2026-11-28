'use strict';

/**
 * 发布前给子包 package.json 临时加上 os/cpu 字段（从 _publish_os/_publish_cpu 复制）。
 * publish-all.js 在 npm publish 后会还原。
 *
 * 原因：monorepo workspaces 下子包若带 os/cpu 限制，npm install 在不匹配平台上会 EBADPLATFORM。
 * 所以开发时只保留 _publish_os/_publish_cpu 占位字段，发布时再切换。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SUBPKGS = ['win32-x64', 'linux-x64', 'linux-arm64', 'linux-arm', 'darwin-arm64'];

function apply(dir, mode) {
  const pkgPath = path.join(ROOT, 'workspaces', dir, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  if (mode === 'add') {
    if (pkg._publish_os) pkg.os = pkg._publish_os;
    if (pkg._publish_cpu) pkg.cpu = pkg._publish_cpu;
  } else if (mode === 'remove') {
    delete pkg.os;
    delete pkg.cpu;
  }
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  console.log(`${mode}  ${dir}  os=${JSON.stringify(pkg.os || null)}  cpu=${JSON.stringify(pkg.cpu || null)}`);
}

const mode = process.argv[2];
if (!['add', 'remove'].includes(mode)) {
  console.error('用法：node publish-prepare.js add|remove');
  process.exit(1);
}

// ---------- 清理模式 ----------
//
// 仓库根目录有 .cleanup-versions 文件时，切换成"清理废弃历史版本"模式：
// 只做 deprecate，不发布任何新版本。
//
// 为什么要绕这一下：
//   GitHub 的 OAuth token 没有 workflow scope，改不了 .github/workflows/
//   下的文件 —— 所以没法给 release.yml 加一个 mode 参数。
//   但 release.yml 本来就会调 publish-prepare.js，用一个仓库里的文件当
//   开关就不用动 workflow。
//
// 用法：
//   echo "1.0.82 1.0.84" > .cleanup-versions
//   gh workflow run release.yml -f version=<当前版本>
//   清理完删掉 .cleanup-versions
//
if (mode === 'add' && fs.existsSync(path.join(ROOT, '.cleanup-versions'))) {
  console.log('检测到 .cleanup-versions —— 切换到清理模式（不发布新版本）');
  // 注意：cleanup-versions.js 的 main() 只在它自己被直接执行时才跑
  // （require 时不会自动跑），所以这里要显式调用。
  require('./cleanup-versions.js').run();
  // 故意以非 0 退出 —— GitHub Actions 里某一步失败后，后面的步骤会被跳过，
  // 这样后面的"发布 6 个子包""发布主包"就不会执行（清理模式绝不能发布）。
  console.error('\n清理模式：跳过发布步骤（故意以退出码 1 结束，让后续发布步骤被跳过）');
  process.exit(1);
}

for (const dir of SUBPKGS) {
  apply(dir, mode);
}
