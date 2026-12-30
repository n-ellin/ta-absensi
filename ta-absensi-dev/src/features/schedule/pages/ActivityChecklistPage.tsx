import { useParams } from "react-router-dom";
import { ActivityChecklist } from "../components/activity/ActivityChecklist";

export default function ActivityChecklistPage() {
  const { activityId, classId } = useParams();
  return <ActivityChecklist activityId={Number(activityId)} classId={Number(classId)} />;
}
