'use client';
// Kumo's Table.* sub-components are undefined in Server Components, hence this client wrapper.
import { Badge, Table } from '@cloudflare/kumo';

export default function UsersTable({ users }) {
  return (
    <Table>
      <Table.Header><Table.Row>{Object.keys(users[0]).map((k) => <Table.Head key={k}>{k}</Table.Head>)}</Table.Row></Table.Header>
      <Table.Body>
        {users.map((u) => (
          <Table.Row key={u.id}>
            {Object.entries(u).map(([k, v]) => (
              <Table.Cell key={k}>{k === 'role' ? <Badge variant={v === 'admin' ? 'error' : 'neutral'}>{v}</Badge> : v}</Table.Cell>
            ))}
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}
