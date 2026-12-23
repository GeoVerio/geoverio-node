import {test} from 'node:test'
import assert from 'node:assert/strict'
import {GeoVerio, GeoVerioError} from '../index.js'
const client = new GeoVerio({apiKey: 'fixture'})

test('six endpoints and credentials', async t => {
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer fixture')
    assert.equal(options.redirect, 'manual')
    requests.push(url.href)
    if (url.pathname.endsWith('/batch')) {
      assert.equal(options.method, 'POST')
      assert.deepEqual(JSON.parse(options.body), {ips: ['8.8.8.8']})
    }
    return Response.json({ok:true})
  })
  assert.deepEqual(await client.ip.lookup('::1'), {ok:true})
  await client.ip.self()
  await client.ip.batch(['8.8.8.8'])
  await client.address.autocomplete('A & B', {limit: 2})
  await client.tax.lookup('95928')
  await client.payroll.quick(20, 'tx')
  assert.deepEqual(requests, [
    'https://ip.geoverio.com/v1/ip/%3A%3A1','https://ip.geoverio.com/v1/ip/self',
    'https://ip.geoverio.com/v1/ip/batch','https://autocomplete.geoverio.com/v1/autocomplete?q=A+%26+B&limit=2',
    'https://tax.geoverio.com/v1/tax?address=95928',
    'https://payroll.geoverio.com/v1/paycheck/quick?gross=20&state=TX&frequency=biweekly'
  ])
})
test('reject bad inputs', async () => {
  await assert.rejects(client.ip.lookup('example.com'),TypeError)
  await assert.rejects(client.ip.batch([]),TypeError)
  await assert.rejects(client.payroll.quick(0,'CA'),TypeError)
  await assert.rejects(client.address.autocomplete('x'),TypeError)
})
test('safe failures', async t => {
  let status = 302
  t.mock.method(globalThis, 'fetch', async () => new Response('fixture', {status}))
  for (status of [302,401,429,500,200]) {
    await assert.rejects(client.ip.self(), e => e instanceof GeoVerioError &&
      e.status === (status===200 ? null : status) && !e.message.includes('fixture'))
  }
})
