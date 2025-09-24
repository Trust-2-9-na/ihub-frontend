import React, { useState } from "react";
import Navbar from "../../components/navbar/Navbar";
import Button from "../../components/buttons/Buttons";
import FormField from "../../components/forms/FormField";
import Spinner from "../../components/spinners/Spinners";
import styles from "../../styles/pagesStyles/Signup.module.css";
import clsx from "clsx";

export default function SignupPage() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);



  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      alert(`Signed up as: ${name} (${email})`);
      setLoading(false);
    }, 2000);
  }



  return (
    <div className={`${styles.container}`}>

      <Navbar />


      <div className={`${styles.center}`}>

        <form onSubmit={handleSignup} className={`${styles.form}`}>

          <h2 className={`${styles.heading}`}>Sign Up</h2>


          <FormField
            label="Name"
            name="name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={e => setName(e.target.value)}
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />


          <Button
            type="submit"
            variant="primary"
            className={clsx(
              "w-full mt-4 transition flex items-center justify-center gap-2",
              loading
                ? "opacity-50 cursor-not-allowed"
                : "hover:scale-[1.02] active:scale-[0.98]"
            )}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner size={20} color="white" />
                Signing up...
              </>
            ) : (
              "Sign Up"
            )}
          </Button>


          <div className={`${styles.linkRow}`}>
            <a href="/Login" className={`${styles.link}`}>
              Already have an account? Login
            </a>
          </div>

        </form>

      </div>
    </div>
  );
}