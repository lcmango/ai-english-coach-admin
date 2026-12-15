# Popcorn

Popcorn 运营端提供管理员登录和学员管理。学员列表支持服务端分页和用户名搜索，详情展示学员资料及正式课课时余额。

## 本地开发

使用 Node.js 22 或更高版本。启动 FastAPI 后端，再执行：

```sh
npm ci
npm run dev
```

前端默认访问 `http://localhost:8001`，代理至 `http://127.0.0.1:8000`。通过 `ADMIN_API_TARGET` 可指定后端地址。本地 HTTP 联调时，后端需要设置 `AUTH_COOKIE_SECURE=false`。

## 部署

运行 `npm run build` 生成 `dist/`。将同源的 `/api/v1/admin/` 转发给 FastAPI，保留公开 Host 并传递原始 HTTPS 协议。具体要求见后端的 `docs/API_admin-auth.md`。
