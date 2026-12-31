import { Badge } from "@/components/ui/badge";

const VARIANT_MAP = {
  approved: "success",
  active: "success",
  paid: "success",
  success: "success",
  confirmed: "info",
  shipped: "info",
  delivered: "success",
  pending: "warning",
  unpaid: "warning",
  sold: "secondary",
  rejected: "destructive",
  cancelled: "destructive",
  failed: "destructive",
  refunded: "secondary",
};

export default function StatusBadge({ status }) {
  const normalized = String(status || "pending").toLowerCase();
  const variant = VARIANT_MAP[normalized] || "outline";

  return (
    <Badge variant={variant} className="capitalize">
      {status}
    </Badge>
  );
}
