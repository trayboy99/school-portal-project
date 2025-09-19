import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get("studentId") || searchParams.get("student_id")
    const academicYear = searchParams.get("academicYear") || searchParams.get("academic_year")
    const academicTerm = searchParams.get("academicTerm") || searchParams.get("academic_term")
    const classId = searchParams.get("classId") || searchParams.get("class_id")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const offset = (page - 1) * limit

    console.log("[COMMENTS-API] GET request with params:", {
      studentId,
      academicYear,
      academicTerm,
      classId,
      page,
      limit,
    })

    // Base query
    let query = supabase.from("student_comments").select(`
        id,
        student_id,
        student_name,
        reg_number,
        class_id,
        exam_id,
        academic_year_id,
        academic_term_id,
        class_teacher_comment,
        principal_comment,
        created_at,
        updated_at
      `)

    // Filters
    if (studentId) query = query.eq("student_id", studentId)
    if (academicYear) query = query.eq("academic_year_id", academicYear)
    if (academicTerm) query = query.eq("academic_term_id", academicTerm)

    // Pagination + ordering
    const { data: comments, error: commentsError } = await query
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (commentsError) {
      console.error("[COMMENTS-API] Error fetching comments:", commentsError)
      return NextResponse.json(
        { error: "Failed to fetch comments", details: commentsError.message },
        { status: 500 },
      )
    }

    console.log("[COMMENTS-API] Found comments:", comments?.length || 0)

    // Total count
    const { count: totalCount } = await supabase
      .from("student_comments")
      .select("*", { count: "exact", head: true })

    return NextResponse.json({
      success: true,
      data: comments || [],
      pagination: {
        page,
        limit,
        total: totalCount || 0,
        totalPages: Math.ceil((totalCount || 0) / limit),
      },
    })
  } catch (error: any) {
    console.error("[COMMENTS-API] Error in GET:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      student_id,
      academic_year_id,
      academic_term_id,
      class_teacher_comment,
      principal_comment,
      exam_id,
    } = body

    console.log("[COMMENTS-API] POST request body:", {
      student_id,
      academic_year_id,
      academic_term_id,
      exam_id,
      class_teacher_comment: class_teacher_comment ? "provided" : "empty",
      principal_comment: principal_comment ? "provided" : "empty",
    })

    if (!student_id || !academic_year_id || !academic_term_id) {
      return NextResponse.json(
        { error: "Missing required fields: student_id, academic_year_id, academic_term_id" },
        { status: 400 },
      )
    }

    // Fetch student
    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("id, first_name, middle_name, surname, reg_number, current_class")
      .eq("id", student_id)
      .single()

    if (studentError || !student) {
      console.error("[COMMENTS-API] Error fetching student:", studentError)
      return NextResponse.json(
        { error: "Student not found", details: studentError?.message },
        { status: 404 },
      )
    }

    // Get class_id
    let classId = null
    if (student.current_class) {
      const { data: classData } = await supabase
        .from("classes")
        .select("id")
        .eq("class_name", student.current_class)
        .maybeSingle()
      if (classData) classId = classData.id
    }
    if (!classId) {
      const { data: defaultClass } = await supabase.from("classes").select("id").limit(1).single()
      if (!defaultClass) {
        return NextResponse.json(
          { error: "No classes available in the system", details: "Cannot create comment without a valid class" },
          { status: 400 },
        )
      }
      classId = defaultClass.id
    }

    const studentName = `${student.first_name} ${student.middle_name || ""} ${student.surname}`.trim()
    const now = new Date().toISOString()

    const commentData = {
      student_id: Number(student_id),
      student_name: studentName,
      reg_number: student.reg_number || "N/A",
      class_id: Number(classId),
      exam_id: exam_id ? Number(exam_id) : 1,
      academic_year_id: Number(academic_year_id),
      academic_term_id: Number(academic_term_id),
      class_teacher_comment: class_teacher_comment || "",
      principal_comment: principal_comment || "",
      updated_at: now,
    }

    const { data, error } = await supabase
      .from("student_comments")
      .upsert(
        { ...commentData, created_at: now },
        { onConflict: "student_id,exam_id,academic_year_id,academic_term_id" },
      )
      .select()

    if (error) {
      console.error("[COMMENTS-API] Error saving comment (upsert):", error)
      return NextResponse.json({ error: "Failed to save comment", details: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Comment saved successfully",
      data: data?.[0] || null,
    })
  } catch (error: any) {
    console.error("[COMMENTS-API] Error in POST:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, student_id, academic_year_id, academic_term_id, exam_id, class_teacher_comment, principal_comment } = body

    console.log("[COMMENTS-API] PUT request body:", {
      id,
      student_id,
      academic_year_id,
      academic_term_id,
      exam_id,
      class_teacher_comment: class_teacher_comment ? "provided" : "empty",
      principal_comment: principal_comment ? "provided" : "empty",
    })

    if (!student_id || !academic_year_id || !academic_term_id) {
      return NextResponse.json(
        { error: "Missing required fields: student_id, academic_year_id, academic_term_id" },
        { status: 400 },
      )
    }

    const now = new Date().toISOString()
    const updateData = {
      id,
      student_id,
      academic_year_id,
      academic_term_id,
      exam_id: exam_id || 1,
      class_teacher_comment: class_teacher_comment || "",
      principal_comment: principal_comment || "",
      updated_at: now,
    }

    const { data, error } = await supabase
      .from("student_comments")
      .upsert(updateData, { onConflict: "student_id,exam_id,academic_year_id,academic_term_id" })
      .select()

    if (error) {
      console.error("[COMMENTS-API] Error saving/updating comment:", error)
      return NextResponse.json({ error: "Failed to update comment", details: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Comment updated successfully",
      data: data?.[0] || null,
    })
  } catch (error: any) {
    console.error("[COMMENTS-API] Error in PUT:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    console.log("[COMMENTS-API] DELETE request for ID:", id)

    if (!id) {
      return NextResponse.json({ error: "Missing comment ID" }, { status: 400 })
    }

    const { data, error } = await supabase.from("student_comments").delete().eq("id", id).select()

    if (error) {
      console.error("[COMMENTS-API] Error deleting comment:", error)
      return NextResponse.json({ error: "Failed to delete comment", details: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Comment deleted successfully",
      data: data[0],
    })
  } catch (error: any) {
    console.error("[COMMENTS-API] Error in DELETE:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}
