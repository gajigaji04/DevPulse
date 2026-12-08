import express from 'express';
import projectRoutes from './project.routes';

// /api/v1 — 하위 호환이 깨지는 변경이 생기면 v2 라우터를 따로 만든다 (docs/api-conventions.md 7절)
const router = express.Router();

router.use('/projects', projectRoutes);

export default router;
