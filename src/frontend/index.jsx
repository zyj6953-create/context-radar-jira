import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text, Heading, Stack, Inline, Lozenge, Button, SectionMessage, Spinner, Badge
} from '@forge/react';
import { invoke } from '@forge/bridge';

const bandAppearance = { 'At risk': 'removed', Watch: 'moved', Healthy: 'success', Done: 'default' };
const levelAppearance = { high: 'removed', medium: 'moved', low: 'default' };

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true); setError(null);
    invoke('getRadar')
      .then(setData)
      .catch(e => setError(String(e && e.message || e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  if (loading) return <Stack space="space.100"><Spinner /><Text>Scanning context…</Text></Stack>;
  if (error) return (
    <SectionMessage appearance="error" title="Context Radar could not load">
      <Text>{error}</Text>
      <Button onClick={load}>Retry</Button>
    </SectionMessage>
  );
  if (!data) return <Text>No data.</Text>;

  return (
    <Stack space="space.200">
      <Inline space="space.100" alignBlock="center">
        <Heading size="medium">Risk score {data.score}/100</Heading>
        <Lozenge appearance={bandAppearance[data.band] || 'default'}>{data.band}</Lozenge>
        <Button appearance="subtle" onClick={load}>Refresh</Button>
      </Inline>
      <Text>
        {data.key} · {data.status} · Priority: {data.priority} · Owner: {data.assignee || 'Unassigned'}
        {data.dueDate ? ` · Due: ${data.dueDate}` : ' · No due date'}
        {data.staleDays !== null ? ` · Last update ${data.staleDays}d ago` : ''}
      </Text>
      <Inline space="space.100">
        <Badge>{data.commentCount} comments</Badge>
        <Badge>{data.linkedCount} links</Badge>
        <Badge>{data.subtaskOpen}/{data.subtaskTotal} subtasks open</Badge>
      </Inline>

      {data.signals.length === 0 ? (
        <SectionMessage appearance="success" title="No risk signals">
          <Text>This issue has an owner, fresh updates and recorded context. Ship with confidence.</Text>
        </SectionMessage>
      ) : (
        <Stack space="space.150">
          <Heading size="small">Why this score</Heading>
          {data.signals.map((s, i) => (
            <Stack key={i} space="space.050">
              <Inline space="space.100" alignBlock="center">
                <Lozenge appearance={levelAppearance[s.level]}>{s.level} +{s.points}</Lozenge>
                <Text><strong>{s.title}</strong></Text>
              </Inline>
              <Text>{s.detail}</Text>
              <Text>→ {s.action}</Text>
            </Stack>
          ))}
        </Stack>
      )}

      {data.related && data.related.length > 0 && (
        <Stack space="space.100">
          <Heading size="small">Related open work (same project & labels)</Heading>
          {data.related.map(r => (
            <Text key={r.key}>{r.key} — {r.summary} ({r.status}, {r.assignee})</Text>
          ))}
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode><App /></React.StrictMode>
);
