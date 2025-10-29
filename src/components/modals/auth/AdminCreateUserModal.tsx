import React, { useMemo, useState } from 'react';
import Modal from '../common/Modal';
import { TextInput, EmailInput, NumberInput } from '../../inputs';
import { Buttons } from '../../buttons';
import Spinner from '../../spinners/Spinners';
// Removed signupStudent and signupMentor imports as these roles are no longer available for creation
import { systemAdminUserApi, CreateUserRequest } from '../../../lib/api/users';

type RoleOption = 'supervisor' | 'opsadmin';

interface AdminCreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void; // caller can refresh list
}

export default function AdminCreateUserModal({ isOpen, onClose, onCreated }: AdminCreateUserModalProps) {
  const [role, setRole] = useState<RoleOption>('supervisor');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  // Supervisor/OpsAdmin fields
  const [department, setDepartment] = useState('');
  const [organization, setOrganization] = useState('');
  const [expertise, setExpertise] = useState('');
  const [yearsExp, setYearsExp] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    if (!firstName || !lastName || !email) return false;
    if (!email.includes('@')) return false;
    
    // For supervisor, require all profile fields
    if (role === 'supervisor') {
      return !!(department && organization && expertise && yearsExp > 0);
    }
    
    // For opsadmin, don't require additional fields (only name and email)
    if (role === 'opsadmin') {
      return true; // Only name and email required
    }
    
    return false;
  }, [firstName, lastName, email, role, organization, department, expertise, yearsExp]);

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setDepartment('');
    setOrganization('');
    setExpertise('');
    setYearsExp(0);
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
        YearsExp: role === 'supervisor' ? yearsExp : undefined,
      };
      
      console.log('📤 Sending user creation request:', createUserData);
      
      const response = await systemAdminUserApi.createUser(createUserData);
      
      if (!response.success) {
        console.error('❌ Failed to create user:', response);
        throw new Error(response.message || 'Failed to create user');
      }

      const successMsg = 'User created successfully. Password will be set on first login or sent via email.';
      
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
        <div className={`grid ${role === 'supervisor' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3'} gap-4`}>
          <div className={role === 'supervisor' ? 'md:col-span-2' : 'md:col-span-3'}>
            <label className="block text-sm font-medium text-gray-700 mb-2">User Type</label>
            <div className="flex items-center gap-3 flex-wrap">
              {(['supervisor','opsadmin'] as RoleOption[]).map((opt) => (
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

          {/* Layout for Supervisor */}
          {role === 'supervisor' ? (
            <>
              {/* Row 1: First Name, Last Name */}
              <div>
                <TextInput
                  label="First Name"
                  name="firstName"
                  placeholder="Enter first name"
                  value={firstName}
                  onChange={setFirstName}
                  required
                />
              </div>
              <div>
                <TextInput
                  label="Last Name"
                  name="lastName"
                  placeholder="Enter last name"
                  value={lastName}
                  onChange={setLastName}
                  required
                />
              </div>

              {/* Row 2: Email, Organization */}
              <div>
                <EmailInput
                  label="Email"
                  name="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={setEmail}
                  validateOnBlur
                  required
                />
              </div>
              <div>
                <TextInput
                  label="Organization"
                  name="organization"
                  placeholder="Enter organization"
                  value={organization}
                  onChange={setOrganization}
                  required
                />
              </div>

              {/* Row 3: Department, Expertise */}
              <div>
                <TextInput
                  label="Department"
                  name="department"
                  placeholder="Enter department"
                  value={department}
                  onChange={setDepartment}
                  required
                />
              </div>
              <div>
                <TextInput
                  label="Expertise"
                  name="expertise"
                  placeholder="Enter expertise area"
                  value={expertise}
                  onChange={setExpertise}
                  required
                />
              </div>

              {/* Row 4: Years of Experience (full width) */}
              <div className="md:col-span-2">
                <NumberInput
                  label="Years of Experience"
                  name="yearsExp"
                  value={yearsExp}
                  onChange={setYearsExp}
                  placeholder="Enter years of experience"
                  min={0}
                  required
                  allowNegative={false}
                  allowDecimal={false}
                />
              </div>
            </>
          ) : (
            /* Layout for OpsAdmin */
            <>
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
          <Buttons type="button" onClick={closeAndReset} variant="contained" color="error" size="medium">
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


