import React, { useState } from "react";
import FormField from "../components/Forms";
import Button from "../components/Buttons";
import Spinner from "../components/Spinner";

export default function SupervisorSignup() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [department, setDepartment] = useState("");
    const [organization, setOrganization] = useState("");
    const [expertise, setExpertise] = useState("");
    const [yearsOfExperience, setYearsOfExperience] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSignup = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setTimeout(() => {
            alert(`Signed up as Supervisor: ${username} (${email})`);
            setLoading(false);
        }, 2000);
    };

    return (
        <form onSubmit={handleSignup} className="space-y-4">
            <FormField label="Username" name="username" type="text" value={username} onChange={e => setUsername(e.target.value)} />
            <FormField label="Email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
            <FormField label="Password" name="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
            <FormField label="Department" name="department" type="text" value={department} onChange={e => setDepartment(e.target.value)} />
            <FormField label="Organization" name="organization" type="text" value={organization} onChange={e => setOrganization(e.target.value)} />
            <FormField label="Expertise" name="expertise" type="text" value={expertise} onChange={e => setExpertise(e.target.value)} />
            <FormField label="Years of Experience" name="yearsOfExperience" type="number" value={yearsOfExperience} onChange={e => setYearsOfExperience(e.target.value)} />

            <Button type="submit" variant="primary" disabled={loading}>
                {loading ? <Spinner size={20} color="white" /> : "Sign Up"}
            </Button>
        </form>
    );
}
