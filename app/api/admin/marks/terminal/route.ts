import { NextRequest, NextResponse } from "next/server"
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

    console.log("[TERMINAL-API] GET request with params:", {
      studentId,
      examId,
      subjectId,
      classId,
      academicYear,
      academicTerm,
    })

    // If studentId is provided, fetch scores for a specific student
    if (studentId && examId) {
      console.log("[TERMINAL-API] Fetching terminal scores for student:", studentId, "exam:", examId)

      let query = supabase
        .from("terminal_scores")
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
        console.error("[TERMINAL-API] Error fetching terminal scores:", scoresError)
        return NextResponse.json({ error: "Failed to fetch scores", details: scoresError.message }, { status: 500 })
      }

      console.log("[TERMINAL-API] Found terminal scores:", scoresData?.length || 0)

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
      console.log("[TERMINAL-API] Fetching terminal scores for class/subject/exam")

      const query = supabase
        .from("terminal_scores")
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
        console.error("[TERMINAL-API] Error fetching terminal scores:", scoresError)
        return NextResponse.json({ error: "Failed to fetch scores", details: scoresError.message }, { status: 500 })
      }

      console.log("[TERMINAL-API] Found terminal scores:", scoresData?.length || 0)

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

    console.log("[TERMINAL-API] Missing required parameters. Received:", {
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
    console.error("[TERMINAL-API] Error:", error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ error: "Internal server error", details: errorMessage }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scores, exam_id, subject_id, class_id, class_name, academic_year, academic_term } = body

    console.log("[TERMINAL-API] POST request body:", {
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

    console.log("[TERMINAL-API] Converted IDs:", {
      examIdInt,
      subjectIdInt,
      classIdInt,
      academicYearInt,
      academicTermInt,
    })

    console.log("[TERMINAL-API] Saving terminal scores:", scores.length)

    // Delete existing records for the students being updated
    const studentIds = scores.map((score) => score.student_id).filter(Boolean)

    if (studentIds.length > 0) {
      console.log("[TERMINAL-API] Deleting existing scores for students:", studentIds.length)

      let deleteQuery = supabase
        .from("terminal_scores")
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
        console.error("[TERMINAL-API] Error deleting existing terminal scores:", deleteError)
        return NextResponse.json(
          {
            error: "Failed to delete existing scores",
            details: deleteError.message,
          },
          { status: 500 },
        )
      }

      console.log("[TERMINAL-API] Successfully deleted existing scores")
    }

    // Get subject and class names for the records
    const { data: subjectData } = await supabase.from("subjects").select("subject_name").eq("id", subjectIdInt).single()

    const subjectName = subjectData?.subject_name || "Unknown Subject"

    // Prepare data for insertion with constraint enforcement
    const scoresData = scores.map((score) => {
      // Enforce terminal constraints
      const ca1_score = Math.max(0, Math.min(20, Number.parseFloat(score.ca1_score) || 0))
      const ca2_score = Math.max(0, Math.min(20, Number.parseFloat(score.ca2_score) || 0))
      const exam_score = Math.max(0, Math.min(60, Number.parseFloat(score.exam_score) || 0))
      const total_score = ca1_score + ca2_score + exam_score
      const percentage = Math.round((total_score / 100) * 100)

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

    console.log("[TERMINAL-API] Inserting scores data:", scoresData.length)

    const { data, error } = await supabase.from("terminal_scores").insert(scoresData).select()

    if (error) {
      console.error("[TERMINAL-API] Error saving terminal scores:", error)
      return NextResponse.json(
        {
          error: "Failed to save scores",
          details: error.message,
        },
        { status: 500 },
      )
    }

    console.log("[TERMINAL-API] Successfully saved scores:", data?.length)
    return NextResponse.json({
      success: true,
      message: "Terminal scores saved successfully",
      count: data?.length || 0,
      data,
    })
  } catch (error) {
    console.error("[TERMINAL-API] Error in POST:", error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ error: "Internal server error", details: errorMessage }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const scoreId = searchParams.get("id")

    console.log("[TERMINAL-API] DELETE request for score ID:", scoreId)

    if (!scoreId) {
      return NextResponse.json({ error: "Missing score ID" }, { status: 400 })
    }

    const scoreIdInt = Number.parseInt(scoreId)
    if (isNaN(scoreIdInt)) {
      return NextResponse.json({ error: "Invalid score ID format" }, { status: 400 })
    }

    const { data, error } = await supabase.from("terminal_scores").delete().eq("id", scoreIdInt).select()

    if (error) {
      console.error("[TERMINAL-API] Error deleting terminal score:", error)
      return NextResponse.json(
        {
          error: "Failed to delete terminal score",
          details: error.message,
        },
        { status: 500 },
      )
    }

    console.log("[TERMINAL-API] Successfully deleted terminal score:", data?.length)
    return NextResponse.json({
      success: true,
      message: "Terminal score deleted successfully",
      data,
    })
  } catch (error) {
    console.error("[TERMINAL-API] Error in DELETE:", error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: errorMessage,
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      student_id,
      subject_id,
      class_id,
      academic_year_id,
      academic_term_id,
      // ...other fields
    } = body

    // Always fetch midterm marks for this student/subject/class/year/term
    const { data: midtermMark, error: midtermError } = await supabase
      .from("marks_midterm")
      .select("ca1, ca2, exam")
      .eq("student_id", student_id)
      .eq("subject_id", subject_id)
      .eq("class_id", class_id)
      .eq("academic_year_id", academic_year_id)
      .eq("academic_term_id", academic_term_id)
      .single()

    // Calculate terminal CA1 and CA2 based on midterm (use 0 if not found)
    const terminal_ca1 = (midtermMark?.ca1 || 0) + (midtermMark?.ca2 || 0)
    const terminal_ca2 = midtermMark?.exam || 0
    const terminal_exam = 0 // default, to be entered manually

    // Always update the terminal mark with the calculated values
    const { data: updatedMark, error: updateError } = await supabase
      .from("marks_terminal")
      .upsert([{
        student_id,
        subject_id,
        class_id,
        academic_year_id,
        academic_term_id,
        ca1: terminal_ca1,
        ca2: terminal_ca2,
        exam: terminal_exam,
        // ...other fields from body if needed
      }], { onConflict: "student_id,subject_id,class_id,academic_year_id,academic_term_id" })
      .select()
      .single()

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, mark: updatedMark })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
