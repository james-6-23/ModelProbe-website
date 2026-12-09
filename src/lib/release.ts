import { GITHUB_REPO, RELEASES_PAGE } from '../data/site';

export interface ReleaseAssetItem {
  label: string;
  descZh: string;
  descEn: string;
  arch: string;
  kind: 'installer' | 'archive' | 'cli' | 'package';
  file: string;
  url: string;
  sizeLabel: string;
}

export interface PlatformReleaseGroup {
  id: 'macos' | 'windows' | 'linux';
  name: string;
  reqZh: string;
  reqEn: string;
  primary: ReleaseAssetItem;
  secondary: ReleaseAssetItem[];
}

export interface ResolvedRelease {
  version: string;
  tag: string;
  publishedAt: string;
  releaseUrl: string;
  checksumsUrl: string;
  platforms: PlatformReleaseGroup[];
}

export const FALLBACK_VERSION = '0.1.4';
export const FALLBACK_PUBLISHED_AT = '2026-12-09T16:33:42Z';

const FALLBACK_SIZES: Record<string, number> = {
  'ModelProbe-0.1.1-macos-universal.dmg': 10844276,
  'ModelProbe-0.1.1-macos-universal.app.tar.gz': 10049139,
  'modelprobe-cli-0.1.1-macos-universal.tar.gz': 3579365,
  'ModelProbe-0.1.1-windows-x64-setup.exe': 3554158,
  'ModelProbe-0.1.1-windows-x64.msi': 4689920,
  'ModelProbe-0.1.1-windows-x64-portable.zip': 1810498,
  'ModelProbe-0.1.1-windows-arm64-setup.exe': 3237959,
  'ModelProbe-0.1.1-windows-arm64-portable.zip': 1716880,
  'ModelProbe-0.1.1-linux-x64.AppImage': 80882168,
  'ModelProbe-0.1.1-linux-x64.deb': 5060990,
  'ModelProbe-0.1.1-linux-x64.rpm': 5062476,
  'modelprobe-cli-0.1.1-linux-x64.tar.gz': 1937797,
  'ModelProbe-0.1.1-linux-arm64.AppImage': 78993928,
  'ModelProbe-0.1.1-linux-arm64.deb': 4915454,
  'ModelProbe-0.1.1-linux-arm64.rpm': 4916757,
  'modelprobe-cli-0.1.1-linux-arm64.tar.gz': 1827007,
};

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? `${mb.toFixed(1)} MB` : `${mb.toFixed(2)} MB`;
}

export function buildReleaseModel(
  tag: string,
  publishedAt: string,
  assetSizeMap: Record<string, number>,
): ResolvedRelease {
  const cleanVersion = tag.replace(/^v/i, '');
  const base = `${GITHUB_REPO}/releases/download/${tag}`;

  const makeAsset = (
    file: string,
    label: string,
    descZh: string,
    descEn: string,
    arch: string,
    kind: ReleaseAssetItem['kind'],
  ): ReleaseAssetItem => ({
    label,
    descZh,
    descEn,
    arch,
    kind,
    file,
    url: `${base}/${file}`,
    sizeLabel: formatBytes(assetSizeMap[file]),
  });

  const platforms: PlatformReleaseGroup[] = [
    {
      id: 'macos',
      name: 'macOS',
      reqZh: 'macOS 13.0+ · Apple Silicon & Intel 通用包',
      reqEn: 'macOS 13.0+ · Universal (Apple Silicon & Intel)',
      primary: makeAsset(
        `ModelProbe-${cleanVersion}-macos-universal.dmg`,
        'DMG Installer',
        '推荐标准磁盘映像，拖入「应用程序」即可使用，支持签名自动热更新',
        'Recommended disk image with signed in-app auto-updates',
        'Universal (arm64 + x64)',
        'installer',
      ),
      secondary: [
        makeAsset(
          `ModelProbe-${cleanVersion}-macos-universal.app.tar.gz`,
          'App Bundle (.tar.gz)',
          '免挂载便携应用压缩包',
          'Direct signed .app archive',
          'Universal',
          'archive',
        ),
        makeAsset(
          `modelprobe-cli-${cleanVersion}-macos-universal.tar.gz`,
          'Headless CLI',
          '独立 Rust 命令行工具 (modelprobe)',
          'Standalone Rust CLI binary',
          'Universal',
          'cli',
        ),
      ],
    },
    {
      id: 'windows',
      name: 'Windows',
      reqZh: 'Windows 10 / 11 · 原生 x64 & ARM64 + SLSA 构建溯源',
      reqEn: 'Windows 10 / 11 · Native x64 & ARM64 + SLSA Provenance',
      primary: makeAsset(
        `ModelProbe-${cleanVersion}-windows-x64-setup.exe`,
        'NSIS Setup (.exe)',
        '推荐标准安装向导，内置自动更新与系统托盘常驻',
        'Recommended standard installer with auto-updater',
        'x64',
        'installer',
      ),
      secondary: [
        makeAsset(
          `ModelProbe-${cleanVersion}-windows-x64.msi`,
          'MSI Enterprise',
          '静默分发与企业部署包',
          'Enterprise MSI package',
          'x64',
          'package',
        ),
        makeAsset(
          `ModelProbe-${cleanVersion}-windows-x64-portable.zip`,
          'Portable (.zip) + CLI',
          '绿色免安装，同时内置桌面端与 modelprobe-cli.exe',
          'Zero-install ZIP bundling desktop app + modelprobe-cli.exe',
          'x64',
          'archive',
        ),
        makeAsset(
          `ModelProbe-${cleanVersion}-windows-arm64-setup.exe`,
          'ARM64 Setup (.exe)',
          '骁龙 / ARM64 原生编译安装包',
          'Native Windows on ARM installer',
          'ARM64',
          'installer',
        ),
        makeAsset(
          `ModelProbe-${cleanVersion}-windows-arm64-portable.zip`,
          'ARM64 Portable + CLI',
          'ARM64 免安装，内置桌面端与 modelprobe-cli.exe',
          'Native ARM64 ZIP with desktop app + modelprobe-cli.exe',
          'ARM64',
          'archive',
        ),
      ],
    },
    {
      id: 'linux',
      name: 'Linux',
      reqZh: 'Ubuntu 24.04+ / Debian / Fedora · 原生 x64 & ARM64',
      reqEn: 'Ubuntu 24.04+ / Debian / Fedora · Native x64 & ARM64',
      primary: makeAsset(
        `ModelProbe-${cleanVersion}-linux-x64.AppImage`,
        'AppImage (x64)',
        '跨发行版单文件免安装，赋予执行权限即可启动',
        'Universal single-file executable across distros',
        'x64',
        'installer',
      ),
      secondary: [
        makeAsset(
          `ModelProbe-${cleanVersion}-linux-x64.deb`,
          'Debian / Ubuntu (.deb)',
          'APT 原生桌面安装包',
          'Native Debian/Ubuntu package',
          'x64',
          'package',
        ),
        makeAsset(
          `ModelProbe-${cleanVersion}-linux-x64.rpm`,
          'Fedora / RHEL (.rpm)',
          'DNF / RPM 原生安装包',
          'Native Fedora/RHEL package',
          'x64',
          'package',
        ),
        makeAsset(
          `modelprobe-cli-${cleanVersion}-linux-x64.tar.gz`,
          'Headless CLI (x64)',
          '服务器与 CI 巡检专用无头二进制',
          'Headless Rust CLI for servers & CI',
          'x64',
          'cli',
        ),
        makeAsset(
          `ModelProbe-${cleanVersion}-linux-arm64.AppImage`,
          'AppImage (ARM64)',
          'ARM64 桌面单文件包',
          'Native ARM64 AppImage',
          'ARM64',
          'installer',
        ),
        makeAsset(
          `ModelProbe-${cleanVersion}-linux-arm64.deb`,
          'Debian / Ubuntu (.deb)',
          'ARM64 原生 .deb 包',
          'Native ARM64 .deb package',
          'ARM64',
          'package',
        ),
        makeAsset(
          `modelprobe-cli-${cleanVersion}-linux-arm64.tar.gz`,
          'Headless CLI (ARM64)',
          'ARM64 服务器/容器 CLI',
          'Native ARM64 Rust CLI binary',
          'ARM64',
          'cli',
        ),
      ],
    },
  ];

  return {
    version: cleanVersion,
    tag,
    publishedAt,
    releaseUrl: `${GITHUB_REPO}/releases/tag/${tag}`,
    checksumsUrl: `${base}/SHA256SUMS`,
    platforms,
  };
}

let cachedPromise: Promise<ResolvedRelease> | null = null;

export function getLatestRelease(): Promise<ResolvedRelease> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(
        'https://api.github.com/repos/james-6-23/ModelProbe/releases/latest',
        {
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'ModelProbe-website-build',
          },
          signal: controller.signal,
        },
      );
      clearTimeout(timeout);

      if (!res.ok) throw new Error(`GitHub API ${res.status}`);
      const data = (await res.json()) as {
        tag_name?: string;
        published_at?: string;
        assets?: Array<{ name: string; size: number }>;
      };

      if (!data.tag_name) throw new Error('Missing tag_name');
      const sizes: Record<string, number> = {};
      for (const a of data.assets || []) {
        sizes[a.name] = a.size;
      }
      return buildReleaseModel(
        data.tag_name,
        data.published_at || FALLBACK_PUBLISHED_AT,
        sizes,
      );
    } catch {
      return buildReleaseModel(
        `v${FALLBACK_VERSION}`,
        FALLBACK_PUBLISHED_AT,
        FALLBACK_SIZES,
      );
    }
  })();

  return cachedPromise;
}

export { RELEASES_PAGE };
