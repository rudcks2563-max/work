import { INITIAL_PLANS } from "@/lib/planner/fixtures";
import { WorshipPlannerWorkspace } from "@/components/planner/WorshipPlannerWorkspace";

export default function Home() {
  return <WorshipPlannerWorkspace initialPlans={INITIAL_PLANS} />;
}
