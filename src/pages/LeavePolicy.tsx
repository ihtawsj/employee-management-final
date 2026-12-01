export default function LeavePolicy() {
  return (
    <section className="panel policy">
      <div className="panel-heading">
        <div>
          <h2>Leave policy</h2>
          <p>How LeaveFlow calculates time off in this demo</p>
        </div>
      </div>
      <ul>
        <li>Casual, sick and earned leave are tracked separately against your annual allocation.</li>
        <li>Pending and approved requests reserve balance. Rejected or cancelled requests do not.</li>
        <li>Day counts skip weekends and company holidays (Republic Day, Independence Day, Gandhi Jayanti, Diwali and Christmas in 2026).</li>
        <li>Half-day leave can be applied for a single date and uses 0.5 days.</li>
        <li>Overlapping pending or approved dates are blocked.</li>
        <li>Managers should add a note when rejecting a request.</li>
        <li>Approved leave that has not started yet can still be cancelled by the employee.</li>
      </ul>
    </section>
  );
}
