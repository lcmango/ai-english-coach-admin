# Popcorn 管理后台

This project is initialized with [Ant Design Pro](https://pro.ant.design). Follow is the quick guide for how to use.

## Environment Prepare

Install `node_modules`:

```bash
npm install
```

or

```bash
yarn
```

## Provided Scripts

Ant Design Pro provides some useful script to help you quick start and build with web project, code style check and test.

Scripts provided in `package.json`. It's safe to modify or add additional script:

### Start the Popcorn admin console

Start the FastAPI backend on `127.0.0.1:8000`, then run `npm run dev` and open `http://localhost:8001`. Set `ADMIN_API_TARGET` to override the backend address. For local HTTP, set `AUTH_COOKIE_SECURE=false` in the backend environment.

For production, proxy `/api/v1/admin/` to FastAPI on the same origin, preserving the public Host and forwarding the HTTPS protocol as described in the backend's `docs/API_admin-auth.md`.

### Build project

```bash
npm run build
```

### Check code style

```bash
npm run lint
```

You can also use script to auto fix some lint error:

```bash
npm run lint:fix
```

### Test code

```bash
npm test
```

## More

You can view full document on our [official website](https://pro.ant.design). And welcome any feedback in our [github](https://github.com/ant-design/ant-design-pro).
