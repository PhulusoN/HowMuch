import math

# ─────────────────────────────────────────────
#  FARE TABLE — known routes & estimated fares
# ─────────────────────────────────────────────
FARE_TABLE = {
    ("bosman taxi rank pretoria", "gauteng mtn taxi rank"): 100,
    ("pretoria station", "johannesburg park station"):       35,
    ("soweto", "park station johannesburg"):                 25,
    ("sandton", "or tambo airport"):                         50,
    ("midrand", "johannesburg cbd"):                         40,
    ("tshwane", "centurion"):                                20,
}

# ─────────────────────────────────────────────
#  COORDINATES — for distance calculation
# ─────────────────────────────────────────────
LOCATION_COORDS = {
    "bosman taxi rank pretoria":    (-25.7545, 28.1878),
    "gauteng mtn taxi rank":        (-26.2041, 28.0473),
    "pretoria station":             (-25.7545, 28.1878),
    "johannesburg park station":    (-26.2041, 28.0473),
    "soweto":                       (-26.2678, 27.8585),
    "park station johannesburg":    (-26.2041, 28.0473),
    "sandton":                      (-26.1076, 28.0567),
    "or tambo airport":             (-26.1367, 28.2411),
    "midrand":                      (-25.9971, 28.1284),
    "johannesburg cbd":             (-26.2041, 28.0473),
    "tshwane":                      (-25.7479, 28.2293),
    "centurion":                    (-25.8553, 28.1878),
}


def clean_input(text):
    """Lowercase and strip whitespace from user input."""
    return text.lower().strip()


def haversine_distance(coord1, coord2):
    """Calculate straight-line distance between two GPS coordinates in km."""
    R = 6371  # Earth's radius in km
    lat1, lon1 = math.radians(coord1[0]), math.radians(coord1[1])
    lat2, lon2 = math.radians(coord2[0]), math.radians(coord2[1])

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = math.sin(dlat / 2)**2 + math.cos(lat1) * \
        math.cos(lat2) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def calculate_fare_by_distance(distance_km):
    """Estimate fare when route is not in the fare table."""
    BASE_FARE = 10    # minimum charge (Rands)
    COST_PER_KM = 8     # R8 per km
    return BASE_FARE + (distance_km * COST_PER_KM)


def get_distance(origin, destination):
    """Get distance between two locations using stored coordinates."""
    if origin in LOCATION_COORDS and destination in LOCATION_COORDS:
        return haversine_distance(LOCATION_COORDS[origin], LOCATION_COORDS[destination])
    return None


def display_result(origin, destination, fare, is_known_route, distance_km=None):
    """Print the formatted fare estimate to the user."""
    print()
    print("=" * 46)
    print("          TAXI FARE ESTIMATE              ")
    print("=" * 46)
    print(f"  From  :  {origin.title()}")
    print(f"  To    :  {destination.title()}")
    print("-" * 46)

    if is_known_route:
        print(f"  Estimated Fare  :  R{fare:.2f}")
        print()
        print(f"  This is a known route. Fare is typically")
        print(f"  around R{fare:.0f}, but the driver may charge")
        print(f"  slightly more or less.")
    else:
        lower = fare * 0.85
        upper = fare * 1.15
        print(f"  Estimated Fare  :  R{lower:.0f} – R{upper:.0f}")
        if distance_km:
            print(f"  Distance        :  {distance_km:.1f} km")
        print()
        print("  Route not in our database. Fare is")
        print("  estimated by distance. Confirm price")
        print("  with your driver before boarding.")

    print("-" * 46)
    print("  * Fares are ESTIMATES only.")
    print("  * Prices may vary by time of day & demand.")
    print("  * Always agree on the fare BEFORE you board.")
    print("=" * 46)
    print()


def find_fare(origin, destination):
    """Main logic: look up fare or estimate it."""
    route_key = (origin, destination)

    # Check known routes (both directions)
    if route_key in FARE_TABLE:
        return FARE_TABLE[route_key], True, None

    reverse_key = (destination, origin)
    if reverse_key in FARE_TABLE:
        return FARE_TABLE[reverse_key], True, None

    # Fall back to distance-based estimate
    distance = get_distance(origin, destination)
    if distance is not None:
        fare = calculate_fare_by_distance(distance)
        return fare, False, distance

    # Unknown locations — rough default estimate
    print("\n  ⚠  Could not find exact coordinates for this route.")
    print("     Showing a rough general estimate.\n")
    return 80, False, None  # default rough estimate


def main():
    print()
    print("=" * 46)
    print("    🚕  SOUTH AFRICAN TAXI FARE ESTIMATOR  ")
    print("=" * 46)
    print()

    # Get user input
    origin = clean_input(input("  Enter your pickup location : "))
    destination = clean_input(input("  Enter your destination     : "))

    if not origin or not destination:
        print("\n  ERROR: Please enter both a pickup location and destination.\n")
        return

    if origin == destination:
        print("\n  Your pickup and destination are the same! No trip needed.\n")
        return

    # Calculate and display result
    fare, is_known, distance_km = find_fare(origin, destination)
    display_result(origin, destination, fare, is_known, distance_km)


if __name__ == "__main__":
    main()
