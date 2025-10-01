import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import DashboardLayout from "../../../../layouts/DashboardLayout";
import RoleRedirect from "../../../../guards/RoleRedirect";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Download, 
  Calendar,
  User,
  Building,
  DollarSign,
  Clock as ClockIcon,
  ArrowLeft,
  Edit,
  MessageSquare
} from "lucide-react";
import Link from "next/link";
import styles from "../../../../styles/pagesStyles/StudentDashboard.module.css";

interface Proposal {
  id: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "draft";
  submittedDate: string;
  lastModified: string;
  supervisor: string;
  department: string;
  budget: string;
  timeline: string;
  objectives: string;
  methodology: string;
  expectedOutcomes: string;
  teamMembers: string;
  files: Array<{
    name: string;
    size: string;
    type: string;
    url: string;
  }>;
  comments?: Array<{
    id: string;
    author: string;
    date: string;
    comment: string;
    type: "feedback" | "approval" | "rejection";
  }>;
}

export default function ProposalDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data - replace with actual API call
  useEffect(() => {
    if (!id) return;

    const mockProposal: Proposal = {
      id: id as string,
      title: "AI-Powered Learning Management System",
      description: "Developing an intelligent LMS with personalized learning paths and automated assessment capabilities. This project aims to revolutionize how students learn by providing adaptive content delivery and real-time performance analytics.",
      status: "pending",
      submittedDate: "2024-01-15",
      lastModified: "2024-01-15",
      supervisor: "Dr. Sarah Johnson",
      department: "Computer Science",
      budget: "$15,000",
      timeline: "8 months",
      objectives: "1. Develop an AI-powered recommendation engine for personalized learning paths\n2. Implement automated assessment and grading system\n3. Create real-time analytics dashboard for educators\n4. Build mobile-responsive interface for accessibility",
      methodology: "The project will follow an agile development methodology with the following phases:\n\n1. Requirements Analysis (Month 1)\n2. System Design and Architecture (Month 2)\n3. Core Development (Months 3-6)\n4. Testing and Quality Assurance (Month 7)\n5. Deployment and Documentation (Month 8)",
      expectedOutcomes: "1. Fully functional LMS with AI capabilities\n2. Improved student engagement and learning outcomes\n3. Reduced administrative burden for educators\n4. Scalable platform for future enhancements",
      teamMembers: "John Smith (Lead Developer), Jane Doe (UI/UX Designer), Mike Johnson (Data Scientist), Sarah Wilson (QA Engineer)",
      files: [
        { name: "proposal_document.pdf", size: "2.3 MB", type: "PDF", url: "#" },
        { name: "budget_breakdown.xlsx", size: "156 KB", type: "Excel", url: "#" },
        { name: "project_timeline.docx", size: "89 KB", type: "Word", url: "#" },
        { name: "technical_specifications.pdf", size: "1.8 MB", type: "PDF", url: "#" }
      ],
      comments: [
        {
          id: "1",
          author: "Dr. Sarah Johnson",
          date: "2024-01-16",
          comment: "The proposal looks comprehensive. I have a few questions about the AI recommendation algorithm. Could you provide more details about the machine learning models you plan to use?",
          type: "feedback"
        },
        {
          id: "2",
          author: "Committee Review",
          date: "2024-01-18",
          comment: "Budget allocation seems reasonable. Timeline appears realistic given the scope of work.",
          type: "feedback"
        }
      ]
    };

    setTimeout(() => {
      setProposal(mockProposal);
      setLoading(false);
    }, 1000);
  }, [id]);

  const getStatusIcon = (status: Proposal["status"]) => {
    switch (status) {
      case "pending":
        return <Clock size={20} className="text-yellow-600" />;
      case "approved":
        return <CheckCircle size={20} className="text-green-600" />;
      case "rejected":
        return <XCircle size={20} className="text-red-600" />;
      case "draft":
        return <FileText size={20} className="text-gray-600" />;
      default:
        return <Clock size={20} />;
    }
  };

  const getStatusColor = (status: Proposal["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      case "draft":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getCommentIcon = (type: string) => {
    switch (type) {
      case "approval":
        return <CheckCircle size={16} className="text-green-600" />;
      case "rejection":
        return <XCircle size={16} className="text-red-600" />;
      default:
        return <MessageSquare size={16} className="text-blue-600" />;
    }
  };

  if (loading) {
    return (
      <RoleRedirect allowedRoles={["student"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  if (!proposal) {
    return (
      <RoleRedirect allowedRoles={["student"]}>
        <DashboardLayout>
          <div className="text-center py-12">
            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Proposal not found
            </h3>
            <p className="text-gray-600 mb-6">
              The proposal you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/dashboard/student/proposals" className={styles.primaryButton}>
              <ArrowLeft size={20} />
              Back to Proposals
            </Link>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <div className="flex items-center gap-4">
              <Link 
                href="/dashboard/student/proposals"
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className={styles.title}>{proposal.title}</h1>
                <p className={styles.subtitle}>
                  Proposal Details and Status
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {proposal.status === "draft" && (
                <Link
                  href={`/dashboard/student/application?edit=${proposal.id}`}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors flex items-center"
                >
                  <Edit size={16} className="mr-2" />
                  Edit Proposal
                </Link>
              )}
              <div className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium border ${getStatusColor(proposal.status)}`}>
                {getStatusIcon(proposal.status)}
                <span className="ml-2 capitalize">{proposal.status}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Description</h2>
                <p className="text-gray-700 leading-relaxed">{proposal.description}</p>
              </div>

              {/* Objectives */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Objectives</h2>
                <div className="text-gray-700 whitespace-pre-line">{proposal.objectives}</div>
              </div>

              {/* Methodology */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Methodology</h2>
                <div className="text-gray-700 whitespace-pre-line">{proposal.methodology}</div>
              </div>

              {/* Expected Outcomes */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Expected Outcomes</h2>
                <div className="text-gray-700 whitespace-pre-line">{proposal.expectedOutcomes}</div>
              </div>

              {/* Team Members */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Team Members</h2>
                <p className="text-gray-700">{proposal.teamMembers}</p>
              </div>

              {/* Files */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Attached Files</h2>
                <div className="space-y-3">
                  {proposal.files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <FileText size={16} className="text-gray-500 mr-3" />
                        <div>
                          <div className="font-medium text-gray-900">{file.name}</div>
                          <div className="text-sm text-gray-500">{file.size} • {file.type}</div>
                        </div>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 flex items-center">
                        <Download size={16} className="mr-1" />
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Status Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Current Status</span>
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(proposal.status)}`}>
                      {getStatusIcon(proposal.status)}
                      <span className="ml-1 capitalize">{proposal.status}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Submitted</span>
                    <span className="text-sm font-medium">
                      {proposal.status === "draft" 
                        ? "Not submitted"
                        : new Date(proposal.submittedDate).toLocaleDateString()
                      }
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Last Modified</span>
                    <span className="text-sm font-medium">
                      {new Date(proposal.lastModified).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Project Details */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Details</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <User size={16} className="text-gray-500 mr-3" />
                    <div>
                      <div className="text-sm text-gray-500">Supervisor</div>
                      <div className="font-medium">{proposal.supervisor}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Building size={16} className="text-gray-500 mr-3" />
                    <div>
                      <div className="text-sm text-gray-500">Department</div>
                      <div className="font-medium">{proposal.department}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <DollarSign size={16} className="text-gray-500 mr-3" />
                    <div>
                      <div className="text-sm text-gray-500">Budget</div>
                      <div className="font-medium">{proposal.budget}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <ClockIcon size={16} className="text-gray-500 mr-3" />
                    <div>
                      <div className="text-sm text-gray-500">Timeline</div>
                      <div className="font-medium">{proposal.timeline}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comments */}
              {proposal.comments && proposal.comments.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments & Feedback</h3>
                  <div className="space-y-4">
                    {proposal.comments.map((comment) => (
                      <div key={comment.id} className="border-l-4 border-gray-200 pl-4">
                        <div className="flex items-center mb-2">
                          {getCommentIcon(comment.type)}
                          <span className="ml-2 font-medium text-gray-900">{comment.author}</span>
                          <span className="ml-auto text-sm text-gray-500">{new Date(comment.date).toLocaleDateString()}</span>
                        </div>
                        <p className="text-gray-700 text-sm">{comment.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
