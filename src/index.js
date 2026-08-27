/**
 * Official PureAuth JavaScript / Node SDK
 * HMAC-signed Client API — Init → Login/Register → Validate
 */
import { createHash, createHmac, randomBytes } from "node:crypto";

const DEFAULT_API = "https://api.purexit.online";

export class PureAuthError extends Error {
  constructor(message, payload) {
    super(message);
    this.name = "PureAuthError";
    this.payload = payload;
  }
}

export class PureAuth {
  /**
   * @param {{ name?: string, ownerId?: string, appId?: string, secret: string, version?: string, api?: string }} opts
   */
  constructor(opts = {}) {
    this.appId = opts.ownerId || opts.appId || "";
    this.secret = opts.secret || "";
    this.api = (opts.api || DEFAULT_API).replace(/\/$/, "");
    this.name = opts.name || "";
    this.version = opts.version || "1.0.0";
    this.sessionId = null;
    this.user = null;
    this.license = null;
    if (!this.appId || !this.secret) {
      throw new Error("ownerId/appId and secret are required");
    }
  }

  _sign(method, path, bodyBuf) {
    const ts = Math.floor(Date.now() / 1000).toString();
    const nonce = randomBytes(16).toString("hex");
    const bodyHash = createHash("sha256").update(bodyBuf).digest("hex");
    const canonical = `${ts}.${nonce}.${method.toUpperCase()}.${path}.${bodyHash}`;
    const sig = createHmac("sha256", this.secret).update(canonical).digest("hex");
    const headers = {
      "Content-Type": "application/json",
      "X-PA-App-Id": this.appId,
      "X-PA-Timestamp": ts,
      "X-PA-Nonce": nonce,
      "X-PA-Signature": sig,
    };
    if (this.sessionId) headers["X-PA-Session"] = this.sessionId;
    return headers;
  }

  async _request(method, path, payload) {
    const bodyStr = payload == null ? "" : JSON.stringify(payload);
    const bodyBuf = Buffer.from(bodyStr, "utf8");
    const headers = this._sign(method, path, bodyBuf);
    const res = await fetch(this.api + path, {
      method,
      headers,
      body: method.toUpperCase() === "GET" ? undefined : bodyStr,
    });
    const data = await res.json().catch(() => ({}));
    if (!data.success) {
      throw new PureAuthError(data?.error?.message || "request failed", data);
    }
    return data.data || {};
  }

  async init(version, hash = "", token = "") {
    const data = await this._request("POST", "/v1/client/init", {
      version: version || this.version,
      hash,
      token,
    });
    this.sessionId = data.session_id || null;
    return data;
  }

  async login({ username = "", password = "", licenseKey = "", hwid = "", deviceType = "" } = {}) {
    const data = await this._request("POST", "/v1/client/login", {
      session_id: this.sessionId,
      username,
      password,
      license_key: licenseKey,
      hwid,
      device_type: deviceType,
    });
    this.user = data.user ?? null;
    this.license = data.license ?? null;
    return data;
  }

  async loginLicense(licenseKey, hwid = "") {
    return this.login({ licenseKey, hwid });
  }

  async register({ username, password, licenseKey, hwid = "", email = "" }) {
    const data = await this._request("POST", "/v1/client/register", {
      session_id: this.sessionId,
      username,
      password,
      license_key: licenseKey,
      hwid,
      email,
    });
    this.user = data.user ?? null;
    this.license = data.license ?? null;
    return data;
  }

  async validate() {
    return this._request("POST", "/v1/client/validate", { session_id: this.sessionId });
  }

  async logout() {
    return this._request("POST", "/v1/client/logout", { session_id: this.sessionId });
  }

  async variable(key) {
    const data = await this._request("GET", `/v1/client/variables/${encodeURIComponent(key)}`);
    return data.value || "";
  }

  async upgrade(licenseKey) {
    return this._request("POST", "/v1/client/upgrade", {
      session_id: this.sessionId,
      license_key: licenseKey,
    });
  }

  async log(message, level = "info") {
    return this._request("POST", "/v1/client/log", {
      session_id: this.sessionId,
      message,
      level,
    });
  }
}

export default PureAuth;
