const { sendSuccess } = require('../utils/response');

const getHealth = (req, res) => {
  sendSuccess(res, {
    status: 'ok',
    uptime: process.uptime(),
  });
};

module.exports = {
  getHealth,
};
