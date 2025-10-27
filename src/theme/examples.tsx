/**
 * Theme Usage Examples
 * Demonstrates how to use the centralized color system across components
 */

import React from 'react';import { Buttons } from '../components/buttons';

import { 
  colors, 
  getColor, 
  getRoleColor, 
  getStatusColor, 
  getPriorityColor,
  getScoreColor,
  getWindowStatusColor 
} from '../theme';

// Example 1: Using theme colors in inline styles
export const InlineStyleExample = () => {
  return (
    <div style={{ 
      backgroundColor: getColor('primary.500'),
      color: getColor('text.inverse'),
      padding: '1rem',
      borderRadius: '0.5rem'
    }}>
      Primary colored component
    </div>
  );
};

// Example 2: Using CSS variables
export const CSSVariableExample = () => {
  return (
    <div className="bg-primary-500 text-white p-4 rounded-lg">
      Using Tailwind classes with theme colors
    </div>
  );
};

// Example 3: Role-based coloring
export const RoleColorExample = ({ role }: { role: string }) => {
  const roleColor = getRoleColor(role);
  const roleBgColor = getRoleColor(role) + '20'; // Add transparency
  
  return (
    <div 
      className="p-3 rounded-lg border-l-4"
      style={{
        borderLeftColor: roleColor,
        backgroundColor: roleBgColor,
        color: roleColor
      }}
    >
      {role.charAt(0).toUpperCase() + role.slice(1)} role
    </div>
  );
};

// Example 4: Status-based coloring
export const StatusColorExample = ({ status }: { status: string }) => {
  const statusColor = getStatusColor(status);
  
  return (
    <span 
      className="px-2 py-1 rounded-full text-sm font-medium"
      style={{ 
        backgroundColor: statusColor + '20',
        color: statusColor
      }}
    >
      {status}
    </span>
  );
};

// Example 5: Priority-based coloring
export const PriorityColorExample = ({ priority }: { priority: string }) => {
  const priorityColor = getPriorityColor(priority);
  
  return (
    <div 
      className="p-2 rounded border"
      style={{ 
        borderColor: priorityColor,
        backgroundColor: priorityColor + '10'
      }}
    >
      Priority: {priority}
    </div>
  );
};

// Example 6: Score-based coloring
export const ScoreColorExample = ({ score }: { score: number }) => {
  const scoreColor = getScoreColor(score);
  
  return (
    <div 
      className="p-2 rounded text-center font-bold"
      style={{ 
        backgroundColor: scoreColor + '20',
        color: scoreColor
      }}
    >
      Score: {score}/5
    </div>
  );
};

// Example 7: Window status coloring
export const WindowStatusExample = ({ status }: { status: string }) => {
  const statusColor = getWindowStatusColor(status);
  
  return (
    <div 
      className="p-3 rounded-lg"
      style={{ 
        backgroundColor: statusColor + '20',
        color: statusColor,
        border: `1px solid ${statusColor}40`
      }}
    >
      Window Status: {status}
    </div>
  );
};

// Example 8: Using gradients
export const GradientExample = () => {
  return (
    <div 
      className="p-6 rounded-xl text-white font-bold text-center"
      style={{ 
        background: colors.gradients.brand
      }}
    >
      Brand Gradient (Orange to Blue)
    </div>
  );
};

// Example 9: Complex component with multiple theme colors
export const ComplexThemeExample = ({ 
  user, 
  notification, 
  score 
}: { 
  user: { role: string; status: string }; 
  notification: { priority: string; status: string };
  score: number;
}) => {
  return (
    <div className="p-4 rounded-lg border" style={{ borderColor: getColor('border.primary') }}>
      <div className="flex items-center justify-between mb-3">
        <div 
          className="px-3 py-1 rounded-full text-sm font-medium"
          style={{ 
            backgroundColor: getRoleColor(user.role) + '20',
            color: getRoleColor(user.role)
          }}
        >
          {user.role}
        </div>
        <div 
          className="px-3 py-1 rounded-full text-sm font-medium"
          style={{ 
            backgroundColor: getStatusColor(user.status) + '20',
            color: getStatusColor(user.status)
          }}
        >
          {user.status}
        </div>
      </div>
      
      <div className="space-y-2">
        <div 
          className="p-2 rounded border-l-4"
          style={{ 
            borderLeftColor: getPriorityColor(notification.priority),
            backgroundColor: getPriorityColor(notification.priority) + '10'
          }}
        >
          Priority: {notification.priority}
        </div>
        
        <div 
          className="p-2 rounded text-center"
          style={{ 
            backgroundColor: getScoreColor(score) + '20',
            color: getScoreColor(score)
          }}
        >
          Score: {score}/5
        </div>
      </div>
    </div>
  );
};

// Example 10: Theme-aware button component
export const ThemeButton = ({ 
  variant = 'primary', 
  children, 
  onClick 
}: { 
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  children: React.ReactNode;
  onClick?: () => void;
}) => {
  const getButtonStyles = (variant: string) => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: getColor('primary.600'),
          color: getColor('text.inverse'),
          borderColor: getColor('primary.600')
        };
      case 'secondary':
        return {
          backgroundColor: getColor('secondary.600'),
          color: getColor('text.inverse'),
          borderColor: getColor('secondary.600')
        };
      case 'success':
        return {
          backgroundColor: getColor('status.success'),
          color: getColor('text.inverse'),
          borderColor: getColor('status.success')
        };
      case 'warning':
        return {
          backgroundColor: getColor('status.warning'),
          color: getColor('text.inverse'),
          borderColor: getColor('status.warning')
        };
      case 'error':
        return {
          backgroundColor: getColor('status.error'),
          color: getColor('text.inverse'),
          borderColor: getColor('status.error')
        };
      default:
        return {
          backgroundColor: getColor('primary.600'),
          color: getColor('text.inverse'),
          borderColor: getColor('primary.600')
        };
    }
  };

  return (
    <Buttons variant="contained" color="default"
      style={getButtonStyles(variant)}
      onClick={onClick}
    >
      {children}
    </Buttons>
  );
};

export default {
  InlineStyleExample,
  CSSVariableExample,
  RoleColorExample,
  StatusColorExample,
  PriorityColorExample,
  ScoreColorExample,
  WindowStatusExample,
  GradientExample,
  ComplexThemeExample,
  ThemeButton,
};
