export interface Proposal {
  id: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "draft";
  submittedDate: string;
  lastModified: string;
  supervisor: string;
  department: string;
}

export interface ProposalDetail extends Proposal {
  objectives?: string;
  methodology?: string;
  expectedOutcomes?: string;
  teamMembers?: string;
  files?: Array<{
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

export type ProposalStatus = Proposal["status"];
export type ProposalFilter = "all" | ProposalStatus;
