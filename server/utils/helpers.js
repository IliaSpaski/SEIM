const getBaseUrl = (req) => {
  return process.env.NODE_ENV === "production" && process.env.PUBLIC_DOMAIN
    ? process.env.PUBLIC_DOMAIN
    : `${req.protocol}://${req.get("host")}`;
};

module.exports = { getBaseUrl };