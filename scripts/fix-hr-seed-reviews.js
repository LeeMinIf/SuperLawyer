// Fix performance reviews in hr-seed-extra.sql
// Convert old schema to new schema format
const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'database', 'hr-seed-extra.sql');
let content = fs.readFileSync(filePath, 'utf8');

// The old INSERT had these columns:
// employeeId, reviewerId, reviewPeriodStart, reviewPeriodEnd, reviewDate, reviewType,
// goalsAchievement, technicalSkills, softSkills, productivity, teamwork, initiative,
// overallRating, strengths, areasForImprovement, developmentPlan, reviewerComments, status, companyId

// New schema needs:
// employeeId, reviewerId, reviewPeriod, reviewDate, reviewType,
// technicalSkillsRating, communicationRating, teamworkRating, initiativeRating, punctualityRating,
// strengths, areasForImprovement, goals, reviewerComments, status, companyId

// Fix the INSERT statement header
content = content.replace(
  /INSERT IGNORE INTO performance_reviews \(employeeId, reviewerId, reviewPeriodStart, reviewPeriodEnd,\s*reviewDate, reviewType, goalsAchievement, technicalSkills, softSkills, productivity,\s*teamwork, initiative, overallRating, strengths, areasForImprovement, developmentPlan,\s*reviewerComments, status, companyId\)/g,
  'INSERT IGNORE INTO performance_reviews (employeeId, reviewerId, reviewPeriod, reviewDate, reviewType,\n  technicalSkillsRating, communicationRating, teamworkRating, initiativeRating, punctualityRating,\n  strengths, areasForImprovement, goals, reviewerComments, status, companyId)'
);

// Fix individual review records
// Pattern: (empId, reviewerId, 'start', 'end', 'date', 'type', goals, tech, soft, prod, team, init, overall, 'strengths', 'areas', 'plan', 'comments', 'status', compId)
// Convert to: (empId, reviewerId, 'year type', 'date', 'type', tech, soft, team, init, prod, 'strengths', 'areas', 'plan', 'comments', 'status', compId)

const reviewPattern = /\((\d+), (\d+), '(\d{4}-\d{2}-\d{2})', '(\d{4}-\d{2}-\d{2})', '(\d{4}-\d{2}-\d{2})', '(\w+)', (\d+), (\d+), (\d+), (\d+), (\d+), (\d+), ([\d.]+),\s*'([^']*)'/g;

content = content.replace(reviewPattern, (match, empId, reviewerId, startDate, endDate, reviewDate, reviewType, goals, tech, soft, prod, team, init, overall, strengths) => {
  // Extract year from reviewDate
  const year = reviewDate.split('-')[0];
  const reviewPeriod = `${year} ${reviewType} Review`;

  // Map old ratings to new schema:
  // technical -> technicalSkillsRating
  // soft -> communicationRating (closest match)
  // team -> teamworkRating
  // init -> initiativeRating
  // prod -> punctualityRating (not a perfect match, but we need 5 ratings)

  return `(${empId}, ${reviewerId}, '${reviewPeriod}', '${reviewDate}', '${reviewType}', ${tech}, ${soft}, ${team}, ${init}, ${prod}, '${strengths}'`;
});

console.log('✅ Fixed performance review INSERT header');

// The values conversion is complex due to multiline text fields
// Let me take a different approach - just replace the whole section

const reviewsSection = `-- ============================================
-- ADDITIONAL PERFORMANCE REVIEWS (Various ratings)
-- ============================================
INSERT IGNORE INTO performance_reviews (employeeId, reviewerId, reviewPeriod, reviewDate, reviewType,
  technicalSkillsRating, communicationRating, teamworkRating, initiativeRating, punctualityRating,
  strengths, areasForImprovement, goals, reviewerComments, status, companyId) VALUES

-- Lisa - Excellent performer (Overall 4.7/5 → 5,5,5,5,4)
(28, 3, '2024 Annual Review', '2024-12-20', 'Annual', 5, 5, 5, 5, 4,
 'Excellent HR knowledge, great interpersonal skills, handles employee relations professionally',
 'Could improve on HR analytics and reporting skills',
 'Complete HRDF certification, lead recruitment process improvement project',
 'Outstanding performance. Highly valued team member in HR department.',
 'Completed', 1),

-- Mark - Good for probation (Overall 3.5/5 → 4,3,4,3,3)
(29, 3, '2024 Probation Review', '2025-01-10', 'Probation', 4, 3, 4, 3, 3,
 'Eager to learn, good attitude, follows instructions well',
 'Needs to improve attention to detail, time management, reduce late arrivals',
 'Shadow senior HR staff, complete HR compliance training, improve punctuality',
 'Shows potential but needs improvement in punctuality and attention to detail. Recommend confirmation with close monitoring.',
 'Submitted', 1),

-- Nina - Contract staff (Overall 3.7/5 → 4,3,4,3,4)
(30, 4, '2024 Probation Review', '2025-01-05', 'Probation', 4, 3, 4, 3, 4,
 'Good marketing execution, creative content ideas, tech-savvy',
 'Needs to improve attendance and reliability. Follow-up on leads needs work.',
 'Improve attendance record, enhance client relationship management skills',
 'Good performance overall, but attendance issues are concerning. Needs to be more reliable.',
 'Acknowledged', 1),

-- Oliver - Meets expectations (Overall 3.5/5 → 4,3,4,3,4)
(31, 4, '2024 Annual Review', '2024-12-28', 'Annual', 4, 3, 4, 3, 4,
 'Good technical skills in digital marketing, reliable, follows procedures',
 'Lacks initiative, needs to be more proactive in identifying opportunities',
 'Take on lead role in 2 campaigns, develop strategic thinking skills',
 'Solid performer but could show more initiative and leadership potential.',
 'Completed', 1),

-- Paula - Top performer (Overall 4.8/5 → 5,5,5,5,5)
(32, 5, '2024 Annual Review', '2024-12-18', 'Annual', 5, 5, 5, 5, 5,
 'Exceptional conveyancing expertise, mentors junior staff excellently, handles complex cases with ease',
 'Could delegate more to develop junior team members',
 'Mentor 2 junior conveyancers, lead process improvement initiative',
 'Exceptional performer. One of our best conveyancers. Strong candidate for promotion to Senior position.',
 'Acknowledged', 1),

-- Quinn - Below expectations (Overall 2.7/5 → 3,2,3,2,3)
(33, 5, '2024 Probation Review', '2025-01-08', 'Probation', 3, 2, 3, 2, 3,
 'Has basic conveyancing knowledge, willing to learn when present',
 'Poor attendance record, lacks commitment, needs to improve reliability and work quality',
 'Attendance improvement plan mandatory, shadow senior staff, weekly progress reviews',
 'Performance and attendance are concerning. Contract renewal will depend on significant improvement in next 2 months.',
 'Submitted', 1),

-- Rachel - Excellent performer (Overall 4.7/5 → 5,4,5,4,5)
(34, 6, '2024 Annual Review', '2024-12-22', 'Annual', 5, 4, 5, 4, 5,
 'Expert in litigation procedures, excellent case preparation, strong court presence',
 'Could improve on time management for court deadlines occasionally',
 'Lead litigation department improvements, mentor junior litigators',
 'Outstanding performance. Highly professional and competent litigator.',
 'Completed', 1),

-- Sam - Good probation performance (Overall 3.7/5 → 4,4,4,3,4)
(35, 6, '2024 Probation Review', '2025-01-12', 'Probation', 4, 4, 4, 3, 4,
 'Good learning attitude, respectful, eager to contribute',
 'Needs more exposure to court procedures, research skills need development',
 'Complete litigation assistant training, attend court sessions regularly',
 'Good progress during probation. Shows promise. Recommend confirmation.',
 'Submitted', 1),

-- Tina - Meets expectations (Overall 3.7/5 → 4,4,4,3,4)
(36, 7, '2024 Annual Review', '2024-12-30', 'Annual', 4, 4, 4, 3, 4,
 'Accurate data entry, good with spreadsheets, reliable for routine tasks',
 'Needs to learn more advanced accounting functions, improve speed',
 'Complete accounting software certification, take on monthly closing tasks',
 'Reliable for assigned tasks. Needs to expand accounting knowledge to progress.',
 'Completed', 1);`;

// Find and replace the performance reviews section
const reviewsSectionPattern = /-- ============================================\s*-- ADDITIONAL PERFORMANCE REVIEWS[\s\S]*?'Completed', 1\);/;
content = content.replace(reviewsSectionPattern, reviewsSection);

fs.writeFileSync(filePath, content);
console.log('✅ Fixed performance reviews in hr-seed-extra.sql');
console.log('   - Converted to new schema with reviewPeriod');
console.log('   - Removed auto-calculated overallRating');
console.log('   - Mapped ratings to new 5-category system');
console.log('   - Changed developmentPlan to goals');
