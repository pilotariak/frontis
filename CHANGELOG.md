# Changelog

## [0.15.0](https://github.com/pilotariak/frontis/compare/v0.14.0...v0.15.0) (2026-12-07)


### 🚀 Features

* **leagues:** add the ffpb league and its WebDev scraper ([#108](https://github.com/pilotariak/frontis/issues/108)) ([75adde9](https://github.com/pilotariak/frontis/commit/75adde9323a9b2b0074f5a7afdca5ca7237e89e3))
* **scheduler:** add a database inventory page to the admin ([#135](https://github.com/pilotariak/frontis/issues/135)) ([fbb6b3f](https://github.com/pilotariak/frontis/commit/fbb6b3fb1173758b3630e947b1e922d7f95c7319))
* **scheduler:** log why a scrape failed as structured objects ([#127](https://github.com/pilotariak/frontis/issues/127)) ([40c870a](https://github.com/pilotariak/frontis/commit/40c870a669b6aba443d8e6e579b19cf0db1a35c5)), closes [#126](https://github.com/pilotariak/frontis/issues/126)


### 🐛 Bug Fixes

* compare the internal token in constant time and drop CORS credentials ([#133](https://github.com/pilotariak/frontis/issues/133)) ([d339df5](https://github.com/pilotariak/frontis/commit/d339df52c23f3508d1ab651a8be471c315611cd1))
* **gateway:** ship production vars in the top-level wrangler config ([#132](https://github.com/pilotariak/frontis/issues/132)) ([093d1e3](https://github.com/pilotariak/frontis/commit/093d1e374a1de004d7748e38843d6a5de18cc4b0)), closes [#121](https://github.com/pilotariak/frontis/issues/121)
* **leagues:** read every page of ffpb results tables ([#130](https://github.com/pilotariak/frontis/issues/130)) ([98e27ae](https://github.com/pilotariak/frontis/commit/98e27ae1264ee8d835ac80be4ed48d5306ebcc63)), closes [#129](https://github.com/pilotariak/frontis/issues/129)
* **scheduler:** skip combinations the site does not offer in admin walk ([#125](https://github.com/pilotariak/frontis/issues/125)) ([052377b](https://github.com/pilotariak/frontis/commit/052377b2795284ef9c4cfdf98ac4c0cea85e791b))
* **scheduler:** walk the combinations for an ffpb all choice in admin ([#128](https://github.com/pilotariak/frontis/issues/128)) ([9d6e4fd](https://github.com/pilotariak/frontis/commit/9d6e4fd130aa3cf40bdd59ae5cc5a086556c6d15))
* **subgraphs:** turn off the production workers.dev URL of every subgraph ([#134](https://github.com/pilotariak/frontis/issues/134)) ([0a89d07](https://github.com/pilotariak/frontis/commit/0a89d075eb70d95368334c2c8f43a9aa7ababfbc))

## [0.14.0](https://github.com/pilotariak/frontis/compare/v0.13.0...v0.14.0) (2026-11-25)


### 🚀 Features

* **results:** store the pool of each match from the league site ([#115](https://github.com/pilotariak/frontis/issues/115)) ([ed5aa08](https://github.com/pilotariak/frontis/commit/ed5aa089622bcef9edc24e9cd5544e70289b0ccc)), closes [#114](https://github.com/pilotariak/frontis/issues/114)


### 🐛 Bug Fixes

* **gateway:** move rate limiting and supergraph cache off workers kv ([#104](https://github.com/pilotariak/frontis/issues/104)) ([7f5a415](https://github.com/pilotariak/frontis/commit/7f5a415dc5dfced364133d14ed552a9bc597b005))
* **scheduler:** read only the results form in /scrape_infos ([#119](https://github.com/pilotariak/frontis/issues/119)) ([6026605](https://github.com/pilotariak/frontis/commit/60266058c3d2e96dd60f952322385ab21c1b5e16)), closes [#118](https://github.com/pilotariak/frontis/issues/118)
* **scheduler:** retry admin scrapes killed by the cpu limit ([#117](https://github.com/pilotariak/frontis/issues/117)) ([28865cc](https://github.com/pilotariak/frontis/commit/28865cc3357b6c51ab03975597c058a87cf6e515))
* **scheduler:** update scores and lineups on re-scrape ([#116](https://github.com/pilotariak/frontis/issues/116)) ([3af1f5b](https://github.com/pilotariak/frontis/commit/3af1f5b8e030ad2dc5879bf0e7733463b0b0dec4))

## [0.13.0](https://github.com/pilotariak/frontis/compare/v0.12.0...v0.13.0) (2026-11-18)


### 🚀 Features

* **leagues:** add the llpb league and a supported leagues reference ([#102](https://github.com/pilotariak/frontis/issues/102)) ([cb2b5ec](https://github.com/pilotariak/frontis/commit/cb2b5ecd8cbaa29e2f327423b9e99c96f0347ad3)), closes [#38](https://github.com/pilotariak/frontis/issues/38)
* **scheduler:** add admin page to run results and rankings scrapes ([#99](https://github.com/pilotariak/frontis/issues/99)) ([d5fef0c](https://github.com/pilotariak/frontis/commit/d5fef0cf240668e7831060e822f50e7f96eefe55))
* **scheduler:** add combination walk and league bootstrap to admin page ([#101](https://github.com/pilotariak/frontis/issues/101)) ([89b9b6e](https://github.com/pilotariak/frontis/commit/89b9b6e04d56ffa896ca6c8584f66a3e1b70bc66))

## [0.12.0](https://github.com/pilotariak/frontis/compare/v0.11.0...v0.12.0) (2026-11-18)


### 🚀 Features

* **db:** add enabled flag to categories and specialties ([#84](https://github.com/pilotariak/frontis/issues/84)) ([3d4ce71](https://github.com/pilotariak/frontis/commit/3d4ce710781023713080201e0a7d028a448706bc))
* **design:** adopt design.md standard as single source of truth ([#93](https://github.com/pilotariak/frontis/issues/93)) ([72b29f1](https://github.com/pilotariak/frontis/commit/72b29f1674b094ceec20054f14704297b026794c))
* **rankings:** add end-of-championship rankings subgraph and scraper ([#95](https://github.com/pilotariak/frontis/issues/95)) ([02808df](https://github.com/pilotariak/frontis/commit/02808dfcb4910c1aa78845b793e95f75e2136201))


### 🐛 Bug Fixes

* **gateway:** list the rankings subgraph on the landing page ([#97](https://github.com/pilotariak/frontis/issues/97)) ([df2733d](https://github.com/pilotariak/frontis/commit/df2733dfc8a02b8dd418a2d4053f8eaaeb15bae9))
* **scheduler:** scrape enabled competitions in nightly cron ([#86](https://github.com/pilotariak/frontis/issues/86)) ([4d5d60f](https://github.com/pilotariak/frontis/commit/4d5d60f8314f9df7875447a40b9f577288b9c0c3))
* **scripts:** add rankings worker to internal token setup ([#98](https://github.com/pilotariak/frontis/issues/98)) ([bee1934](https://github.com/pilotariak/frontis/commit/bee1934bba39f5b51bd78b1af4cb3a367abb8ea1))


### 📚 Documentation

* **how-to:** add league setup and scheduler script guides ([#94](https://github.com/pilotariak/frontis/issues/94)) ([a329f34](https://github.com/pilotariak/frontis/commit/a329f34ae37ceb61a984479c1d8d569b69dbb267))
* **how-to:** split the API query guide into one guide per subgraph ([#96](https://github.com/pilotariak/frontis/issues/96)) ([5b5a1e1](https://github.com/pilotariak/frontis/commit/5b5a1e1c806b4f729042f3244b095a5cb6adb44f))

## [0.11.0](https://github.com/pilotariak/frontis/compare/v0.10.0...v0.11.0) (2026-10-04)


### 🚀 Features

* **hive:** check and preview-publish schemas on pull requests ([#82](https://github.com/pilotariak/frontis/issues/82)) ([10137cc](https://github.com/pilotariak/frontis/commit/10137cc786bed4318d1959ad6ed3989c3c6c7912))


### 🐛 Bug Fixes

* **types:** make `tsc --noEmit` pass across the workspace ([#81](https://github.com/pilotariak/frontis/issues/81)) ([c40b326](https://github.com/pilotariak/frontis/commit/c40b3264d41245027141b2128b043bea847e4566))

## [0.10.0](https://github.com/pilotariak/frontis/compare/v0.9.0...v0.10.0) (2026-10-03)


### 🚀 Features

* **release:** publish Hive schemas and verify supergraph on release ([#79](https://github.com/pilotariak/frontis/issues/79)) ([99125b7](https://github.com/pilotariak/frontis/commit/99125b7742e02d086d8b0f8e7fe340573e9ad644))

## [0.9.0](https://github.com/pilotariak/frontis/compare/v0.8.0...v0.9.0) (2026-10-03)


### 🚀 Features

* **schema:** add enabled filter, reverse edges, pagination and parsed scores ([#77](https://github.com/pilotariak/frontis/issues/77)) ([fb12d67](https://github.com/pilotariak/frontis/commit/fb12d674f2d215fe824e920f9b2997d632a7e197))

## [0.8.0](https://github.com/pilotariak/frontis/compare/v0.7.0...v0.8.0) (2026-10-02)


### 🚀 Features

* **deploy:** add supergraph verification and parametrize Hive secrets ([#76](https://github.com/pilotariak/frontis/issues/76)) ([5265a24](https://github.com/pilotariak/frontis/commit/5265a2433d052b58b177ca2a63652983e0b49d7a))
* **scheduler:** enable competition when results are saved ([#74](https://github.com/pilotariak/frontis/issues/74)) ([6f16943](https://github.com/pilotariak/frontis/commit/6f169435e461455a5463782c976cc37ffbb23a21))

## [0.7.0](https://github.com/pilotariak/frontis/compare/frontis-v0.6.0...frontis-v0.7.0) (2026-10-02)


### 🚀 Features

* **agent-workflows:** remove repo assist ([#58](https://github.com/pilotariak/frontis/issues/58)) ([ca5e8a0](https://github.com/pilotariak/frontis/commit/ca5e8a0bce244cd772df04856494d3ea4d828768))
* **agentic-workflows:** Naming ([#61](https://github.com/pilotariak/frontis/issues/61)) ([a79f171](https://github.com/pilotariak/frontis/commit/a79f17187310563dc5eae05f44696d3912234d29))
* **ci:** harden github actions supply chain security ([#53](https://github.com/pilotariak/frontis/issues/53)) ([bc7a86c](https://github.com/pilotariak/frontis/commit/bc7a86cad631d4b4355f585ec9572a0fff695558)), closes [#32](https://github.com/pilotariak/frontis/issues/32)
* **competitions:** add enabled flag and fix scheduler result filtering ([#70](https://github.com/pilotariak/frontis/issues/70)) ([ae92bca](https://github.com/pilotariak/frontis/commit/ae92bca3eaf7b2b4ee996af576d2e899cbbbffdb))
* **gateway:** add categories subgraph to landing page ([#48](https://github.com/pilotariak/frontis/issues/48)) ([a0022ab](https://github.com/pilotariak/frontis/commit/a0022ab27d4baad7d2587d56ec973a53c5ab8c74))
* **scheduler:** add --save flag and consolidate API endpoints doc ([#71](https://github.com/pilotariak/frontis/issues/71)) ([ce2a46b](https://github.com/pilotariak/frontis/commit/ce2a46b6327d0d4523d4b9ef7ed3a5c288bf7ec6))
* **scheduler:** add CTPB league scraper ([#67](https://github.com/pilotariak/frontis/issues/67)) ([02dd458](https://github.com/pilotariak/frontis/commit/02dd45862b591545e71de269b74e91d32ec2d5df))
* **scheduler:** add interactive result-setup scripts and tsv output ([#69](https://github.com/pilotariak/frontis/issues/69)) ([6eca9cc](https://github.com/pilotariak/frontis/commit/6eca9cca7c067d5032413c5fb3fff43e62f339c0))


### 🐛 Bug Fixes

* **agent-workflows:** compile workflows ([#57](https://github.com/pilotariak/frontis/issues/57)) ([3c8cd39](https://github.com/pilotariak/frontis/commit/3c8cd39bcaa69d7b73b6a8dc8c4e92a2eb88a6b9))
* **doc:** OpenSSF repository path ([#52](https://github.com/pilotariak/frontis/issues/52)) ([7f26ab1](https://github.com/pilotariak/frontis/commit/7f26ab104a3a9d0f3cf3098cf9553651a403e136))
* **scheduler:** batch D1 writes to stay under Worker subrequest limit ([#68](https://github.com/pilotariak/frontis/issues/68)) ([52bc6b8](https://github.com/pilotariak/frontis/commit/52bc6b88aa782952460220f36cbee113a0cecf7b))


### 📚 Documentation

* add AGENTS.md for AI agent context ([#64](https://github.com/pilotariak/frontis/issues/64)) ([5ac1f7c](https://github.com/pilotariak/frontis/commit/5ac1f7c32dbb22ef91bfcdc7cf249677a5fa012c))
* **api:** fix query how-to examples and use FRONTIS_GW ([#72](https://github.com/pilotariak/frontis/issues/72)) ([1dda5c0](https://github.com/pilotariak/frontis/commit/1dda5c0e8d2bb232c0ac042c917af86241343d99))
* **architecture:** add categories subgraph and update gateway config ([#50](https://github.com/pilotariak/frontis/issues/50)) ([beb9db8](https://github.com/pilotariak/frontis/commit/beb9db8dea638a2fac3182039201b10949bcd13d))
* **docs:** add missing how-to links to README ([#66](https://github.com/pilotariak/frontis/issues/66)) ([084d3c2](https://github.com/pilotariak/frontis/commit/084d3c2b9c882a6a9c73648e777e6b98cc2984a9))
* update CII Best Practices and Scorecards ([#51](https://github.com/pilotariak/frontis/issues/51)) ([a113fb7](https://github.com/pilotariak/frontis/commit/a113fb7985bf735b56873f333190b180ba8b061c))

## [0.6.0](https://github.com/pilotariak/frontis/compare/frontis-v0.5.0...frontis-v0.6.0) (2026-04-16)


### 🚀 Features

* add setup-league worker and league database management ([#41](https://github.com/pilotariak/frontis/issues/41)) ([eb28ab2](https://github.com/pilotariak/frontis/commit/eb28ab2aa4b79cbca671c1a8131a86e03506f843))
* bootstrap data with categories subgraph and competition schema ([#35](https://github.com/pilotariak/frontis/issues/35)) ([4f3ebac](https://github.com/pilotariak/frontis/commit/4f3ebacabe4221d5b7e0e5e765ce0eae6331424e))
* **ctpb:** add ctpb league support ([#43](https://github.com/pilotariak/frontis/issues/43)) ([f3f8364](https://github.com/pilotariak/frontis/commit/f3f83643e7524eaa31ddfbb8165e5bd2daefe279)), closes [#39](https://github.com/pilotariak/frontis/issues/39)
* **scheduler:** refactor scrape_results to use db ids and add no_color param ([#36](https://github.com/pilotariak/frontis/issues/36)) ([a4ea2d8](https://github.com/pilotariak/frontis/commit/a4ea2d80638a9dc3aaceb13aae6a10e244ddf18e))
* **setup-league:** add /version, /init, and /bootstrap endpoints ([#42](https://github.com/pilotariak/frontis/issues/42)) ([8061c0a](https://github.com/pilotariak/frontis/commit/8061c0ac3938ae7ab843963bc72f4748236e2eff))
* **workers:** add shared d1 state, scraper endpoints, and competitions schema ([#34](https://github.com/pilotariak/frontis/issues/34)) ([73378b0](https://github.com/pilotariak/frontis/commit/73378b09aaf13477479e63502b2d2ea62d06e776))


### 🐛 Bug Fixes

* **scheduler:** fix multi-set score parsing and refactor result output ([#45](https://github.com/pilotariak/frontis/issues/45)) ([f09193d](https://github.com/pilotariak/frontis/commit/f09193d1f10694a53b8b8cc2206bb638f1435912))
* **setup-league:** prime php session before scraping form options ([#44](https://github.com/pilotariak/frontis/issues/44)) ([484c377](https://github.com/pilotariak/frontis/commit/484c3774b55222c57fc0f4436f173b0b9ef2f6d9)), closes [#39](https://github.com/pilotariak/frontis/issues/39)


### 🚨 Maintenance

* update changelog ([936a5bb](https://github.com/pilotariak/frontis/commit/936a5bb993cdfc146429c187ba595180483d4473))


### 📚 Documentation

* update api docs and supergraph for scores field rename ([#46](https://github.com/pilotariak/frontis/issues/46)) ([342511a](https://github.com/pilotariak/frontis/commit/342511ac858f013d5373fece2bb9292a7a656058))

## [0.5.0](https://github.com/pilotariak/frontis/compare/frontis-v0.4.0...frontis-v0.5.0) (2026-03-17)


### 🚀 Features

* add federation subgraphs, gateway, and api documentation ([#1](https://github.com/pilotariak/frontis/issues/1)) ([04073f4](https://github.com/pilotariak/frontis/commit/04073f48f11ae8a9fd1902d5231e3b93cd747df2))
* add results and specialties subgraphs ([#7](https://github.com/pilotariak/frontis/issues/7)) ([8ae739f](https://github.com/pilotariak/frontis/commit/8ae739f714a37d3e45216bae57d6036aeaf1832e))
* **echo:** add echo subgraph with version query ([#2](https://github.com/pilotariak/frontis/issues/2)) ([cd98a9f](https://github.com/pilotariak/frontis/commit/cd98a9f94bdb0221c7192bc6aa00330fa243cb33))
* **gateway:** add query cost analysis for demand control ([#28](https://github.com/pilotariak/frontis/issues/28)) ([b9063a6](https://github.com/pilotariak/frontis/commit/b9063a6056e1bcdd6b50145afa66ee5bdeb1cb2b)), closes [#9](https://github.com/pilotariak/frontis/issues/9)
* **gateway:** add structured logging and error masking ([#27](https://github.com/pilotariak/frontis/issues/27)) ([7110ec8](https://github.com/pilotariak/frontis/commit/7110ec8c5b90b7446273e64c70572b3634b8a43d)), closes [#13](https://github.com/pilotariak/frontis/issues/13)
* **gateway:** configure hive registry and cloudflare service bindings ([#21](https://github.com/pilotariak/frontis/issues/21)) ([0e1c9f3](https://github.com/pilotariak/frontis/commit/0e1c9f3edf29bcf2fe6f739674af4e926032059a)), closes [#20](https://github.com/pilotariak/frontis/issues/20)
* **otel:** integrate OpenTelemetry observability across gateway and subgraphs ([#18](https://github.com/pilotariak/frontis/issues/18)) ([df0b583](https://github.com/pilotariak/frontis/commit/df0b58327bc7b52371d47a5e56eca58619dbe528)), closes [#14](https://github.com/pilotariak/frontis/issues/14)
* **scheduler:** add cloudflare workers scheduler with D1 scraping ([#5](https://github.com/pilotariak/frontis/issues/5)) ([8c038d4](https://github.com/pilotariak/frontis/commit/8c038d40012dce4fc2df118cabb1afa931fc84f0))


### 🐛 Bug Fixes

* **clubs:** remove city field not present in D1 schema ([#6](https://github.com/pilotariak/frontis/issues/6)) ([20698e6](https://github.com/pilotariak/frontis/commit/20698e65b23119d5026dfed2e9a7b325d2f82475))
* **release:** sync package version and use node release type ([#29](https://github.com/pilotariak/frontis/issues/29)) ([e7d7a46](https://github.com/pilotariak/frontis/commit/e7d7a46ed933834471fdcff249a62eab482afc6c))


### 🚨 Maintenance

* initial project setup ([9988c24](https://github.com/pilotariak/frontis/commit/9988c240a5db46cc69a742265cf0be6ed1856531))


### 📚 Documentation

* **docs:** add diataxis documentation structure ([#25](https://github.com/pilotariak/frontis/issues/25)) ([fb48cba](https://github.com/pilotariak/frontis/commit/fb48cba02a74e622dafea78f16d3a1704975a2e5))

## [0.4.0](https://github.com/pilotariak/frontis/compare/v0.3.0...v0.4.0) (2026-03-17)

### 🚀 Features

- **gateway:** add query cost analysis for demand control ([#28](https://github.com/pilotariak/frontis/issues/28)) ([b9063a6](https://github.com/pilotariak/frontis/commit/b9063a6056e1bcdd6b50145afa66ee5bdeb1cb2b)), closes [#9](https://github.com/pilotariak/frontis/issues/9)
- **gateway:** add structured logging and error masking ([#27](https://github.com/pilotariak/frontis/issues/27)) ([7110ec8](https://github.com/pilotariak/frontis/commit/7110ec8c5b90b7446273e64c70572b3634b8a43d)), closes [#13](https://github.com/pilotariak/frontis/issues/13)
- **gateway:** add per-field rate limiting to GraphQL gateway ([#26](https://github.com/pilotariak/frontis/pull/26) ([9db61e8](https://github.com/pilotariak/frontis/commit/9db61e8c2f9f80ed657b3c6ead17fe9b6028cf3b)), closes [#8](https://github.com/pilotariak/frontis/issues/8)
- **gateway** add query limits and KV supergraph cache ([#24](https://github.com/pilotariak/frontis/pull/24) ([54348a7](https://github.com/pilotariak/frontis/commit/54348a713bfd26cf2f3f7c1cc4d3f51e8d7a0c7d)), closes [#11](https://github.com/pilotariak/frontis/issues/11) [#12](https://github.com/pilotariak/frontis/issues/12)
- **gateway:** configure hive registry and cloudflare service bindings ([#21](https://github.com/pilotariak/frontis/issues/21)) ([0e1c9f3](https://github.com/pilotariak/frontis/commit/0e1c9f3edf29bcf2fe6f739674af4e926032059a)), closes [#20](https://github.com/pilotariak/frontis/issues/20)

### 📚 Documentation

- **docs:** add diataxis documentation structure ([#25](https://github.com/pilotariak/frontis/issues/25)) ([fb48cba](https://github.com/pilotariak/frontis/commit/fb48cba02a74e622dafea78f16d3a1704975a2e5))

## [0.3.0](https://github.com/pilotariak/frontis/compare/v0.2.0...v0.3.0) (2026-03-14)

### 🚀 Features

- **otel:** integrate OpenTelemetry observability across gateway and subgraphs ([#18](https://github.com/pilotariak/frontis/issues/18)) ([df0b583](https://github.com/pilotariak/frontis/commit/df0b58327bc7b52371d47a5e56eca58619dbe528)), closes [#14](https://github.com/pilotariak/frontis/issues/14)

## [0.2.0](https://github.com/pilotariak/frontis/compare/v0.1.0...v0.2.0) (2026-03-13)

### 🚀 Features

- add federation subgraphs, gateway, and api documentation ([#1](https://github.com/pilotariak/frontis/issues/1)) ([04073f4](https://github.com/pilotariak/frontis/commit/04073f48f11ae8a9fd1902d5231e3b93cd747df2))
- add results and specialties subgraphs ([#7](https://github.com/pilotariak/frontis/issues/7)) ([8ae739f](https://github.com/pilotariak/frontis/commit/8ae739f714a37d3e45216bae57d6036aeaf1832e))
- **echo:** add echo subgraph with version query ([#2](https://github.com/pilotariak/frontis/issues/2)) ([cd98a9f](https://github.com/pilotariak/frontis/commit/cd98a9f94bdb0221c7192bc6aa00330fa243cb33))
- **scheduler:** add cloudflare workers scheduler with D1 scraping ([#5](https://github.com/pilotariak/frontis/issues/5)) ([8c038d4](https://github.com/pilotariak/frontis/commit/8c038d40012dce4fc2df118cabb1afa931fc84f0))

### 🐛 Bug Fixes

- **clubs:** remove city field not present in D1 schema ([#6](https://github.com/pilotariak/frontis/issues/6)) ([20698e6](https://github.com/pilotariak/frontis/commit/20698e65b23119d5026dfed2e9a7b325d2f82475))

### 🚨 Maintenance

- initial project setup ([9988c24](https://github.com/pilotariak/frontis/commit/9988c240a5db46cc69a742265cf0be6ed1856531))
