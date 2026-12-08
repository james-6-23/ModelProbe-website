# ModelProbe Website

[ModelProbe](https://github.com/james-6-23/ModelProbe) 开源 AI 接口、模型与密钥验真工作台官方网站：**https://modelprobe.live**

- **技术栈**：[Astro 5](https://astro.build/) · [Tailwind CSS v4](https://tailwindcss.com/) · [GSAP 3 + ScrollTrigger](https://gsap.com/) · TypeScript
- **多语言**：原生静态双语路由（`/` 简体中文 · `/en/` English）
- **部署目标**：[Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)（`wrangler.jsonc`）

---

## 本地开发

```bash
pnpm install
pnpm dev
```

## 类型检查与生产构建

```bash
pnpm check
pnpm build
```

## 本地模拟 Cloudflare Workers 预览

```bash
pnpm preview
```

## 部署到 Cloudflare Workers

### 方式一：命令行一键部署

```bash
pnpm exec wrangler login
pnpm deploy
```

### 方式二：Cloudflare Dashboard 自动连接 GitHub 持续部署（Workers Builds）

1. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → 连接 GitHub 仓库 `james-6-23/ModelProbe-website`。
2. 构建配置（Wrangler 会自动读取根目录 `wrangler.jsonc`）：
   - **Build command**：`pnpm build`
   - **Deploy command**：`npx wrangler deploy`
3. 每次推送到 `main` 分支将自动构建并发布到全球边缘节点，Pull Request 自动生成 Preview 环境。

---

## License

[MIT](./LICENSE)
