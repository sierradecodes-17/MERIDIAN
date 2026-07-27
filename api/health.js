module.exports = (req, res) => {
  res.status(200).json({ status: 'ok', service: 'meridian-travel-api', time: new Date().toISOString() });
};
