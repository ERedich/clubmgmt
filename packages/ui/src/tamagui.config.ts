import { defaultConfig } from '@tamagui/config/v4';
import { createTamagui } from 'tamagui';

// App code uses long-form style props (padding, maxWidth, …).
// @tamagui/config/v4 sets onlyAllowShorthands: true by default.
export const tamaguiConfig = createTamagui({
  ...defaultConfig,
  settings: {
    ...defaultConfig.settings,
    onlyAllowShorthands: false,
  },
});
export type AppTamaguiConfig = typeof tamaguiConfig;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppTamaguiConfig {}
}
