import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useAuth } from '../../../context/AuthContext';
import Navbar from '../Navbar';

// Mock the hooks
jest.mock('../../../context/AuthContext');

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('Navbar Mobile Menu Button', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show mobile menu button when user is logged in', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    const mockOnMenuClick = jest.fn();
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    
    const menuButton = screen.getByLabelText('Open sidebar');
    expect(menuButton).toBeInTheDocument();
    expect(menuButton).toBeVisible();
  });

  it('should not show mobile menu button when user is not logged in', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Navbar />);
    
    const menuButton = screen.queryByLabelText('Open sidebar');
    expect(menuButton).not.toBeInTheDocument();
  });

  it('should call onMenuClick when mobile menu button is clicked', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    const mockOnMenuClick = jest.fn();
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    
    const menuButton = screen.getByLabelText('Open sidebar');
    fireEvent.click(menuButton);
    
    expect(mockOnMenuClick).toHaveBeenCalledTimes(1);
  });

  it('should handle missing onMenuClick prop gracefully', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    render(<Navbar />);
    
    const menuButton = screen.getByLabelText('Open sidebar');
    fireEvent.click(menuButton);
    
    expect(consoleSpy).toHaveBeenCalledWith('Menu clicked - no handler provided');
    
    consoleSpy.mockRestore();
  });

  it('should have proper accessibility attributes', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Navbar />);
    
    const menuButton = screen.getByLabelText('Open sidebar');
    expect(menuButton).toHaveAttribute('aria-label', 'Open sidebar');
    expect(menuButton.tagName).toBe('BUTTON');
  });
});
