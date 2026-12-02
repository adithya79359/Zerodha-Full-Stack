import React from "react";

function Signup() {
  return (
    <section className="container p-5 text-center">
      <h1>Signup</h1>
      <p>Account registration is not available in this demo.</p>
      <p>You can explore the dashboard and save demo Buy and Sell orders.</p>
      <a className="btn btn-primary" href={process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001"}>
        Open demo dashboard
      </a>
    </section>
  );
}

export default Signup;
