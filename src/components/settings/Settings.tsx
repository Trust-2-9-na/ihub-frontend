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
import { ChangePasswordModal } from '../modals';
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
      <div className="min-h-screen bg-background-secondary flex items-center justify-center">
        <div className="max-w-md w-full mx-auto p-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary-700" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">Authentication Required</h2>
            <p className="text-text-secondary">Please log in to access settings.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-secondary">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Page Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Settings</h1>
          <p className="text-text-secondary">Manage your account settings and preferences</p>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`flex items-center gap-3 p-4 rounded-lg border transition-all duration-300 ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border-green-200' 
              : 'bg-red-50 text-red-800 border-red-200'
          }`}>
            {message.type === 'success' ? (
              <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            ) : (
              <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            )}
            <span className="font-medium">{message.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-soft border border-border-primary p-4 sticky top-6">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <Buttons 
                    key={tab.id}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeTab === tab.id 
                        ? 'bg-primary-500 text-white shadow-medium' 
                        : 'text-text-secondary hover:text-text-primary hover:bg-background-secondary'
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span className="flex-shrink-0">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </Buttons>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-soft border border-border-primary p-6">
              <div className="space-y-6">
                <div className="border-b border-border-primary pb-4">
                  <h2 className="text-2xl font-semibold text-text-primary">
                    {tabs.find(tab => tab.id === activeTab)?.label}
                  </h2>
                  <p className="text-text-secondary mt-1">
                    {activeTab === "preferences" && "Customize your application experience"}
                    {activeTab === "security" && "Manage your account security and privacy"}
                    {activeTab === "notifications" && "Configure your notification preferences"}
                  </p>
                </div>

                <div>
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
    <div className="space-y-8">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-text-primary">Appearance & Language</h3>
        <p className="text-text-secondary">Customize how the application looks and behaves</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  const handleSecurityChange = (key: string, value: any) => {
    setSecuritySettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-text-primary">Security & Privacy</h3>
        <p className="text-text-secondary">Manage your account security and privacy settings</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
        </div>

        <div className="max-w-md">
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
      </div>

      <div className="pt-6 border-t border-border-primary">
        <div className="flex flex-col sm:flex-row gap-4">
          <Buttons 
            className="btn-outline btn-md"
            onClick={() => setIsChangePasswordModalOpen(true)}
          >
            <Key size={16} />
            Change Password
          </Buttons>
          <Buttons className="btn-outline btn-md">
            <Globe size={16} />
            Export Data
          </Buttons>
        </div>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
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
    <div className="space-y-8">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-text-primary">Notification Preferences</h3>
        <p className="text-text-secondary">Choose how and when you want to be notified</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
    </div>
  );
}
