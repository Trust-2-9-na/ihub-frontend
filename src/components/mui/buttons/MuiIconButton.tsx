import React from 'react';
import { IconButton, IconButtonProps, Tooltip } from '@mui/material';

interface MuiIconButtonProps extends IconButtonProps {
  tooltip?: string;
  loading?: boolean;
}

export const MuiIconButton: React.FC<MuiIconButtonProps> = ({
  children,
  tooltip,
  loading = false,
  disabled,
  ...props
}) => {
  const button = (
    <IconButton
      disabled={disabled || loading}
      {...props}
    >
      {children}
    </IconButton>
  );

  if (tooltip) {
    return (
      <Tooltip title={tooltip}>
        {button}
      </Tooltip>
    );
  }

  return button;
};

export default MuiIconButton;
