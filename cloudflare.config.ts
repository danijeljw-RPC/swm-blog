import { bindings, defineConfig } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .dev.vars, .dev.vars.example. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

/**
 * Wrangler environments are selected through ctx.mode and the cf --mode flag.
 * @see https://developers.cloudflare.com/workers/wrangler/environments/
 */

/**
 * D1 migrations live in ./migrations, the default directory for
 * `cf d1 migrations list|apply`, so no extra setting is needed.
 */

export default defineConfig((ctx) => {
	switch (ctx.mode) {
		case "dev": {
			return {
				worker: {
					name: "swm-blog-dev",
					compatibilityDate: "2026-09-10",
					compatibilityFlags: [
						"nodejs_compat",
					],
					entrypoint: "@astrojs/cloudflare/entrypoints/server",
					observability: {
						enabled: true,
						traces: {
							enabled: true,
						},
					},
					assets: {
						notFoundHandling: "404-page",
					},
					domains: [
						"dev.sisterswithmirrors.com",
					],
					env: {
						PUBLIC_SITE_URL: bindings.text("https://dev.sisterswithmirrors.com"),
						PUBLIC_MEDIA_URL: bindings.text("https://media.sisterswithmirrors.com"),
						R2_BUCKET_NAME: bindings.text("sisters-with-mirrors"),
						TURNSTILE_SITE_KEY: bindings.text("0x4AAAAAAEzsAus__nqEoK4h"),
						CLOUDFLARE_ACCESS_TEAM_DOMAIN: bindings.text("https://sisters-with-mirrors.cloudflareaccess.com"),
						CLOUDFLARE_ACCESS_AUD: bindings.text("a0a181ed69b0f026bf99b79e78e0b5556403fd0690bac503110eb8377992849a"),
						SUBMISSIONS_NOTIFICATION_EMAIL: bindings.text("hello@sisterswithmirrors.com"),
						SUBMISSIONS_FROM_EMAIL: bindings.text("hello@sisterswithmirrors.com"),
						SUBMISSIONS_ALLOWED_HOSTNAMES: bindings.text("dev.sisterswithmirrors.com"),
						SUBMISSIONS_DB: bindings.d1({
							name: "sisters-with-mirrors-submissions-dev",
							id: "f73f4f7b-6b95-4ed3-8f2b-bfd990abf8f1",
						}),
						SESSION: bindings.kv({
							id: "f4302848b90b4fdf8d6ba56853dfc59e",
						}),
						SUBMISSIONS_EMAIL: bindings.sendEmail({
							allowedSenderAddresses: [
								"hello@sisterswithmirrors.com",
							],
						}),
						ASSETS: bindings.assets(),
					},
				},
			};
		}
		case "prod": {
			return {
				worker: {
					name: "swm-blog-prod",
					compatibilityDate: "2026-09-10",
					compatibilityFlags: [
						"nodejs_compat",
					],
					entrypoint: "@astrojs/cloudflare/entrypoints/server",
					observability: {
						enabled: true,
						traces: {
							enabled: true,
						},
					},
					assets: {
						notFoundHandling: "404-page",
					},
					domains: [
						"sisterswithmirrors.com",
					],
					env: {
						PUBLIC_SITE_URL: bindings.text("https://sisterswithmirrors.com"),
						PUBLIC_MEDIA_URL: bindings.text("https://media.sisterswithmirrors.com"),
						R2_BUCKET_NAME: bindings.text("sisters-with-mirrors"),
						TURNSTILE_SITE_KEY: bindings.text("0x4AAAAAAEzsA-MFyyc6XMYq"),
						CLOUDFLARE_ACCESS_TEAM_DOMAIN: bindings.text("https://sisters-with-mirrors.cloudflareaccess.com"),
						CLOUDFLARE_ACCESS_AUD: bindings.text("fab06831eee36162929666eb64d320c0526ce98190f9f490f5e2d4a1bcd9c4cc"),
						SUBMISSIONS_NOTIFICATION_EMAIL: bindings.text("hello@sisterswithmirrors.com"),
						SUBMISSIONS_FROM_EMAIL: bindings.text("hello@sisterswithmirrors.com"),
						SUBMISSIONS_ALLOWED_HOSTNAMES: bindings.text("sisterswithmirrors.com"),
						SUBMISSIONS_DB: bindings.d1({
							name: "sisters-with-mirrors-submissions-prod",
							id: "47fdbd25-5492-4159-ac6b-983fbdc9f2ac",
						}),
						SESSION: bindings.kv({
							id: "cb5f9a0f24c04863a87ca076854aa2c5",
						}),
						SUBMISSIONS_EMAIL: bindings.sendEmail({
							allowedSenderAddresses: [
								"hello@sisterswithmirrors.com",
							],
						}),
						ASSETS: bindings.assets(),
					},
				},
			};
		}
		default: {
			return {
				worker: {
					name: "swm-blog-local",
					compatibilityDate: "2026-09-10",
					compatibilityFlags: [
						"nodejs_compat",
					],
					entrypoint: "@astrojs/cloudflare/entrypoints/server",
					observability: {
						enabled: true,
						traces: {
							enabled: true,
						},
					},
					assets: {
						notFoundHandling: "404-page",
					},
					env: {
						PUBLIC_SITE_URL: bindings.text("http://localhost:4321"),
						PUBLIC_MEDIA_URL: bindings.text("https://media.sisterswithmirrors.com"),
						R2_BUCKET_NAME: bindings.text("sisters-with-mirrors"),
						TURNSTILE_SITE_KEY: bindings.text("1x00000000000000000000AA"),
						SUBMISSIONS_NOTIFICATION_EMAIL: bindings.text("hello@sisterswithmirrors.com"),
						SUBMISSIONS_FROM_EMAIL: bindings.text("hello@sisterswithmirrors.com"),
						SUBMISSIONS_ALLOWED_HOSTNAMES: bindings.text("localhost,127.0.0.1"),
						SUBMISSIONS_DB: bindings.d1({
							name: "sisters-with-mirrors-submissions-dev",
							id: "f73f4f7b-6b95-4ed3-8f2b-bfd990abf8f1",
						}),
						SESSION: bindings.kv({
							id: "f4302848b90b4fdf8d6ba56853dfc59e",
						}),
						SUBMISSIONS_EMAIL: bindings.sendEmail({
							allowedSenderAddresses: [
								"hello@sisterswithmirrors.com",
							],
						}),
						ASSETS: bindings.assets(),
					},
				},
			};
		}
	}
});
