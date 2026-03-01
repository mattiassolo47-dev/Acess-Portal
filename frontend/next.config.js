/** @type {import('next').NextConfig} */
const output = process.env.NEXT_OUTPUT_MODE === "export" ? "export" : "standalone";

const nextConfig = {
  output
};

module.exports = nextConfig;
