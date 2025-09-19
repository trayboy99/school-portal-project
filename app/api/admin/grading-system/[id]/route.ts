import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

// PUT - Update grade scale
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid grade scale ID" }, { status: 400 })
    }

    const body = await request.json()
    const { grade, lower_limit, upper_limit, remark } = body

    // Validation
    if (!grade || typeof lower_limit !== "number" || typeof upper_limit !== "number" || !remark) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (lower_limit < 0 || lower_limit > 100 || upper_limit < 0 || upper_limit > 100) {
      return NextResponse.json({ error: "Limits must be between 0 and 100" }, { status: 400 })
    }

    if (lower_limit >= upper_limit) {
      return NextResponse.json({ error: "Lower limit must be less than upper limit" }, { status: 400 })
    }

    // Check for overlapping ranges (excluding current record)
    const { data: existingScales, error: fetchError } = await supabase.from("grade_scales").select("*").neq("id", id)

    if (fetchError) {
      console.error("Error checking existing scales:", fetchError)
      return NextResponse.json({ error: "Failed to validate grade scale" }, { status: 500 })
    }

    // Check for overlaps
    const hasOverlap = existingScales?.some(
      (scale) =>
        (lower_limit >= scale.lower_limit && lower_limit < scale.upper_limit) ||
        (upper_limit > scale.lower_limit && upper_limit <= scale.upper_limit) ||
        (lower_limit <= scale.lower_limit && upper_limit >= scale.upper_limit),
    )

    if (hasOverlap) {
      return NextResponse.json({ error: "Grade range overlaps with existing scale" }, { status: 400 })
    }

    // Check for duplicate grade (excluding current record)
    const duplicateGrade = existingScales?.some((scale) => scale.grade.toLowerCase() === grade.toLowerCase())

    if (duplicateGrade) {
      return NextResponse.json({ error: "Grade already exists" }, { status: 400 })
    }

    // Update grade scale
    const { data, error } = await supabase
      .from("grade_scales")
      .update({
        grade: grade.toUpperCase(),
        lower_limit,
        upper_limit,
        remark,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()

    if (error) {
      console.error("Error updating grade scale:", error)
      return NextResponse.json({ error: "Failed to update grade scale" }, { status: 500 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "Grade scale not found" }, { status: 404 })
    }

    return NextResponse.json({ gradeScale: data[0] })
  } catch (error) {
    console.error("Error in PUT /api/admin/grading-system:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete grade scale
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid grade scale ID" }, { status: 400 })
    }

    // Delete grade scale
    const { error } = await supabase.from("grade_scales").delete().eq("id", id)

    if (error) {
      console.error("Error deleting grade scale:", error)
      return NextResponse.json({ error: "Failed to delete grade scale" }, { status: 500 })
    }

    return NextResponse.json({ message: "Grade scale deleted successfully" })
  } catch (error) {
    console.error("Error in DELETE /api/admin/grading-system:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
