// ─────────────────────────────────────────────
//  FARE TABLE — known routes & estimated fares
// ─────────────────────────────────────────────
const FARE_TABLE = {
  "bosman taxi rank pretoria|gauteng mtn taxi rank": 100,
  "pretoria station|johannesburg park station": 35,
  "soweto|park station johannesburg": 25,
  "sandton|or tambo airport": 50,
  "midrand|johannesburg cbd": 40,
  "tshwane|centurion": 20,
  "Thohoyandou": 150,
};

// ─────────────────────────────────────────────
//  COORDINATES — for distance calculation
// ─────────────────────────────────────────────
const LOCATION_COORDS = {
  "bosman taxi rank pretoria":    { lat: -25.7545, lon: 28.1878 },
  "gauteng mtn taxi rank":        { lat: -26.2041, lon: 28.0473 },
  "pretoria station":             { lat: -25.7545, lon: 28.1878 },
  "johannesburg park station":    { lat: -26.2041, lon: 28.0473 },
  "soweto":                       { lat: -26.2678, lon: 27.8585 },
  "park station johannesburg":    { lat: -26.2041, lon: 28.0473 },
  "sandton":                      { lat: -26.1076, lon: 28.0567 },
  "or tambo airport":             { lat: -26.1367, lon: 28.2411 },
  "midrand":                      { lat: -25.9971, lon: 28.1284 },
  "johannesburg cbd":             { lat: -26.2041, lon: 28.0473 },
  "tshwane":                      { lat: -25.7479, lon: 28.2293 },
  "centurion":                    { lat: -25.8553, lon: 28.1878 },
};

// ─────────────────────────────────────────────
//  HELPER FUNCTIONS
// ─────────────────────────────────────────────

function cleanInput(text) {
  return text.toLowerCase().trim();
}

function toTitleCase(text) {
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

function haversineDistance(coord1, coord2) {
  const R = 6371; // Earth's radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(coord2.lat - coord1.lat);
  const dLon = toRad(coord2.lon - coord1.lon);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coord1.lat)) *
      Math.cos(toRad(coord2.lat)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculateFareByDistance(distanceKm) {
  const BASE_FARE = 10;    // minimum charge in Rands
  const COST_PER_KM = 8;   // R8 per km
  return BASE_FARE + distanceKm * COST_PER_KM;
}

function getDistance(origin, destination) {
  const coord1 = LOCATION_COORDS[origin];
  const coord2 = LOCATION_COORDS[destination];
  if (coord1 && coord2) {
    return haversineDistance(coord1, coord2);
  }
  return null;
}

// ─────────────────────────────────────────────
//  CORE LOGIC — find fare for the given route
// ─────────────────────────────────────────────

function findFare(origin, destination) {
  const key         = `${origin}|${destination}`;
  const reverseKey  = `${destination}|${origin}`;

  // 1. Check known routes (both directions)
  if (FARE_TABLE[key] !== undefined) {
    return { fare: FARE_TABLE[key], isKnown: true, distance: null };
  }
  if (FARE_TABLE[reverseKey] !== undefined) {
    return { fare: FARE_TABLE[reverseKey], isKnown: true, distance: null };
  }

  // 2. Fall back to distance-based estimate
  const distance = getDistance(origin, destination);
  if (distance !== null) {
    const fare = calculateFareByDistance(distance);
    return { fare, isKnown: false, distance };
  }

  // 3. Unknown locations — rough default estimate
  return { fare: 80, isKnown: false, distance: null };
}

// ─────────────────────────────────────────────
//  OUTPUT — display result to user
// ─────────────────────────────────────────────

function displayResult(origin, destination, fare, isKnown, distance) {
  const divider = "=".repeat(46);
  const line    = "-".repeat(46);

  console.log();
  console.log(divider);
  console.log("          TAXI FARE ESTIMATE");
  console.log(divider);
  console.log(`  From  :  ${toTitleCase(origin)}`);
  console.log(`  To    :  ${toTitleCase(destination)}`);
  console.log(line);

  if (isKnown) {
    console.log(`  Estimated Fare  :  R${fare.toFixed(2)}`);
    console.log();
    console.log(`  This is a known route. Fare is typically`);
    console.log(`  around R${fare.toFixed(0)}, but the driver may charge`);
    console.log(`  slightly more or less.`);
  } else {
    const lower = (fare * 0.85).toFixed(0);
    const upper = (fare * 1.15).toFixed(0);
    console.log(`  Estimated Fare  :  R${lower} – R${upper}`);
    if (distance !== null) {
      console.log(`  Distance        :  ${distance.toFixed(1)} km`);
    }
    console.log();
    console.log("  Route not in our database. Fare is");
    console.log("  estimated by distance. Confirm price");
    console.log("  with your driver before boarding.");
  }

  console.log(line);
  console.log("  * Fares are ESTIMATES only.");
  console.log("  * Prices may vary by time of day & demand.");
  console.log("  * Always agree on the fare BEFORE you board.");
  console.log(divider);
  console.log();
}

// ─────────────────────────────────────────────
//  MAIN — entry point
// ─────────────────────────────────────────────

function main(originInput, destinationInput) {
  console.log();
  console.log("=".repeat(46));
  console.log("   🚕  SOUTH AFRICAN TAXI FARE ESTIMATOR");
  console.log("=".repeat(46));

  const origin      = cleanInput(originInput);
  const destination = cleanInput(destinationInput);

  // Validation
  if (!origin || !destination) {
    console.log("\n  ERROR: Please provide both a pickup location and destination.\n");
    return;
  }

  if (origin === destination) {
    console.log("\n  Your pickup and destination are the same! No trip needed.\n");
    return;
  }

  const { fare, isKnown, distance } = findFare(origin, destination);
  displayResult(origin, destination, fare, isKnown, distance);
}

// ─────────────────────────────────────────────
//  RUN — change these inputs to test any route
// ─────────────────────────────────────────────

// Known route example:
main("Bosman Taxi Rank Pretoria", "Gauteng MTN Taxi Rank");

// Unknown route example (estimated by distance):
main("Sandton", "Midrand");

// Same location check:
main("Soweto", "Soweto");