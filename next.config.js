/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['better-sqlite3', 'bcryptjs', 'jsonwebtoken'],
};

module.exports = nextConfig;