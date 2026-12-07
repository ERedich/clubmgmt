/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@vm/ui', 'tamagui', '@tamagui/config', 'react-native-web'],
  webpack: (config) => {
    config.resolve.alias = { ...(config.resolve.alias ?? {}), 'react-native$': 'react-native-web' };
    config.resolve.extensions = ['.web.js', '.web.ts', '.web.tsx', ...config.resolve.extensions];
    return config;
  },
};

export default nextConfig;
