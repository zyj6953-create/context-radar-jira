import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { assessIssue, relatedJql } from '../lib/risk.mjs';

const resolver = new Resolver();

async function jira(path) {
  const res = await api.asUser().requestJira(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Jira API ${res.status}: ${await res.text()}`);
  return res.json();
}

resolver.define('getRadar', async ({ context }) => {
  const key = context.extension.issue.key;
  const fields = 'summary,status,priority,assignee,duedate,updated,created,labels,components,issuelinks,subtasks,description,project';
  const issue = await jira(route`/rest/api/3/issue/${key}?fields=${fields}`);
  let comments = [];
  try {
    const c = await jira(route`/rest/api/3/issue/${key}/comment?maxResults=50`);
    comments = c.comments || [];
  } catch (e) { /* comments are optional context */ }

  const report = assessIssue(issue, comments, new Date());

  let related = [];
  const jql = relatedJql(issue);
  if (jql) {
    try {
      const search = await jira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=5&fields=summary,status,assignee,updated`);
      related = (search.issues || []).map(i => ({
        key: i.key,
        summary: i.fields.summary,
        status: i.fields.status && i.fields.status.name,
        assignee: i.fields.assignee ? i.fields.assignee.displayName : 'Unassigned'
      }));
    } catch (e) { /* related search is best-effort */ }
  }
  return { ...report, related };
});

export const handler = resolver.getDefinitions();
