-- Fix terminal scores table constraints - Final Version
-- This script will handle existing data and update constraints properly

-- First, check what we're working with
SELECT 'Checking current terminal_scores table structure and constraints...' as status;

-- Show current constraints
SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'terminal_scores'::regclass 
AND contype = 'c'
ORDER BY conname;

-- Check for constraint violations in existing data
SELECT 
    COUNT(*) as total_records,
    COUNT(CASE WHEN ca1_score > 20 OR ca1_score < 0 THEN 1 END) as ca1_violations,
    COUNT(CASE WHEN ca2_score > 20 OR ca2_score < 0 THEN 1 END) as ca2_violations,
    COUNT(CASE WHEN exam_score > 60 OR exam_score < 0 THEN 1 END) as exam_violations,
    COUNT(CASE WHEN total_score > 100 OR total_score < 0 THEN 1 END) as total_violations,
    COUNT(CASE WHEN percentage > 100 OR percentage < 0 THEN 1 END) as percentage_violations,
    MAX(ca1_score) as max_ca1,
    MAX(ca2_score) as max_ca2,
    MAX(exam_score) as max_exam,
    MAX(total_score) as max_total,
    MAX(percentage) as max_percentage
FROM terminal_scores;

-- Fix any existing data that violates the new constraints
UPDATE terminal_scores 
SET 
    ca1_score = LEAST(GREATEST(ca1_score, 0), 20),
    ca2_score = LEAST(GREATEST(ca2_score, 0), 20),
    exam_score = LEAST(GREATEST(exam_score, 0), 60),
    updated_at = NOW()
WHERE 
    ca1_score > 20 OR ca1_score < 0 OR
    ca2_score > 20 OR ca2_score < 0 OR
    exam_score > 60 OR exam_score < 0;

-- Recalculate total_score and percentage for updated records
UPDATE terminal_scores 
SET 
    total_score = ca1_score + ca2_score + exam_score,
    updated_at = NOW()
WHERE total_score != (ca1_score + ca2_score + exam_score);

UPDATE terminal_scores 
SET 
    percentage = ROUND((total_score::numeric / 100) * 100),
    updated_at = NOW()
WHERE percentage != ROUND((total_score::numeric / 100) * 100);

-- Now drop existing constraints
ALTER TABLE terminal_scores DROP CONSTRAINT IF EXISTS terminal_scores_ca1_score_check;
ALTER TABLE terminal_scores DROP CONSTRAINT IF EXISTS terminal_scores_ca2_score_check;
ALTER TABLE terminal_scores DROP CONSTRAINT IF EXISTS terminal_scores_exam_score_check;
ALTER TABLE terminal_scores DROP CONSTRAINT IF EXISTS terminal_scores_total_score_check;
ALTER TABLE terminal_scores DROP CONSTRAINT IF EXISTS terminal_scores_percentage_check;

-- Add new constraints with proper limits
ALTER TABLE terminal_scores ADD CONSTRAINT terminal_scores_ca1_score_check 
    CHECK (ca1_score >= 0 AND ca1_score <= 20);

ALTER TABLE terminal_scores ADD CONSTRAINT terminal_scores_ca2_score_check 
    CHECK (ca2_score >= 0 AND ca2_score <= 20);

ALTER TABLE terminal_scores ADD CONSTRAINT terminal_scores_exam_score_check 
    CHECK (exam_score >= 0 AND exam_score <= 60);

ALTER TABLE terminal_scores ADD CONSTRAINT terminal_scores_total_score_check 
    CHECK (total_score >= 0 AND total_score <= 100);

ALTER TABLE terminal_scores ADD CONSTRAINT terminal_scores_percentage_check 
    CHECK (percentage >= 0 AND percentage <= 100);

-- Add helpful comments
COMMENT ON TABLE terminal_scores IS 'Terminal scores: CA1=Midterm(CA1+CA2) max 20, CA2=Midterm(Exam) max 20, Exam=Terminal max 60';
COMMENT ON COLUMN terminal_scores.ca1_score IS 'Combined midterm CA1 + CA2 scores (0-20)';
COMMENT ON COLUMN terminal_scores.ca2_score IS 'Midterm exam score transferred (0-20)';
COMMENT ON COLUMN terminal_scores.exam_score IS 'Terminal exam score (0-60)';
COMMENT ON COLUMN terminal_scores.total_score IS 'Total score out of 100 (CA1+CA2+Exam)';

-- Verify the new constraints
SELECT 'New constraints added successfully' as status;

SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'terminal_scores'::regclass 
AND contype = 'c'
ORDER BY conname;

-- Final verification - check for any remaining violations
SELECT 
    COUNT(*) as total_records,
    COUNT(CASE WHEN ca1_score > 20 OR ca1_score < 0 THEN 1 END) as ca1_violations,
    COUNT(CASE WHEN ca2_score > 20 OR ca2_score < 0 THEN 1 END) as ca2_violations,
    COUNT(CASE WHEN exam_score > 60 OR exam_score < 0 THEN 1 END) as exam_violations
FROM terminal_scores;

SELECT 'Terminal scores constraints updated successfully!' as final_status;
