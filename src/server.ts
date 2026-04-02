import { config } from "./config/env";
import app from "./app";

app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
  console.log(`Geocoding provider: ${config.geocodingProvider}`);
  console.log(`Routing provider: ${config.routingProvider}`);
  console.log(`Charging provider: ${config.chargingProvider}`);
});
