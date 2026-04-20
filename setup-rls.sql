-- Run these commands in your Supabase SQL Editor to enable login functionality

-- Enable Row Level Security on all tables
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

-- Create policies to allow login queries (SELECT access)
CREATE POLICY "Allow student login" ON students FOR SELECT USING (true);
CREATE POLICY "Allow faculty login" ON faculty FOR SELECT USING (true);
CREATE POLICY "Allow academic data access" ON academic_data FOR SELECT USING (true);
CREATE POLICY "Allow prediction access" ON predictions FOR SELECT USING (true);

-- Allow faculty to manage data (INSERT, UPDATE, DELETE)
CREATE POLICY "Allow faculty to manage students" ON students FOR ALL USING (true);
CREATE POLICY "Allow faculty to manage academic data" ON academic_data FOR ALL USING (true);
CREATE POLICY "Allow faculty to manage predictions" ON predictions FOR ALL USING (true);

-- Insert sample data for testing
INSERT INTO students (roll_number, name, year, department, password) VALUES
('CS001', 'John Doe', '3rd', 'Computer Science', 'password123');

INSERT INTO faculty (faculty_reg_number, name, department, password) VALUES
('FAC001', 'Dr. Jane Smith', 'Computer Science', 'faculty123');

INSERT INTO academic_data (roll_number, attendance, internal_marks, assignment_score, previous_gpa) VALUES
('CS001', 85, 42, 88, 8.2);

INSERT INTO predictions (roll_number, predicted_performance, risk_level, suggestion) VALUES
('CS001', 'Excellent', 'Low', 'Outstanding performance! Keep maintaining your consistency.');

-- Optional: More restrictive policies (uncomment if you want better security)
-- These would only allow users to see their own data, but require authentication setup
-- CREATE POLICY "Students can read own data" ON students FOR SELECT USING (auth.uid()::text = roll_number);
-- CREATE POLICY "Faculty can read own data" ON faculty FOR SELECT USING (auth.uid()::text = faculty_reg_number);