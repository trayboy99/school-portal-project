-- Create student_comments table for managing class teacher and principal comments
CREATE TABLE IF NOT EXISTS student_comments (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    reg_number VARCHAR(50) NOT NULL,
    class_id INTEGER NOT NULL,
    exam_id INTEGER NOT NULL,
    academic_year_id INTEGER NOT NULL,
    academic_term_id INTEGER NOT NULL,
    class_teacher_comment TEXT,
    principal_comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_student_comments_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_comments_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_comments_exam FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_comments_academic_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_comments_academic_term FOREIGN KEY (academic_term_id) REFERENCES academic_terms(id) ON DELETE CASCADE,
    
    -- Unique constraint to prevent duplicate comments for same student/exam/session
    CONSTRAINT unique_student_exam_session UNIQUE (student_id, exam_id, academic_year_id, academic_term_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_student_comments_student_id ON student_comments(student_id);
CREATE INDEX IF NOT EXISTS idx_student_comments_class_exam ON student_comments(class_id, exam_id);
CREATE INDEX IF NOT EXISTS idx_student_comments_academic_session ON student_comments(academic_year_id, academic_term_id);

-- Create trigger to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_student_comments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_student_comments_updated_at
    BEFORE UPDATE ON student_comments
    FOR EACH ROW
    EXECUTE FUNCTION update_student_comments_updated_at();

-- Insert some sample comments for testing (optional)
-- These will be inserted only if the students and exams exist
INSERT INTO student_comments (
    student_id, student_name, reg_number, class_id, exam_id, 
    academic_year_id, academic_term_id, class_teacher_comment, principal_comment
) 
SELECT 
    s.id,
    CONCAT(s.first_name, ' ', COALESCE(s.middle_name, ''), ' ', s.surname) as student_name,
    s.reg_number,
    s.current_class as class_id,
    e.id as exam_id,
    e.academic_year_id,
    e.academic_term_id,
    'Sample class teacher comment for ' || s.first_name || '. Shows good progress in studies.',
    'Sample principal comment for ' || s.first_name || '. Demonstrates excellent character and academic potential.'
FROM students s
CROSS JOIN exams e
WHERE s.id <= 3 AND e.id <= 2  -- Only insert for first 3 students and first 2 exams
ON CONFLICT (student_id, exam_id, academic_year_id, academic_term_id) DO NOTHING;
