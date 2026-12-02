import React from "react";

function Hero() {
  return (
    <section className="container-fluid" id="supportHero">
      <div className="p-5 " id="supportWrapper">
        <h4>Support Portal</h4>
        <span title="Not available in this demo">Track Tickets</span>
      </div>
      <div className="row p-5 m-3">
        <div className="col-6 p-3">
          <h1 className="fs-3">
            Search for an answer or browse help topics to create a ticket
          </h1>
          <input disabled aria-label="Support search (not available in this demo)" placeholder="Support search is not available in this demo" />
          <br />
          <span title="Not available in this demo">Track account opening</span>
          <span title="Not available in this demo">Track segment activation</span>
          <span title="Not available in this demo">Intraday margins</span>
          <span title="Not available in this demo">Kite user manual</span>
        </div>
        <div className="col-6 p-3">
          <h1 className="fs-3">Featured</h1>
          <ol>
            <li>
              <span title="Not available in this demo">Current Takeovers and Delisting - January 2024</span>
            </li>
            <li>
              <span title="Not available in this demo">Latest Intraday leverages - MIS & CO</span>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Hero;
