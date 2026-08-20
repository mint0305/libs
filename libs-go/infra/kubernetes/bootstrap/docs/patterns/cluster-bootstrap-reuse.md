# Cluster Bootstrap Reuse

## Intent

Provide one shared initialization path for Kubernetes cluster clients across services.

## Shared API

Use `libs/k8s-core/bootstrap`:

- `bootstrap.ClusterConfig`
- `bootstrap.NewCachedProvider(...)`
- `bootstrap.WarmupAll(ctx, ...)`
- `bootstrap.NewConfigResolver(...)`

## Rules

- Service code must not re-implement cluster resolver/client factory/CA decode logic.
- Cluster auth strategy is ServiceAccount token (`admin_sa_token`) with optional `ca_data` + `insecure_skip_tls_verify`.
- Startup should call warmup before serving traffic.

## Example

```go
items := []bootstrap.ClusterConfig{...}
provider, err := bootstrap.WarmupAll(ctx, items)
if err != nil {
    return err
}
svc := workloadcap.NewService(provider)
```
