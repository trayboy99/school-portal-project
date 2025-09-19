import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

// GET - Fetch all grade scales
export async function GET() {
  try {
    const { data: gradeScales, error } = await supabase
      .from("grade_scales")
      .select("*")
      .order("lower_limit", { ascending: false })

    if (error) {
      console.error("Error fetching grade scales:", error)
      return NextResponse.json({ error: "Failed to fetch grade scales" }, { status: 500 })
    }

    return NextResponse.json({ gradeScales })
  } catch (error) {
    console.error("Error in GET /api/admin/grading-system:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new grade scale
export async function POST(request: NextRequest) {
  try {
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

    // Check for overlapping ranges
    const { data: existingScales, error: fetchError } = await supabase.from("grade_scales").select("*")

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

    // Check for duplicate grade
    const duplicateGrade = existingScales?.some((scale) => scale.grade.toLowerCase() === grade.toLowerCase())

    if (duplicateGrade) {
      return NextResponse.json({ error: "Grade already exists" }, { status: 400 })
    }

    // Insert new grade scale
    const { data, error } = await supabase
      .from("grade_scales")
      .insert([
        {
          grade: grade.toUpperCase(),
          lower_limit,
          upper_limit,
          remark,
        },
      ])
      .select()

    if (error) {
      console.error("Error creating grade scale:", error)
      return NextResponse.json({ error: "Failed to create grade scale" }, { status: 500 })
    }

    return NextResponse.json({ gradeScale: data[0] }, { status: 201 })
  } catch (error) {
    console.error("Error in POST /api/admin/grading-system:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
