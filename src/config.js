const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongodbUri: () => required('MONGODB_URI'),
  apiKey: () => required('API_KEY'),
};
