/** GET /api/health 응답 데이터 */
export interface HealthResponse {
  status: 'ok';
  uptime: number;
}
