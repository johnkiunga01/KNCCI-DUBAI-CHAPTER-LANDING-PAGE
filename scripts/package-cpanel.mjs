import { mkdir, cp, writeFile, rm } from 'node:fs/promises';
const root = 'cpanel';
await rm(root, { recursive: true, force: true });
await mkdir(root, { recursive: true });
await cp('dist', `${root}/public_html`, { recursive: true });
await mkdir(`${root}/kncci-server`, { recursive: true });
for (const file of [
  'bootstrap.php',
  'config.example.php',
  'forms.json',
  'schema.sql',
  'worker.php',
])
  await cp(`server/${file}`, `${root}/kncci-server/${file}`);
await mkdir(`${root}/kncci-server/storage`, { recursive: true });
await writeFile(`${root}/kncci-server/storage/.gitkeep`, '');
await cp('DEPLOYMENT.md', `${root}/DEPLOYMENT.md`);
console.log(
  'cPanel package prepared: public_html + private kncci-server. No credentials or development database included.',
);
