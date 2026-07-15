// backend/utils/examStatus.js
//
// Single source of truth for computing exam status from the clock, so the
// teacher and student modules never disagree on what "ongoing" means.
// The `exams.status` column in the DB is not authoritative — it's not
// updated on a timer — so every read recomputes status live from
// exam_date/start_time/end_time instead of trusting the stored value.

function computeExamStatus(exam_date, start_time, end_time) {
    const now = new Date();
    const start = new Date(`${exam_date}T${start_time}`);
    const end = new Date(`${exam_date}T${end_time}`);
  
    if (now < start) return "scheduled";
    if (now >= start && now <= end) return "ongoing";
    return "completed";
  }
  
  function withComputedStatus(exam) {
    return { ...exam, status: computeExamStatus(exam.exam_date, exam.start_time, exam.end_time) };
  }
  
  module.exports = { computeExamStatus, withComputedStatus };