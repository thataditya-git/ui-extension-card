require("dotenv").config();

const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const DEAL_ID = "329290029801"; // hardcoded deal ID

// POST /associate-deal
// Body: { contactId: "12345" }
app.post("/associate-deal", async (req, res) => {
  const { contactId } = req.body;

  if (!contactId) {
    return res.status(400).json({ error: "contactId is required" });
  }

  const token = process.env.HUBSPOT_TOKEN;
  if (!token) {
    return res.status(500).json({ error: "PRIVATE_APP_TOKEN not set in .env" });
  }

  // HubSpot CRM v4 Associations API
  // Associates a Contact (objectType: 0-1) with a Deal (objectType: 0-3)
  const url = `https://api.hubapi.com/crm/v4/objects/contacts/${contactId}/associations/deals/${DEAL_ID}`;

  try {
    const hubspotResponse = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        {
          associationCategory: "HUBSPOT_DEFINED",
          associationTypeId: 4, // Contact → Deal association type
        },
      ]),
    });

    if (hubspotResponse.ok) {
      return res.json({
        success: true,
        message: `Contact ${contactId} successfully associated with Deal ${DEAL_ID}`,
      });
    }

    const errorData = await hubspotResponse.json();
    return res.status(hubspotResponse.status).json({
      error: errorData.message || "HubSpot API error",
      details: errorData,
    });

  } catch (err) {
    console.error("Error calling HubSpot API:", err);
    return res.status(500).json({ error: "Internal server error", details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});