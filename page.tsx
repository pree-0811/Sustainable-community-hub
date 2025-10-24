"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { DashboardLayout } from "@/components/dashboard-layout"
import { WasteIssueForm } from "@/components/waste-issue-form"
import { WasteIssueCard } from "@/components/waste-issue-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/use-auth"
import { Trash2, Plus, Search, AlertTriangle } from "lucide-react"

interface WasteIssue {
  id: string
  title: string
  category: string
  priority: string
  description: string
  location: string
  contactInfo: string
  imageUrl: string
  status: "open" | "in-progress" | "resolved" | "closed"
  reporterName: string
  createdAt: string
  updatedAt: string
  assignedTo: string | null
  comments: Array<{
    id: string
    author: string
    message: string
    timestamp: string
  }>
}

export default function WasteManagementPage() {
  const { user } = useAuth()
  const [issues, setIssues] = useState<WasteIssue[]>([])
  const [showForm, setShowForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    // Load issues from localStorage
    const savedIssues = JSON.parse(localStorage.getItem("wasteIssues") || "[]")
    setIssues(savedIssues)
  }, [])

  const handleIssueSubmit = (newIssue: WasteIssue) => {
    setIssues((prev) => [newIssue, ...prev])
    setShowForm(false)
  }

  const handleStatusUpdate = (issueId: string, newStatus: string) => {
    const updatedIssues = issues.map((issue) =>
      issue.id === issueId
        ? {
            ...issue,
            status: newStatus as WasteIssue["status"],
            updatedAt: new Date().toISOString(),
          }
        : issue,
    )
    setIssues(updatedIssues)
    localStorage.setItem("wasteIssues", JSON.stringify(updatedIssues))
  }

  const handleAssignIssue = (issueId: string, assignee: string) => {
    const updatedIssues = issues.map((issue) =>
      issue.id === issueId
        ? {
            ...issue,
            assignedTo: assignee || null,
            updatedAt: new Date().toISOString(),
          }
        : issue,
    )
    setIssues(updatedIssues)
    localStorage.setItem("wasteIssues", JSON.stringify(updatedIssues))
  }

  const handleAddComment = (issueId: string, commentText: string) => {
    const newComment = {
      id: Date.now().toString(),
      author: user?.email || "Current User",
      message: commentText,
      timestamp: new Date().toISOString(),
    }

    const updatedIssues = issues.map((issue) =>
      issue.id === issueId
        ? {
            ...issue,
            comments: [...issue.comments, newComment],
            updatedAt: new Date().toISOString(),
          }
        : issue,
    )
    setIssues(updatedIssues)
    localStorage.setItem("wasteIssues", JSON.stringify(updatedIssues))
  }

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter
    const matchesPriority = priorityFilter === "all" || issue.priority === priorityFilter
    const matchesStatus = statusFilter === "all" || issue.status === statusFilter
    return matchesSearch && matchesCategory && matchesPriority && matchesStatus
  })

  const openIssues = filteredIssues.filter((i) => i.status === "open")
  const inProgressIssues = filteredIssues.filter((i) => i.status === "in-progress")
  const resolvedIssues = filteredIssues.filter((i) => i.status === "resolved")
  const closedIssues = filteredIssues.filter((i) => i.status === "closed")

  const criticalIssues = issues.filter((i) => i.priority === "critical" && i.status !== "resolved")
  const highPriorityIssues = issues.filter((i) => i.priority === "high" && i.status !== "resolved")

  return (
    <AuthGuard>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-balance">Waste Management</h2>
              <p className="text-muted-foreground text-pretty">
                Report and track waste-related issues to maintain a clean and sustainable community
              </p>
            </div>
            <Button onClick={() => setShowForm(!showForm)}>
              <Plus className="h-4 w-4 mr-2" />
              {showForm ? "Cancel" : "Report Issue"}
            </Button>
          </div>

          {/* Issue Form */}
          {showForm && <WasteIssueForm onSubmit={handleIssueSubmit} onCancel={() => setShowForm(false)} />}

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Open Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{openIssues.length}</div>
                <p className="text-xs text-muted-foreground">Awaiting action</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{inProgressIssues.length}</div>
                <p className="text-xs text-muted-foreground">Being addressed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{resolvedIssues.length}</div>
                <p className="text-xs text-muted-foreground">Successfully fixed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{criticalIssues.length}</div>
                <p className="text-xs text-muted-foreground">Need immediate attention</p>
              </CardContent>
            </Card>
          </div>

          {/* Priority Alerts */}
          {(criticalIssues.length > 0 || highPriorityIssues.length > 0) && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-orange-800">
                  <AlertTriangle className="h-5 w-5" />
                  <span>Priority Alerts</span>
                </CardTitle>
                <CardDescription className="text-orange-700">
                  Issues requiring immediate attention from authorities and cleanup teams
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {criticalIssues.length > 0 && (
                    <div className="flex items-center justify-between p-2 bg-red-100 border border-red-200 rounded">
                      <span className="text-red-800">
                        <strong>{criticalIssues.length} Critical Issues</strong> - Health hazards requiring immediate
                        action
                      </span>
                      <Button size="sm" variant="destructive">
                        View Critical
                      </Button>
                    </div>
                  )}
                  {highPriorityIssues.length > 0 && (
                    <div className="flex items-center justify-between p-2 bg-orange-100 border border-orange-200 rounded">
                      <span className="text-orange-800">
                        <strong>{highPriorityIssues.length} High Priority Issues</strong> - Urgent waste management
                        problems
                      </span>
                      <Button size="sm" variant="outline" className="bg-transparent">
                        View High Priority
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Search and Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="h-5 w-5" />
                <span>Search & Filter Issues</span>
              </CardTitle>
              <CardDescription>Find specific waste management issues by location, type, or status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search by title, description, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="overflowing-bins">Overflowing Bins</SelectItem>
                    <SelectItem value="illegal-dumping">Illegal Dumping</SelectItem>
                    <SelectItem value="missed-collection">Missed Collection</SelectItem>
                    <SelectItem value="damaged-bins">Damaged Bins</SelectItem>
                    <SelectItem value="recycling-issues">Recycling Issues</SelectItem>
                    <SelectItem value="composting-request">Composting Request</SelectItem>
                    <SelectItem value="hazardous-waste">Hazardous Waste</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Issues Tabs */}
          <Tabs defaultValue="open" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="open">Open ({openIssues.length})</TabsTrigger>
              <TabsTrigger value="in-progress">In Progress ({inProgressIssues.length})</TabsTrigger>
              <TabsTrigger value="resolved">Resolved ({resolvedIssues.length})</TabsTrigger>
              <TabsTrigger value="closed">Closed ({closedIssues.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="open" className="space-y-4">
              {openIssues.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Trash2 className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No open issues</h3>
                    <p className="text-muted-foreground text-center">
                      Great! No waste management issues currently reported.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {openIssues.map((issue) => (
                    <WasteIssueCard
                      key={issue.id}
                      issue={issue}
                      onStatusUpdate={handleStatusUpdate}
                      onAssign={handleAssignIssue}
                      onAddComment={handleAddComment}
                      userRole={user?.role}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="in-progress" className="space-y-4">
              <div className="grid grid-cols-1 gap-6">
                {inProgressIssues.map((issue) => (
                  <WasteIssueCard
                    key={issue.id}
                    issue={issue}
                    onStatusUpdate={handleStatusUpdate}
                    onAssign={handleAssignIssue}
                    onAddComment={handleAddComment}
                    userRole={user?.role}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="resolved" className="space-y-4">
              <div className="grid grid-cols-1 gap-6">
                {resolvedIssues.map((issue) => (
                  <WasteIssueCard
                    key={issue.id}
                    issue={issue}
                    onStatusUpdate={handleStatusUpdate}
                    onAssign={handleAssignIssue}
                    onAddComment={handleAddComment}
                    userRole={user?.role}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="closed" className="space-y-4">
              <div className="grid grid-cols-1 gap-6">
                {closedIssues.map((issue) => (
                  <WasteIssueCard key={issue.id} issue={issue} showActions={false} userRole={user?.role} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </AuthGuard>
  )
}
