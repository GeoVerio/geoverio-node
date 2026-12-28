# GeoVerio for Node.js

Server-side JavaScript and TypeScript client for Node.js 20 and later. Type declarations are included.

Install version 0.1.1 from [npm](https://www.npmjs.com/package/geoverio/v/0.1.1).

```sh
npm install geoverio@0.1.1
```

Set GEOVERIO_API_KEY in the server environment. Run only the examples you need.

```js
import { GeoVerio, GeoVerioError } from 'geoverio'

const client = new GeoVerio({timeoutMs: 8000})
try {
  const result = await client.ip.lookup('8.8.8.8')
  console.log(result.network?.asn)
} catch (err) {
  if (!(err instanceof GeoVerioError)) throw err
  console.error('Lookup failed', err.status)
}
```

```js
await client.ip.self()
await client.ip.batch(['8.8.8.8', '1.1.1.1'])
await client.address.autocomplete('100 Main St', {state:'CA', limit:3})
await client.tax.lookup('100 Main St, Chico, CA 95928')
await client.payroll.quick(2000, 'TX', {frequency:'biweekly'})
```

The self endpoint sees the server's outbound address. A batch accepts up to 100 IPs. Inspect individual errors. Each answered IP can consume quota. HTTP errors expose a status code. Transport and decoding failures have no status. Requests are never retried automatically.

Run `npm test` in a source checkout to test without a key.

## Usage

[Create a project](https://www.geoverio.com/register?utm_source=github&utm_medium=referral&utm_campaign=geoverio-node) and keep the key on the server. Requests use the project's allowance. Confirm a suggested address before using it. Treat location, tax and paycheck results as estimates. Avoid logging addresses, pay details and credentials.

[API reference](https://www.geoverio.com/docs) · [Guides](https://www.geoverio.com/guides/) · [Plans](https://www.geoverio.com/pricing)

## License

[MIT](LICENSE)
