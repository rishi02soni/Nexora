
import { useLocation } from "react-router-dom";
import ComingSoon from "@/components/dashboard/ComingSoon";

export default function ComingSoonPage() {
  const location = useLocation();

  const pageName = location.state?.title ?? "New Feature";

  return (
    <ComingSoon
      title={pageName}
      description={`The ${pageName} module is currently under development. We are working to bring this feature to your workspace soon.`}
    />
  );
}
