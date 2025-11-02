import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useRouter } from 'next/router';
import { useAuth } from '../../../context/AuthContext';
import Sidebar from '../Sidebar';

// Mock the hooks
jest.mock('next/router');
jest.mock('../../../context/AuthContext');

const mockRouter = {
  pathname: '/dashboard/student',
  push: jest.fn(),
};

const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('Sidebar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue(mockRouter as any);
  });

  it('should not render when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
    });

    const { container } = render(<Sidebar />);
    expect(container.firstChild).toBeNull();
  });

  it('should not render when user has no role', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: null },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    const { container } = render(<Sidebar />);
    expect(container.firstChild).toBeNull();
  });

  it('should render student navigation links for student role', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Sidebar />);
    
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should render mentor navigation links for mentor role', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'mentor' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Sidebar />);
    
    expect(screen.getByText('Cohorts')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should render supervisor navigation links for supervisor role', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'supervisor' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Sidebar />);
    
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Manage Mentors')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should render admin navigation links for admin role', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'admin' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Sidebar />);
    
    expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    expect(screen.getByText('User Management')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should show active state for current path', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    mockUseRouter.mockReturnValue({
      ...mockRouter,
      pathname: '/dashboard/student',
    } as any);

    render(<Sidebar />);
    
    const homeLink = screen.getByText('Home').closest('span');
    expect(homeLink).toHaveClass('active');
  });

  it('should call onClose when link is clicked on mobile', () => {
    const mockOnClose = jest.fn();
    
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Sidebar isOpen={true} onClose={mockOnClose} />);
    
    const homeLink = screen.getByText('Home');
    fireEvent.click(homeLink);
    
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should display user information', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'testuser', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Sidebar />);
    
    expect(screen.getByText('testuser')).toBeInTheDocument();
    expect(screen.getByText('student')).toBeInTheDocument();
  });

  it('should render close button on mobile', () => {
    const mockOnClose = jest.fn();
    
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Sidebar isOpen={true} onClose={mockOnClose} />);
    
    const closeButton = screen.getByLabelText('Close sidebar');
    expect(closeButton).toBeInTheDocument();
    
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalled();
  });
});
