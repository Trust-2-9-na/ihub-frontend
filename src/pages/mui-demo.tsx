import React from 'react';
import { MuiComponentsExample } from '../components/mui/examples/MuiComponentsExample';
import { Box, Container, Typography, Paper } from '@mui/material';

const MuiDemoPage: React.FC = () => {
  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      py: 4 
    }}>
      <Container maxWidth="xl">
        <Paper 
          elevation={0}
          className="animate-fade-in"
          sx={{ 
            p: 4, 
            borderRadius: 3,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            mb: 4,
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
          }}
        >
          <Typography 
            variant="h3" 
            component="h1" 
            align="center" 
            sx={{ 
              fontWeight: 700, 
              background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2
            }}
          >
            Modern Dashboard Components
          </Typography>
          <Typography 
            variant="h6" 
            align="center" 
            sx={{ 
              color: 'text.secondary',
              mb: 4,
              fontWeight: 400
            }}
          >
            Experience our polished Material-UI components with modern blue, black, and red styling
          </Typography>
        </Paper>
        
        <MuiComponentsExample />
      </Container>
    </Box>
  );
};

export default MuiDemoPage;
