import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const classId = searchParams.get("classId")

    if (!classId) {
      return NextResponse.json({ error: "Class ID is required" }, { status: 400 })
    }

    console.log("[STUDENTS-BY-CLASS] Fetching students for class ID:", classId)

    // Get class information first
    const { data: classData, error: classError } = await supabase
      .from("classes")
      .select("id, class_name, section")
      .eq("id", classId)
      .single()

    if (classError || !classData) {
      console.error("[STUDENTS-BY-CLASS] Error fetching class:", classError)
      return NextResponse.json([], { status: 200 })
    }

    console.log("[STUDENTS-BY-CLASS] Class data:", classData)

    // Try multiple strategies to find students
    let studentsData: any[] = []

    // Strategy 1: Match by current_class = class_name AND section = section
    console.log("[STUDENTS-BY-CLASS] Strategy 1: Exact match by class_name and section")
    const { data: students1, error: error1 } = await supabase
      .from("students")
      .select(`
        id, 
        first_name, 
        middle_name, 
        surname, 
        reg_number, 
        current_class, 
        section,
        status
      `)
      .eq("current_class", classData.class_name)
      .eq("section", classData.section)
      .eq("status", "Active")
      .order("first_name")

    if (!error1 && students1 && students1.length > 0) {
      console.log("[STUDENTS-BY-CLASS] Strategy 1 found:", students1.length, "students")
      studentsData = students1
    } else {
      console.log("[STUDENTS-BY-CLASS] Strategy 1 found 0 students, trying strategy 2")

      // Strategy 2: Match by current_class containing class_name
      const { data: students2, error: error2 } = await supabase
        .from("students")
        .select(`
          id, 
          first_name, 
          middle_name, 
          surname, 
          reg_number, 
          current_class, 
          section,
          status
        `)
        .ilike("current_class", `%${classData.class_name}%`)
        .eq("status", "Active")
        .order("first_name")

      if (!error2 && students2 && students2.length > 0) {
        console.log("[STUDENTS-BY-CLASS] Strategy 2 found:", students2.length, "students")
        studentsData = students2
      } else {
        console.log("[STUDENTS-BY-CLASS] Strategy 2 found 0 students, trying strategy 3")

        // Strategy 3: Match by class field (fallback)
        const { data: students3, error: error3 } = await supabase
          .from("students")
          .select(`
            id, 
            first_name, 
            middle_name, 
            surname, 
            reg_number, 
            current_class, 
            class,
            section,
            status
          `)
          .eq("class", classData.class_name)
          .eq("status", "Active")
          .order("first_name")

        if (!error3 && students3) {
          console.log("[STUDENTS-BY-CLASS] Strategy 3 found:", students3.length, "students")
          studentsData = students3
        }
      }
    }

    // Process and format the students data
    const processedStudents = (studentsData || []).map((student) => ({
      id: student.id,
      first_name: student.first_name || "",
      middle_name: student.middle_name || "",
      surname: student.surname || "",
      reg_number: student.reg_number || "",
      class_id: Number.parseInt(classId),
      class_name: student.current_class || student.class || `${classData.class_name} ${classData.section}`,
      section: student.section || classData.section,
    }))

    console.log("[STUDENTS-BY-CLASS] Returning", processedStudents.length, "processed students")
    return NextResponse.json(processedStudents)
  } catch (error) {
    console.error("[STUDENTS-BY-CLASS] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
