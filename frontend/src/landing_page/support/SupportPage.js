import React from "react";

import Hero from "./Hero";
import CreateTicket from "./CreateTicket";

function SupportPage() {
  return (
    <>
      <Hero />
      <p className="container mt-4">Ticket creation and tracking are not available in this demo.</p>
      <CreateTicket />
    </>
  );
}

export default SupportPage;
