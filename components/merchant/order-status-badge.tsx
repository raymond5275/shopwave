import { Badge } from "@/components/ui/badge";

export function OrderStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "NEW":
      return (
        <Badge className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-50">
          🆕 New
        </Badge>
      );
    case "PREPARING":
      return (
        <Badge className="bg-yellow-50 text-yellow-600 border-yellow-200 hover:bg-yellow-50">
          👨‍🍳 Preparing
        </Badge>
      );
    case "COMPLETED":
      return (
        <Badge className="bg-green-50 text-green-600 border-green-200 hover:bg-green-50">
          ✅ Completed
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge className="bg-red-50 text-red-600 border-red-200 hover:bg-red-50">
          ❌ Cancelled
        </Badge>
      );
    default:
      return <Badge>{status}</Badge>;
  }
}