import React, { useEffect, useMemo, useState } from 'react';
import Modal from '../common/Modal';
import { TextInput, EmailInput } from '../../inputs';
import { Buttons } from '../../buttons';
import Spinner from '../../spinners/Spinners';
import { User } from '../../../types/user';
import { updateUserByAdmin } from '../../../lib/api/users';

type RoleOption = 'student' | 'mentor' | 'supervisor' | 'admin' | 'systemadmin' | 'opsadmin';

interface AdminEditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSaved?: (updated?: User) => void;
}

export default function AdminEditUserModal({ isOpen, onClose, user, onSaved }: AdminEditUserModalProps) {
  const roleLower: RoleOption = (user.role || '').toString().toLowerCase() as RoleOption;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');

  // Student
  const [school, setSchool] = useState('');
  const [program, setProgram] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');

  // Mentor/Supervisor
  const [department, setDepartment] = useState('');
  const [organization, setOrganization] = useState('');
  const [expertise, setExpertise] = useState('');
  const [yearsExp, setYearsExp] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFirstName(user.profile?.first_name || user.firstName || '');
    setLastName(user.profile?.last_name || user.lastName || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setAddress(user.profile?.address || '');
    setBio(user.profile?.bio || '');

    setSchool(user.student_profile?.school || user.school || '');
    setProgram(user.student_profile?.program || user.program || '');
    setYearOfStudy(user.student_profile?.year_of_study || user.yearOfStudy || '');

    setDepartment(user.mentor_profile?.department || user.supervisor_profile?.department || user.department || '');
    setOrganization(user.mentor_profile?.organization || user.supervisor_profile?.organization || user.organization || '');
    setExpertise(user.mentor_profile?.expertise || user.supervisor_profile?.expertise || user.expertise || '');
    setYearsExp(String(user.mentor_profile?.years_exp ?? user.supervisor_profile?.years_exp ?? user.yearsExp ?? ''));
    setError(null);
    setSuccess(null);
  }, [isOpen, user]);

  const canSave = useMemo(() => {
    if (!firstName || !lastName || !email) return false;
    if (!email.includes('@')) return false;
    if (roleLower === 'student') {
      return !!school;
    }
    if (roleLower === 'mentor' || roleLower === 'supervisor') {
      return !!organization;
    }
    return true;
  }, [firstName, lastName, email, roleLower, school, organization]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: any = {
        email,
        profile: {
          first_name: firstName,
          last_name: lastName,
          phone,
          address,
          bio,
        },
      };

      if (roleLower === 'student') {
        payload.student_profile = { school, program, year_of_study: yearOfStudy };
      }
      if (roleLower === 'mentor') {
        payload.mentor_profile = {
          department,
          organization,
          expertise,
          years_exp: yearsExp ? Number(yearsExp) : undefined,
        };
      }
      if (roleLower === 'supervisor') {
        payload.supervisor_profile = {
          department,
          organization,
          expertise,
          years_exp: yearsExp ? Number(yearsExp) : undefined,
        };
      }

      const res = await updateUserByAdmin(user.user_id, payload);
      if (!res.success) throw new Error(res.message || 'Failed to update user');
      setSuccess('User updated successfully');
      onSaved && onSaved(res.data as unknown as User);
      setTimeout(onClose, 600);
    } catch (err: any) {
      setError(err?.message || 'Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit User" size="large">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="First Name" name="firstName" value={firstName} onChange={setFirstName} required />
          <TextInput label="Last Name" name="lastName" value={lastName} onChange={setLastName} required />
          <EmailInput label="Email" name="email" value={email} onChange={setEmail} required />
          <TextInput label="Phone" name="phone" value={phone} onChange={setPhone} />
          <TextInput label="Address" name="address" value={address} onChange={setAddress} />
          <div className="md:col-span-2">
            <TextInput label="Bio" name="bio" value={bio} onChange={setBio} />
          </div>
        </div>

        {roleLower === 'student' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextInput label="School" name="school" value={school} onChange={setSchool} required />
            <TextInput label="Program" name="program" value={program} onChange={setProgram} />
            <TextInput label="Year of Study" name="yearOfStudy" value={yearOfStudy} onChange={setYearOfStudy} />
          </div>
        )}

        {(roleLower === 'mentor' || roleLower === 'supervisor') && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <TextInput label="Department" name="department" value={department} onChange={setDepartment} />
            <TextInput label="Organization" name="organization" value={organization} onChange={setOrganization} required />
            <TextInput label="Expertise" name="expertise" value={expertise} onChange={setExpertise} />
            <TextInput label="Years Experience" name="yearsExp" value={yearsExp} onChange={setYearsExp} />
          </div>
        )}

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md p-3">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-md p-3">{success}</div>}

        <div className="flex justify-end gap-3">
          <Buttons type="button" onClick={onClose} variant="outlined" color="default" size="medium">Cancel</Buttons>
          <Buttons type="submit" disabled={loading || !canSave} variant="contained" color="primary" size="medium">
            {loading ? (<span className="inline-flex items-center gap-2"><Spinner size={18} color="white" /><span>Saving...</span></span>) : 'Save Changes'}
          </Buttons>
        </div>
      </form>
    </Modal>
  );
}


