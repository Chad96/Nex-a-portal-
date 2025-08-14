import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";
import { ArrowRight, Clock, DollarSign } from "lucide-react";

const statusColors = {
  proposal: "bg-blue-100 text-blue-800",
  active: "bg-green-100 text-green-800", 
  completed: "bg-emerald-100 text-emerald-800",
  on_hold: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
  sent: "bg-blue-100 text-blue-800",
  paid: "bg-green-100 text-green-800",
  overdue: "bg-red-100 text-red-800"
};

export default function RecentActivity({ projects, invoices, userRole }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/80 shadow-lg">
      <CardHeader className="border-b border-slate-100">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-bold text-slate-900">Recent Activity</CardTitle>
          <Link to={createPageUrl("Projects")}>
            <Button variant="ghost" className="text-slate-600 hover:text-slate-900">
              View All
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {projects.slice(0, 5).map((project) => (
            <div key={project.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="flex-1">
                <h4 className="font-semibold text-slate-900 mb-1">{project.title}</h4>
                <div className="flex items-center gap-3 text-sm text-slate-500">
                  <span>{project.client_name}</span>
                  <span>•</span>
                  <span className="capitalize">{project.project_type?.replace('_', ' ')}</span>
                  {project.total_hours > 0 && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {project.total_hours}h
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {userRole !== "client" && project.total_fee && (
                  <span className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    <DollarSign className="w-3 h-3" />
                    {project.total_fee.toLocaleString()}
                  </span>
                )}
                <Badge className={statusColors[project.status] || "bg-gray-100 text-gray-800"}>
                  {project.status?.replace('_', ' ')}
                </Badge>
              </div>
            </div>
          ))}
          
          {projects.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <p>No projects yet</p>
              {userRole !== "client" && (
                <Link to={createPageUrl("Proposals")}>
                  <Button variant="outline" className="mt-4">
                    Create your first proposal
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}