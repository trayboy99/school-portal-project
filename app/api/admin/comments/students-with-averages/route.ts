import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

function calculateGrade(percentage: number): string {
  if (percentage >= 90) return "A"
  if (percentage >= 80) return "B"
  if (percentage >= 70) return "C"
  if (percentage >= 60) return "D"
  if (percentage >= 50) return "E"
  return "F"
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const classId = searchParams.get("classId")
    const examId = searchParams.get("examId")
    const academicYearId = searchParams.get("academicYearId")
    const academicTermId = searchParams.get("academicTermId")

    console.log("Received parameters:", { classId, examId, academicYearId, academicTermId })

    if (!classId || !examId || !academicYearId || !academicTermId) {
      return NextResponse.json(
        { error: "Missing required parameters: classId, examId, academicYearId, academicTermId" },
        { status: 400 },
      )
    }

    // First, get the class information
    const { data: classData, error: classError } = await supabase
      .from("classes")
      .select("id, class_name, section")
      .eq("id", classId)
      .single()

    console.log("Class data:", classData, "Class error:", classError)

    if (classError || !classData) {
      console.error("Error fetching class:", classError)
      return NextResponse.json({ error: "Class not found" }, { status: 404 })
    }

    // Based on the CSV data, students have current_class and section fields
    // We need to match both class_name and section
    console.log("Searching for students with class:", classData.class_name, "section:", classData.section)

    // Try to find students matching both current_class and section
    const { data: students, error: studentsError } = await supabase
      .from("students")
      .select("id, first_name, middle_name, surname, reg_number, current_class, section")
      .eq("current_class", classData.class_name)
      .eq("section", classData.section)
      .eq("status", "Active")
      .order("first_name")

    console.log("Students query result:", students, "Error:", studentsError)

    if (studentsError) {
      console.error("Error fetching students:", studentsError)
      return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 })
    }

    if (!students || students.length === 0) {
      // If no students found with exact match, try with just class name
      const { data: studentsAlt, error: studentsAltError } = await supabase
        .from("students")
        .select("id, first_name, middle_name, surname, reg_number, current_class, section")
        .eq("current_class", classData.class_name)
        .eq("status", "Active")
        .order("first_name")

      console.log("Alternative students query result:", studentsAlt, "Error:", studentsAltError)

      if (studentsAltError) {
        console.error("Error fetching students (alternative):", studentsAltError)
        return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 })
      }

      if (!studentsAlt || studentsAlt.length === 0) {
        console.log("No students found for class:", classData.class_name, "section:", classData.section)
        return NextResponse.json([])
      }

      // Use alternative results
      const studentsWithAverages = studentsAlt.map((student) => ({
        id: student.id,
        first_name: student.first_name,
        middle_name: student.middle_name,
        surname: student.surname,
        reg_number: student.reg_number,
        class_id: Number.parseInt(classId),
        class_name: `${classData.class_name} ${student.section || classData.section}`.trim(),
        current_class: student.current_class,
        section: student.section,
        midterm_average: undefined,
        terminal_average: undefined,
        overall_average: undefined,
        midterm_grade: undefined,
        terminal_grade: undefined,
        overall_grade: undefined,
        subjects_count: undefined,
      }))

      return NextResponse.json(studentsWithAverages)
    }

    console.log(`Found ${students.length} students`)

    // Get student IDs for batch processing
    const studentIds = students.map((s) => s.id)

    // Fetch midterm scores
    const { data: midtermScores, error: midtermError } = await supabase
      .from("midterm_scores")
      .select("student_id, ca1_score, ca2_score, exam_score, total_score, percentage")
      .in("student_id", studentIds)
      .eq("exam_id", examId)
      .eq("academic_year_id", academicYearId)
      .eq("academic_term_id", academicTermId)

    console.log("Midterm scores found:", midtermScores?.length || 0, "Error:", midtermError)

    // Fetch terminal scores
    const { data: terminalScores, error: terminalError } = await supabase
      .from("terminal_scores")
      .select("student_id, ca1_score, ca2_score, exam_score, total_score, percentage")
      .in("student_id", studentIds)
      .eq("exam_id", examId)
      .eq("academic_year_id", academicYearId)
      .eq("academic_term_id", academicTermId)

    console.log("Terminal scores found:", terminalScores?.length || 0, "Error:", terminalError)

    // Process students with their averages
    const studentsWithAverages = students.map((student) => {
      // Calculate midterm average
      const studentMidtermScores = midtermScores?.filter((score) => score.student_id === student.id) || []
      const midtermAverage =
        studentMidtermScores.length > 0
          ? Math.round(
              studentMidtermScores.reduce((sum, score) => sum + (score.percentage || 0), 0) /
                studentMidtermScores.length,
            )
          : undefined

      // Calculate terminal average
      const studentTerminalScores = terminalScores?.filter((score) => score.student_id === student.id) || []
      const terminalAverage =
        studentTerminalScores.length > 0
          ? Math.round(
              studentTerminalScores.reduce((sum, score) => sum + (score.percentage || 0), 0) /
                studentTerminalScores.length,
            )
          : undefined

      // Calculate overall average (weighted: 40% midterm, 60% terminal)
      let overallAverage: number | undefined
      if (midtermAverage !== undefined && terminalAverage !== undefined) {
        overallAverage = Math.round(midtermAverage * 0.4 + terminalAverage * 0.6)
      } else if (midtermAverage !== undefined) {
        overallAverage = midtermAverage
      } else if (terminalAverage !== undefined) {
        overallAverage = terminalAverage
      }

      // Calculate total subjects count
      const subjectsCount = Math.max(studentMidtermScores.length, studentTerminalScores.length)

      return {
        id: student.id,
        first_name: student.first_name,
        middle_name: student.middle_name,
        surname: student.surname,
        reg_number: student.reg_number,
        class_id: Number.parseInt(classId),
        class_name: `${classData.class_name} ${classData.section}`.trim(),
        current_class: student.current_class,
        section: student.section,
        midterm_average: midtermAverage,
        terminal_average: terminalAverage,
        overall_average: overallAverage,
        midterm_grade: midtermAverage !== undefined ? calculateGrade(midtermAverage) : undefined,
        terminal_grade: terminalAverage !== undefined ? calculateGrade(terminalAverage) : undefined,
        overall_grade: overallAverage !== undefined ? calculateGrade(overallAverage) : undefined,
        subjects_count: subjectsCount > 0 ? subjectsCount : undefined,
      }
    })

    // Sort by student name
    studentsWithAverages.sort((a, b) => {
      const nameA = `${a.first_name} ${a.surname}`.toLowerCase()
      const nameB = `${b.first_name} ${b.surname}`.toLowerCase()
      return nameA.localeCompare(nameB)
    })

    console.log(`Returning ${studentsWithAverages.length} students with averages`)

    return NextResponse.json(studentsWithAverages)
  } catch (error) {
    console.error("Error in students-with-averages GET:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
