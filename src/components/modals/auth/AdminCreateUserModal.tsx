import React, { useMemo, useState } from 'react';
import Modal from '../common/Modal';
import { TextInput, EmailInput, PasswordInput } from '../../inputs';
import { Buttons } from '../../buttons';
import Spinner from '../../spinners/Spinners';
import { signupStudent, signupMentor, signupSupervisor } from '../../../lib/api/auth';

type RoleOption = 'student' | 'mentor' | 'supervisor';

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
  const [school, setSchool] = useState(''); // student
  const [organization, setOrganization] = useState(''); // mentor/supervisor
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    if (!firstName || !lastName || !email || !password) return false;
    if (password.length < 6) return false;
    if (!email.includes('@')) return false;
    if (role === 'student') return !!school;
    return !!organization;
  }, [firstName, lastName, email, password, role, school, organization]);

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPassword('');
    setSchool('');
    setOrganization('');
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
      if (role === 'student') {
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
      } else {
        await signupSupervisor({
          first_name: firstName,
          last_name: lastName,
          email,
          password,
          organization,
          role: 'supervisor',
        });
      }

      setSuccess('User created. Verification email sent if applicable.');
      onCreated && onCreated();
      // keep modal open to show success; optionally close after small delay
      setTimeout(closeAndReset, 800);
    } catch (err: any) {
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
            <div className="flex items-center gap-3">
              {(['student','mentor','supervisor'] as RoleOption[]).map((opt) => (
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

          {(role === 'mentor' || role === 'supervisor') && (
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
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md p-3">{error}</div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-md p-3">{success}</div>
        )}

        <div className="flex justify-end gap-3">
          <Buttons type="button" onClick={closeAndReset} className="px-4 py-2 border border-gray-300 rounded-md text-sm bg-white">
            Cancel
          </Buttons>
          <Buttons type="submit" disabled={loading || !canSubmit} className="px-4 py-2 rounded-md text-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60">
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


