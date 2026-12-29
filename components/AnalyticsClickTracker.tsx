"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";

export default function AnalyticsClickTracker() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Element)) return;

      // Shop clicks stay separate from advertiser events and carry no visitor data.
      const shopLink = target.closest<HTMLAnchorElement>("a[data-shop-placement]");
      if (shopLink) {
        const placement = shopLink.dataset.shopPlacement;
        if (
          shopLink.getAttribute("href") === "https://natural-state-illustrated.printify.me/" &&
          (placement === "desktop_nav" || placement === "mobile_nav" || placement === "footer")
        ) {
          try {
            track("shop_arkansas_click", { site: "mount-ida", placement });
          } catch {
            // Analytics must never interrupt the normal store navigation.
          }
        }
        return;
      }

      const trackedElement = target.closest<HTMLElement>("[data-track-event]");

      if (!trackedElement) return;

      const {
        trackAction,
        trackBusiness,
        trackCity,
        trackEvent,
        trackPage,
        trackPlacement,
        trackPlacementType,
      } = trackedElement.dataset;

      track(trackEvent || "business_click", {
        action: trackAction || "click",
        business: trackBusiness || "Unknown business",
        city: trackCity || "Mount Ida",
        page: trackPage || window.location.pathname,
        placement: trackPlacement || "unknown-placement",
        placementType: trackPlacementType || "editorial",
      });
    }

    document.addEventListener("click", handleClick, { capture: true });

    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
    };
  }, []);

  return null;
}
