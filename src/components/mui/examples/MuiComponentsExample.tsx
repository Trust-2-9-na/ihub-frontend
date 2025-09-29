import React, { useState } from 'react';
import {
  MuiButton,
  MuiIconButton,
  MuiTextField,
  MuiSelect,
  MuiCheckbox,
  MuiRadioGroup,
  MuiForm,
  MuiModal,
  MuiConfirmModal,
} from '../index';
import { Box, Typography, Grid, Card, CardContent, Divider } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';

export const MuiComponentsExample: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    newsletter: false,
    gender: '',
  });
  
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const roleOptions = [
    { value: 'student', label: 'Student' },
    { value: 'mentor', label: 'Mentor' },
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'admin', label: 'Administrator' },
  ];

  const genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
    { value: 'prefer-not-to-say', label: 'Prefer not to say' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('Form submitted:', formData);
    setLoading(false);
  };

  const handleConfirm = () => {
    console.log('Action confirmed!');
    setConfirmModalOpen(false);
  };

  return (
    <Box>
      <Grid container spacing={4}>
        {/* Form Example */}
        <Grid xs={12} md={6}>
          <Card 
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: '1px solid rgba(226, 232, 240, 0.8)',
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography 
                variant="h5" 
                gutterBottom 
                sx={{ 
                  fontWeight: 600,
                  color: 'primary.main',
                  mb: 3
                }}
              >
                Form Components
              </Typography>
              <MuiForm
                title="User Registration"
                onSubmit={handleSubmit}
                maxWidth="sm"
                elevation={0}
                padding={0}
              >
                <MuiTextField
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                
                <MuiTextField
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
                
                <MuiSelect
                  label="Role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as string })}
                  options={roleOptions}
                  required
                />
                
                <MuiRadioGroup
                  label="Gender"
                  value={formData.gender}
                  onChange={(value) => setFormData({ ...formData, gender: value as string })}
                  options={genderOptions}
                  row
                />
                
                <MuiCheckbox
                  label="Subscribe to newsletter"
                  checked={formData.newsletter}
                  onChange={(checked) => setFormData({ ...formData, newsletter: checked })}
                />
                
                <Box display="flex" gap={2} mt={2}>
                  <MuiButton
                    type="submit"
                    variant="contained"
                    loading={loading}
                    loadingText="Creating Account..."
                    fullWidth
                  >
                    Create Account
                  </MuiButton>
                </Box>
              </MuiForm>
            </CardContent>
          </Card>
        </Grid>

        {/* Button Examples */}
        <Grid xs={12} md={6}>
          <Card 
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: '1px solid rgba(226, 232, 240, 0.8)',
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography 
                variant="h5" 
                gutterBottom 
                sx={{ 
                  fontWeight: 600,
                  color: 'primary.main',
                  mb: 3
                }}
              >
                Button Components
              </Typography>
              
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <MuiButton variant="contained" color="primary">
                    Primary
                  </MuiButton>
                  <MuiButton variant="contained" color="secondary">
                    Secondary
                  </MuiButton>
                  <MuiButton variant="outlined" color="primary">
                    Outlined
                  </MuiButton>
                  <MuiButton variant="text" color="primary">
                    Text
                  </MuiButton>
                </Box>
                
                <Divider />
                
                <Box display="flex" gap={2} flexWrap="wrap">
                  <MuiButton
                    variant="contained"
                    color="error"
                    loading={loading}
                    onClick={() => setLoading(!loading)}
                  >
                    {loading ? 'Loading...' : 'Toggle Loading'}
                  </MuiButton>
                  
                  <MuiButton
                    variant="outlined"
                    onClick={() => setModalOpen(true)}
                  >
                    Open Modal
                  </MuiButton>
                  
                  <MuiButton
                    variant="contained"
                    color="warning"
                    onClick={() => setConfirmModalOpen(true)}
                  >
                    Confirm Action
                  </MuiButton>
                </Box>
                
                <Divider />
                
                <Box display="flex" gap={2} flexWrap="wrap">
                  <MuiIconButton
                    color="primary"
                    tooltip="Add new item"
                    onClick={() => console.log('Add clicked')}
                  >
                    <AddIcon />
                  </MuiIconButton>
                  
                  <MuiIconButton
                    color="secondary"
                    tooltip="Edit item"
                    onClick={() => console.log('Edit clicked')}
                  >
                    <EditIcon />
                  </MuiIconButton>
                  
                  <MuiIconButton
                    color="error"
                    tooltip="Delete item"
                    onClick={() => console.log('Delete clicked')}
                  >
                    <DeleteIcon />
                  </MuiIconButton>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Modal Example */}
      <MuiModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Example Modal"
        maxWidth="md"
      >
        <Typography variant="body1" paragraph>
          This is an example modal using MUI components. You can put any content here.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          The modal is fully responsive and includes a close button in the top-right corner.
        </Typography>
      </MuiModal>

      {/* Confirm Modal Example */}
      <MuiConfirmModal
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={handleConfirm}
        title="Confirm Action"
        message="Are you sure you want to perform this action? This cannot be undone."
        confirmText="Yes, Continue"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Box>
  );
};

export default MuiComponentsExample;
