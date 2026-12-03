# FoundIt backend

Spring Boot 3.3.5 (Java 17) service that scores likely lost-and-found matches and writes clear, shareable posts. Endpoints:

- `POST /api/match` — `{ "item": { ... }, "candidates": [ { ... } ] }` →
  `{ "matches": [ { "itemId": "...", "score": 0-100, "reasons": ["..."] } ], "source": "demo" }`.
  Scoring is deterministic and rule-based: same category 40, same colour 25, same place 20 (shared place word 10), close date up to 15. Lost only matches found and vice versa; reunited items never match.
- `POST /api/write` — one item object →
  `{ "text": "...", "source": "demo" | "live" }`.
- `GET /api/health` — `{ "status": "ok", "app": "foundit" }`.

## Live vs demo

- **Live** (`source: "live"`, write endpoint only): when `GEMINI_API_KEY` is set, the request
  goes to Google Gemini (`gemini-3.5-flash-lite`) through the
  OpenAI-compatible endpoint
  `https://generativelanguage.googleapis.com/v1beta/openai/`.
  The key comes from the environment only — never from code or the repo.
  Optional overrides: `foundit.gemini.model`, `foundit.gemini.base-url`
  (see `application.properties`).
- **Demo** (`source: "demo"`): when no key is set, or the AI call fails,
  the endpoint still answers with the built-in rule-based engine (same
  rules as the app's on-device matcher in `lib/matching.ts`). The app
  always says which mode the answer came from.

## Run

```sh
cd backend
./mvnw spring-boot:run        # serves on http://localhost:8080
```

On a normal machine `./mvnw test` and `./mvnw package` just work: the
wrapper downloads Maven 3.9.9 and all dependencies from Maven Central.

## Tests

```sh
./mvnw test   # 13 tests: MatchEngine (8), FoundItController (4), context load (1)
```

`FoundItApplicationTests` boots the whole context with no API key set,
so a wiring mistake (e.g. an ambiguous `GeminiClient` constructor) fails
the suite instead of failing at first real boot.

## Offline build in this sandbox

This VM blocks all TCP from Java processes, so plain `mvn` cannot reach
Maven Central — even through the egress proxy, and even to localhost.
Dependencies are therefore resolved by a Python helper that downloads
them with `curl` (which does go through the proxy) into the local repo:

```sh
python3 ~/tools/mvn-resolve.py backend/pom.xml \
  commons-io:commons-io:2.15.1 \
  org.apache.maven.surefire:surefire-junit-platform:3.2.5 \
  org.junit.platform:junit-platform-launcher:1.10.5 \
  org.apache.maven.plugins:maven-wrapper-plugin:3.2.0 \
  org.apache.maven.plugins:maven-jar-plugin:3.4.2 \
  org.tomlj:tomlj:1.0.0 \
  org.apache.maven.plugins:maven-shade-plugin:3.5.0
./mvnw -o test
```

The extra roots are artifacts Maven resolves at runtime rather than from
a POM edge: the Surefire JUnit Platform provider + launcher, the
Maven-core 3.9.9 transitive `commons-io`, the wrapper/jar plugins, and
the `repackage` goal's `tomlj` + `maven-shade-plugin`. The resolver
applies the nearest dependencyManagement per tree (app BOM first, then
each plugin's own), inherits parent `<dependencies>`, and skips
test-scoped transitive deps. On a normal machine none of this is needed.

Two environment notes:

- The wrapper needs its Maven distribution zip pre-seeded here, because
  the Java downloader cannot use the network:
  `~/.m2/wrapper/dists/apache-maven-3.9.9-bin/<hash>/apache-maven-3.9.9-bin.zip`.
  On a normal machine the wrapper downloads it on first run.
- This shell runs as root, so Java's `user.home` is `/root` and the
  wrapper's default local repo would be `/root/.m2/repository` (which
  does not hold the resolved artifacts). Pass the repo explicitly:
  `./mvnw -o -Dmaven.repo.local=/home/hatch/.m2/repository test`, with
  `JAVA_HOME=/home/hatch/tools/jdk-17.0.21+9`.
