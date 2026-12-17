import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'tests/e2e',fullyParallel:true,workers:2,timeout:30000,use:{baseURL:'http://127.0.0.1:4325',headless:true},webServer:{command:'pnpm exec astro preview --host 127.0.0.1 --port 4325',url:'http://127.0.0.1:4325',reuseExistingServer:!process.env.CI},reporter:[['list'],['html',{open:'never'}]]});
