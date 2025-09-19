-- Drop existing table if it exists (for clean setup)
DROP TABLE IF EXISTS grade_scales CASCADE;

-- Create grade_scales table for configurable grading system
CREATE TABLE grade_scales (
    id SERIAL PRIMARY KEY,
    grade VARCHAR(5) NOT NULL UNIQUE,
    lower_limit INTEGER NOT NULL CHECK (lower_limit >= 0 AND lower_limit <= 100),
    upper_limit INTEGER NOT NULL CHECK (upper_limit >= 0 AND upper_limit <= 100),
    remark VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure lower_limit is less than upper_limit
    CONSTRAINT check_limit_order CHECK (lower_limit < upper_limit)
);

-- Create indexes for better query performance
CREATE INDEX idx_grade_scales_grade ON grade_scales(grade);
CREATE INDEX idx_grade_scales_limits ON grade_scales(lower_limit, upper_limit);

-- Create function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_grade_scales_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to call the function before updates
CREATE TRIGGER trigger_update_grade_scales_updated_at
    BEFORE UPDATE ON grade_scales
    FOR EACH ROW
    EXECUTE FUNCTION update_grade_scales_updated_at();

-- Add table and column comments for documentation
COMMENT ON TABLE grade_scales IS 'Configurable grading system with grade letters, mark ranges, and remarks';
COMMENT ON COLUMN grade_scales.grade IS 'Grade letter (A, B, C, D, E, F, etc.)';
COMMENT ON COLUMN grade_scales.lower_limit IS 'Lower percentage limit for this grade (inclusive)';
COMMENT ON COLUMN grade_scales.upper_limit IS 'Upper percentage limit for this grade (exclusive)';
COMMENT ON COLUMN grade_scales.remark IS 'Descriptive remark for this grade level';

-- Insert default Nigerian grading system
INSERT INTO grade_scales (grade, lower_limit, upper_limit, remark) VALUES
('A', 80, 100, 'Excellent'),
('B', 70, 80, 'Very Good'),
('C', 60, 70, 'Good'),
('D', 50, 60, 'Fair'),
('E', 40, 50, 'Pass'),
('F', 0, 40, 'Fail')
ON CONFLICT (grade) DO NOTHING;

-- Verify the table was created successfully and default records inserted
SELECT 
    'grade_scales table created successfully' as status,
    COUNT(*) as default_grades_inserted
FROM grade_scales;

-- Show table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns
WHERE table_name = 'grade_scales'
ORDER BY ordinal_position;

-- Display the default grading system
SELECT 
    grade,
    lower_limit || '% - ' || upper_limit || '%' as range,
    remark
FROM grade_scales
ORDER BY lower_limit DESC;
