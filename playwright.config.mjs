import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir:'tests',
  testMatch:'**/*.spec.js',
  timeout:45000,
  expect:{timeout:9000},
  workers:2,
  reporter:'list',
  use:{
    baseURL:process.env.BASE_URL || 'http://127.0.0.1:3036',
    channel:process.env.PW_CHANNEL || 'chrome',
    viewport:{width:1440,height:900},
    screenshot:'only-on-failure',
    launchOptions:{args:['--enable-unsafe-swiftshader','--font-render-hinting=none']},
  },
  webServer:process.env.BASE_URL?undefined:{
    command:'npm run start -- --hostname 127.0.0.1 --port 3036',
    url:'http://127.0.0.1:3036',
    reuseExistingServer:true,
  },
})
