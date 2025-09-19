-- Enhanced debug script based on the actual CSV data structure

-- Check the structure of students table
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'students' 
ORDER BY ordinal_position;

-- Check the structure of classes table
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'classes' 
ORDER BY ordinal_position;

-- Show sample students with their current_class and section values
SELECT id, first_name, surname, current_class, section, status
FROM students 
WHERE status = 'Active'
LIMIT 10;

-- Show all classes with their sections
SELECT id, class_name, section, status
FROM classes 
WHERE status = 'active'
ORDER BY class_name, section;

-- Check distinct combinations of current_class and section in students
SELECT DISTINCT current_class, section, COUNT(*) as student_count
FROM students 
WHERE current_class IS NOT NULL AND status = 'Active'
GROUP BY current_class, section
ORDER BY current_class, section;

-- Try to match students to classes based on class_name and section
SELECT 
    c.id as class_id,
    c.class_name,
    c.section as class_section,
    CONCAT(c.class_name, ' ', c.section) as full_class_name,
    COUNT(s.id) as student_count,
    STRING_AGG(CONCAT(s.first_name, ' ', s.surname), ', ') as students
FROM classes c
LEFT JOIN students s ON (
    s.current_class = c.class_name 
    AND s.section = c.section
    AND s.status = 'Active'
)
WHERE c.status = 'active'
GROUP BY c.id, c.class_name, c.section
ORDER BY c.class_name, c.section;

-- Check for any mismatches in class names or sections
SELECT 
    'Students with classes not in classes table' as issue,
    s.current_class,
    s.section,
    COUNT(*) as count
FROM students s
LEFT JOIN classes c ON (s.current_class = c.class_name AND s.section = c.section)
WHERE s.status = 'Active' AND c.id IS NULL
GROUP BY s.current_class, s.section
HAVING COUNT(*) > 0

UNION ALL

SELECT 
    'Classes with no students' as issue,
    c.class_name,
    c.section,
    0 as count
FROM classes c
LEFT JOIN students s ON (s.current_class = c.class_name AND s.section = c.section AND s.status = 'Active')
WHERE c.status = 'active' AND s.id IS NULL;

-- Show sample data for verification
SELECT 
    'Sample student data' as type,
    CONCAT(first_name, ' ', surname) as name,
    current_class,
    section,
    reg_number
FROM students 
WHERE status = 'Active'
LIMIT 5;
