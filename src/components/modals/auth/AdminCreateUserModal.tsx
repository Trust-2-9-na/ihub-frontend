import React, { useMemo, useState } from 'react';
import Modal from '../common/Modal';
import { TextInput, EmailInput, PasswordInput } from '../../inputs';
import { Buttons } from '../../buttons';
import Spinner from '../../spinners/Spinners';
import { signupStudent, signupMentor, signupSupervisor, signupOpsAdmin } from '../../../lib/api/auth';
import { systemAdminUserApi, CreateUserRequest } from '../../../lib/api/users';

type RoleOption = 'student' | 'mentor' | 'supervisor' | 'opsadmin';

interface AdminCreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void; // caller can refresh list
}

export default function AdminCreateUserModal({ isOpen, onClose, onCreated }: AdminCreateUserModalProps) {
  const [role, setRole] = useState<RoleOption>('student');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Student fields
  const [school, setSchool] = useState('');
  // Mentor/Supervisor/OpsAdmin fields
  const [department, setDepartment] = useState('');
  const [organization, setOrganization] = useState('');
  const [expertise, setExpertise] = useState('');
  const [yearsExp, setYearsExp] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    if (!firstName || !lastName || !email) return false;
    if (!email.includes('@')) return false;
    
    // For supervisor, require all profile fields
    if (role === 'supervisor') {
      return !!(department && organization && expertise && yearsExp);
    }
    
    // For opsadmin, don't require additional fields (only name and email)
    if (role === 'opsadmin') {
      return true; // Only name and email required
    }
    
    // For student and mentor, require password
    if (!password) return false;
    if (password.length < 6) return false;
    if (role === 'student') return !!school;
    // For mentor, only require organization
    return !!organization;
  }, [firstName, lastName, email, password, role, school, organization, department, expertise, yearsExp]);

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPassword('');
    setSchool('');
    setDepartment('');
    setOrganization('');
    setExpertise('');
    setYearsExp('');
    setError(null);
    setSuccess(null);
  };

  const closeAndReset = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Use the system admin API for creating supervisors and opsadmins
      if (role === 'supervisor' || role === 'opsadmin') {
        const createUserData: CreateUserRequest = {
          email,
          // No password - backend will handle account creation or generate temporary password
          role_name: role === 'supervisor' ? 'Supervisor' : 'OpsAdmin', // Capitalized to match database role names
          FirstName: firstName,
          LastName: lastName,
          // Only supervisor needs these fields, opsadmin doesn't
          Department: role === 'supervisor' ? department : undefined,
          Organization: role === 'supervisor' ? organization : undefined,
          Expertise: role === 'supervisor' ? expertise : undefined,
          YearsExp: role === 'supervisor' ? (parseInt(yearsExp) || 0) : undefined,
        };
        
        console.log('📤 Sending user creation request:', createUserData);
        
        const response = await systemAdminUserApi.createUser(createUserData);
        
        if (!response.success) {
          console.error('❌ Failed to create user:', response);
          throw new Error(response.message || 'Failed to create user');
        }
      } else if (role === 'student') {
        await signupStudent({
          first_name: firstName,
          last_name: lastName,
          email,
          password,
          school,
          role: 'student',
        });
      } else if (role === 'mentor') {
        await signupMentor({
          first_name: firstName,
          last_name: lastName,
          email,
          password,
          organization,
          role: 'mentor',
        });
      }

      const successMsg = role === 'supervisor' || role === 'opsadmin' 
        ? 'User created successfully. Password will be set on first login or sent via email.'
        : 'User created. Verification email sent if applicable.';
      
      setSuccess(successMsg);
      onCreated && onCreated();
      // keep modal open to show success; optionally close after small delay
      setTimeout(closeAndReset, 800);
    } catch (err: any) {
      console.error('Full error object:', err);
      const message = err?.message || 'Failed to create user';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={closeAndReset} title="Create User" size="large">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-2">User Type</label>
            <div className="flex items-center gap-3 flex-wrap">
              {(['student','mentor','supervisor','opsadmin'] as RoleOption[]).map((opt) => (
                <label key={opt} className={`inline-flex items-center px-3 py-1.5 rounded-md border cursor-pointer ${role === opt ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-gray-300 text-gray-700'}`}>
                  <input
                    type="radio"
                    name="role"
                    value={opt}
                    checked={role === opt}
                    onChange={() => setRole(opt)}
                    className="hidden"
                  />
                  <span className="capitalize">{opt}</span>
                </label>
              ))}
            </div>
          </div>

          <TextInput
            label="First Name"
            name="firstName"
            placeholder="Enter first name"
            value={firstName}
            onChange={setFirstName}
            required
          />

          <TextInput
            label="Last Name"
            name="lastName"
            placeholder="Enter last name"
            value={lastName}
            onChange={setLastName}
            required
          />

          <EmailInput
            label="Email"
            name="email"
            placeholder="Enter email"
            value={email}
            onChange={setEmail}
            validateOnBlur
            required
          />

          {/* Only show password for student and mentor */}
          {(role === 'student' || role === 'mentor') && (
            <div className="md:col-span-3">
              <PasswordInput
                label="Password"
                name="password"
                placeholder="Enter password"
                value={password}
                onChange={setPassword}
                showStrengthIndicator
                minLength={6}
                required
              />
            </div>
          )}

          {/* Info messages */}
          {role === 'supervisor' && (
            <div className="md:col-span-3">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-700">
                  ℹ️ Password not required. The user will receive credentials via email or set a password on first login.
                </p>
              </div>
            </div>
          )}
          
          {role === 'opsadmin' && (
            <div className="md:col-span-3">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-700">
                  ℹ️ Password not required. Operations Admin accounts only need name and email.
                </p>
              </div>
            </div>
          )}

          {role === 'student' && (
            <div className="md:col-span-3">
              <TextInput
                label="School"
                name="school"
                placeholder="Enter school"
                value={school}
                onChange={setSchool}
                required
              />
            </div>
          )}

          {/* Mentor fields */}
          {role === 'mentor' && (
            <div className="md:col-span-3">
              <TextInput
                label="Organization"
                name="organization"
                placeholder="Enter organization"
                value={organization}
                onChange={setOrganization}
                required
              />
            </div>
          )}

          {/* Supervisor fields only */}
          {role === 'supervisor' && (
            <>
              <div className="md:col-span-3">
                <TextInput
                  label="Department"
                  name="department"
                  placeholder="Enter department"
                  value={department}
                  onChange={setDepartment}
                  required
                />
              </div>
              <div className="md:col-span-3">
                <TextInput
                  label="Organization"
                  name="organization"
                  placeholder="Enter organization"
                  value={organization}
                  onChange={setOrganization}
                  required
                />
              </div>
              <div className="md:col-span-3">
                <TextInput
                  label="Expertise"
                  name="expertise"
                  placeholder="Enter expertise area"
                  value={expertise}
                  onChange={setExpertise}
                  required
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min="0"
                  value={yearsExp}
                  onChange={(e) => setYearsExp(e.target.value)}
                  placeholder="Enter years of experience"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md p-3">{error}</div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-md p-3">{success}</div>
        )}

        <div className="flex justify-end gap-3">
          <Buttons type="button" onClick={closeAndReset} variant="outlined" color="default" size="medium">
            Cancel
          </Buttons>
          <Buttons type="submit" disabled={loading || !canSubmit} variant="contained" color="primary" size="medium">
            {loading ? (
              <span className="inline-flex items-center gap-2"><Spinner size={18} color="white" /><span>Creating...</span></span>
            ) : (
              'Create User'
            )}
          </Buttons>
        </div>
      </form>
    </Modal>
  );
}


