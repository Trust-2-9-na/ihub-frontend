import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  Key,
  Mail,
  Phone,
  Save,
  X
} from "lucide-react";
import styles from "../../styles/componentStyles/Settings.module.css";

type TabType = "account" | "preferences" | "security" | "notifications";

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("account");
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const tabs = [
    { id: "account" as TabType, label: "Account", icon: <User size={18} /> },
    { id: "preferences" as TabType, label: "Preferences", icon: <Palette size={18} /> },
    { id: "security" as TabType, label: "Security", icon: <Shield size={18} /> },
    { id: "notifications" as TabType, label: "Notifications", icon: <Bell size={18} /> },
  ];

  const handleSave = () => {
    // Simulate save operation
    setMessage({ type: 'success', text: 'Settings saved successfully!' });
    setIsEditing(false);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setMessage(null);
  };

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.errorMessage}>
          <p>Please log in to access settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage your account settings and preferences</p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          <span>{message.text}</span>
        </div>
      )}

      <div className={styles.settingsContainer}>
        {/* Sidebar Navigation */}
        <div className={styles.sidebar}>
          <nav className={styles.tabList}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className={styles.tabIcon}>{tab.icon}</span>
                <span className={styles.tabLabel}>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className={styles.content}>
          <div className={styles.contentHeader}>
            <h2 className={styles.contentTitle}>
              {tabs.find(tab => tab.id === activeTab)?.label}
            </h2>
            {activeTab === "account" && (
              <button
                className={styles.editButton}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? (
                  <>
                    <X size={16} />
                    Cancel
                  </>
                ) : (
                  <>
                    <User size={16} />
                    Edit
                  </>
                )}
              </button>
            )}
          </div>

          <div className={styles.settingsContent}>
            {activeTab === "account" && (
              <AccountSettings isEditing={isEditing} onSave={handleSave} onCancel={handleCancel} />
            )}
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

// Account Settings Component
function AccountSettings({ isEditing, onSave, onCancel }: { 
  isEditing: boolean; 
  onSave: () => void; 
  onCancel: () => void; 
}) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    username: user?.username || "",
    email: user?.email || "",
    firstName: "",
    lastName: "",
    phone: "",
    bio: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Personal Information</h3>
        <p className={styles.sectionDescription}>Update your personal details and contact information</p>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label className={styles.label}>
            <User size={16} />
            Username
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleInputChange}
            className={styles.input}
            disabled={!isEditing}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            <Mail size={16} />
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className={styles.input}
            disabled={!isEditing}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            <User size={16} />
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleInputChange}
            className={styles.input}
            disabled={!isEditing}
            placeholder="Enter your first name"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            <User size={16} />
            Last Name
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleInputChange}
            className={styles.input}
            disabled={!isEditing}
            placeholder="Enter your last name"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            <Phone size={16} />
            Phone
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            className={styles.input}
            disabled={!isEditing}
            placeholder="Enter your phone number"
          />
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>
          <User size={16} />
          Bio
        </label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleInputChange}
          className={styles.textarea}
          disabled={!isEditing}
          placeholder="Tell us about yourself..."
          rows={4}
        />
      </div>

      {isEditing && (
        <div className={styles.actionButtons}>
          <button className={styles.saveButton} onClick={onSave}>
            <Save size={16} />
            Save Changes
          </button>
          <button className={styles.cancelButton} onClick={onCancel}>
            <X size={16} />
            Cancel
          </button>
        </div>
      )}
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
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Appearance & Language</h3>
        <p className={styles.sectionDescription}>Customize how the application looks and behaves</p>
      </div>

      <div className={styles.preferenceGroup}>
        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Theme</label>
            <p className={styles.preferenceDescription}>Choose your preferred color scheme</p>
          </div>
          <select
            value={preferences.theme}
            onChange={(e) => handlePreferenceChange('theme', e.target.value)}
            className={styles.select}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="auto">Auto</option>
          </select>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Language</label>
            <p className={styles.preferenceDescription}>Select your preferred language</p>
          </div>
          <select
            value={preferences.language}
            onChange={(e) => handlePreferenceChange('language', e.target.value)}
            className={styles.select}
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
          </select>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Timezone</label>
            <p className={styles.preferenceDescription}>Set your local timezone</p>
          </div>
          <select
            value={preferences.timezone}
            onChange={(e) => handlePreferenceChange('timezone', e.target.value)}
            className={styles.select}
          >
            <option value="UTC">UTC</option>
            <option value="EST">Eastern Time</option>
            <option value="PST">Pacific Time</option>
            <option value="GMT">Greenwich Mean Time</option>
          </select>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Date Format</label>
            <p className={styles.preferenceDescription}>Choose how dates are displayed</p>
          </div>
          <select
            value={preferences.dateFormat}
            onChange={(e) => handlePreferenceChange('dateFormat', e.target.value)}
            className={styles.select}
          >
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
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
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Security & Privacy</h3>
        <p className={styles.sectionDescription}>Manage your account security and privacy settings</p>
      </div>

      <div className={styles.preferenceGroup}>
        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Two-Factor Authentication</label>
            <p className={styles.preferenceDescription}>Add an extra layer of security to your account</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={securitySettings.twoFactorAuth}
              onChange={(e) => handleSecurityChange('twoFactorAuth', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Login Alerts</label>
            <p className={styles.preferenceDescription}>Get notified when someone logs into your account</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={securitySettings.loginAlerts}
              onChange={(e) => handleSecurityChange('loginAlerts', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Session Timeout</label>
            <p className={styles.preferenceDescription}>Automatically log out after inactivity</p>
          </div>
          <select
            value={securitySettings.sessionTimeout}
            onChange={(e) => handleSecurityChange('sessionTimeout', parseInt(e.target.value))}
            className={styles.select}
          >
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
            <option value={60}>1 hour</option>
            <option value={120}>2 hours</option>
          </select>
        </div>
      </div>

      <div className={styles.securityActions}>
        <button className={styles.changePasswordButton}>
          <Key size={16} />
          Change Password
        </button>
        <button className={styles.exportDataButton}>
          <Globe size={16} />
          Export Data
        </button>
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
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Notification Preferences</h3>
        <p className={styles.sectionDescription}>Choose how and when you want to be notified</p>
      </div>

      <div className={styles.preferenceGroup}>
        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Email Notifications</label>
            <p className={styles.preferenceDescription}>Receive notifications via email</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={notifications.emailNotifications}
              onChange={(e) => handleNotificationChange('emailNotifications', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Push Notifications</label>
            <p className={styles.preferenceDescription}>Receive push notifications in your browser</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={notifications.pushNotifications}
              onChange={(e) => handleNotificationChange('pushNotifications', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>SMS Notifications</label>
            <p className={styles.preferenceDescription}>Receive notifications via SMS</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={notifications.smsNotifications}
              onChange={(e) => handleNotificationChange('smsNotifications', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Marketing Emails</label>
            <p className={styles.preferenceDescription}>Receive promotional and marketing emails</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={notifications.marketingEmails}
              onChange={(e) => handleNotificationChange('marketingEmails', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>System Updates</label>
            <p className={styles.preferenceDescription}>Get notified about system updates and maintenance</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={notifications.systemUpdates}
              onChange={(e) => handleNotificationChange('systemUpdates', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div className={styles.preferenceInfo}>
            <label className={styles.preferenceLabel}>Security Alerts</label>
            <p className={styles.preferenceDescription}>Get notified about security-related events</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={notifications.securityAlerts}
              onChange={(e) => handleNotificationChange('securityAlerts', e.target.checked)}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>
      </div>
    </div>
  );
}
