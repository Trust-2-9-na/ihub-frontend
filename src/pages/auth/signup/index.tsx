import React from "react";
import Link from "next/link";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import { User, GraduationCap, Users, Shield } from "lucide-react";

export default function SignupSelectionPage() {
  const signupOptions = [
    {
      title: "Student",
      description: "Join as a student to submit proposals and work on projects",
      icon: GraduationCap,
      href: "/auth/signup/student",
      color: "blue",
      features: [
        "Submit project proposals",
        "Work with mentors and supervisors",
        "Track your progress",
        "Collaborate with peers"
      ]
    },
    {
      title: "Mentor",
      description: "Guide students in their learning journey and project development",
      icon: User,
      href: "/auth/signup/mentor",
      color: "green",
      features: [
        "Guide student projects",
        "Provide feedback and support",
        "Track student progress",
        "Access mentoring resources"
      ]
    },
    {
      title: "Supervisor",
      description: "Oversee cohorts and manage proposal submissions",
      icon: Users,
      href: "/auth/signup/supervisor",
      color: "purple",
      features: [
        "Manage cohorts",
        "Review proposals",
        "Oversee submission windows",
        "Generate reports"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {/* Header */}
        <div className="w-full max-w-6xl text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Join Innovation Hub
          </h1>
          <p className="text-lg text-gray-600">Choose your role to get started</p>
        </div>

        {/* Signup Options */}
        <div className="w-full max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {signupOptions.map((option, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className={`p-8 bg-gradient-to-br ${
                  option.color === 'blue' ? 'from-blue-500 to-blue-600' :
                  option.color === 'green' ? 'from-green-500 to-green-600' :
                  'from-purple-500 to-purple-600'
                } text-white`}>
                  <div className="flex items-center mb-4">
                    <option.icon size={32} className="mr-3" />
                    <h2 className="text-2xl font-bold">{option.title}</h2>
                  </div>
                  <p className="text-blue-100 text-lg">{option.description}</p>
                </div>

                <div className="p-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">What you&apos;ll get:</h3>
                  <ul className="space-y-3">
                    {option.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center text-gray-600">
                        <svg className="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8">
                    <Link href={option.href}>
                      <Buttons
                        variant="contained"
                        color="add"
                        size="large"
                        fullWidth
                        className={`${
                          option.color === 'blue' ? 'bg-blue-600 hover:bg-blue-700' :
                          option.color === 'green' ? 'bg-green-600 hover:bg-green-700' :
                          'bg-purple-600 hover:bg-purple-700'
                        } text-white`}
                      >
                        Sign up as {option.title}
                      </Buttons>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Login Link */}
          <div className="text-center mt-12">
            <p className="text-gray-600 text-lg">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="text-blue-600 hover:text-blue-700 font-medium hover:underline transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
