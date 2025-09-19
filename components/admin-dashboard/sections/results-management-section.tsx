"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import {
  Eye,
  FileText,
  GraduationCap,
  Calendar,
  User,
  Hash,
  BookOpen,
  Download,
  Printer,
  History,
  MessageSquare,
} from "lucide-react"

interface Class {
  id: number
  class_name: string
  section: string
  category: string
}

interface Exam {
  id: number
  name: string
  academic_year_id: number
  academic_term_id: number
}

interface Student {
  id: number
  first_name: string
  middle_name?: string
  surname: string
  reg_number: string
  class_id: number
  class_name: string
}

interface Score {
  id: number
  student_id: number
  student_name: string
  reg_number: string
  subject_name: string
  class_name: string
  ca1_score: number
  ca2_score: number
  exam_score: number
  total_score: number
  percentage: number
  grade: string
  remarks?: string
  remark?: string
}

interface Comment {
  id: number
  student_id: number
  class_teacher_comment?: string
  principal_comment?: string
}

interface AcademicYear {
  id: number
  year_name: string
  start_date: string
  end_date: string
  is_current: boolean
}

interface AcademicTerm {
  id: number
  term_name: string
  academic_year_id: number
  start_date: string
  end_date: string
  is_current: boolean
}

interface AcademicInfo {
  academic_year_id: number
  academic_term_id: number
  year_name: string
  term_name: string
}

export function ResultsManagementSection() {
  const [classes, setClasses] = useState<Class[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [academicTerms, setAcademicTerms] = useState<AcademicTerm[]>([])
  const [filteredTerms, setFilteredTerms] = useState<AcademicTerm[]>([])
  const [filteredExams, setFilteredExams] = useState<Exam[]>([])
  const [academicInfo, setAcademicInfo] = useState<AcademicInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedClass, setSelectedClass] = useState("")
  const [selectedExam, setSelectedExam] = useState("")
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("")
  const [selectedAcademicTerm, setSelectedAcademicTerm] = useState("")
  const [useCurrentSession, setUseCurrentSession] = useState(true)
  const [studentResults, setStudentResults] = useState<Score[]>([])
  const [studentComments, setStudentComments] = useState<Comment[]>([])
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [selectedScoreType, setSelectedScoreType] = useState<"midterm" | "terminal">("midterm")
  const [showResultDialog, setShowResultDialog] = useState(false)

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    if (selectedAcademicYear) {
      // Filter terms based on selected academic year
      const filtered = academicTerms.filter((term) => term.academic_year_id.toString() === selectedAcademicYear)
      setFilteredTerms(filtered)
      setSelectedAcademicTerm("") // Reset term selection
    } else {
      setFilteredTerms([])
    }
  }, [selectedAcademicYear, academicTerms])

  useEffect(() => {
    if (selectedAcademicYear && selectedAcademicTerm) {
      // Filter exams based on selected academic year and term
      const filtered = exams.filter(
        (exam) =>
          exam.academic_year_id.toString() === selectedAcademicYear &&
          exam.academic_term_id.toString() === selectedAcademicTerm,
      )
      setFilteredExams(filtered)
      setSelectedExam("") // Reset exam selection
    } else {
      setFilteredExams([])
    }
  }, [selectedAcademicYear, selectedAcademicTerm, exams])

  const fetchInitialData = async () => {
    try {
      console.log("Fetching initial data...")

      const [classesRes, examsRes, academicRes, yearsRes, termsRes] = await Promise.all([
        fetch("/api/admin/classes"),
        fetch("/api/admin/exams"),
        fetch("/api/admin/current-academic-info"),
        fetch("/api/admin/academic-years"),
        fetch("/api/admin/academic-terms"),
      ])

      if (classesRes.ok) {
        const classesData = await classesRes.json()
        if (Array.isArray(classesData)) {
          const mappedClasses = classesData.map((cls) => ({
            id: cls.id,
            class_name: cls.class_name,
            section: cls.section,
            category: cls.category,
          }))
          setClasses(mappedClasses)
        }
      }

      if (examsRes.ok) {
        const examsData = await examsRes.json()
        if (Array.isArray(examsData)) {
          setExams(examsData)
        }
      }

      if (academicRes.ok) {
        const academicData = await academicRes.json()
        if (academicData.success && academicData.academic_info) {
          setAcademicInfo(academicData.academic_info)
          // Set current session as default
          setSelectedAcademicYear(academicData.academic_info.academic_year_id.toString())
          setSelectedAcademicTerm(academicData.academic_info.academic_term_id.toString())
        }
      }

      if (yearsRes.ok) {
        const yearsData = await yearsRes.json()
        if (Array.isArray(yearsData)) {
          setAcademicYears(yearsData)
        }
      }

      if (termsRes.ok) {
        const termsData = await termsRes.json()
        if (Array.isArray(termsData)) {
          setAcademicTerms(termsData)
        }
      }
    } catch (error) {
      console.error("Error fetching initial data:", error)
    }
  }

  const handleSessionToggle = (checked: boolean) => {
    setUseCurrentSession(checked)
    if (checked && academicInfo) {
      // Reset to current session
      setSelectedAcademicYear(academicInfo?.academic_year_id.toString())
      setSelectedAcademicTerm(academicInfo?.academic_term_id.toString())
    } else {
      // Clear selections for manual selection
      setSelectedAcademicYear("")
      setSelectedAcademicTerm("")
      setSelectedExam("")
    }
  }

  const handleQuerySubmit = async () => {
    if (!selectedClass || !selectedExam) {
      alert("Please select both class and exam")
      return
    }

    if (!useCurrentSession && (!selectedAcademicYear || !selectedAcademicTerm)) {
      alert("Please select academic year and term")
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/marks/students-by-class?classId=${selectedClass}`)

      if (response.ok) {
        const studentsData = await response.json()
        if (Array.isArray(studentsData)) {
          setStudents(studentsData)
        } else {
          setStudents([])
        }
      } else {
        setStudents([])
      }
    } catch (error) {
      console.error("Error fetching students:", error)
      setStudents([])
    } finally {
      setLoading(false)
    }
  }

  const handleViewResults = async (student: Student, scoreType: "midterm" | "terminal") => {
    setLoading(true)
    setSelectedStudent(student)
    setSelectedScoreType(scoreType)

    try {
      // Use selected academic session or current session
      const yearId = useCurrentSession ? academicInfo?.academic_year_id : Number.parseInt(selectedAcademicYear)
      const termId = useCurrentSession ? academicInfo?.academic_term_id : Number.parseInt(selectedAcademicTerm)

      console.log("Fetching results with params:", {
        studentId: student.id,
        examId: selectedExam,
        academicYearId: yearId,
        academicTermId: termId,
        scoreType,
      })

      // Fetch student results using the correct parameter names
      const resultsResponse = await fetch(
        `/api/admin/marks/${scoreType}?studentId=${student.id}&exam_id=${selectedExam}&academic_year=${yearId}&academic_term=${termId}`,
      )

      console.log("Results response status:", resultsResponse.status)

      if (resultsResponse.ok) {
        // Normalize results payload (accept either array or { data: [...] })
        const resultsPayload = await resultsResponse.json()
        console.log("Results payload:", resultsPayload)

        let resultsArray: Score[] = []
        if (Array.isArray(resultsPayload)) {
          resultsArray = resultsPayload
        } else if (resultsPayload && Array.isArray((resultsPayload as any).data)) {
          resultsArray = (resultsPayload as any).data
        } else {
          resultsArray = []
        }

        setStudentResults(resultsArray)

        // Fetch student comments using the fixed API
        const commentsResponse = await fetch(
          `/api/admin/comments?studentId=${student.id}&examId=${selectedExam}&academicYearId=${yearId}&academicTermId=${termId}`,
        )

        if (commentsResponse.ok) {
          // Normalize comments payload (accept either array, { data: [...] }, or single comment object)
          const commentsPayload = await commentsResponse.json()
          console.log("Comments payload:", commentsPayload)

          let commentsArray: Comment[] = []
          if (Array.isArray(commentsPayload)) {
            commentsArray = commentsPayload
          } else if (commentsPayload && Array.isArray((commentsPayload as any).data)) {
            commentsArray = (commentsPayload as any).data
          } else if (commentsPayload && typeof commentsPayload === "object" && "student_id" in commentsPayload) {
            // single comment object returned
            commentsArray = [commentsPayload as Comment]
          } else {
            commentsArray = []
          }

          const studentComment = commentsArray.find((comment) => comment.student_id === student.id)
          setStudentComments(studentComment ? [studentComment] : [])
        } else {
          console.error("Failed to fetch comments:", commentsResponse.status)
          setStudentComments([])
        }

        setShowResultDialog(true)
      } else {
        const errorData = await resultsResponse.json()
        console.error("Failed to fetch results:", resultsResponse.status, errorData)
        alert(
          `No ${scoreType} results found for this student in the selected session. Error: ${errorData.error || "Unknown error"}`,
        )
      }
    } catch (error) {
      console.error("Error fetching student results:", error)
      alert("Error fetching student results")
    } finally {
      setLoading(false)
    }
  }

  const calculateTotalMarks = () => {
    return studentResults.reduce((sum, score) => sum + score.total_score, 0)
  }

  const calculateAveragePercentage = () => {
    if (studentResults.length === 0) return 0
    const totalPercentage = studentResults.reduce((sum, score) => sum + score.percentage, 0)
    return Math.round(totalPercentage / studentResults.length)
  }

  const getOverallGrade = (percentage: number) => {
    if (percentage >= 90) return "A"
    if (percentage >= 80) return "B"
    if (percentage >= 70) return "C"
    if (percentage >= 60) return "D"
    if (percentage >= 50) return "E"
    return "F"
  }

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A":
        return "bg-green-100 text-green-800 border-green-200"
      case "B":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "C":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "D":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "E":
        return "bg-red-100 text-red-800 border-red-200"
      case "F":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    if (studentResults.length === 0) return

    const headers = ["Subject", "CA1", "CA2", "Exam", "Total", "Percentage", "Grade", "Remarks"]
    const csvContent = [
      headers.join(","),
      ...studentResults.map((score) =>
        [
          score.subject_name,
          score.ca1_score,
          score.ca2_score,
          score.exam_score,
          score.total_score,
          score.percentage,
          score.grade,
          score.remarks || score.remark || "",
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${selectedStudent?.reg_number}_${selectedScoreType}_results.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getCurrentSessionInfo = () => {
    if (useCurrentSession && academicInfo) {
      return {
        year_name: academicInfo.year_name,
        term_name: academicInfo.term_name,
      }
    } else {
      const selectedYear = academicYears.find((y) => y.id.toString() === selectedAcademicYear)
      const selectedTerm = academicTerms.find((t) => t.id.toString() === selectedAcademicTerm)
      return {
        year_name: selectedYear?.year_name || "",
        term_name: selectedTerm?.term_name || "",
      }
    }
  }

  const getStudentComment = () => {
    return studentComments.length > 0 ? studentComments[0] : null
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Results Management</h2>
        <p className="text-muted-foreground">Query and view student examination results for any academic session</p>
      </div>

      {/* Query Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Query Student Results
          </CardTitle>
          <CardDescription>Select academic session, class and exam to fetch student results</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Academic Session Toggle */}
          <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-lg">
            <Switch id="current-session" checked={useCurrentSession} onCheckedChange={handleSessionToggle} />
            <div className="flex-1">
              <Label htmlFor="current-session" className="text-base font-medium">
                Use Current Academic Session
              </Label>
              <p className="text-sm text-muted-foreground">
                {useCurrentSession
                  ? `Currently viewing: ${academicInfo?.year_name} - ${academicInfo?.term_name}`
                  : "Select a previous academic year and term to view historical results"}
              </p>
            </div>
          </div>

          {/* Academic Session Selection (only shown when not using current session) */}
          {!useCurrentSession && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border-2 border-dashed border-orange-200 rounded-lg bg-orange-50">
              <div className="space-y-2">
                <Label htmlFor="academic-year" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Academic Year
                </Label>
                <Select value={selectedAcademicYear} onValueChange={setSelectedAcademicYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select academic year" />
                  </SelectTrigger>
                  <SelectContent>
                    {academicYears.map((year) => (
                      <SelectItem key={year.id} value={year.id.toString()}>
                        {year.year_name} {year.is_current && "(Current)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="academic-term" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Academic Term
                </Label>
                <Select
                  value={selectedAcademicTerm}
                  onValueChange={setSelectedAcademicTerm}
                  disabled={!selectedAcademicYear}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select academic term" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredTerms.map((term) => (
                      <SelectItem key={term.id} value={term.id.toString()}>
                        {term.term_name} {term.is_current && "(Current)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Main Query Fields */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="class">Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id.toString()}>
                      {cls.class_name} {cls.section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam">Exam</Label>
              <Select
                value={selectedExam}
                onValueChange={setSelectedExam}
                disabled={!useCurrentSession && (!selectedAcademicYear || !selectedAcademicTerm)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select exam" />
                </SelectTrigger>
                <SelectContent>
                  {(useCurrentSession ? exams : filteredExams).map((exam) => (
                    <SelectItem key={exam.id} value={exam.id.toString()}>
                      {exam.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label>&nbsp;</Label>
              <Button onClick={handleQuerySubmit} disabled={loading} className="w-full">
                {loading ? "Loading..." : "Query Results"}
              </Button>
            </div>
          </div>

          {/* Current Session Info */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground bg-gray-50 p-3 rounded-lg">
            <Calendar className="w-4 h-4" />
            <span>Viewing Results For:</span>
            <span className="font-semibold text-blue-600">
              {getCurrentSessionInfo().year_name} - {getCurrentSessionInfo().term_name}
            </span>
            {!useCurrentSession && <span className="text-orange-600 font-medium">(Historical Data)</span>}
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      {students.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Students in Selected Class ({students.length})</CardTitle>
            <CardDescription>Click "Midterm" or "Terminal" to view individual student results</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reg Number</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.reg_number}</TableCell>
                    <TableCell>
                      {`${student.first_name} ${student.middle_name || ""} ${student.surname}`.trim()}
                    </TableCell>
                    <TableCell>{student.class_name}</TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewResults(student, "midterm")}
                          disabled={loading}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Midterm
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewResults(student, "terminal")}
                          disabled={loading}
                          className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Terminal
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Results Dialog - Report Card */}
      <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
        <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto print:max-w-none print:max-h-none">
          <DialogHeader className="print:hidden">
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Student Report Card
              {!useCurrentSession && (
                <span className="text-sm bg-orange-100 text-orange-800 px-2 py-1 rounded-full">Historical Data</span>
              )}
            </DialogTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Download CSV
              </Button>
            </div>
          </DialogHeader>

          {selectedStudent && (
            <div className="space-y-6 print:space-y-4">
              {/* School Header */}
              <div className="text-center space-y-3 border-b-2 border-blue-900 pb-6 print:pb-4">
                <div className="flex items-center justify-center gap-4">
                  <img
                    src="/images/westminster-logo.png"
                    alt="Westminster College Logo"
                    className="w-16 h-16 print:w-12 print:h-12"
                  />
                  <div>
                    <h1 className="text-3xl font-bold text-blue-900 print:text-2xl">WESTMINSTER COLLEGE</h1>
                    <p className="text-lg text-blue-700 print:text-base">Excellence in Education</p>
                  </div>
                  <img
                    src="/images/westminster-logo.png"
                    alt="Westminster College Logo"
                    className="w-16 h-16 print:w-12 print:h-12"
                  />
                </div>
                <div className="bg-blue-50 py-3 px-6 rounded-lg print:bg-transparent print:py-2">
                  <h2 className="text-xl font-bold text-blue-900 print:text-lg">
                    {selectedScoreType === "midterm" ? "MIDTERM" : "TERMINAL"} EXAMINATION REPORT CARD
                  </h2>
                  <p className="text-blue-700 print:text-sm">
                    {getCurrentSessionInfo().year_name} Academic Session - {getCurrentSessionInfo().term_name}
                  </p>
                  {!useCurrentSession && (
                    <p className="text-orange-600 font-medium text-sm print:text-black">Historical Record</p>
                  )}
                </div>
              </div>

              {/* Student Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-4">
                <div className="space-y-4 print:space-y-2">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg print:bg-transparent print:p-1">
                    <User className="w-5 h-5 text-blue-600 print:w-4 print:h-4" />
                    <div>
                      <span className="font-semibold text-gray-700">Student Name:</span>
                      <p className="text-lg font-bold text-gray-900 print:text-base">
                        {`${selectedStudent.first_name} ${selectedStudent.middle_name || ""} ${selectedStudent.surname}`.trim()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg print:bg-transparent print:p-1">
                    <Hash className="w-5 h-5 text-blue-600 print:w-4 print:h-4" />
                    <div>
                      <span className="font-semibold text-gray-700">Registration Number:</span>
                      <p className="text-lg font-bold text-gray-900 print:text-base">{selectedStudent.reg_number}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg print:bg-transparent print:p-1">
                    <GraduationCap className="w-5 h-5 text-blue-600 print:w-4 print:h-4" />
                    <div>
                      <span className="font-semibold text-gray-700">Class:</span>
                      <p className="text-lg font-bold text-gray-900 print:text-base">{selectedStudent.class_name}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4 print:space-y-2">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg print:bg-transparent print:p-1">
                    <Calendar className="w-5 h-5 text-blue-600 print:w-4 print:h-4" />
                    <div>
                      <span className="font-semibold text-gray-700">Academic Year:</span>
                      <p className="text-lg font-bold text-gray-900 print:text-base">
                        {getCurrentSessionInfo().year_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg print:bg-transparent print:p-1">
                    <Calendar className="w-5 h-5 text-blue-600 print:w-4 print:h-4" />
                    <div>
                      <span className="font-semibold text-gray-700">Term:</span>
                      <p className="text-lg font-bold text-gray-900 print:text-base">
                        {getCurrentSessionInfo().term_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg print:bg-transparent print:p-1">
                    <FileText className="w-5 h-5 text-blue-600 print:w-4 print:h-4" />
                    <div>
                      <span className="font-semibold text-gray-700">Exam:</span>
                      <p className="text-lg font-bold text-gray-900 print:text-base">
                        {(useCurrentSession ? exams : filteredExams).find((e) => e.id.toString() === selectedExam)
                          ?.name || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator className="print:border-gray-400" />

              {/* Results Table */}
              <div className="space-y-4 print:space-y-2">
                <h3 className="text-xl font-bold flex items-center gap-2 text-blue-900 print:text-lg">
                  <BookOpen className="w-6 h-6 print:w-5 print:h-5" />
                  Subject Results
                </h3>
                {studentResults.length > 0 ? (
                  <div className="border rounded-lg overflow-hidden print:border-gray-400">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-blue-50 print:bg-gray-100">
                          <TableHead className="font-bold text-blue-900 print:text-black">Subject</TableHead>
                          <TableHead className="text-center font-bold text-blue-900 print:text-black">
                            CA1 {selectedScoreType === "midterm" ? "(10)" : "(20)"}
                          </TableHead>
                          <TableHead className="text-center font-bold text-blue-900 print:text-black">
                            CA2 {selectedScoreType === "midterm" ? "(10)" : "(20)"}
                          </TableHead>
                          <TableHead className="text-center font-bold text-blue-900 print:text-black">
                            Exam {selectedScoreType === "midterm" ? "(20)" : "(60)"}
                          </TableHead>
                          <TableHead className="text-center font-bold text-blue-900 print:text-black">
                            Total {selectedScoreType === "midterm" ? "(40)" : "(100)"}
                          </TableHead>
                          <TableHead className="text-center font-bold text-blue-900 print:text-black">%</TableHead>
                          <TableHead className="text-center font-bold text-blue-900 print:text-black">Grade</TableHead>
                          <TableHead className="font-bold text-blue-900 print:text-black">Remarks</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentResults.map((score, index) => (
                          <TableRow
                            key={score.id}
                            className={index % 2 === 0 ? "bg-gray-50 print:bg-white" : "bg-white"}
                          >
                            <TableCell className="font-semibold">{score.subject_name}</TableCell>
                            <TableCell className="text-center font-medium">{score.ca1_score}</TableCell>
                            <TableCell className="text-center font-medium">{score.ca2_score}</TableCell>
                            <TableCell className="text-center font-medium">{score.exam_score}</TableCell>
                            <TableCell className="text-center font-bold text-blue-900">{score.total_score}</TableCell>
                            <TableCell className="text-center font-bold">{score.percentage}%</TableCell>
                            <TableCell className="text-center">
                              <span
                                className={`inline-block px-3 py-1 rounded-full text-sm font-bold border ${getGradeColor(score.grade)} print:border-gray-400`}
                              >
                                {score.grade}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm">{score.remarks || score.remark || "-"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg print:bg-white">
                    <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-xl text-gray-600">No results found for this student in the selected exam.</p>
                  </div>
                )}
              </div>

              {studentResults.length > 0 && (
                <>
                  <Separator className="print:border-gray-400" />

                  {/* Summary Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:gap-4">
                    <Card className="border-2 border-blue-200 print:border-gray-400">
                      <CardContent className="pt-6 text-center">
                        <div className="text-3xl font-bold text-blue-600 print:text-2xl print:text-black">
                          {calculateTotalMarks()}
                        </div>
                        <p className="text-sm font-semibold text-blue-800 mt-2 print:text-black">
                          Total Marks Obtained
                        </p>
                        <p className="text-xs text-gray-600 print:text-black">
                          Out of {studentResults.length * (selectedScoreType === "midterm" ? 40 : 100)}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="border-2 border-green-200 print:border-gray-400">
                      <CardContent className="pt-6 text-center">
                        <div className="text-3xl font-bold text-green-600 print:text-2xl print:text-black">
                          {calculateAveragePercentage()}%
                        </div>
                        <p className="text-sm font-semibold text-green-800 mt-2 print:text-black">Average Percentage</p>
                        <p className="text-xs text-gray-600 print:text-black">
                          Across {studentResults.length} subjects
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="border-2 border-purple-200 print:border-gray-400">
                      <CardContent className="pt-6 text-center">
                        <div className="text-3xl font-bold print:text-2xl">
                          <span
                            className={`inline-block px-4 py-2 rounded-full border-2 ${getGradeColor(getOverallGrade(calculateAveragePercentage()))} print:border-gray-400 print:text-black`}
                          >
                            {getOverallGrade(calculateAveragePercentage())}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-purple-800 mt-2 print:text-black">Overall Grade</p>
                        <p className="text-xs text-gray-600 print:text-black">Based on average performance</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Grade Scale */}
                  <div className="bg-gray-50 p-4 rounded-lg print:bg-white print:border print:border-gray-400">
                    <h4 className="font-bold text-gray-800 mb-2 print:text-black">Grading Scale:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-sm">
                      <div className="text-center">
                        <span className="font-bold">A:</span> 90-100%
                      </div>
                      <div className="text-center">
                        <span className="font-bold">B:</span> 80-89%
                      </div>
                      <div className="text-center">
                        <span className="font-bold">C:</span> 70-79%
                      </div>
                      <div className="text-center">
                        <span className="font-bold">D:</span> 60-69%
                      </div>
                      <div className="text-center">
                        <span className="font-bold">E:</span> 50-59%
                      </div>
                      <div className="text-center">
                        <span className="font-bold">F:</span> Below 50%
                      </div>
                    </div>
                  </div>

                  {/* Comments Section */}
                  {getStudentComment() && (
                    <>
                      <Separator className="print:border-gray-400" />
                      <div className="space-y-4 print:space-y-2">
                        <h3 className="text-xl font-bold flex items-center gap-2 text-blue-900 print:text-lg">
                          <MessageSquare className="w-6 h-6 print:w-5 print:h-5" />
                          Comments
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-4">
                          {getStudentComment()?.class_teacher_comment && (
                            <Card className="border-2 border-blue-200 print:border-gray-400">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <GraduationCap className="w-5 h-5 text-blue-600" />
                                  Class Teacher's Comment
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <p className="text-sm text-gray-800 print:text-black leading-relaxed">
                                  {getStudentComment()?.class_teacher_comment}
                                </p>
                              </CardContent>
                            </Card>
                          )}

                          {getStudentComment()?.principal_comment && (
                            <Card className="border-2 border-purple-200 print:border-gray-400">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <User className="w-5 h-5 text-purple-600" />
                                  Principal's Comment
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <p className="text-sm text-gray-800 print:text-black leading-relaxed">
                                  {getStudentComment()?.principal_comment}
                                </p>
                              </CardContent>
                            </Card>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* Footer */}
              <div className="text-center text-sm text-gray-600 border-t pt-4 print:border-gray-400 print:text-black">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div>
                    <p className="font-semibold">Class Teacher</p>
                    <div className="border-t border-gray-400 mt-8 pt-1">
                      <p>Signature & Date</p>
                    </div>
                  </div>
                  <div>
                    <p className="font-bold">Westminster College</p>
                    <p>Generated on {new Date().toLocaleDateString()}</p>
                    {!useCurrentSession && (
                      <p className="text-orange-600 font-medium print:text-black">Historical Record</p>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold">Principal</p>
                    <div className="border-t border-gray-400 mt-8 pt-1">
                      <p>Signature & Date</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
