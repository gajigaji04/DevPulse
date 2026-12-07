# 비동기 예외 처리 방식

## 요약

| 발생 위치 | 처리 방식 |
|---|---|
| 라우트 핸들러 / 미들웨어 (sync, async 모두) | `throw` 하면 Express 5가 `errorHandler`로 전달 |
| 요청 흐름 밖 (타이머, cron, 이벤트 콜백, 백그라운드 작업) | 작업 단위로 직접 `try/catch` 후 로깅 |
| 그래도 놓친 예외 | `server.js`의 `unhandledRejection` / `uncaughtException` → 로그 후 Graceful Shutdown |

## 1. 요청 흐름 안: `throw`만 한다

Express 4는 async 핸들러의 reject를 잡지 못해 `try/catch + next(err)` 또는 `express-async-handler` 같은 래퍼가 필요했다.
Express 5부터는 핸들러가 반환한 Promise가 reject되면 자동으로 `next(err)`가 호출된다.

```js
// Before (Express 4 방식)
const getProject = async (req, res, next) => {
  try {
    const project = await projectService.getProject(req.params.projectId);
    res.status(200).json({ status: 'success', data: project, timestamp: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
};

// After (Express 5)
const getProject = async (req, res) => {
  const project = await projectService.getProject(req.params.projectId);
  sendSuccess(res, project);
};
```

- 예상 가능한 에러(4xx, 비즈니스 오류)는 `new AppError(message, statusCode, code)`로 던진다.
- 예상 못 한 에러(`Error`)는 그대로 전파되고, `errorHandler`가 500 + `Internal Server Error`로 응답한다.
- 서비스 계층의 `try/catch`는 외부 라이브러리 에러(Prisma, Axios 등)를 의미 있는 `AppError`로 바꿀 때만 쓴다.

확인용 라우트(개발 환경 전용): `GET /test?type=async-error` → 503 `ASYNC_FAILURE`

## 2. 요청 흐름 밖: 직접 잡는다

cron 작업이나 `setTimeout` 콜백처럼 Express가 호출하지 않는 코드는 `errorHandler`에 도달하지 않는다.
작업 단위로 `try/catch`를 두고 실패를 기록한다. 그렇지 않으면 작업 하나의 실패가 아래 3번 핸들러로 이어져 서버 전체가 종료된다.

```js
cron.schedule('*/1 * * * *', async () => {
  try {
    await monitorService.checkAll();
  } catch (error) {
    console.error('[monitor] 점검 실패', error);
  }
});
```

## 3. 최후 방어선: 프로세스 레벨 핸들러

`server.js`에서 `unhandledRejection`, `uncaughtException`을 받아 로그를 남기고 `shutdown(..., 1)`으로 종료한다.

- 이 시점의 프로세스 상태는 신뢰할 수 없으므로 계속 실행하지 않고, 재시작은 Docker / PM2 같은 프로세스 매니저에 맡긴다.
- `shutdown`은 중복 호출을 무시하고, 10초 안에 끝나지 않으면 강제 종료한다.
