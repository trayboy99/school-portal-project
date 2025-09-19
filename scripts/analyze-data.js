// Analyze the actual data structure from CSV files
async function analyzeData() {
  try {
    console.log("Analyzing data structure...")

    // Fetch students data
    const studentsResponse = await fetch(
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/students_rows-685UKpedGMVTSCnp0EEjbIaFWqZacn.csv",
    )
    const studentsText = await studentsResponse.text()
    const studentsLines = studentsText.split("\n")
    console.log("Students CSV structure:")
    console.log("Header:", studentsLines[0])
    console.log("Sample row:", studentsLines[1])
    console.log("Total students:", studentsLines.length - 1)

    // Fetch classes data
    const classesResponse = await fetch(
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/classes_rows-8gFCXIOupb2EAUocMltXRMcrju0fv2.csv",
    )
    const classesText = await classesResponse.text()
    const classesLines = classesText.split("\n")
    console.log("\nClasses CSV structure:")
    console.log("Header:", classesLines[0])
    console.log("Sample row:", classesLines[1])
    console.log("Total classes:", classesLines.length - 1)

    // Fetch midterm scores data
    const midtermResponse = await fetch(
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/midterm_scores_rows-ZYWkGmdh8lev3fSF73aLOc6YfDejPJ.csv",
    )
    const midtermText = await midtermResponse.text()
    const midtermLines = midtermText.split("\n")
    console.log("\nMidterm Scores CSV structure:")
    console.log("Header:", midtermLines[0])
    console.log("Sample row:", midtermLines[1])
    console.log("Total midterm scores:", midtermLines.length - 1)

    // Parse and analyze relationships
    const studentsData = studentsLines
      .slice(1)
      .map((line) => {
        const cols = line.split(",")
        return {
          id: cols[0],
          current_class: cols[8],
          section: cols[9],
          first_name: cols[4],
          surname: cols[6],
        }
      })
      .filter((s) => s.id)

    const classesData = classesLines
      .slice(1)
      .map((line) => {
        const cols = line.split(",")
        return {
          id: cols[0],
          class_name: cols[1],
          section: cols[2],
        }
      })
      .filter((c) => c.id)

    const midtermData = midtermLines
      .slice(1)
      .map((line) => {
        const cols = line.split(",")
        return {
          student_id: cols[1],
          student_name: cols[7],
          class_name: cols[10],
          subject_name: cols[9],
          total_score: cols[14],
          grade: cols[16],
        }
      })
      .filter((m) => m.student_id)

    console.log("\nData Analysis:")
    console.log("Sample student:", studentsData[0])
    console.log("Sample class:", classesData[0])
    console.log("Sample midterm score:", midtermData[0])

    // Check class matching
    console.log("\nClass matching analysis:")
    const uniqueStudentClasses = [...new Set(studentsData.map((s) => s.current_class))]
    const uniqueClassNames = [...new Set(classesData.map((c) => c.class_name))]
    console.log("Unique student classes:", uniqueStudentClasses.slice(0, 5))
    console.log("Unique class names:", uniqueClassNames.slice(0, 5))
  } catch (error) {
    console.error("Error analyzing data:", error)
  }
}

analyzeData()
