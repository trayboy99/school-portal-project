import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get("studentId")
    const examId = searchParams.get("exam_id") || searchParams.get("examId")
    const subjectId = searchParams.get("subject_id")
    const classId = searchParams.get("class_id")
    const academicYear = searchParams.get("academic_year") || searchParams.get("academicYearId")
    const academicTerm = searchParams.get("academic_term") || searchParams.get("academicTermId")

    console.log("[MIDTERM-API] GET request with params:", {
      studentId,
      examId,
      subjectId,
      classId,
      academicYear,
      academicTerm,
    })

    // If studentId is provided, fetch scores for a specific student
    if (studentId && examId) {
      console.log("[MIDTERM-API] Fetching midterm scores for student:", studentId, "exam:", examId)

      let query = supabase
        .from("midterm_scores")
        .select(`
          id,
          student_id,
          subject_id,
          class_id,
          academic_year_id,
          academic_term_id,
          exam_id,
          student_name,
          reg_number,
          subject_name,
          class_name,
          ca1_score,
          ca2_score,
          exam_score,
          total_score,
          percentage,
          grade,
          remarks,
          created_at,
          updated_at
        `)
        .eq("student_id", studentId)
        .eq("exam_id", examId)

      if (academicYear) query = query.eq("academic_year_id", academicYear)
      if (academicTerm) query = query.eq("academic_term_id", academicTerm)

      const { data: scoresData, error: scoresError } = await query.order("subject_name")

      if (scoresError) {
        console.error("[MIDTERM-API] Error fetching midterm scores:", scoresError)
        return NextResponse.json({ error: "Failed to fetch scores", details: scoresError.message }, { status: 500 })
      }

      console.log("[MIDTERM-API] Found midterm scores:", scoresData?.length || 0)

      const formattedScores = (scoresData || []).map((score) => ({
        id: score.id,
        student_id: score.student_id,
        student_name: score.student_name || "",
        reg_number: score.reg_number || "",
        subject_name: score.subject_name || "Unknown Subject",
        class_name: score.class_name || "",
        ca1_score: Number(score.ca1_score) || 0,
        ca2_score: Number(score.ca2_score) || 0,
        exam_score: Number(score.exam_score) || 0,
        total_score: Number(score.total_score) || 0,
        percentage: Number(score.percentage) || 0,
        grade: score.grade || "F",
        remarks: score.remarks || "",
      }))

      return NextResponse.json(formattedScores)
    }

    // If class/subject/exam filters are provided, fetch scores for the class
    if (examId && subjectId && classId && academicYear && academicTerm) {
      console.log("[MIDTERM-API] Fetching midterm scores for class/subject/exam")

      const query = supabase
        .from("midterm_scores")
        .select(`
          id,
          student_id,
          subject_id,
          class_id,
          academic_year_id,
          academic_term_id,
          exam_id,
          student_name,
          reg_number,
          subject_name,
          class_name,
          ca1_score,
          ca2_score,
          exam_score,
          total_score,
          percentage,
          grade,
          remarks,
          created_at,
          updated_at
        `)
        .eq("exam_id", examId)
        .eq("subject_id", subjectId)
        .eq("class_id", classId)
        .eq("academic_year_id", academicYear)
        .eq("academic_term_id", academicTerm)

      const { data: scoresData, error: scoresError } = await query.order("student_name")

      if (scoresError) {
        console.error("[MIDTERM-API] Error fetching midterm scores:", scoresError)
        return NextResponse.json({ error: "Failed to fetch scores", details: scoresError.message }, { status: 500 })
      }

      console.log("[MIDTERM-API] Found midterm scores:", scoresData?.length || 0)

      const formattedScores = (scoresData || []).map((score) => ({
        id: score.id,
        student_id: score.student_id,
        student_name: score.student_name || "",
        reg_number: score.reg_number || "",
        subject_name: score.subject_name || "Unknown Subject",
        class_name: score.class_name || "",
        ca1_score: Number(score.ca1_score) || 0,
        ca2_score: Number(score.ca2_score) || 0,
        exam_score: Number(score.exam_score) || 0,
        total_score: Number(score.total_score) || 0,
        percentage: Number(score.percentage) || 0,
        grade: score.grade || "F",
        remarks: score.remarks || "",
        remark: score.remarks || "", // Add remark field for compatibility
      }))

      return NextResponse.json(formattedScores)
    }

    console.log("[MIDTERM-API] Missing required parameters. Received:", {
      studentId,
      examId,
      subjectId,
      classId,
      academicYear,
      academicTerm,
    })

    return NextResponse.json(
      {
        error: "Missing required parameters",
        details:
          "For student results: studentId and exam_id are required. For class results: exam_id, subject_id, class_id, academic_year, and academic_term are required.",
        received: {
          studentId,
          examId,
          subjectId,
          classId,
          academicYear,
          academicTerm,
        },
      },
      { status: 400 },
    )
  } catch (error) {
    console.error("[MIDTERM-API] Error:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scores, exam_id, subject_id, class_id, class_name, academic_year, academic_term } = body

    console.log("[MIDTERM-API] POST request body:", {
      scoresCount: scores?.length,
      exam_id,
      subject_id,
      class_id,
      class_name,
      academic_year,
      academic_term,
    })

    if (!scores || !Array.isArray(scores)) {
      return NextResponse.json({ error: "Invalid scores data" }, { status: 400 })
    }

    if (!exam_id || !subject_id || !academic_year || !academic_term) {
      return NextResponse.json(
        {
          error: "Missing required parameters: exam_id, subject_id, academic_year, academic_term",
        },
        { status: 400 },
      )
    }

    // Convert string IDs to integers
    const examIdInt = Number.parseInt(exam_id)
    const subjectIdInt = Number.parseInt(subject_id)
    const classIdInt = class_id ? Number.parseInt(class_id) : null
    const academicYearInt = Number.parseInt(academic_year)
    const academicTermInt = Number.parseInt(academic_term)

    // Validate converted integers
    if (isNaN(examIdInt) || isNaN(subjectIdInt) || isNaN(academicYearInt) || isNaN(academicTermInt)) {
      return NextResponse.json(
        {
          error: "Invalid ID format - IDs must be valid integers",
        },
        { status: 400 },
      )
    }

    console.log("[MIDTERM-API] Converted IDs:", {
      examIdInt,
      subjectIdInt,
      classIdInt,
      academicYearInt,
      academicTermInt,
    })

    console.log("[MIDTERM-API] Saving midterm scores:", scores.length)

    // Delete existing records for the students being updated
    const studentIds = scores.map((score) => score.student_id).filter(Boolean)

    if (studentIds.length > 0) {
      console.log("[MIDTERM-API] Deleting existing scores for students:", studentIds.length)

      let deleteQuery = supabase
        .from("midterm_scores")
        .delete()
        .in("student_id", studentIds)
        .eq("academic_year_id", academicYearInt)
        .eq("academic_term_id", academicTermInt)
        .eq("exam_id", examIdInt)

      if (subjectIdInt) {
        deleteQuery = deleteQuery.eq("subject_id", subjectIdInt)
      }

      const { error: deleteError } = await deleteQuery

      if (deleteError) {
        console.error("[MIDTERM-API] Error deleting existing midterm scores:", deleteError)
        return NextResponse.json(
          {
            error: "Failed to delete existing scores",
            details: deleteError.message,
          },
          { status: 500 },
        )
      }

      console.log("[MIDTERM-API] Successfully deleted existing scores")
    }

    // Get subject and class names for the records
    const { data: subjectData } = await supabase.from("subjects").select("subject_name").eq("id", subjectIdInt).single()

    const subjectName = subjectData?.subject_name || "Unknown Subject"

    // Prepare data for insertion with constraint enforcement
    const scoresData = scores.map((score) => {
      // Enforce midterm constraints
      const ca1_score = Math.max(0, Math.min(10, Number.parseFloat(score.ca1_score) || 0))
      const ca2_score = Math.max(0, Math.min(10, Number.parseFloat(score.ca2_score) || 0))
      const exam_score = Math.max(0, Math.min(20, Number.parseFloat(score.exam_score) || 0))
      const total_score = ca1_score + ca2_score + exam_score
      const percentage = Math.round((total_score / 40) * 100)

      // Use the grade and remark from the score if provided, otherwise calculate
      const grade = score.grade || "F"
      const remark = score.remark || "Fail"

      return {
        student_id: score.student_id,
        subject_id: subjectIdInt,
        class_id: classIdInt,
        academic_year_id: academicYearInt,
        academic_term_id: academicTermInt,
        exam_id: examIdInt,
        student_name: score.student_name || "",
        reg_number: score.reg_number || "",
        subject_name: subjectName,
        class_name: class_name || "",
        ca1_score,
        ca2_score,
        exam_score,
        total_score,
        percentage,
        grade,
        remarks: remark,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    })

    console.log("[MIDTERM-API] Inserting scores data:", scoresData.length)

    const { data, error } = await supabase.from("midterm_scores").insert(scoresData).select()

    if (error) {
      console.error("[MIDTERM-API] Error saving midterm scores:", error)
      return NextResponse.json(
        {
          error: "Failed to save scores",
          details: error.message,
        },
        { status: 500 },
      )
    }

    console.log("[MIDTERM-API] Successfully saved scores:", data?.length)

    // After saving midterm scores, auto-populate or update terminal scores
    await autoPopulateTerminalScores(data, examIdInt, subjectIdInt, classIdInt, academicYearInt, academicTermInt)

    return NextResponse.json({
      success: true,
      message: "Midterm scores saved successfully and terminal scores auto-populated",
      count: data?.length || 0,
      data,
    })
  } catch (error) {
    console.error("[MIDTERM-API] Error in POST:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}

// Helper function to auto-populate terminal scores from midterm scores
async function autoPopulateTerminalScores(
  midtermScores: any[],
  examId: number,
  subjectId: number,
  classId: number | null,
  academicYearId: number,
  academicTermId: number,
) {
  try {
    console.log("[MIDTERM-API] Starting auto-population of terminal scores")
    console.log("[MIDTERM-API] Input parameters:", {
      midtermScoresCount: midtermScores.length,
      examId,
      subjectId,
      classId,
      academicYearId,
      academicTermId,
    })

    if (!midtermScores || midtermScores.length === 0) {
      console.log("[MIDTERM-API] No midterm scores to process")
      return
    }

    // First, delete existing terminal scores for these students to ensure fresh data
    const studentIds = midtermScores.map((score) => score.student_id)
    console.log("[MIDTERM-API] Deleting existing terminal scores for students:", studentIds)

    const { error: deleteError } = await supabase
      .from("terminal_scores")
      .delete()
      .in("student_id", studentIds)
      .eq("exam_id", examId)
      .eq("subject_id", subjectId)
      .eq("academic_year_id", academicYearId)
      .eq("academic_term_id", academicTermId)

    if (deleteError) {
      console.error("[MIDTERM-API] Error deleting existing terminal scores:", deleteError)
    } else {
      console.log("[MIDTERM-API] Successfully deleted existing terminal scores")
    }

    // Create terminal scores data with correct mapping
    const terminalScoresData = []

    for (const midtermScore of midtermScores) {
      // Parse and validate midterm scores
      const midterm_ca1 = Math.max(0, Math.min(10, Number.parseFloat(midtermScore.ca1_score) || 0))
      const midterm_ca2 = Math.max(0, Math.min(10, Number.parseFloat(midtermScore.ca2_score) || 0))
      const midterm_exam = Math.max(0, Math.min(20, Number.parseFloat(midtermScore.exam_score) || 0))

      // CORRECT MAPPING:
      // Terminal CA1 = Midterm CA1 + CA2 (combined continuous assessment) - max 20
      const terminal_ca1 = Math.max(0, Math.min(20, midterm_ca1 + midterm_ca2))

      // Terminal CA2 = Midterm Exam score - max 20
      const terminal_ca2 = Math.max(0, Math.min(20, midterm_exam))

      // Terminal Exam = 0 (to be filled by teacher) - max 60
      const terminal_exam = 0

      // Calculate totals
      const total_score = terminal_ca1 + terminal_ca2 + terminal_exam
      const percentage = Math.round((total_score / 100) * 100)

      // Basic grade calculation
      let grade = "F"
      let remarks = "Fail"
      if (percentage >= 50) {
        grade = "E"
        remarks = "Pass"
      }

      const terminalScoreData = {
        student_id: midtermScore.student_id,
        subject_id: subjectId,
        class_id: classId,
        academic_year_id: academicYearId,
        academic_term_id: academicTermId,
        exam_id: examId,
        student_name: String(midtermScore.student_name || ""),
        reg_number: String(midtermScore.reg_number || ""),
        subject_name: String(midtermScore.subject_name || ""),
        class_name: String(midtermScore.class_name || ""),
        ca1_score: terminal_ca1,
        ca2_score: terminal_ca2,
        exam_score: terminal_exam,
        total_score: total_score,
        percentage: percentage,
        grade: String(grade),
        remarks: String(remarks),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      console.log(`[MIDTERM-API] Terminal score mapping for student ${midtermScore.student_id}:`, {
        midterm_scores: { ca1: midterm_ca1, ca2: midterm_ca2, exam: midterm_exam },
        terminal_mapping: {
          ca1: `${midterm_ca1} + ${midterm_ca2} = ${terminal_ca1}`,
          ca2: `${midterm_exam} = ${terminal_ca2}`,
          exam: `0 (manual entry) = ${terminal_exam}`,
        },
        totals: { total_score, percentage, grade },
      })

      // Final validation before adding to array
      if (
        terminal_ca1 >= 0 &&
        terminal_ca1 <= 20 &&
        terminal_ca2 >= 0 &&
        terminal_ca2 <= 20 &&
        terminal_exam >= 0 &&
        terminal_exam <= 60 &&
        total_score >= 0 &&
        total_score <= 100 &&
        percentage >= 0 &&
        percentage <= 100
      ) {
        terminalScoresData.push(terminalScoreData)
      } else {
        console.error(`[MIDTERM-API] Invalid terminal score data for student ${midtermScore.student_id}:`, {
          ca1_score: terminal_ca1,
          ca2_score: terminal_ca2,
          exam_score: terminal_exam,
          total_score,
          percentage,
        })
      }
    }

    console.log(`[MIDTERM-API] Validated ${terminalScoresData.length} terminal scores for insertion`)

    if (terminalScoresData.length === 0) {
      console.log("[MIDTERM-API] No valid terminal scores to insert")
      return
    }

    // Insert terminal scores
    const { data: insertedTerminalScores, error: terminalError } = await supabase
      .from("terminal_scores")
      .insert(terminalScoresData)
      .select()

    if (terminalError) {
      console.error("[MIDTERM-API] Error inserting terminal scores:", {
        message: terminalError.message,
        details: terminalError.details,
        hint: terminalError.hint,
        code: terminalError.code,
      })
      console.error("[MIDTERM-API] Failed data sample:", JSON.stringify(terminalScoresData[0], null, 2))
    } else {
      console.log(`[MIDTERM-API] Successfully auto-populated ${insertedTerminalScores?.length} terminal scores`)
      console.log("[MIDTERM-API] Terminal scores mapping completed:")
      console.log("- Terminal CA1 = Midterm CA1 + CA2 (auto-filled)")
      console.log("- Terminal CA2 = Midterm Exam (auto-filled)")
      console.log("- Terminal Exam = 0 (ready for manual entry)")
    }
  } catch (error) {
    console.error("[MIDTERM-API] Error in auto-populating terminal scores:", error)
  }
}
