import { z } from 'zod';

// validate 미들웨어가 { body, params, query } 형태로 검사하므로 스키마도 같은 구조로 정의한다.
export const projectIdSchema = z.object({
  params: z.object({
    projectId: z.coerce.number().int().positive(),
  }),
});
