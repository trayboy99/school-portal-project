"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Calendar, Users, Save, X, Edit3, CheckCircle, Clock, GraduationCap, User } from "lucide-react"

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
  midterm_average?: number
  terminal_average?: number
  overall_average?: number
  midterm_grade?: string
  terminal_grade?: string
  overall_grade?: string
  subjects_count?: number
}

interface Comment {
  id?: number
  student_id: number
  student_name: string
  reg_number: string
  class_id: number
  exam_id: number
  academic_year_id: number
  academic_term_id: number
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

export function CommentsManagementSection() {
  const [classes, setClasses] = useState<Class[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [comments, setComments] = useState<Comment[]>([])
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
  const [editingComments, setEditingComments] = useState<{ [key: number]: boolean }>({})
  const [tempComments, setTempComments] = useState<{ [key: number]: Comment }>({})

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    if (selectedAcademicYear) {
      const filtered = academicTerms.filter((term) => term.academic_year_id.toString() === selectedAcademicYear)
      setFilteredTerms(filtered)
      setSelectedAcademicTerm("")
    } else {
      setFilteredTerms([])
    }
  }, [selectedAcademicYear, academicTerms])

  useEffect(() => {
    if (selectedAcademicYear && selectedAcademicTerm) {
      const filtered = exams.filter(
        (exam) =>
          exam.academic_year_id.toString() === selectedAcademicYear &&
          exam.academic_term_id.toString() === selectedAcademicTerm,
      )
      setFilteredExams(filtered)
      setSelectedExam("")
    } else {
      setFilteredExams([])
    }
  }, [selectedAcademicYear, selectedAcademicTerm, exams])

  const fetchInitialData = async () => {
    try {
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
          setClasses(classesData)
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
      setSelectedAcademicYear(academicInfo.academic_year_id.toString())
      setSelectedAcademicTerm(academicInfo.academic_term_id.toString())
    } else {
      setSelectedAcademicYear("")
      setSelectedAcademicTerm("")
      setSelectedExam("")
    }
  }

  const handleFetchStudents = async () => {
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
      const yearId = useCurrentSession ? academicInfo?.academic_year_id : selectedAcademicYear
      const termId = useCurrentSession ? academicInfo?.academic_term_id : selectedAcademicTerm

      const [studentsRes, commentsRes] = await Promise.all([
        fetch(
          `/api/admin/comments/students-with-averages?classId=${selectedClass}&examId=${selectedExam}&academicYearId=${yearId}&academicTermId=${termId}`,
        ),
        fetch(
          `/api/admin/comments?classId=${selectedClass}&examId=${selectedExam}&academicYearId=${yearId}&academicTermId=${termId}`,
        ),
      ])

      if (studentsRes.ok) {
        const studentsData = await studentsRes.json()
        setStudents(Array.isArray(studentsData) ? studentsData : [])
      } else {
        setStudents([])
      }

      if (commentsRes.ok) {
        const commentsData = await commentsRes.json()
        setComments(Array.isArray(commentsData) ? commentsData : [])
      } else {
        setComments([])
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      setStudents([])
      setComments([])
    } finally {
      setLoading(false)
    }
  }

  const getStudentComment = (studentId: number): Comment | undefined => {
    return comments.find((comment) => comment.student_id === studentId)
  }

  const handleEditComment = (studentId: number) => {
    const existingComment = getStudentComment(studentId)
    const student = students.find((s) => s.id === studentId)

    if (!student) return

    const yearId = useCurrentSession ? academicInfo?.academic_year_id : Number.parseInt(selectedAcademicYear)
    const termId = useCurrentSession ? academicInfo?.academic_term_id : Number.parseInt(selectedAcademicTerm)

    setTempComments({
      ...tempComments,
      [studentId]: existingComment || {
        student_id: studentId,
        student_name: `${student.first_name} ${student.middle_name || ""} ${student.surname}`.trim(),
        reg_number: student.reg_number,
        class_id: Number.parseInt(selectedClass),
        exam_id: Number.parseInt(selectedExam),
        academic_year_id: yearId || 0,
        academic_term_id: termId || 0,
        class_teacher_comment: "",
        principal_comment: "",
      },
    })
    setEditingComments({ ...editingComments, [studentId]: true })
  }

  const handleSaveComment = async (studentId: number) => {
    const comment = tempComments[studentId]
    if (!comment) return

    try {
      const response = await fetch("/api/admin/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(comment),
      })

      if (response.ok) {
        const savedComment = await response.json()
        setComments((prevComments) => {
          const existingIndex = prevComments.findIndex((c) => c.student_id === studentId)
          if (existingIndex >= 0) {
            const updated = [...prevComments]
            updated[existingIndex] = savedComment
            return updated
          } else {
            return [...prevComments, savedComment]
          }
        })
        setEditingComments({ ...editingComments, [studentId]: false })
        delete tempComments[studentId]
      } else {
        alert("Failed to save comment")
      }
    } catch (error) {
      console.error("Error saving comment:", error)
      alert("Error saving comment")
    }
  }

  const handleCancelEdit = (studentId: number) => {
    setEditingComments({ ...editingComments, [studentId]: false })
    delete tempComments[studentId]
  }

  const updateTempComment = (
    studentId: number,
    field: "class_teacher_comment" | "principal_comment",
    value: string,
  ) => {
    setTempComments({
      ...tempComments,
      [studentId]: {
        ...tempComments[studentId],
        [field]: value,
      },
    })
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

  const getStatistics = () => {
    const totalStudents = students.length
    const studentsWithComments = comments.length
    const pendingComments = totalStudents - studentsWithComments

    return { totalStudents, studentsWithComments, pendingComments }
  }

  const stats = getStatistics()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Comments Management</h2>
        <p className="text-muted-foreground">Manage class teacher and principal comments for student report cards</p>
      </div>

      {/* Query Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Student Comments Setup
          </CardTitle>
          <CardDescription>Select academic session, class and exam to manage student comments</CardDescription>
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
                  ? `Currently managing: ${academicInfo?.year_name} - ${academicInfo?.term_name}`
                  : "Select a previous academic year and term to manage historical comments"}
              </p>
            </div>
          </div>

          {/* Academic Session Selection */}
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
              <Button onClick={handleFetchStudents} disabled={loading} className="w-full">
                {loading ? "Loading..." : "Fetch Students"}
              </Button>
            </div>
          </div>

          {/* Current Session Info */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground bg-gray-50 p-3 rounded-lg">
            <Calendar className="w-4 h-4" />
            <span>Managing Comments For:</span>
            <span className="font-semibold text-blue-600">
              {getCurrentSessionInfo().year_name} - {getCurrentSessionInfo().term_name}
            </span>
            {!useCurrentSession && <span className="text-orange-600 font-medium">(Historical Data)</span>}
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      {students.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Users className="h-4 w-4 text-muted-foreground" />
                <div className="ml-2">
                  <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                  <p className="text-2xl font-bold">{stats.totalStudents}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div className="ml-2">
                  <p className="text-sm font-medium text-muted-foreground">With Comments</p>
                  <p className="text-2xl font-bold text-green-600">{stats.studentsWithComments}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Clock className="h-4 w-4 text-orange-600" />
                <div className="ml-2">
                  <p className="text-sm font-medium text-muted-foreground">Pending Comments</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.pendingComments}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Students Table */}
      {students.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Student Comments ({students.length} students)</CardTitle>
            <CardDescription>
              Manage class teacher and principal comments for each student. Performance data is shown to help inform
              your comments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Info</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Comments Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => {
                    const comment = getStudentComment(student.id)
                    const isEditing = editingComments[student.id]
                    const tempComment = tempComments[student.id]

                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="font-medium">
                              {`${student.first_name} ${student.middle_name || ""} ${student.surname}`.trim()}
                            </p>
                            <p className="text-sm text-muted-foreground">{student.reg_number}</p>
                            <p className="text-sm text-muted-foreground">{student.class_name}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            {student.midterm_average !== undefined && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">Midterm:</span>
                                <span className="text-sm font-medium">{student.midterm_average}%</span>
                                {student.midterm_grade && (
                                  <Badge className={`text-xs ${getGradeColor(student.midterm_grade)}`}>
                                    {student.midterm_grade}
                                  </Badge>
                                )}
                              </div>
                            )}
                            {student.terminal_average !== undefined && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">Terminal:</span>
                                <span className="text-sm font-medium">{student.terminal_average}%</span>
                                {student.terminal_grade && (
                                  <Badge className={`text-xs ${getGradeColor(student.terminal_grade)}`}>
                                    {student.terminal_grade}
                                  </Badge>
                                )}
                              </div>
                            )}
                            {student.overall_average !== undefined && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">Overall:</span>
                                <span className="text-sm font-bold">{student.overall_average}%</span>
                                {student.overall_grade && (
                                  <Badge className={`text-xs ${getGradeColor(student.overall_grade)}`}>
                                    {student.overall_grade}
                                  </Badge>
                                )}
                              </div>
                            )}
                            {student.subjects_count && (
                              <p className="text-xs text-muted-foreground">{student.subjects_count} subjects</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {comment?.class_teacher_comment ? (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <GraduationCap className="w-3 h-3 mr-1" />
                                Teacher ✓
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-gray-500">
                                <GraduationCap className="w-3 h-3 mr-1" />
                                Teacher -
                              </Badge>
                            )}
                            {comment?.principal_comment ? (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <User className="w-3 h-3 mr-1" />
                                Principal ✓
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-gray-500">
                                <User className="w-3 h-3 mr-1" />
                                Principal -
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {!isEditing ? (
                            <Button variant="outline" size="sm" onClick={() => handleEditComment(student.id)}>
                              <Edit3 className="w-4 h-4 mr-1" />
                              Edit Comments
                            </Button>
                          ) : (
                            <div className="flex gap-2">
                              <Button variant="default" size="sm" onClick={() => handleSaveComment(student.id)}>
                                <Save className="w-4 h-4 mr-1" />
                                Save
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleCancelEdit(student.id)}>
                                <X className="w-4 h-4 mr-1" />
                                Cancel
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Editing Forms */}
            {Object.keys(editingComments).some((key) => editingComments[Number.parseInt(key)]) && (
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold">Edit Comments</h3>
                {Object.entries(editingComments).map(([studentIdStr, isEditing]) => {
                  const studentId = Number.parseInt(studentIdStr)
                  if (!isEditing) return null

                  const student = students.find((s) => s.id === studentId)
                  const tempComment = tempComments[studentId]
                  if (!student || !tempComment) return null

                  return (
                    <Card key={studentId} className="border-blue-200">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                          Comments for {`${student.first_name} ${student.middle_name || ""} ${student.surname}`.trim()}
                        </CardTitle>
                        <CardDescription>
                          {student.reg_number} - {student.class_name}
                          {student.overall_average && (
                            <span className="ml-2">
                              (Overall Average: {student.overall_average}% - Grade {student.overall_grade})
                            </span>
                          )}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor={`teacher-comment-${studentId}`} className="flex items-center gap-2">
                            <GraduationCap className="w-4 h-4" />
                            Class Teacher's Comment
                          </Label>
                          <Textarea
                            id={`teacher-comment-${studentId}`}
                            placeholder="Enter class teacher's comment about the student's performance..."
                            value={tempComment.class_teacher_comment || ""}
                            onChange={(e) => updateTempComment(studentId, "class_teacher_comment", e.target.value)}
                            rows={3}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`principal-comment-${studentId}`} className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Principal's Comment
                          </Label>
                          <Textarea
                            id={`principal-comment-${studentId}`}
                            placeholder="Enter principal's comment about the student's overall performance..."
                            value={tempComment.principal_comment || ""}
                            onChange={(e) => updateTempComment(studentId, "principal_comment", e.target.value)}
                            rows={3}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {students.length === 0 && !loading && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600 mb-2">No Students Found</p>
              <p className="text-gray-500">
                Please select a class and exam, then click "Fetch Students" to begin managing comments.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
