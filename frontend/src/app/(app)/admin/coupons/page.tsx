"use client";

import { AdminGate } from "@/features/admin/admin-gate";
import { AdminSection, WaveNotice } from "@/features/admin/section";
import { EmptyState } from "@/components/ui/primitives";

/**
 * Coupons discount a course at checkout. None can be issued yet: the
 * checkout total is computed from the course price alone, so a code
 * with nowhere to apply would be a lie in a form. The intended rules
 * are recorded here for the wave that builds them.
 */

export default function AdminCouponsPage() {
  return (
    <AdminGate>
      <AdminSection
        eyebrow="Financial management"
        title="Coupons"
        description="Discount codes for launches, scholarships and partners. Checkout has no discount field yet, so none can exist."
      >
        <EmptyState
          icon="ticket"
          title="No coupons can be issued"
          description="The checkout total is the course price, full stop. Until a discount line exists there, a created code would silently do nothing, which is worse than an empty page."
        />

        <WaveNotice
          title="Coupon engine"
          points={[
            "Percent or fixed-amount codes, platform-wide or per-course",
            "Usage caps, per-account limits and expiry dates",
            "Discount line in checkout, with the code validated server-side",
            "Coupon attribution on orders: which code produced which sale",
          ]}
        >
          The validator, the checkout discount line and the order field
          land together in one wave: a coupon is only real when all
          three agree on the final amount.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}
