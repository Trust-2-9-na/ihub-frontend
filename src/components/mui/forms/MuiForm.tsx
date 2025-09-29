import React from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';

interface MuiFormProps {
  title?: string;
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  elevation?: number;
  padding?: number;
}

export const MuiForm: React.FC<MuiFormProps> = ({
  title,
  children,
  onSubmit,
  maxWidth = 'sm',
  elevation = 1,
  padding = 3,
}) => {
  const content = (
    <Box component="form" onSubmit={onSubmit} sx={{ width: '100%' }}>
      {title && (
        <>
          <Typography variant="h5" component="h1" gutterBottom>
            {title}
          </Typography>
          <Divider sx={{ mb: 3 }} />
        </>
      )}
      <Box display="flex" flexDirection="column" gap={2}>
        {children}
      </Box>
    </Box>
  );

  if (maxWidth !== 'xl') {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        p={2}
      >
        <Paper
          elevation={elevation}
          sx={{
            p: padding,
            width: '100%',
            maxWidth: {
              xs: '100%',
              sm: maxWidth === 'sm' ? 400 : maxWidth === 'md' ? 600 : 800,
              md: maxWidth === 'sm' ? 400 : maxWidth === 'md' ? 600 : 800,
            },
          }}
        >
          {content}
        </Paper>
      </Box>
    );
  }

  return (
    <Paper elevation={elevation} sx={{ p: padding }}>
      {content}
    </Paper>
  );
};

export default MuiForm;
