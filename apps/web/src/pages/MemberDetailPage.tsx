import { useParams } from "react-router-dom";

export function MemberDetailPage() {
  const { memberId } = useParams();

  return (
    <div>
      <h2>Member Detail</h2>
      <p>Member ID: {memberId}</p>
    </div>
  );
}
