-- Check current constraints on terminal_scores table
SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'terminal_scores'::regclass 
AND contype = 'c'
ORDER BY conname;

-- Check table structure
\d terminal_scores;

-- Check sample data to understand current values
SELECT 
    ca1_score, ca2_score, exam_score, total_score, percentage,
    student_name, subject_name
FROM terminal_scores 
LIMIT 5;

-- Check if there are any existing records that might violate new constraints
SELECT 
    COUNT(*) as total_records,
    COUNT(CASE WHEN ca1_score > 20 THEN 1 END) as ca1_violations,
    COUNT(CASE WHEN ca2_score > 20 THEN 1 END) as ca2_violations,
    COUNT(CASE WHEN exam_score > 60 THEN 1 END) as exam_violations,
    MAX(ca1_score) as max_ca1,
    MAX(ca2_score) as max_ca2,
    MAX(exam_score) as max_exam
FROM terminal_scores;
