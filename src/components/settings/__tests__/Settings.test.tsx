import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useAuth } from '../../../context/AuthContext';
import Settings from '../Settings';

// Mock the hooks
jest.mock('../../../context/AuthContext');

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('Settings Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should not render when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    expect(screen.getByText('Please log in to access settings.')).toBeInTheDocument();
  });

  it('should render settings tabs when user is authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Account')).toBeInTheDocument();
    expect(screen.getByText('Preferences')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });

  it('should switch between tabs correctly', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    // Default should be Account tab
    expect(screen.getByText('Personal Information')).toBeInTheDocument();
    
    // Click on Preferences tab
    fireEvent.click(screen.getByText('Preferences'));
    expect(screen.getByText('Appearance & Language')).toBeInTheDocument();
    
    // Click on Security tab
    fireEvent.click(screen.getByText('Security'));
    expect(screen.getByText('Security & Privacy')).toBeInTheDocument();
    
    // Click on Notifications tab
    fireEvent.click(screen.getByText('Notifications'));
    expect(screen.getByText('Notification Preferences')).toBeInTheDocument();
  });

  it('should enable editing mode in account settings', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    // Click edit button
    const editButton = screen.getByText('Edit');
    fireEvent.click(editButton);
    
    // Should show save and cancel buttons
    expect(screen.getByText('Save Changes')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    
    // Input fields should be enabled
    const usernameInput = screen.getByDisplayValue('test');
    expect(usernameInput).not.toBeDisabled();
  });

  it('should handle form submission in account settings', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    // Enable editing
    fireEvent.click(screen.getByText('Edit'));
    
    // Save changes
    fireEvent.click(screen.getByText('Save Changes'));
    
    // Should show success message
    await waitFor(() => {
      expect(screen.getByText('Settings saved successfully!')).toBeInTheDocument();
    });
  });

  it('should handle preference changes', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    // Switch to preferences tab
    fireEvent.click(screen.getByText('Preferences'));
    
    // Change theme preference
    const themeSelect = screen.getByDisplayValue('light');
    fireEvent.change(themeSelect, { target: { value: 'dark' } });
    
    expect(themeSelect).toHaveValue('dark');
  });

  it('should handle security settings toggles', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    // Switch to security tab
    fireEvent.click(screen.getByText('Security'));
    
    // Find and toggle 2FA
    const twoFactorToggle = screen.getByRole('checkbox', { name: /two-factor authentication/i });
    fireEvent.click(twoFactorToggle);
    
    expect(twoFactorToggle).toBeChecked();
  });

  it('should handle notification settings toggles', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    // Switch to notifications tab
    fireEvent.click(screen.getByText('Notifications'));
    
    // Find and toggle email notifications
    const emailToggle = screen.getByRole('checkbox', { name: /email notifications/i });
    fireEvent.click(emailToggle);
    
    // Should toggle the state
    expect(emailToggle).not.toBeChecked();
  });

  it('should be accessible with proper ARIA labels', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    render(<Settings />);
    
    // Check for proper headings
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();
    
    // Check for proper form labels
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it('should handle responsive design', () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', username: 'test', email: 'test@test.com', role: 'student' },
      token: 'valid-token',
      login: jest.fn(),
      logout: jest.fn(),
    });

    // Mock window.innerWidth for mobile
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });

    render(<Settings />);
    
    // Should still render all components
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Account')).toBeInTheDocument();
  });
});
