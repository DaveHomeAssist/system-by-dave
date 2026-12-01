/*
 * Teleprompter relay switch.
 *
 * Empty: the remote works only between windows of the same browser, exactly as
 * before the phone remote existed. Set it to the deployed relay (wss://...) to
 * let a phone or tablet pair by QR code. The relay host must also be allowed in
 * teleprompter.html's connect-src; wss://*.workers.dev and
 * wss://relay.avbydave.com already are.
 *
 * Deploy steps: apps/teleprompter-relay/README.md. Design: docs/teleprompter-remote.md.
 */
window.TELEPROMPTER_RELAY_URL = '';
