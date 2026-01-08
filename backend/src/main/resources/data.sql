

-- 1. Insert Test Users
INSERT INTO users (id, email, password, role) 
VALUES 
(1, 'admin@test.com', 'testpass', 'Admin'),
(2, 'user@test.com', 'testpass', 'User');

-- 2. Insert Sample Questions
INSERT INTO questions (text, option_a, option_b, option_c, option_d, correct_answer) 
VALUES 
('What is the main purpose of the @Service annotation in Spring Boot?', 
 'To expose REST endpoints', 
 'To hold business logic', 
 'To manage database transactions', 
 'To define configuration beans', 
 'B'),

('Which annotation is used to map HTTP GET requests in a REST controller?', 
 'POSTMapping', 
 'RequestMapping', 
 'GetMapping', 
 'PutMapping', 
 'C'),

('What does JPA stand for?', 
 'Java Persistence API', 
 'Java Programming Access', 
 'Junction Point Application', 
 'JSON Processing Agent', 
 'A');