/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['@libsql/client', 'bcryptjs', 'jsonwebtoken'],
};

module.exports = nextConfig;