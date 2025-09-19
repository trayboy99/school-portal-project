"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  Settings,
  FileText,
  Upload,
  UserCheck,
  ClipboardList,
  BarChart3,
  MessageSquare,
  LogOut,
} from "lucide-react"

// Import all sections
import { StudentManagementSection } from "./sections/student-management-section"
import { TeacherManagementSection } from "./sections/teacher-management-section"
import { SubjectsManagementSection } from "./sections/subjects-management-section"
import { ClassesManagementSection } from "./sections/classes-management-section"
import { AcademicCalendarSection } from "./sections/academic-calendar-section"
import { ExamsManagementSection } from "./sections/exams-management-section"
import { UploadsManagementSection } from "./sections/uploads-management-section"
import { DepartmentsManagementSection } from "./sections/departments-management-section"
import { MarksManagementSection } from "./sections/marks-management-section"
import { ResultsManagementSection } from "./sections/results-management-section"
import { CommentsManagementSection } from "./sections/comments-management-section"
import { SettingsSection } from "./sections/settings-section"

interface AdminData {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: string
}

interface AdminDashboardProps {
  adminData?: AdminData
}

export function AdminDashboard({ adminData }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [currentAdminData, setCurrentAdminData] = useState<AdminData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // If adminData is provided as prop, use it
    if (adminData) {
      setCurrentAdminData(adminData)
      setLoading(false)
      return
    }

    // Otherwise, try to get user data from localStorage
    try {
      const userData = localStorage.getItem("user")
      if (userData) {
        const parsedData = JSON.parse(userData)
        setCurrentAdminData(parsedData)
      } else {
        // Redirect to login if no user data found
        window.location.href = "/"
      }
    } catch (error) {
      console.error("Error parsing user data:", error)
      window.location.href = "/"
    } finally {
      setLoading(false)
    }
  }, [adminData])

  const handleLogout = () => {
    localStorage.removeItem("user")
    window.location.href = "/"
  }

  const menuItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "students", label: "Students", icon: Users },
    { id: "teachers", label: "Teachers", icon: UserCheck },
    { id: "subjects", label: "Subjects", icon: BookOpen },
    { id: "classes", label: "Classes", icon: GraduationCap },
    { id: "departments", label: "Departments", icon: Settings },
    { id: "academic", label: "Academic Calendar", icon: Calendar },
    { id: "exams", label: "Exams", icon: FileText },
    { id: "marks", label: "Marks Entry", icon: ClipboardList },
    { id: "results", label: "Results", icon: BarChart3 },
    { id: "comments", label: "Comments", icon: MessageSquare },
    { id: "uploads", label: "Uploads", icon: Upload },
    { id: "settings", label: "Settings", icon: Settings },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "students":
        return <StudentManagementSection />
      case "teachers":
        return <TeacherManagementSection />
      case "subjects":
        return <SubjectsManagementSection />
      case "classes":
        return <ClassesManagementSection />
      case "departments":
        return <DepartmentsManagementSection />
      case "academic":
        return <AcademicCalendarSection />
      case "exams":
        return <ExamsManagementSection />
      case "marks":
        return <MarksManagementSection />
      case "results":
        return <ResultsManagementSection />
      case "comments":
        return <CommentsManagementSection />
      case "uploads":
        return <UploadsManagementSection />
      case "settings":
        return <SettingsSection />
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">+20.1% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">89</div>
                <p className="text-xs text-muted-foreground">+5.2% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Classes</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">+2 new classes</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Subjects</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">15</div>
                <p className="text-xs text-muted-foreground">All subjects active</p>
              </CardContent>
            </Card>
          </div>
        )
    }
  }

  // Show loading state while fetching user data
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Show error state if no admin data is available
  if (!currentAdminData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">Unable to load admin data. Please log in again.</p>
          <Button onClick={() => (window.location.href = "/")}>Go to Login</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <img src="/images/westminster-logo.png" alt="Westminster College" className="h-10 w-10 object-contain" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600 hidden sm:block">Westminster College Management System</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 hidden sm:inline-flex">
                {currentAdminData.role || "Admin"}
              </Badge>
              <div className="text-right hidden md:block">
                <p className="text-sm font-medium text-gray-900">
                  {currentAdminData.first_name || "Admin"} {currentAdminData.last_name || "User"}
                </p>
                <p className="text-xs text-gray-600">{currentAdminData.email || "admin@school.com"}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Fixed Layout */}
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar - Fixed width and height */}
        <div className="w-64 bg-white border-r shadow-sm flex-shrink-0">
          <nav className="p-4 space-y-2 h-full overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <Button
                  key={item.id}
                  variant={activeTab === item.id ? "default" : "ghost"}
                  onClick={() => setActiveTab(item.id)}
                  className="w-full justify-start text-left"
                  size="sm"
                >
                  <Icon className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Button>
              )
            })}
          </nav>
        </div>

        {/* Content Area - Takes remaining space */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">{renderContent()}</div>
        </div>
      </div>
    </div>
  )
}
