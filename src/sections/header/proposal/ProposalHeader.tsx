import React from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';


interface ProposalHeaderProps {
  title: string;
  subtitle: string;
  showNewButton?: boolean;
}

export default function ProposalHeader({ 
  title, 
  subtitle, 
  showNewButton = true 
}: ProposalHeaderProps) {
  return (
    <div className="">
      <div>
        <h1 className="">{title}</h1>
        <p className="">{subtitle}</p>
      </div>
      {showNewButton && (
        <div className="">
          <Link href="/dashboard/student/application" className="">
            <FileText size={20} />
            New Proposal
          </Link>
        </div>
      )}
    </div>
  );
}
