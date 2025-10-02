import React, { useState, useEffect } from "react";
import DashboardLayout from "../../../src/layouts/DashboardLayout";
import RoleRedirect from "../../../src/guards/RoleRedirect";
import { Proposal, ProposalFilter as ProposalFilterType } from "../../../src/types/proposal";
import ProposalHeader from "../../../src/components/proposals/ProposalHeader";
import ProposalFilter from "../../../src/components/proposals/ProposalFilter";
import ProposalGrid from "../../../src/components/proposals/ProposalGrid";
import ProposalEmptyState from "../../../src/components/proposals/ProposalEmptyState";
import LoadingSpinner from "../../../src/components/common/LoadingSpinner";
import styles from "../../../src/styles/pagesStyles/StudentDashboard.module.css";

export default function ProposalsDashboard() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ProposalFilterType>("all");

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
        department: "Computer Science"
      },
      {
        id: "2",
        title: "Sustainable Energy Solutions",
        description: "Research on renewable energy integration in urban environments",
        status: "approved",
        submittedDate: "2024-01-10",
        lastModified: "2024-01-10",
        supervisor: "Prof. Michael Chen",
        department: "Engineering"
      },
      {
        id: "3",
        title: "Mobile Health Application",
        description: "Developing a mobile app for remote patient monitoring and health tracking",
        status: "rejected",
        submittedDate: "2023-12-20",
        lastModified: "2023-12-20",
        supervisor: "Dr. Emily Rodriguez",
        department: "Health Sciences"
      },
      {
        id: "4",
        title: "Blockchain Voting System",
        description: "Secure and transparent voting system using blockchain technology",
        status: "draft",
        submittedDate: "",
        lastModified: "2024-01-20",
        supervisor: "Dr. Alex Thompson",
        department: "Computer Science"
      }
    ];

    setTimeout(() => {
      setProposals(mockProposals);
      setLoading(false);
    }, 1000);
  }, []);


  const filteredProposals = proposals.filter(proposal => 
    filter === "all" || proposal.status === filter
  );

  const statusCounts: Record<ProposalFilterType, number> = {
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
          <LoadingSpinner size="lg" className="min-h-screen" />
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className={styles.container}>
          <ProposalHeader 
            title="My Proposals"
            subtitle="Manage and track your submitted project proposals"
          />

          <ProposalFilter 
            currentFilter={filter}
            onFilterChange={setFilter}
            statusCounts={statusCounts}
          />

          {filteredProposals.length > 0 ? (
            <ProposalGrid proposals={filteredProposals} />
          ) : (
            <ProposalEmptyState filter={filter} />
          )}
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
