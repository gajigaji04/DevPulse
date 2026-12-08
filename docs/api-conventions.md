# RESTful API 설계 규칙

DevPulse 백엔드 API를 추가·수정할 때 따르는 기본 규칙이다.
응답 형식과 에러 처리는 이미 코드로 고정된 규칙(`utils/response.ts`, `errors/AppError.ts`, `middlewares/error.middleware.ts`)을 기준으로 정리했고,
아직 구현되지 않은 항목(Zod 검증, 페이지네이션)은 **예정**으로 표시한다.

## 요약

| 항목 | 규칙 |
|---|---|
| 기본 경로 | `/api/v1` 하위 (헬스체크만 `/api/health` 고정) |
| 리소스 이름 | 복수형 명사, 소문자 kebab-case (`/projects`, `/monitor-targets`) |
| 행위 표현 | URL이 아닌 HTTP Method로 표현 |
| 식별자 | 경로 파라미터 (`/projects/:projectId`) |
| 필터·정렬·페이지 | 쿼리 스트링 (`?status=down&sort=-createdAt&page=1`) |
| JSON 필드 | camelCase |
| 성공 응답 | `{ status: 'success', data, message?, timestamp }` |
| 실패 응답 | `{ status: 'fail' \| 'error', message, code, timestamp }` |
| 에러 코드 | UPPER_SNAKE_CASE (`PROJECT_NOT_FOUND`) |
| 날짜 | ISO 8601 UTC 문자열 (`2026-12-08T09:00:00.000Z`) |

## 1. URL 설계

### 1-1. 리소스는 복수형 명사

URL은 "무엇을"만 나타내고, "어떻게"는 HTTP Method가 표현한다.

```
✅ GET    /api/v1/projects
✅ POST   /api/v1/projects
❌ GET    /api/v1/getProjects
❌ POST   /api/v1/project/create
```

- 소문자 + kebab-case를 사용한다. (`/monitor-targets` ⭕, `/monitorTargets` ❌, `/monitor_targets` ❌)
- 끝에 `/`를 붙이지 않는다. (`/api/v1/projects/` ❌)
- 파일 확장자를 붙이지 않는다. (`/api/v1/projects.json` ❌)

### 1-2. 식별자는 경로 파라미터, 조건은 쿼리 스트링

```
GET /api/v1/projects/1                       # 특정 리소스 하나
GET /api/v1/projects?status=active           # 조건에 맞는 목록
```

- 경로 파라미터 이름은 `<리소스>Id` 형식으로 쓴다. (`:projectId`, `:targetId`)
  → 중첩 라우트에서 어떤 리소스의 id인지 구분하기 위함

### 1-3. 하위 리소스는 최대 2단계까지 중첩

소유 관계가 명확한 경우에만 중첩하고, 그 이상은 쿼리 스트링이나 최상위 리소스로 분리한다.

```
✅ GET /api/v1/projects/1/commits                    # 프로젝트 1의 커밋 목록
✅ GET /api/v1/projects/1/branches
❌ GET /api/v1/projects/1/repositories/3/commits/abc/files
✅ GET /api/v1/commits/abc                           # 단건은 최상위 리소스로 접근
```

### 1-4. CRUD로 표현하기 어려운 동작

동작 자체를 하위 리소스(명사)로 보거나, 불가피하면 동사형 하위 경로를 `POST`로 둔다.

```
POST /api/v1/projects/1/sync                 # GitHub 데이터 동기화 실행
POST /api/v1/monitor-targets/3/checks        # 즉시 점검 실행 (점검 결과 리소스 생성)
```

## 2. HTTP Method

| Method | 용도 | 멱등성 | 요청 Body | 성공 상태 코드 | 응답 유틸 |
|---|---|---|---|---|---|
| `GET` | 조회 | O | X | 200 | `sendSuccess` |
| `POST` | 생성 / 동작 실행 | X | O | 201 (생성) / 200·202 (동작) | `sendCreated` / `sendSuccess` |
| `PUT` | 전체 교체 | O | O (전체 필드) | 200 | `sendSuccess` |
| `PATCH` | 부분 수정 | X | O (변경 필드만) | 200 | `sendSuccess` |
| `DELETE` | 삭제 | O | X | 204 | `sendNoContent` |

- 수정은 기본적으로 `PATCH`를 사용한다. (프로젝트 이름만 바꾸는 등 부분 수정이 대부분이므로)
- 리소스 전체를 교체해야 할 때만 `PUT`을 사용한다. (예: 모니터링 대상의 요청 헤더 목록 전체 교체) 이때 Body에 없는 필드는 기본값으로 초기화되므로 모든 필드를 보낸다.
- `GET`은 서버 상태를 바꾸지 않는다.
- 이미 삭제된 리소스에 `DELETE` 요청 시 404를 반환한다.

### 예시: 프로젝트 API (Phase 2-2 예정)

```
GET    /api/v1/projects                # 목록 조회      200
GET    /api/v1/projects/:projectId     # 상세 조회      200 / 404
POST   /api/v1/projects                # 등록          201 / 400 / 409
PATCH  /api/v1/projects/:projectId     # 수정          200 / 400 / 404
DELETE /api/v1/projects/:projectId     # 삭제          204 / 404
```

## 3. 응답 형식

컨트롤러에서 `res.json()`을 직접 쓰지 않고 `src/utils/response.ts`의 유틸을 사용한다.

### 3-1. 성공 응답

```json
{
  "status": "success",
  "data": { "id": 1, "name": "DevPulse" },
  "message": "프로젝트가 생성되었습니다.",
  "timestamp": "2026-12-08T09:00:00.000Z"
}
```

- `data`: 단건은 객체, 목록은 배열, 데이터가 없으면 `null`
- `message`: 선택. 생성/수정처럼 사용자에게 알릴 문구가 있을 때만 포함
- `204 No Content`는 Body를 보내지 않는다.
- 타입: `SuccessResponse<T>` (`src/types/api.types.ts`)

### 3-2. 실패 응답

```json
{
  "status": "fail",
  "message": "프로젝트를 찾을 수 없습니다.",
  "code": "PROJECT_NOT_FOUND",
  "timestamp": "2026-12-08T09:00:00.000Z"
}
```

- `status`: 4xx → `fail` (클라이언트 잘못), 5xx → `error` (서버 잘못)
- `code`: 클라이언트가 분기 처리에 쓰는 고정 문자열. `message`는 사람이 읽는 문구라 바뀔 수 있으므로 분기 기준으로 쓰지 않는다.
- 예상 가능한 에러는 `throw new AppError(message, statusCode, code)`로 던진다.
- `AppError`가 아닌 에러는 500 + `Internal Server Error`로 숨겨진다. (내부 구현 노출 방지)
- 타입: `ErrorResponse` (`src/types/api.types.ts`)

### 3-3. 필드 이름과 값

- JSON 필드는 camelCase (`createdAt`, `repoUrl`, `responseTimeMs`)
- 날짜·시간은 ISO 8601 UTC 문자열
- 단위가 있는 숫자는 필드명에 단위를 붙인다. (`timeoutMs`, `intervalSec`)
- id는 숫자로 통일한다. (`"id": 1` ⭕, `"id": "1"` ❌)
- Boolean은 `is`/`has` 접두사 (`isActive`, `hasWebhook`)

## 4. HTTP 상태 코드

| 코드 | 의미 | 사용 예 |
|---|---|---|
| 200 OK | 조회·수정 성공 | `GET`, `PATCH` |
| 201 Created | 생성 성공 | `POST /api/v1/projects` |
| 202 Accepted | 요청은 받았고 처리는 비동기로 진행 | 동기화·점검을 Queue로 넘길 때 (Phase 8 예정) |
| 204 No Content | 성공, 응답 Body 없음 | `DELETE` |
| 400 Bad Request | 요청 형식·값 오류 | 잘못된 JSON, 필수값 누락, 검증 실패 |
| 401 Unauthorized | 인증 안 됨 | 토큰 없음/만료 (인증 도입 시) |
| 403 Forbidden | 인증됐지만 권한 없음 | 다른 사용자의 프로젝트 접근 |
| 404 Not Found | 리소스 또는 경로 없음 | `PROJECT_NOT_FOUND`, `ROUTE_NOT_FOUND` |
| 409 Conflict | 현재 상태와 충돌 | 이미 등록된 Repository URL |
| 422 Unprocessable Entity | 사용하지 않음 | 검증 오류도 400으로 통일 |
| 429 Too Many Requests | 요청 한도 초과 | Rate Limit (도입 시) |
| 500 Internal Server Error | 예상 못 한 서버 오류 | `AppError`가 아닌 에러 |
| 502 Bad Gateway | 외부 서비스가 잘못된 응답 | GitHub API 오류 응답 |
| 503 Service Unavailable | 서버·외부 서비스 일시 사용 불가 | DB 연결 실패, GitHub Rate Limit 소진 |
| 504 Gateway Timeout | 외부 서비스 응답 시간 초과 | GitHub API Timeout |

## 5. 에러 코드 규칙

- 형식: `<대상>_<상황>` UPPER_SNAKE_CASE
- 같은 의미의 에러는 같은 코드를 재사용한다.

| 코드 | 상태 | 상황 |
|---|---|---|
| `ROUTE_NOT_FOUND` | 404 | 등록되지 않은 경로 (구현됨) |
| `PROJECT_NOT_FOUND` | 404 | 프로젝트 없음 (구현됨) |
| `VALIDATION_ERROR` | 400 | 요청 값 검증 실패 (Zod 도입 시) |
| `INVALID_JSON` | 400 | 요청 Body JSON 파싱 실패 (후속 과제, 아래 참고) |
| `PROJECT_ALREADY_EXISTS` | 409 | 중복 등록 |
| `GITHUB_API_ERROR` | 502 | GitHub API 오류 응답 |
| `GITHUB_RATE_LIMITED` | 503 | GitHub Rate Limit 소진 |
| `EXTERNAL_TIMEOUT` | 504 | 외부 API Timeout |
| `INTERNAL_SERVER_ERROR` | 500 | 예상 못 한 에러 (기본값) |

## 6. 쿼리 파라미터 (페이지네이션 및 정렬)

목록 API는 아래 이름을 공통으로 사용한다.

| 파라미터 | 예시 | 설명 |
|---|---|---|
| `page` | `page=1` | 1부터 시작, 기본값 1 |
| `limit` | `limit=20` | 페이지 크기, 기본값 20, 최대 100 |
| `sortBy` | `sortBy=name` | 정렬 필드. 리소스별 허용 목록(enum)만 가능, 기본값 `id` |
| `order` | `order=desc` | `asc` \| `desc`, 기본값 `asc` |
| 필드명 | `status=down` | 필터 조건 (예정) |

- 검증은 `schemas/<domain>.schema.ts`의 `query`에 정의한다. 범위를 벗어난 값(`page=0`, `limit=101`, 허용 안 된 `sortBy`)은 400 `VALIDATION_ERROR`.
- 존재하지 않는 페이지(`page`가 `totalPages`보다 큼)는 에러가 아니라 빈 `data` + `meta`로 응답한다.
- `sortBy`를 허용 목록으로 제한하는 이유: 임의 필드 정렬을 막고, DB 도입 후 인덱스 없는 컬럼 정렬을 방지.

페이지네이션 응답은 `data`에 목록, `meta`에 페이지 정보를 담는다.
새 응답 형식을 따로 만들지 않고 공통 응답 타입을 확장한다.

- `SuccessResponse<T>`에 선택 필드 `meta?: PaginationMeta`를 추가한다. (목록이 아닌 응답에는 `meta`가 없다.)
- `SuccessOptions`에 `meta`를 추가해 `sendSuccess(res, items, { meta })` 형태로 보낸다. (`message`와 같은 방식)
- `PaginationMeta` 타입은 `src/types/api.types.ts`에 정의한다.
- 기존 클라이언트 입장에서는 필드가 하나 늘어날 뿐이므로 호환이 깨지지 않는다.

```json
{
  "status": "success",
  "data": [ ... ],
  "meta": { "page": 1, "limit": 20, "totalItems": 57, "totalPages": 3, "hasNext": true, "hasPrevious": false },
  "timestamp": "2026-12-08T09:00:00.000Z"
}
```

## 7. 버전 관리

- URL 경로에 메이저 버전을 둔다: `/api/v1/projects`
- 라우터 구조: `app.ts`(`/api`) → `routes/index.ts`(`/`, `/health`, `/v1` 마운트) → `routes/v1/index.ts`(리소스 마운트) → `routes/v1/<resource>.routes.ts`
  - 새 리소스는 `routes/v1/<resource>.routes.ts`를 만들고 `routes/v1/index.ts`에 `router.use('/<resources>', ...)`로 등록한다.
  - v2가 필요해지면 `routes/v2/`를 만들어 `routes/index.ts`에 `/v2`로 마운트한다. 컨트롤러·서비스는 버전 간 재사용 가능.
- 버전 없는 `/api/projects` 경로는 제공하지 않는다 (404 `ROUTE_NOT_FOUND`).
- 하위 호환이 깨지는 변경(필드 삭제·이름 변경, 응답 구조 변경)만 새 버전을 만든다.
- 필드 추가처럼 호환되는 변경은 같은 버전에서 진행한다.
- `/api/health`는 버전 없이 고정 경로로 유지한다.
  - 이유: 모니터링 시스템·Docker healthcheck·로드밸런서가 이 경로를 바라보므로, API 버전이 바뀔 때마다 설정을 고칠 필요가 없어야 한다.
  - 조건: 헬스체크 응답은 비즈니스 데이터가 없는 단순 구조(`HealthResponse`)로 유지하고, 응답 구조를 깨는 변경은 하지 않는다. 깨야 한다면 버전을 붙인 새 경로를 따로 만든다.

## 8. 요청 검증 (예정: 1-3 Zod)

- `params`, `query`, `body`는 외부 입력이므로 `unknown`으로 보고 컨트롤러 진입 전에 검증한다.
- 검증 실패는 400 + `VALIDATION_ERROR`로 응답한다.
- 숫자 id 파라미터에 숫자가 아닌 값이 오면 400으로 처리한다.
  (현재 `/api/v1/projects/abc`는 `id: null`로 응답됨 → Zod 도입 시 수정)

## 9. 현재 API 목록

| Method | 경로 | 설명 |
|---|---|---|
| `GET` | `/` | 루트 환영 메시지 |
| `GET` | `/api` | API 환영 메시지 |
| `GET` | `/api/health` | 서버 상태 확인 |
| `GET` | `/api/v1/projects` | 프로젝트 목록 (임시 데이터, `page`·`limit`·`sortBy`(`id`\|`name`)·`order`) |
| `GET` | `/api/v1/projects/:projectId` | 프로젝트 상세 (임시 데이터) |
| `GET` | `/api-docs` | Swagger UI (개발 환경 전용) |
| `GET` | `/api-docs.json` | OpenAPI 3.0 명세 JSON (개발 환경 전용, 공통 응답 래퍼 없음) |
| `ALL` | `/test?type=...` | 에러 처리 확인용 (개발 환경 전용, `/api` 밖) |

## 10. 알려진 규칙 위반 / 후속 과제

- 잘못된 JSON 요청 시 상태 코드는 400이지만 `code`가 `INTERNAL_SERVER_ERROR`로 나간다.
  → body-parser 에러(`type: 'entity.parse.failed'`)를 `INVALID_JSON`으로 매핑 필요
- `AppError`로 던진 5xx는 메시지가 그대로 노출된다. 외부 서비스 에러 메시지를 그대로 담지 않도록 주의한다.
