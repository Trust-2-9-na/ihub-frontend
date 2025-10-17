import React, { useState } from "react";
import { useAuth } from '../../context/AuthContext';
import { 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  Key
} from "lucide-react";


import { Buttons } from '../buttons/index';
import { SelectInput, CheckboxInput, NumberInput, PasswordInput } from '../inputs';
type TabType = "preferences" | "security" | "notifications";

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("preferences");
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const tabs = [
    { id: "preferences" as TabType, label: "Preferences", icon: <Palette size={18} /> },
    { id: "security" as TabType, label: "Security", icon: <Shield size={18} /> },
    { id: "notifications" as TabType, label: "Notifications", icon: <Bell size={18} /> },
  ];


  if (!user) {
    return (
      <div className="">
        <div className="">
          <p>Please log in to access settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <div className="">
        <h1 className="">Settings</h1>
        <p className="">Manage your account settings and preferences</p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-lg ${
          message.type === 'success' ? 'bg-success/10 text-success border border-success/20' :
          'bg-error/10 text-error border border-error/20'
        }`}>
          <span>{message.text}</span>
        </div>
      )}

      <div className="">
        {/* Sidebar Navigation */}
        <div className="">
          <nav className="">
            {tabs.map((tab) => (
              <Buttons key={tab.id}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors-fast ${
                  activeTab === tab.id 
                    ? 'bg-primary-500 text-white' 
                    : 'text-text-secondary hover:text-text-primary hover:bg-background-secondary'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="">{tab.icon}</span>
                <span className="">{tab.label}</span>
              </Buttons>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="">
          <div className="">
            <h2 className="">
              {tabs.find(tab => tab.id === activeTab)?.label}
            </h2>
          </div>

          <div className="">
            {activeTab === "preferences" && (
              <PreferencesSettings />
            )}
            {activeTab === "security" && (
              <SecuritySettings />
            )}
            {activeTab === "notifications" && (
              <NotificationsSettings />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


// Preferences Settings Component
function PreferencesSettings() {
  const [preferences, setPreferences] = useState({
    theme: "light",
    language: "en",
    timezone: "UTC",
    dateFormat: "MM/DD/YYYY",
    emailNotifications: true,
    pushNotifications: false,
  });

  const handlePreferenceChange = (key: string, value: any) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="">
      <div className="">
        <h3 className="">Appearance & Language</h3>
        <p className="">Customize how the application looks and behaves</p>
      </div>

      <div className="">
        <SelectInput
          label="Theme"
          name="theme"
          value={preferences.theme}
          onChange={(value) => handlePreferenceChange('theme', value)}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "auto", label: "Auto" },
          ]}
          helperText="Choose your preferred color scheme"
        />

        <SelectInput
          label="Language"
          name="language"
          value={preferences.language}
          onChange={(value) => handlePreferenceChange('language', value)}
          options={[
            { value: "en", label: "English" },
            { value: "es", label: "Spanish" },
            { value: "fr", label: "French" },
            { value: "de", label: "German" },
          ]}
          helperText="Select your preferred language"
        />

        <SelectInput
          label="Timezone"
          name="timezone"
          value={preferences.timezone}
          onChange={(value) => handlePreferenceChange('timezone', value)}
          options={[
            { value: "UTC", label: "UTC" },
            { value: "EST", label: "Eastern Time" },
            { value: "PST", label: "Pacific Time" },
            { value: "GMT", label: "Greenwich Mean Time" },
          ]}
          helperText="Set your local timezone"
        />

        <SelectInput
          label="Date Format"
          name="dateFormat"
          value={preferences.dateFormat}
          onChange={(value) => handlePreferenceChange('dateFormat', value)}
          options={[
            { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
            { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
            { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
          ]}
          helperText="Choose how dates are displayed"
        />
      </div>
    </div>
  );
}

// Security Settings Component
function SecuritySettings() {
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    loginAlerts: true,
    sessionTimeout: 30,
  });

  const handleSecurityChange = (key: string, value: any) => {
    setSecuritySettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="">
      <div className="">
        <h3 className="">Security & Privacy</h3>
        <p className="">Manage your account security and privacy settings</p>
      </div>

      <div className="space-y-4">
        <CheckboxInput
          label="Two-Factor Authentication"
          name="twoFactorAuth"
          checked={securitySettings.twoFactorAuth}
          onChange={(checked) => handleSecurityChange('twoFactorAuth', checked)}
          helperText="Add an extra layer of security to your account"
        />

        <CheckboxInput
          label="Login Alerts"
          name="loginAlerts"
          checked={securitySettings.loginAlerts}
          onChange={(checked) => handleSecurityChange('loginAlerts', checked)}
          helperText="Get notified when someone logs into your account"
        />

        <SelectInput
          label="Session Timeout"
          name="sessionTimeout"
          value={securitySettings.sessionTimeout}
          onChange={(value) => handleSecurityChange('sessionTimeout', parseInt(value as string))}
          options={[
            { value: 15, label: "15 minutes" },
            { value: 30, label: "30 minutes" },
            { value: 60, label: "1 hour" },
            { value: 120, label: "2 hours" },
          ]}
          helperText="Automatically log out after inactivity"
        />
      </div>

      <div className="">
        <Buttons className="">
          <Key size={16} />
          Change Password
        </Buttons>
        <Buttons className="">
          <Globe size={16} />
          Export Data
        </Buttons>
      </div>
    </div>
  );
}

// Notifications Settings Component
function NotificationsSettings() {
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: false,
    smsNotifications: false,
    marketingEmails: false,
    systemUpdates: true,
    securityAlerts: true,
  });

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="">
      <div className="">
        <h3 className="">Notification Preferences</h3>
        <p className="">Choose how and when you want to be notified</p>
      </div>

      <div className="space-y-4">
        <CheckboxInput
          label="Email Notifications"
          name="emailNotifications"
          checked={notifications.emailNotifications}
          onChange={(checked) => handleNotificationChange('emailNotifications', checked)}
          helperText="Receive notifications via email"
        />

        <CheckboxInput
          label="Push Notifications"
          name="pushNotifications"
          checked={notifications.pushNotifications}
          onChange={(checked) => handleNotificationChange('pushNotifications', checked)}
          helperText="Receive push notifications in your browser"
        />

        <CheckboxInput
          label="SMS Notifications"
          name="smsNotifications"
          checked={notifications.smsNotifications}
          onChange={(checked) => handleNotificationChange('smsNotifications', checked)}
          helperText="Receive notifications via SMS"
        />

        <CheckboxInput
          label="Marketing Emails"
          name="marketingEmails"
          checked={notifications.marketingEmails}
          onChange={(checked) => handleNotificationChange('marketingEmails', checked)}
          helperText="Receive promotional and marketing emails"
        />

        <CheckboxInput
          label="System Updates"
          name="systemUpdates"
          checked={notifications.systemUpdates}
          onChange={(checked) => handleNotificationChange('systemUpdates', checked)}
          helperText="Get notified about system updates and maintenance"
        />

        <CheckboxInput
          label="Security Alerts"
          name="securityAlerts"
          checked={notifications.securityAlerts}
          onChange={(checked) => handleNotificationChange('securityAlerts', checked)}
          helperText="Get notified about security-related events"
        />
      </div>
    </div>
  );
}
