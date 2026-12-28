import { onRequestGet as __magazine_2026__file__ts_onRequestGet } from "/Users/gabrielmayer/Documents/GitHub/travel-iles/functions/magazine/2026/[file].ts"
import { onRequestPost as __api_magazine_event_ts_onRequestPost } from "/Users/gabrielmayer/Documents/GitHub/travel-iles/functions/api/magazine-event.ts"
import { onRequestGet as __stats_magazine_ts_onRequestGet } from "/Users/gabrielmayer/Documents/GitHub/travel-iles/functions/stats/magazine.ts"

export const routes = [
    {
      routePath: "/magazine/2026/:file",
      mountPath: "/magazine/2026",
      method: "GET",
      middlewares: [],
      modules: [__magazine_2026__file__ts_onRequestGet],
    },
  {
      routePath: "/api/magazine-event",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_magazine_event_ts_onRequestPost],
    },
  {
      routePath: "/stats/magazine",
      mountPath: "/stats",
      method: "GET",
      middlewares: [],
      modules: [__stats_magazine_ts_onRequestGet],
    },
  ]