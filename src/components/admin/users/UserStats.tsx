import React from "react";
import { Users, GraduationCap, UserCheck, Building } from "lucide-react";
import { UserStats as UserStatsType } from "../../../types/user";

interface UserStatsProps {
  stats: UserStatsType;
}

export default function UserStats({ stats }: UserStatsProps) {
  const statCards = [
    {
      title: "Total Users",
      value: stats.total,
      icon: <Users size={24} className="text-blue-600" />,
      color: "text-gray-900"
    },
    {
      title: "Students",
      value: stats.students,
      icon: <GraduationCap size={24} className="text-blue-600" />,
      color: "text-blue-600"
    },
    {
      title: "Mentors",
      value: stats.mentors,
      icon: <UserCheck size={24} className="text-green-600" />,
      color: "text-green-600"
    },
    {
      title: "Supervisors",
      value: stats.supervisors,
      icon: <Building size={24} className="text-purple-600" />,
      color: "text-purple-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card, index) => (
        <div key={index} className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            </div>
            <div className="opacity-60">
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
