process.env.SHARE_MOCK = '1';
process.env.SITE_HOST = 'wwwdotmyportfolio.netlify.app';
import { handler } from '../netlify/functions/share.js';

async function run() {
  const event = { queryStringParameters: { username: 'Developer', slug: 'bl-bmbn', type: 'blog' } };
  const result = await handler(event, {});
  console.log('STATUS:', result.statusCode);
  console.log('HEADERS:', result.headers);
  console.log('BODY:\n', result.body);
}
run().catch(err => { console.error(err); process.exit(1); });
