import React from "react";
import Link from "next/link";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import { User, GraduationCap, Users, ArrowRight, CheckCircle } from "lucide-react";

export default function SignupSelectionPage() {
  const signupOptions = [
    {
      title: "Student",
      description: "Join as a student to submit proposals and work on projects",
      icon: GraduationCap,
      href: "/auth/signup/student",
      color: "blue",
      gradient: "from-[#0C1E74] to-[#0C1E74]",
      bgGradient: "from-blue-50 to-blue-100",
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
      color: "blue",
      gradient: "from-[#0C1E74] to-[#0C1E74]",
      bgGradient: "from-blue-50 to-blue-100",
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
      color: "blue",
      gradient: "from-[#0C1E74] to-[#0C1E74]",
      bgGradient: "from-blue-50 to-blue-100",
      features: [
        "Manage cohorts",
        "Review proposals",
        "Oversee submission windows",
        "Generate reports"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-secondary via-primary-50 to-primary-100">
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {/* Header */}
        <div className="w-full max-w-6xl text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-[#0C1E74] to-[#0C1E74] bg-clip-text text-transparent mb-4">
            Join iHub
          </h1>
          <p className="text-xl text-text-secondary mb-2">Choose your role to get started</p>
          <p className="text-text-tertiary">Connect, collaborate, and innovate with our community</p>
        </div>

        {/* Signup Options */}
        <div className="w-full max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {signupOptions.map((option, index) => (
              <div
                key={index}
                className="group bg-background-primary rounded-2xl shadow-xl border border-border-primary overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105"
              >
                {/* Header Section */}
                <div className={`p-8 bg-gradient-to-br ${option.gradient} text-white relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="relative z-10">
                    <div className="flex items-center mb-4">
                      <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm mr-4">
                        <option.icon size={28} className="text-white" />
                      </div>
                      <h2 className="text-2xl font-bold">{option.title}</h2>
                    </div>
                    <p className="text-white/90 text-lg leading-relaxed">{option.description}</p>
                  </div>
                  
                  {/* Decorative elements */}
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
                  <div className="absolute -bottom-2 -left-2 w-16 h-16 bg-white/5 rounded-full"></div>
                </div>

                {/* Features Section */}
                <div className="p-8">
                  <h3 className="text-lg font-semibold text-text-primary mb-6 flex items-center">
                    <CheckCircle className="w-5 h-5 text-success mr-2" />
                    What you&apos;ll get:
                  </h3>
                  <ul className="space-y-4 mb-8">
                    {option.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start text-text-secondary">
                        <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-sm leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <Link href={option.href} className="block">
                    <Buttons
                      variant="contained"
                      color="add"
                      size="large"
                      fullWidth
                    >
                      <span className="flex items-center justify-center">
                        Sign up as {option.title}
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </Buttons>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Login Link */}
          <div className="text-center mt-16">
            <div className="bg-background-primary rounded-2xl shadow-lg border border-border-primary p-8 max-w-md mx-auto">
              <h3 className="text-lg font-semibold text-text-primary mb-2">Already have an account?</h3>
              <p className="text-text-secondary mb-6">Sign in to access your dashboard and continue your journey</p>
              <Link href="/auth/login">
                <Buttons
                  variant="outlined"
                  color="primary"
                  size="large"
                  fullWidth
                >
                  Sign In
                </Buttons>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}