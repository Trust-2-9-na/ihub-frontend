import React, { useState, useEffect } from "react";
import DashboardLayout from "../../../layouts/DashboardLayout";
import RoleRedirect from "../../../guards/RoleRedirect";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Download, 
  Calendar,
  User,
  Building
} from "lucide-react";
import Link from "next/link";
import styles from "../../../styles/pagesStyles/StudentDashboard.module.css";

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
  files: string[];
}

export default function ProposalsDashboard() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected" | "draft">("all");

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockProposals: Proposal[] = [
      {
        id: "1",
        title: "AI-Powered Learning Management System",
        description: "Developing an intelligent LMS with personalized learning paths and automated assessment",
        status: "pending",
        submittedDate: "2024-01-15",
        lastModified: "2024-01-15",
        supervisor: "Dr. Sarah Johnson",
        department: "Computer Science",
        budget: "$15,000",
        timeline: "8 months",
        files: ["proposal.pdf", "budget.xlsx", "timeline.docx"]
      },
      {
        id: "2",
        title: "Sustainable Energy Solutions",
        description: "Research on renewable energy integration in urban environments",
        status: "approved",
        submittedDate: "2024-01-10",
        lastModified: "2024-01-10",
        supervisor: "Prof. Michael Chen",
        department: "Engineering",
        budget: "$25,000",
        timeline: "12 months",
        files: ["proposal.pdf", "research_plan.docx"]
      },
      {
        id: "3",
        title: "Mobile Health Application",
        description: "Developing a mobile app for remote patient monitoring and health tracking",
        status: "rejected",
        submittedDate: "2023-12-20",
        lastModified: "2023-12-20",
        supervisor: "Dr. Emily Rodriguez",
        department: "Health Sciences",
        budget: "$8,000",
        timeline: "6 months",
        files: ["proposal.pdf", "mockups.pdf"]
      },
      {
        id: "4",
        title: "Blockchain Voting System",
        description: "Secure and transparent voting system using blockchain technology",
        status: "draft",
        submittedDate: "",
        lastModified: "2024-01-20",
        supervisor: "Dr. Alex Thompson",
        department: "Computer Science",
        budget: "$12,000",
        timeline: "10 months",
        files: ["draft_proposal.pdf"]
      }
    ];

    setTimeout(() => {
      setProposals(mockProposals);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusIcon = (status: Proposal["status"]) => {
    switch (status) {
      case "pending":
        return <Clock size={16} className="text-yellow-600" />;
      case "approved":
        return <CheckCircle size={16} className="text-green-600" />;
      case "rejected":
        return <XCircle size={16} className="text-red-600" />;
      case "draft":
        return <FileText size={16} className="text-gray-600" />;
      default:
        return <Clock size={16} />;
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

  const filteredProposals = proposals.filter(proposal => 
    filter === "all" || proposal.status === filter
  );

  const statusCounts = {
    all: proposals.length,
    pending: proposals.filter(p => p.status === "pending").length,
    approved: proposals.filter(p => p.status === "approved").length,
    rejected: proposals.filter(p => p.status === "rejected").length,
    draft: proposals.filter(p => p.status === "draft").length,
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

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>My Proposals</h1>
              <p className={styles.subtitle}>
                Manage and track your submitted project proposals
              </p>
            </div>
            <div className={styles.headerActions}>
              <Link href="/dashboard/student/application" className={styles.primaryButton}>
                <FileText size={20} />
                New Proposal
              </Link>
            </div>
          </div>

          {/* Status Filter */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {Object.entries(statusCounts).map(([status, count]) => (
                <button
                  key={status}
                  onClick={() => setFilter(status as typeof filter)}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    filter === status
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
                </button>
              ))}
            </div>
          </div>

          {/* Proposals Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProposals.map((proposal) => (
              <div key={proposal.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      {proposal.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {proposal.description}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center justify-between mb-4">
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(proposal.status)}`}>
                    {getStatusIcon(proposal.status)}
                    <span className="ml-1 capitalize">{proposal.status}</span>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <User size={14} className="mr-2" />
                    <span>{proposal.supervisor}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Building size={14} className="mr-2" />
                    <span>{proposal.department}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar size={14} className="mr-2" />
                    <span>
                      {proposal.status === "draft" 
                        ? `Modified: ${new Date(proposal.lastModified).toLocaleDateString()}`
                        : `Submitted: ${new Date(proposal.submittedDate).toLocaleDateString()}`
                      }
                    </span>
                  </div>
                </div>

                {/* Budget and Timeline */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <span className="text-gray-500">Budget:</span>
                    <div className="font-medium">{proposal.budget}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Timeline:</span>
                    <div className="font-medium">{proposal.timeline}</div>
                  </div>
                </div>

                {/* Files */}
                {proposal.files.length > 0 && (
                  <div className="mb-4">
                    <span className="text-sm text-gray-500">Files:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {proposal.files.map((file, index) => (
                        <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {file}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    href={`/dashboard/student/proposals/${proposal.id}`}
                    className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                  >
                    <Eye size={14} className="mr-1" />
                    View Details
                  </Link>
                  {proposal.status === "draft" && (
                    <Link
                      href={`/dashboard/student/application?edit=${proposal.id}`}
                      className="bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors flex items-center justify-center"
                    >
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredProposals.length === 0 && (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No proposals found
              </h3>
              <p className="text-gray-600 mb-6">
                {filter === "all" 
                  ? "You haven't submitted any proposals yet."
                  : `You don't have any ${filter} proposals.`
                }
              </p>
              <Link href="/dashboard/student/application" className={styles.primaryButton}>
                <FileText size={20} />
                Create Your First Proposal
              </Link>
            </div>
          )}
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
