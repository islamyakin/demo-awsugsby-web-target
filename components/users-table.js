'use client';

import { Badge, Table } from '@cloudflare/kumo';
import { lookup } from '@/lib/utils';

const BADGE = { admin: 'primary', organizer: 'orange', user: 'outline' };

export default function UsersTable({ users, roles }) {
  if (!users?.length) return null;
  return (
    <Table>
      <Table.Header>
        <Table.Row>
          {Object.keys(users[0]).map((k) => <Table.Head key={k}>{k}</Table.Head>)}
          <Table.Head>Ubah role</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {users.map((u) => (
          <Table.Row key={u.id}>
            {Object.entries(u).map(([k, v]) => (
              <Table.Cell key={k}>
                {k === 'role'
                  ? <Badge variant={lookup(BADGE, v) ?? 'secondary'}>{lookup(roles, v) ?? String(v ?? '')}</Badge>
                  : v == null ? '' : String(v)}
              </Table.Cell>
            ))}
            <Table.Cell>
              <form method="POST" action={`/api/admin/users/${u.id}/role`} className="role-form">
                <label className="sr-only" htmlFor={`role-${u.id}`}>Role {String(u.username)}</label>
                <select id={`role-${u.id}`} name="role" defaultValue={String(u.role ?? '')} className="role-form__select">

                  {!Object.hasOwn(roles, u.role) && <option value={String(u.role ?? '')} disabled>{String(u.role ?? '-')}</option>}
                  {Object.entries(roles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <button type="submit" className="btn btn--secondary btn--sm">Simpan</button>
              </form>
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}
