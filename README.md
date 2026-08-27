# PureAuth-JavaScript-Example

Official **JavaScript / Node.js 18+** client SDK for [PureAuth](https://auth.purexit.online).

HMAC-signed Client API · Default base: `https://api.purexit.online`

## Install

```bash
npm install github:PureAuth/PureAuth-JavaScript-Example
# or copy this folder into your project
```

## Quick start

```js
import { PureAuth } from "@pureauth/js";

const app = new PureAuth({
  name: "MyApp",
  ownerId: "YOUR_APP_ID",
  secret: "YOUR_APP_SECRET",
  version: "1.0.0",
});
await app.init();
await app.loginLicense("LICENSE-KEY", "PC-1");
console.log(await app.validate());
```

## Flow

`init` → `login` / `loginLicense` / `register` → `validate`

## Links

- Panel: https://auth.purexit.online  
- Docs: https://auth.purexit.online/docs  
- Org: https://github.com/PureAuth  

## License

MIT — see [LICENSE.md](LICENSE.md)
