import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SidebarToggle from '../SidebarToggle';

describe('SidebarToggle', () => {
  it('should not render when isVisible is false', () => {
    const { container } = render(
      <SidebarToggle onClick={jest.fn()} isVisible={false} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render when isVisible is true', () => {
    const mockOnClick = jest.fn();
    render(
      <SidebarToggle onClick={mockOnClick} isVisible={true} />
    );
    
    const button = screen.getByLabelText('Open sidebar');
    expect(button).toBeInTheDocument();
    expect(button).toBeVisible();
  });

  it('should call onClick when clicked', () => {
    const mockOnClick = jest.fn();
    render(
      <SidebarToggle onClick={mockOnClick} isVisible={true} />
    );
    
    const button = screen.getByLabelText('Open sidebar');
    fireEvent.click(button);
    
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('should have proper accessibility attributes', () => {
    render(
      <SidebarToggle onClick={jest.fn()} isVisible={true} />
    );
    
    const button = screen.getByLabelText('Open sidebar');
    expect(button).toHaveAttribute('aria-label', 'Open sidebar');
    expect(button.tagName).toBe('BUTTON');
  });
});
