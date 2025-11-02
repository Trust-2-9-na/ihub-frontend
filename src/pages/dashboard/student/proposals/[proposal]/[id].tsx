import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../../guards/RoleRedirect';
import { FileText, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Buttons } from '../../../../../components/buttons';
import { ProposalDetail } from "../../../../../types/proposal.js";
import ProposalDetailHeader from "../../../../../sections/header/proposal/ProposalDetailHeader";
import ProposalDetailCard from "../../../../../components/cards/proposal/ProposalDetailCard";
import ProposalStatusCard from "../../../../../components/cards/proposal/ProposalStatusCard";
import ProposalInfoCard from "../../../../../components/cards/proposal/ProposalInfoCard";
import ProposalCommentsCard from "../../../../../components/cards/proposal/ProposalCommentsCard";
import ProposalFilesCard from "../../../../../components/cards/proposal/ProposalFilesCard";
import LoadingSpinner from "../../../../../components/common/LoadingSpinner";

export default function ProposalDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [proposal, setProposal] = useState<ProposalDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data - replace with actual API call
  useEffect(() => {
    if (!id) return;

    const mockProposal: ProposalDetail = {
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


  if (loading) {
    return (
      <RoleRedirect allowedRoles={["student"]}>
        <DashboardLayout>
          <LoadingSpinner size="lg" className="min-h-screen" />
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
            <Buttons
              onClick={() => window.location.href = '/dashboard/student/proposals'}
              variant="contained"
              color="primary"
              size="medium"
            >
              <ArrowLeft size={20} />
              <span>Back to Proposals</span>
            </Buttons>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50 p-6">
          <ProposalDetailHeader proposal={proposal} />

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <ProposalDetailCard title="Project Description">
                <p className="text-gray-700 leading-relaxed">{proposal.description}</p>
              </ProposalDetailCard>

              {proposal.objectives && (
                <ProposalDetailCard title="Objectives">
                  <div className="text-gray-700 whitespace-pre-line">{proposal.objectives}</div>
                </ProposalDetailCard>
              )}

              {proposal.methodology && (
                <ProposalDetailCard title="Methodology">
                  <div className="text-gray-700 whitespace-pre-line">{proposal.methodology}</div>
                </ProposalDetailCard>
              )}

              {proposal.expectedOutcomes && (
                <ProposalDetailCard title="Expected Outcomes">
                  <div className="text-gray-700 whitespace-pre-line">{proposal.expectedOutcomes}</div>
                </ProposalDetailCard>
              )}

              {proposal.teamMembers && (
                <ProposalDetailCard title="Team Members">
                  <p className="text-gray-700">{proposal.teamMembers}</p>
                </ProposalDetailCard>
              )}

              <ProposalFilesCard proposal={proposal} />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <ProposalStatusCard proposal={proposal} />
              <ProposalInfoCard proposal={proposal} />
              <ProposalCommentsCard proposal={proposal} />
            </div>
          </div>
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
