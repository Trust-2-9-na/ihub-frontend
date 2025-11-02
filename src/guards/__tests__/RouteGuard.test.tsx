import React from 'react';
import { render, screen } from '@testing-library/react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import RouteGuard from '../RouteGuard';

// Mock the hooks
jest.mock('next/router');
jest.mock('../../context/AuthContext');

const mockRouter = {
  replace: jest.fn(),
  pathname: '/test',
};

const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('RouteGuard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue(mockRouter as any);
  });

  it('should redirect to login when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(
      <RouteGuard allowedRoles={['student']}>
        <div>Protected Content</div>
      </RouteGuard>
    );

    expect(mockRouter.replace).toHaveBeenCalledWith('/login');
  });

  it('should redirect to user dashboard when role is not allowed', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'mentor' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(
      <RouteGuard allowedRoles={['student']}>
        <div>Protected Content</div>
      </RouteGuard>
    );

    expect(mockRouter.replace).toHaveBeenCalledWith('/dashboard/mentor');
  });

  it('should render children when user has allowed role', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(
      <RouteGuard allowedRoles={['student']}>
        <div>Protected Content</div>
      </RouteGuard>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('should allow access when no roles are specified', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(
      <RouteGuard>
        <div>Public Content</div>
      </RouteGuard>
    );

    expect(screen.getByText('Public Content')).toBeInTheDocument();
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });
});
