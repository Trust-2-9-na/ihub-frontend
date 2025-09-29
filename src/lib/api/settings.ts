export interface UserSettings {
  // Account settings
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  
  // Preferences
  theme?: 'light' | 'dark' | 'auto';
  language?: string;
  timezone?: string;
  dateFormat?: string;
  
  // Security
  twoFactorAuth?: boolean;
  loginAlerts?: boolean;
  sessionTimeout?: number;
  
  // Notifications
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  smsNotifications?: boolean;
  marketingEmails?: boolean;
  systemUpdates?: boolean;
  securityAlerts?: boolean;
}

export interface SettingsResponse {
  success: boolean;
  settings?: UserSettings;
  message?: string;
}

export const getUserSettings = async (
  userId: string,
  token: string
): Promise<SettingsResponse> => {
  try {
    const response = await fetch(`/api/users/${userId}/settings`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Failed to fetch settings',
      };
    }

    return {
      success: true,
      settings: data.settings,
    };
  } catch (error) {
    console.error('Error fetching settings:', error);
    return {
      success: false,
      message: 'Network error occurred',
    };
  }
};

export const updateUserSettings = async (
  userId: string,
  settings: Partial<UserSettings>,
  token: string
): Promise<SettingsResponse> => {
  try {
    const response = await fetch(`/api/users/${userId}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(settings),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Failed to update settings',
      };
    }

    return {
      success: true,
      settings: data.settings,
      message: 'Settings updated successfully',
    };
  } catch (error) {
    console.error('Error updating settings:', error);
    return {
      success: false,
      message: 'Network error occurred',
    };
  }
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
  token: string
): Promise<SettingsResponse> => {
  try {
    const response = await fetch(`/api/users/${userId}/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Failed to change password',
      };
    }

    return {
      success: true,
      message: 'Password changed successfully',
    };
  } catch (error) {
    console.error('Error changing password:', error);
    return {
      success: false,
      message: 'Network error occurred',
    };
  }
};

export const exportUserData = async (
  userId: string,
  token: string
): Promise<SettingsResponse> => {
  try {
    const response = await fetch(`/api/users/${userId}/export-data`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        message: data.message || 'Failed to export data',
      };
    }

    // Handle file download
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `user-data-${userId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    return {
      success: true,
      message: 'Data exported successfully',
    };
  } catch (error) {
    console.error('Error exporting data:', error);
    return {
      success: false,
      message: 'Network error occurred',
    };
  }
};
