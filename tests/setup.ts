import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';
import { resetDemoStore } from '@/mocks/demoStore';
import { resetOperationsStore } from '@/mocks/operationsStore';
import { resetVeterinaryStore } from '@/mocks/veterinaryStore';

configure({ asyncUtilTimeout: 6000 });

Object.defineProperty(window, 'scrollTo', {
  value: () => {},
  writable: true,
});

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
  resetDemoStore();
  resetVeterinaryStore();
  resetOperationsStore();
});
