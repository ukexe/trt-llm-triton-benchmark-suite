import Script from "next/script";

import { webAnalyticsToken } from "@/lib/site";

export function CloudflareAnalytics() {
  if (!webAnalyticsToken) return null;

  return (
    <Script
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token: webAnalyticsToken })}
      strategy="afterInteractive"
    />
  );
}
