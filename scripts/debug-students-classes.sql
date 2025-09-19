-- Debug script to understand the relationship between students and classes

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

-- Show sample students with their current_class values
SELECT id, first_name, surname, current_class, status
FROM students 
WHERE status = 'active'
LIMIT 10;

-- Show all classes
SELECT id, class_name, section, status
FROM classes 
WHERE status = 'active'
ORDER BY class_name;

-- Check if students have class_id field
SELECT DISTINCT current_class 
FROM students 
WHERE current_class IS NOT NULL
ORDER BY current_class;

-- Try to match students to classes
SELECT 
    c.id as class_id,
    c.class_name,
    c.section,
    CONCAT(c.class_name, ' ', c.section) as full_class_name,
    COUNT(s.id) as student_count
FROM classes c
LEFT JOIN students s ON (
    s.current_class = c.class_name 
    OR s.current_class = CONCAT(c.class_name, ' ', c.section)
    OR s.current_class LIKE CONCAT('%', c.class_name, '%')
)
WHERE c.status = 'active' AND (s.status = 'active' OR s.status IS NULL)
GROUP BY c.id, c.class_name, c.section
ORDER BY c.class_name;

-- Check if there's a separate class_id field in students
SELECT COUNT(*) as has_class_id_field
FROM information_schema.columns 
WHERE table_name = 'students' AND column_name = 'class_id';
