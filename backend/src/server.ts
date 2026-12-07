import env from './config/env';
import app from './app';
import prisma from './config/prisma';

const server = app.listen(env.PORT, () => {
  console.log(`Server is running on http://localhost:${env.PORT}`);
});

let isShuttingDown = false;

const shutdown = (signal: string, exitCode = 0): void => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} 수신, 서버를 종료합니다.`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(exitCode);
  });

  // 열린 연결 때문에 종료가 지연되면 강제 종료
  setTimeout(() => process.exit(exitCode || 1), 10_000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// 요청 흐름 밖(타이머, cron, 이벤트 콜백 등)에서 놓친 예외 처리
// 프로세스 상태를 신뢰할 수 없으므로 로그를 남기고 정상 종료 절차를 밟는다.
process.on('unhandledRejection', (reason: unknown) => {
  console.error('[unhandledRejection]', reason);
  shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (error: Error) => {
  console.error('[uncaughtException]', error);
  shutdown('uncaughtException', 1);
});
