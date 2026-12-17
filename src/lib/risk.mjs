// Pure, testable risk logic for Context Radar. No Forge imports here.
export function daysBetween(a, b) { return Math.floor((b - a) / 86400000); }

export function assessIssue(issue, comments = [], now = new Date()) {
  const f = issue.fields || {};
  const signals = [];
  const add = (points, level, title, detail, action) =>
    signals.push({ points, level, title, detail, action });

  const updated = f.updated ? new Date(f.updated) : null;
  const staleDays = updated ? daysBetween(updated, now) : null;
  const status = (f.status && f.status.name) || 'Unknown';
  const done = f.status && f.status.statusCategory && f.status.statusCategory.key === 'done';
  const priority = (f.priority && f.priority.name) || 'None';

  if (!done && staleDays !== null && staleDays >= 7)
    add(Math.min(30, 10 + staleDays), staleDays >= 21 ? 'high' : 'medium',
      `No update for ${staleDays} days`,
      `Last updated ${updated.toISOString().slice(0, 10)} while status is "${status}".`,
      'Post a status comment or move the issue to reflect reality.');
  if (!done && !f.assignee)
    add(20, 'high', 'No assignee', 'Nobody owns this issue, so nobody is accountable for the next step.',
      'Assign an owner today.');
  if (!done && f.duedate) {
    const dueIn = daysBetween(now, new Date(f.duedate));
    if (dueIn < 0) add(30, 'high', `Overdue by ${-dueIn} day(s)`, `Due date was ${f.duedate}.`,
      'Re-plan the date with stakeholders or escalate.');
    else if (dueIn <= 3) add(18, 'medium', `Due in ${dueIn} day(s)`, `Due date is ${f.duedate}.`,
      'Confirm scope fits the remaining time.');
  }
  if (!done && !f.duedate && /high|highest|critical/i.test(priority))
    add(12, 'medium', `${priority} priority but no due date`,
      'Urgent work without a date tends to drift.', 'Set a due date or lower the priority.');
  const links = f.issuelinks || [];
  const blockedBy = links.filter(l => l.inwardIssue && /block/i.test((l.type && l.type.inward) || ''));
  if (!done && blockedBy.length)
    add(15 + 5 * blockedBy.length, 'high', `Blocked by ${blockedBy.length} issue(s)`,
      blockedBy.map(l => l.inwardIssue.key).join(', '),
      'Chase the blocking issues or find a workaround.');
  const subtasks = f.subtasks || [];
  const openSubs = subtasks.filter(s => !(s.fields && s.fields.status && s.fields.status.statusCategory && s.fields.status.statusCategory.key === 'done'));
  if (!done && subtasks.length && openSubs.length === subtasks.length && staleDays >= 3)
    add(10, 'medium', `${openSubs.length} subtask(s), none started/finished`,
      'All subtasks are still open.', 'Start or prune the subtask list.');
  if (!done && comments.length === 0)
    add(8, 'low', 'No discussion yet', 'Zero comments: decisions and context are not recorded here.',
      'Add context: why this matters and what "done" looks like.');
  if (!f.description)
    add(8, 'low', 'Empty description', 'Teammates (and Rovo) have no written context to work from.',
      'Write a short problem statement and acceptance criteria.');
  if (!(f.labels && f.labels.length) && !(f.components && f.components.length))
    add(5, 'low', 'No labels or components', 'Hard to find in searches, reports and Teamwork Graph queries.',
      'Add a label or component.');

  const score = Math.min(100, signals.reduce((s, x) => s + x.points, 0));
  const band = done ? 'Done' : score >= 50 ? 'At risk' : score >= 25 ? 'Watch' : 'Healthy';
  signals.sort((a, b) => b.points - a.points);
  return {
    key: issue.key, summary: f.summary || '', status, priority, band, score,
    staleDays, assignee: f.assignee ? f.assignee.displayName : null,
    dueDate: f.duedate || null, commentCount: comments.length,
    linkedCount: links.length, subtaskTotal: subtasks.length, subtaskOpen: openSubs.length,
    signals,
    nextActions: signals.slice(0, 3).map(s => s.action)
  };
}

export function relatedJql(issue) {
  const f = issue.fields || {};
  const project = f.project && f.project.key;
  const labels = (f.labels || []).filter(l => /^[A-Za-z0-9_-]+$/.test(l)).slice(0, 3);
  if (!project) return null;
  let jql = `project = "${project}" AND key != "${issue.key}" AND statusCategory != Done`;
  if (labels.length) jql += ` AND labels IN (${labels.map(l => `"${l}"`).join(',')})`;
  return jql + ' ORDER BY updated DESC';
}
