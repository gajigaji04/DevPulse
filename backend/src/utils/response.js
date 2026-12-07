/**
 * 공통 성공 응답 유틸리티
 * 형식: { status: 'success', data, message?, timestamp }
 * (실패 응답은 AppError + error.middleware에서 처리)
 */
const sendSuccess = (res, data = null, { statusCode = 200, message } = {}) => {
  const body = { status: 'success', data };
  if (message) body.message = message;
  body.timestamp = new Date().toISOString();

  return res.status(statusCode).json(body);
};

const sendCreated = (res, data, options = {}) =>
  sendSuccess(res, data, { ...options, statusCode: 201 });

const sendNoContent = (res) => res.status(204).end();

module.exports = {
  sendSuccess,
  sendCreated,
  sendNoContent,
};
