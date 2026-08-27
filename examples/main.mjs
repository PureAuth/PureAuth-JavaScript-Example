import { PureAuth } from "../src/index.js";

const app = new PureAuth({
  name: "MyApp",
  ownerId: "YOUR_APP_ID",
  secret: "YOUR_APP_SECRET",
  version: "1.0.0",
  api: "https://api.purexit.online",
});

await app.init();
await app.loginLicense("LICENSE-KEY", "PC-1");
console.log(await app.validate());
