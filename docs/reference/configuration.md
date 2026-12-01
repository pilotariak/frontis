# Configuration Reference

This reference documents all environment variables, Wrangler bindings, and configuration settings for the Frontis gateway and subgraphs.

---

## Gateway (`gateway/wrangler.toml`)

### Environment variables

| Variable                      | Required   | Default                 | Description                                                                                              |
| ----------------------------- | ---------- | ----------------------- | -------------------------------------------------------------------------------------------------------- |
| `ENVIRONMENT`                 | no         | `production`            | Deployment environment. Only `production` masks errors and disables introspection.                       |
| `GRAPHQL_MAX_DEPTH`           | no         | `7`                     | Maximum allowed query depth. Deeper queries are rejected.                                                |
| `GRAPHQL_MAX_TOKENS`          | no         | `1000`                  | Maximum number of tokens in a query document.                                                            |
| `GRAPHQL_MAX_DIRECTIVES`      | no         | `10`                    | Maximum number of directives in a query document.                                                        |
| `HIVE_CDN_ENDPOINT`           | yes (prod) | —                       | URL of the Hive CDN artifact endpoint for the supergraph SDL.                                            |
| `HIVE_CDN_TOKEN`              | yes (prod) | —                       | Access token for the Hive CDN. Store as a Wrangler secret.                                               |
| `LOG_LEVEL`                   | no         | `warn`                  | Gateway log level. Accepted values: `debug`, `info`, `warn`, `error`. Overrides the environment default. |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | no         | `http://localhost:4318` | OTLP collector endpoint for traces and metrics.                                                          |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | no         | `http/protobuf`         | OTLP export protocol. Supported values: `http/protobuf`, `grpc`.                                         |
| `OTEL_SERVICE_NAME`           | no         | `frontis-gateway`       | Service name reported in traces.                                                                         |
| `OTEL_SERVICE_VERSION`        | no         | `0.1.0`                 | Service version reported in traces.                                                                      |

`gateway/wrangler.toml` holds the production values (`ENVIRONMENT = "production"`, `LOG_LEVEL = "warn"`) and declares
no Wrangler environment (`[env.*]`), so `wrangler deploy` ships them to the `frontis-gateway` Worker. For local
development, set `ENVIRONMENT=dev` and `LOG_LEVEL=debug` in `gateway/.dev.vars`, which overrides them in `wrangler dev`
and is never deployed: see [Configure the gateway for local development](../how-to/howto-dev.md#configure-the-gateway-for-local-development).

### Wrangler bindings

#### Service bindings

The gateway calls subgraphs via Cloudflare service bindings (in-process, no public HTTP):

| Binding        | Worker name            | Subgraph     |
| -------------- | ---------------------- | ------------ |
| `ECHO`         | `frontis-echo`         | echo         |
| `SPECIALTIES`  | `frontis-specialties`  | specialties  |
| `CLUBS`        | `frontis-clubs`        | clubs        |
| `COMPETITIONS` | `frontis-competitions` | competitions |
| `RESULTS`      | `frontis-results`      | results      |

#### Rate limiting bindings

The gateway rate limits root `Query` fields with
[Workers Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) bindings
(`[[ratelimits]]`), keyed on the client IP (`CF-Connecting-IP`) and the field:

| Binding           | `namespace_id` | `limit` | `period` | Fields                                                                                        |
| ----------------- | -------------- | ------- | -------- | --------------------------------------------------------------------------------------------- |
| `RATE_LIMIT_LIST` | `1101`         | 60      | 60 s     | `categories`, `clubs`, `competitions`, `results`, `rankings`, `playerRankings`, `specialties` |
| `RATE_LIMIT_ITEM` | `1102`         | 120     | 60 s     | `category`, `club`, `competition`, `result`, `teamRanking`, `specialty`                       |

- `limit` counts per Cloudflare location and is approximate.
- `period` must be `10` or `60`. `gateway/rate-limit.ts` sends `Retry-After: 60`, so keep it at `60`.
- `namespace_id` must be unique in the Cloudflare account. Bindings that share one share their counters. azkena uses
  `1001` to `1003`.
- No environment variable sets these limits. To change one, edit `gateway/wrangler.toml` and redeploy.
- Requires Wrangler 4.36.0 or later.

When a binding is missing, the fields it covers are not rate limited. When a call to a binding throws, the gateway logs
the error and resolves the field.

The gateway uses no KV namespace. It caches the supergraph SDL fetched from the Hive CDN in memory, for 60 seconds per
Worker isolate.

### Observability

The `[observability]` section in `wrangler.toml` enables Cloudflare's built-in Workers observability with 100% head sampling:

```toml
[observability]
enabled = true
head_sampling_rate = 1
```

### Logging

Log verbosity is controlled by the `LOG_LEVEL` variable:

- **`debug`** — verbose; logs all gateway internals. Default when `ENVIRONMENT` is not `production`, and set in
  `gateway/.dev.vars` for local development.
- **`info`** — operational events only.
- **`warn`** — warnings and errors. Default in `production`, and set in `gateway/wrangler.toml`.
- **`error`** — errors only.

In production, errors returned to GraphQL clients are masked: internal stack traces and upstream error details are hidden and replaced with a generic message. In development all error details are forwarded to the client for easier debugging.

For the Node.js gateway config (`gateway.config.ts`), set `LOG_JSON=1` to emit structured JSON log lines (useful for log aggregator ingestion).

---

## Subgraphs (`subgraphs/*/wrangler.toml`)

### Shared environment variables

| Variable      | Required | Default | Description                       |
| ------------- | -------- | ------- | --------------------------------- |
| `ENVIRONMENT` | no       | `dev`   | Deployment environment identifier |

### D1 database bindings

All D1-backed subgraphs (`clubs`, `competitions`, `results`, `specialties`) bind to league databases:

| Binding            | Database name       | League |
| ------------------ | ------------------- | ------ |
| `DB_LEAGUE_LCAPB`  | `pilotariak_lcapb`  | LCAPB  |
| `DB_LEAGUE_LIDFPB` | `pilotariak_lidfpb` | LIDFPB |
| `DB_LEAGUE_CTPB`   | `pilotariak-ctpb`   | CTPB   |
| `DB_LEAGUE_LLPB`   | `pilotariak-llpb`   | LLPB   |
| `DB_LEAGUE_FFPB`   | `pilotariak-ffpb`   | FFPB   |

The active binding is selected at runtime based on the `X-Pilotariak-League` request header.
[Supported leagues](leagues.md) lists every league's binding, database name and ID.

---

## Database (`database/wrangler.toml`)

Used exclusively for running migrations. Not deployed as a Worker.

| Binding            | Database name       | Purpose            |
| ------------------ | ------------------- | ------------------ |
| `DB_LEAGUE_LCAPB`  | `pilotariak_lcapb`  | LCAPB league data  |
| `DB_LEAGUE_LIDFPB` | `pilotariak_lidfpb` | LIDFPB league data |
| `DB_LEAGUE_CTPB`   | `pilotariak-ctpb`   | CTPB league data   |
| `DB_LEAGUE_LLPB`   | `pilotariak-llpb`   | LLPB league data   |
| `DB_LEAGUE_FFPB`   | `pilotariak-ffpb`   | FFPB league data   |

---

## Scheduler (`workers/scheduler/wrangler.toml`)

The `bildu` scheduler Worker runs on a cron trigger and scrapes match results into D1.

### Cron schedule

```
0 3 * * *
```

Runs daily at 03:00 UTC.

### Secrets

| Secret            | Description                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| (league-specific) | The scheduler may require API keys or session tokens for league websites. Set via `wrangler secret put`. |

---

## Secrets management

Sensitive values must never be stored in `wrangler.toml`. Use Wrangler secrets:

```bash
# Set a secret on the gateway Worker (frontis-gateway), from the gateway/ directory
cd gateway
wrangler secret put HIVE_CDN_TOKEN

# List the gateway Worker's secrets
wrangler secret list
```

Do not pass `--env production`: the gateway declares no Wrangler environment, and a named environment targets a
separate Worker (`frontis-gateway-production`), not the one behind the custom domain.

Secrets are encrypted at rest and injected as environment variables at runtime.
