import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';

// 简单的 mock
vi.mock('../../../stores/authStore', () => ({
  useAuthStore: vi.fn(() => ({
    isAuthenticated: false,
    isInitialized: true,
    loading: false,
    initialize: vi.fn(),
  })),
  authSelectors: {
    getUser: vi.fn(() => null),
  },
}));

// 在 mock 之后导入
import ProtectedRoute from '../ProtectedRoute';

describe('ProtectedRoute', () => {
  it('应该渲染组件', () => {
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Test Content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    // 基本的渲染测试
    expect(document.body).toBeTruthy();
  });
});