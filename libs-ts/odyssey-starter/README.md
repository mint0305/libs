# Odyssey Starter

## 项目结构

基于 `@libs/odyssey-ui` 的通用 React 应用壳，提供主题持久化、响应式顶栏导航、可选上下文侧栏和用户菜单，不包含具体业务 DTO、权限码或 API。

## 使用

```tsx
<OdysseyAppProvider appearance={{ storageKey: "my-app-appearance" }}>
  <AppShell appName="Console" navigation={items} activeKey="home" onNavigate={navigate} user={user} onLogout={logout}>
    <Page />
  </AppShell>
</OdysseyAppProvider>
```

## 验证

```bash
pnpm --filter @libs/odyssey-starter check
pnpm --filter @libs/odyssey-starter test:run
```
